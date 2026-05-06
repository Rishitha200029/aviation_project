import time
import requests
import boto3
import gzip
import json
import logging
from datetime import datetime
from botocore.exceptions import ClientError

"""
Trajectory & Geospatial Analytics:
Expands ingestion to include OpenSky's /tracks endpoint. This maps continuous 
flight paths rather than discrete states, enabling geospatial joins with GIS data
to determine exact corridor utilization.
"""

URL = "https://opensky-network.org/api/tracks/all"
POLL_INTERVAL = 60  # seconds
S3_BUCKET = "airspace-lakehouse"
S3_PREFIX = "bronze/tracks"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def fetch_tracks(icao24, auth=None):
    try:
        # We need an icao24 parameter to get the track
        params = {"icao24": icao24, "time": 0}
        response = requests.get(URL, params=params, auth=auth, timeout=10)
        if response.status_code == 429:
            logger.warning("Rate limit exceeded. Backing off.")
            return None, 429
        response.raise_for_status()
        return response.json(), 200
    except requests.exceptions.RequestException as e:
        logger.error(f"Track request failed: {e}")
        return None, 500

def upload_to_s3(icao24, payload):
    s3 = boto3.client('s3', region_name='ap-south-1')
    now = datetime.utcnow()
    date_str = now.strftime('%Y-%m-%d')
    hour_str = now.strftime('%H')
    timestamp = int(now.timestamp())
    
    key = f"{S3_PREFIX}/dt={date_str}/hh={hour_str}/{icao24}_{timestamp}.json.gz"
    
    compressed_data = gzip.compress(json.dumps(payload).encode('utf-8'))
    try:
        s3.put_object(Bucket=S3_BUCKET, Key=key, Body=compressed_data)
        logger.info(f"Uploaded track for {icao24} to S3")
    except ClientError as e:
        logger.error(f"S3 Upload failed: {e}")

def main():
    # In a real implementation we would fetch active icao24 addresses from the silver states
    active_test_icaos = ["800af0", "800882", "800c01"]
    
    while True:
        start_time = time.time()
        
        for icao in active_test_icaos:
            data, status = fetch_tracks(icao)
            if status == 200 and data is not None:
                upload_to_s3(icao, data)
                
            time.sleep(1) # sleep between requests
            
        elapsed = time.time() - start_time
        sleep_time = max(0.0, POLL_INTERVAL - elapsed)
        time.sleep(sleep_time)

if __name__ == "__main__":
    main()
