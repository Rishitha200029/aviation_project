from pyspark.sql import SparkSession
from pyspark.sql.functions import col, explode, current_timestamp, split, trim, upper
from pyspark.sql.types import StructType, StructField, StringType, DoubleType, BooleanType, LongType

def get_spark_session():
    return SparkSession.builder \
        .appName("Airspace_Silver_Streaming") \
        .config("spark.sql.extensions", "org.apache.iceberg.spark.extensions.IcebergSparkSessionExtensions") \
        .config("spark.sql.catalog.airspace_lakehouse", "org.apache.iceberg.spark.SparkCatalog") \
        .config("spark.sql.catalog.airspace_lakehouse.catalog-impl", "org.apache.iceberg.aws.glue.GlueCatalog") \
        .config("spark.sql.catalog.airspace_lakehouse.io-impl", "org.apache.iceberg.aws.s3.S3FileIO") \
        .getOrCreate()

def process_stream(spark):
    # According to PRD, bronze data schema expects an array of arrays under "states"
    schema = StructType([
        StructField("time", LongType(), True),
        StructField("states", StringType(), True) # Using String initially if raw payload is nested array
    ])
    
    # Read Bronze states
    df = spark.readStream \
        .format("json") \
        .schema(schema) \
        .option("maxFilesPerTrigger", 20) \
        .load("s3://airspace-lakehouse/bronze/states/")
    
    # Transform logic (mapping positional indices as per PRD)
    # Explode states array, parse columns:
    # [icao24, callsign, origin_country, time_position, last_contact, longitude, latitude, baro_altitude, on_ground, velocity, true_track, vertical_rate, sensors, geo_altitude, squawk, spi, position_source]
    
    # Placeholder for actual parsing since PySpark streaming with positional arrays requires UDFs or complex from_json
    silver_df = df.selectExpr(
        "time as ingestion_time",
        "explode(from_json(states, 'array<array<string>>')) as state_arr"
    ).selectExpr(
        "state_arr[0] as icao24",
        "upper(trim(state_arr[1])) as callsign",
        "state_arr[2] as origin_country",
        "cast(state_arr[3] as timestamp) as time_position",
        "cast(state_arr[4] as timestamp) as last_contact",
        "cast(state_arr[5] as double) as longitude",
        "cast(state_arr[6] as double) as latitude",
        "cast(state_arr[7] as double) as baro_altitude_m",
        "cast(state_arr[8] as boolean) as on_ground",
        "cast(state_arr[9] as double) as velocity_mps",
        "cast(state_arr[10] as double) as true_track_deg",
        "cast(state_arr[11] as double) as vertical_rate_mps",
        "cast(state_arr[13] as double) as geo_altitude_m",
        "state_arr[14] as squawk",
        "state_arr[16] as position_source"
    ).withColumn(
        "position_stale", (col("last_contact").cast("long") - col("time_position").cast("long")) > 15
    )

    # derived columns: airline_icao
    silver_df = silver_df.withColumn("airline_icao", col("callsign").substr(1, 3))
    
    # Iceberg write stream
    query = silver_df.writeStream \
        .format("iceberg") \
        .outputMode("append") \
        .trigger(processingTime="60 seconds") \
        .option("path", "airspace_lakehouse.silver.aircraft_states") \
        .option("checkpointLocation", "s3://airspace-lakehouse/checkpoints/silver_aircraft_states/") \
        .start()

    query.awaitTermination()

if __name__ == '__main__':
    spark = get_spark_session()
    process_stream(spark)
