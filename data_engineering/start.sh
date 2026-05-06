#!/bin/bash
set -e

echo "Starting Airspace Lakehouse Local Environment..."
echo "1. Spinning up Docker containers (Spark, Airflow, FastAPI API)..."
docker-compose up -d

echo "2. Waiting for services to initialize..."
sleep 15

echo "3. Starting Bronze Ingestion Pollers in the background..."
docker-compose run -d api-backend bash -c "python /app/ingestion/poller.py & python /app/ingestion/weather_poller.py & python /app/ingestion/tracks_poller.py"

echo "4. Submitting Silver Layer Streaming job to Spark cluster..."
docker-compose exec spark-master /opt/bitnami/spark/bin/spark-submit \
  --packages org.apache.iceberg:iceberg-spark-runtime-3.5_2.12:1.4.3 \
  --master spark://spark-master:7077 \
  /opt/bitnami/spark/jobs/silver_streaming.py &

echo "================================================="
echo "System is now running!"
echo "Services:"
echo " - React UI: http://localhost:3000/demo"
echo " - FastAPI Backend: http://localhost:8000/docs"
echo " - Apache Airflow: http://localhost:8081"
echo " - Spark Master UI: http://localhost:8080"
echo "================================================="
