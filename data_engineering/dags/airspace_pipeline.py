from airflow import DAG
from airflow.providers.apache.spark.operators.spark_submit import SparkSubmitOperator
from airflow.operators.python import PythonOperator
from datetime import datetime, timedelta

default_args = {
    'owner': 'DataEngineering',
    'depends_on_past': False,
    'start_date': datetime(2026, 5, 10),
    'email_on_failure': True,
    'email_on_retry': False,
    'retries': 1,
    'retry_delay': timedelta(minutes=5),
}

dag = DAG(
    'airspace_lakehouse_pipeline',
    default_args=default_args,
    description='Daily Airspace Lakehouse Batch Pipeline',
    schedule_interval='0 4 * * *', # Maps to PRD requirement: daily at 04:00 IST
    catchup=False
)

silver_flights_batch = SparkSubmitOperator(
    task_id='silver_flights_merge',
    application='/opt/airflow/jobs/silver_flights_batch.py',
    name='silver_flights_merge',
    conf={'spark.sql.catalog.airspace_lakehouse': 'org.apache.iceberg.spark.SparkCatalog'},
    dag=dag,
)

gold_aggregations_batch = SparkSubmitOperator(
    task_id='gold_aggregations',
    application='/opt/airflow/jobs/gold_aggregations.py',
    name='gold_aggregations',
    dag=dag,
)

def run_bedrock_generation(**kwargs):
    # Usually this would fetch data from Iceberg gold tables and iterate over top airports
    import sys
    sys.path.append('/opt/airflow/jobs')
    import bedrock_briefings
    
    target_date = kwargs['ds']
    print(f"Generating briefings for {target_date}...")
    # Mock generation process
    return "Briefings generation queued."

generate_briefings = PythonOperator(
    task_id='generate_ai_briefings',
    python_callable=run_bedrock_generation,
    provide_context=True,
    dag=dag,
)

silver_flights_batch >> gold_aggregations_batch >> generate_briefings
