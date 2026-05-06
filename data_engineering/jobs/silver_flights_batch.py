from pyspark.sql import SparkSession

def get_spark_session():
    return SparkSession.builder \
        .appName("Airspace_Silver_Batch_Flights") \
        .config("spark.sql.extensions", "org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions") \
        .config("spark.sql.catalog.airspace_lakehouse", "org.apache.iceberg.spark.SparkCatalog") \
        .getOrCreate()

def process_flights_batch(spark):
    """
    PRD Section 6.3 - Silver Flights (Batch)
    This handles late-arriving records from the API via MERGE INTO idempotently.
    """
    
    query = """
    MERGE INTO airspace_lakehouse.silver.flights AS target
    USING (
        SELECT * FROM staging_flights_today
    ) AS source
    ON target.icao24 = source.icao24
       AND target.first_seen = source.first_seen
    WHEN MATCHED AND (
        target.last_seen != source.last_seen
        OR target.est_arrival_airport IS NULL
        AND source.est_arrival_airport IS NOT NULL
    )
    THEN UPDATE SET *
    WHEN NOT MATCHED THEN INSERT *;
    """
    
    spark.sql(query)
    print("Silver flights batch processed successfully.")

if __name__ == '__main__':
    spark = get_spark_session()
    # In reality, we'd pull from S3 bronze flight history and write as staging_flights_today view
    process_flights_batch(spark)
