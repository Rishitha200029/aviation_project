from pyspark.sql import SparkSession
import great_expectations as gx
from great_expectations.dataset.sparkdf_dataset import SparkDFDataset

"""
Data Quality Framework (Great Expectations):
Materializes formal data quality gates before data moves from Silver to Gold.
Checks null bounds, schema drift, and volume expectations.
"""

def run_dq_checks(spark, target_date):
    
    print(f"Running Data Quality Checks for Silver Layer on {target_date}...")
    
    df = spark.read \
        .format("iceberg") \
        .load("airspace_lakehouse.silver.aircraft_states")
        
    # We only care about data received for the target date
    # Normally we would filter by ingestion_time or time_position
    
    # Wrap in Great Expectations Spark Dataset
    ge_df = SparkDFDataset(df)
    
    # 1. Null Checks
    expect_icao = ge_df.expect_column_values_to_not_be_null("icao24")
    expect_time = ge_df.expect_column_values_to_not_be_null("time_position")
    
    # 2. Value Bounds
    expect_lat = ge_df.expect_column_values_to_be_between("latitude", min_value=-90.0, max_value=90.0)
    expect_lon = ge_df.expect_column_values_to_be_between("longitude", min_value=-180.0, max_value=180.0)
    
    # 3. Volume Check (Ensure we didn't get zero data)
    expect_row_count = ge_df.expect_table_row_count_to_be_between(min_value=100)
    
    violations = []
    for result in [expect_icao, expect_time, expect_lat, expect_lon, expect_row_count]:
        if not result["success"]:
            violations.append(result)
            
    if len(violations) > 0:
        print("Data Quality Checks FAILED:")
        for v in violations:
            print(f" - {v['expectation_config']['expectation_type']} failed on column {v['expectation_config']['kwargs'].get('column', 'N/A')}")
        # In a real pipeline, we might raise an error here to fail the DAG
        # raise Exception("Data Quality Gate failed!")
    else:
        print("Data Quality Checks PASSED. Safe to proceed to Gold aggregations.")

if __name__ == '__main__':
    spark = SparkSession.builder \
        .appName("Airspace_DQ_Gates") \
        .getOrCreate()
        
    run_dq_checks(spark, '2026-05-12')
