# Real-Time Airspace Telemetry Lakehouse

An implementation of the Airspace Telemetry PRD, processing ADS-B aircraft states over Indian Airspace into an Apache Iceberg lakehouse using PySpark, Airflow, and AWS Bedrock for AI-generated operational briefings.

## Architecture

1.  **Ingestion Poller**: Python service pulling `/states/all` from OpenSky API every 10s.
2.  **Silver Layer**: PySpark Structured Streaming decoding telemetry into Iceberg (`silver.aircraft_states`), plus batch jobs for historical flight merging (`silver.flights`).
3.  **Gold Layer**: PySpark aggregates (holding patterns, peak hours, per-airline summaries).
4.  **AI Briefings**: Claude models via AWS Bedrock synthesize gold-layer analytics into operational insights.
5.  **Orchestration & Infra**: Apache Airflow orchestration, AWS infrastructure provisioned via Terraform.

## Repository Structure

-   `/ingestion` - Poller scripts for streaming state ingestion.
-   `/jobs` - PySpark ETL scripts (Silver & Gold).
-   `/dags` - Airflow DAG pipelines.
-   `/terraform` - Infrastructure as Code for S3, Glue, IAM, budgets.

*Note: For the best local development experience, refer to the provided `docker-compose.yml` to spin up Airflow and Spark local clusters.*
