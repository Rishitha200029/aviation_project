import time
import requests
import boto3
import gzip
import json
import logging
from datetime import datetime
from botocore.exceptions import ClientError

"""
Weather Data Integration:
Ingests METAR aviation weather reports and publishes them to the Bronze layer.
This data is later joined with the Silver layer to correlate holding patterns 
and vertical rate anomalies with local weather events.
"""

# Bounding box for Indian Airspace
BBOX = "-15.0,68.0,37.0,97.0"
# NOAA Aviation Weather Center public API for METARs
URL = "https://aviationweather.gov/api/data/metar?bbox=68,6,97,37&format=json"

POLL_INTERVAL = 600  # seconds (every 10 mins)
S3_BUCKET = "airspace-lakehouse"
S3_PREFIX = "bronze/weather"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def fetch_weather():
    try:
        # Note: A real implementation would parse XML to JSON or use their JSON endpoint if available
        # For demonstration, we fetch and store the raw payload
        response = requests.get(URL, timeout=15)
        response.raise_for_status()
        return response.text, 200
    except requests.exceptions.RequestException as e:
        logger.error(f"Weather request failed: {e}")
        return None, 500

def upload_to_s3(payload):
    s3 = boto3.client('s3', region_name='ap-south-1')
    now = datetime.utcnow()
    date_str = now.strftime('%Y-%m-%d')
    hour_str = now.strftime('%H')
    timestamp = int(now.timestamp())
    
    key = f"{S3_PREFIX}/dt={date_str}/hh={hour_str}/{timestamp}.xml.gz"
    
    # Compress payload via gzip
    compressed_data = gzip.compress(payload.encode('utf-8'))
    
    try:
        s3.put_object(Bucket=S3_BUCKET, Key=key, Body=compressed_data)
        logger.info(f"Uploaded weather {key} to S3")
    except ClientError as e:
        logger.error(f"S3 Upload failed: {e}")

def main():
    while True:
        start_time = time.time()
        
        data, status = fetch_weather()
        if status == 200 and data is not None:
            upload_to_s3(data)
            
        elapsed = time.time() - start_time
        sleep_time = max(0.0, POLL_INTERVAL - elapsed)
        logger.info(f"Weather poller sleeping for {sleep_time}s")
        time.sleep(sleep_time)

if __name__ == "__main__":
    main()
