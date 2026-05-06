import boto3
import json
from datetime import datetime

# PRD Section 6.5 - Bedrock Briefing Generation
MODEL_ID = "anthropic.claude-3-haiku-20240307-v1:0"

def invoke_bedrock_briefing(airport_icao, date, operational_data_json):
    client = boto3.client("bedrock-runtime", region_name="ap-south-1")
    
    system_prompt = (
        "You are an aviation operations analyst writing concise, factual "
        "daily briefings for airport operations teams. You write in clear "
        "operational language, cite specific numbers from the provided "
        "data, and never speculate beyond what the data supports."
    )
    
    user_prompt = f"""
    Generate a daily operations briefing for the following:
    Airport ICAO: {airport_icao}
    Date: {date}
    
    Operational Data:
    {operational_data_json}
    
    Output the briefing in exactly four sections, separated by blank lines:
    1. HEADLINE — one factual sentence summarizing the day.
    2. OPERATIONAL SUMMARY — three to four sentences covering total movements, peak hour, and overall traffic shape.
    3. NOTABLE ITEMS — zero to five bulleted observations (holding patterns, anomalies). Each bullet must reference a specific number from the data.
    4. BASELINE COMPARISON — one to two sentences stating how the day compared to the seven-day average.
    Use Indian Standard Time (IST) for all hour references.
    """
    
    request_body = {
        "anthropic_version": "bedrock-2023-05-31",
        "max_tokens": 1000,
        "system": system_prompt,
        "messages": [
            {"role": "user", "content": [{"type": "text", "text": user_prompt}]}
        ]
    }
    
    try:
        response = client.invoke_model(
            modelId=MODEL_ID,
            contentType="application/json",
            accept="application/json",
            body=json.dumps(request_body)
        )
        response_body = json.loads(response.get('body').read())
        return response_body['content'][0]['text']
    except Exception as e:
        print(f"Error invoking Bedrock: {e}")
        return None

if __name__ == "__main__":
    # Sample Test
    mock_data = {
        "total_movements": 847,
        "peak_hour": "18:00",
        "holding_patterns": 3,
        "holding_avg_minutes": 14,
        "vs_7day_avg_pct": 12
    }
    briefing = invoke_bedrock_briefing("VOBL", "2026-05-12", json.dumps(mock_data))
    print(briefing)
