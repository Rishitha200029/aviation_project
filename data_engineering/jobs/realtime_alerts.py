from pyspark.sql import SparkSession
from pyspark.sql.functions import col
import requests
import json
import logging
import os


"""
Real-time Anomaly Alerting:
Implements a Slack/Webhook alerting module using Spark Streaming to flag 
immediate anomalies (e.g., unexpected squawk codes like 7700 for emergencies, 
or sudden altitude drops).
"""

logger = logging.getLogger(__name__)
SLACK_WEBHOOK_URL = os.getenv("SLACK_WEBHOOK_URL")

def send_slack_alert(batch_df, batch_id):
    """
    ForeachBatch function to scrutinize incoming data for real-time alerts.
    """
    # Find emergency squawk codes or sharp vertical descents
    anomalies = batch_df.filter(
        (col("squawk") == "7700") | 
        (col("squawk") == "7600") |
        (col("vertical_rate_mps") < -30.0) # Dropping ~6000 feet per minute
    ).collect()

    for row in anomalies:
        alert_msg = f"EMERGENCY ALERT: Flight {row['callsign']} (ICAO: {row['icao24']}). "
        
        if row['squawk'] == "7700":
            alert_msg += "Squawking 7700 (General Emergency). "
        elif row['squawk'] == "7600":
            alert_msg += "Squawking 7600 (Radio Failure). "
            
        if row['vertical_rate_mps'] is not None and row['vertical_rate_mps'] < -30.0:
            alert_msg += f"Rapid descent detected: {row['vertical_rate_mps']} m/s. "
            
        alert_msg += f"Lat/Lon: {row['latitude']}, {row['longitude']}. Alt: {row['baro_altitude_m']}m"
        
        payload = {"text": alert_msg}
        try:
            # Mocking requests.post so we don't actually hit the dummy URL
            # requests.post(SLACK_WEBHOOK_URL, json=payload)
            print(f"SLACK NOTIFICATION SENT: {payload}")
        except Exception as e:
            logger.error(f"Failed to send Slack alert: {e}")

def start_alerting_stream(spark):
    
    # Read from the Silver Layer Iceberg table as a stream
    df = spark.readStream \
        .format("iceberg") \
        .load("airspace_lakehouse.silver.aircraft_states")
        
    query = df.writeStream \
        .foreachBatch(send_slack_alert) \
        .outputMode("append") \
        .trigger(processingTime="30 seconds") \
        .start()
        
    query.awaitTermination()

if __name__ == '__main__':
    spark = SparkSession.builder \
        .appName("Airspace_Alerting") \
        .getOrCreate()
        
    start_alerting_stream(spark)
