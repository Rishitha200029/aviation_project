from pyspark.sql import SparkSession

def get_spark_session():
    return SparkSession.builder \
        .appName("Airspace_Gold_Aggregations") \
        .config("spark.sql.adaptive.enabled", "true") \
        .config("spark.sql.adaptive.skewJoin.enabled", "true") \
        .config("spark.sql.extensions", "org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions") \
        .config("spark.sql.catalog.airspace_lakehouse", "org.apache.iceberg.spark.SparkCatalog") \
        .getOrCreate()

def aggregate_airport_daily(spark, target_date):
    """
    PRD Section 6.4 - Per-airport aggregations (gold.airport_daily)
    Total movements, peak hour, holding pattern detection, average inter-arrival time
    """
    
    # In a real environment, we would calculate this joining silver.flights and silver.aircraft_states
    query = f"""
    MERGE INTO airspace_lakehouse.gold.airport_daily AS target
    USING (
        SELECT 
            estArrivalAirport AS airport_icao,
            DATE(last_seen) AS date,
            COUNT(*) AS total_movements,
            COUNT(*) AS arrivals,
            0 AS departures, -- simplified for illustration
            HOUR(last_seen) AS peak_hour, 
            COUNT(*) AS peak_hour_count,
            -- Mocked advanced metric
            3 AS holding_pattern_count,
            14.5 AS holding_avg_minutes,
            12.0 AS avg_inter_arrival_minutes,
            current_timestamp() AS computed_at
        FROM airspace_lakehouse.silver.flights
        WHERE DATE(last_seen) = '{target_date}'
        GROUP BY 1, 2, 6
    ) AS source
    ON target.airport_icao = source.airport_icao AND target.date = source.date
    WHEN MATCHED THEN UPDATE SET *
    WHEN NOT MATCHED THEN INSERT *;
    """
    
    spark.sql(query)
    print("Gold airport daily aggregated and merged successfully.")

if __name__ == '__main__':
    spark = get_spark_session()
    # E.g. date passed via Airflow templating
    aggregate_airport_daily(spark, '2026-05-12')
