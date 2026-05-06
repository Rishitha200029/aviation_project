import time
import requests
import boto3
import gzip
import json
import logging
from datetime import datetime
from botocore.exceptions import ClientError

# PRD Configuration
BBOX = {"lamin": 6, "lomin": 68, "lamax": 37, "lomax": 97}  # Indian Airspace
URL = "https://opensky-network.org/api/states/all"
POLL_INTERVAL = 10  # seconds
S3_BUCKET = "airspace-lakehouse"
S3_PREFIX = "bronze/states"

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def get_secret():
    client = boto3.client('secretsmanager', region_name='ap-south-1')
    try:
        response = client.get_secret_value(SecretId='opensky_api_creds')
        return json.loads(response['SecretString'])
    except ClientError as e:
        logger.warning(f"Could not retrieve secret: {e}")
        return None

def fetch_states(auth=None):
    try:
        response = requests.get(URL, params=BBOX, auth=auth, timeout=10)
        if response.status_code == 429:
            logger.warning("Rate limit exceeded (429). Backing off.")
            return None, 429
        response.raise_for_status()
        return response.json(), 200
    except requests.exceptions.RequestException as e:
        logger.error(f"Request failed: {e}")
        return None, 500

def upload_to_s3(payload):
    s3 = boto3.client('s3', region_name='ap-south-1')
    now = datetime.utcnow()
    date_str = now.strftime('%Y-%m-%d')
    hour_str = now.strftime('%H')
    timestamp = int(now.timestamp())
    
    key = f"{S3_PREFIX}/dt={date_str}/hh={hour_str}/{timestamp}.json.gz"
    
    # Compress payload via gzip
    compressed_data = gzip.compress(json.dumps(payload).encode('utf-8'))
    
    try:
        s3.put_object(Bucket=S3_BUCKET, Key=key, Body=compressed_data)
        logger.info(f"Uploaded {key} to S3")
    except ClientError as e:
        logger.error(f"S3 Upload failed: {e}")

def main():
    backoff_sequence = [1, 2, 5, 15, 60]
    backoff_idx = 0
    
    creds = get_secret()
    auth = (creds['username'], creds['password']) if creds else None

    while True:
        start_time = time.time()
        
        data, status = fetch_states(auth)
        
        if status == 200 and data is not None:
            upload_to_s3(data)
            backoff_idx = 0  # reset backoff
        else:
            if backoff_idx < len(backoff_sequence) - 1:
                backoff_idx += 1
            sleep_time = backoff_sequence[backoff_idx]
            logger.info(f"Sleeping for {sleep_time}s due to error...")
            time.sleep(sleep_time)
            continue
            
        elapsed = time.time() - start_time
        sleep_time = max(0.0, POLL_INTERVAL - elapsed)
        time.sleep(sleep_time)

if __name__ == "__main__":
    main()
