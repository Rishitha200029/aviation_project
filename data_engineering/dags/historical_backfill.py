from airflow import DAG
from airflow.providers.apache.spark.operators.spark_submit import SparkSubmitOperator
from airflow.operators.python import PythonOperator
from datetime import datetime, timedelta

"""
Historical Backfill Service:
Builds an automated Airflow DAG capable of pulling months of historical data 
to initialize the Lakehouse baseline.
"""

default_args = {
    'owner': 'DataEngineering',
    'depends_on_past': False,
    'start_date': datetime(2026, 4, 10), # Start a month ago for backfill
    'email_on_failure': True,
    'email_on_retry': False,
    'retries': 2,
    'retry_delay': timedelta(minutes=5),
}

dag = DAG(
    'airspace_historical_backfill',
    default_args=default_args,
    description='Pull 30 days of historical data for lakehouse initialization',
    schedule_interval='@daily', 
    catchup=True, # Catchup=True ensures it loops through past days!
    max_active_runs=3 # Don't overwhelm the API
)

def log_backfill_progress(**kwargs):
    target_date = kwargs['ds']
    print(f"Initiating historical backfill sequence for {target_date}...")

trigger_log = PythonOperator(
    task_id='log_backfill_start',
    python_callable=log_backfill_progress,
    provide_context=True,
    dag=dag,
)

# We use the existing silver batch script, parameterized with the execution date
silver_flights_backfill = SparkSubmitOperator(
    task_id='silver_flights_backfill_merge',
    application='/opt/airflow/jobs/silver_flights_batch.py',
    name='silver_flights_backfill_merge',
    conf={'spark.sql.catalog.airspace_lakehouse': 'org.apache.iceberg.spark.SparkCatalog'},
    application_args=['--date', '{{ ds }}'],
    dag=dag,
)

gold_aggregations_backfill = SparkSubmitOperator(
    task_id='gold_aggregations_backfill',
    application='/opt/airflow/jobs/gold_aggregations.py',
    name='gold_aggregations_backfill',
    application_args=['--date', '{{ ds }}'],
    dag=dag,
)

trigger_log >> silver_flights_backfill >> gold_aggregations_backfill
