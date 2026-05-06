from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time
import random

app = FastAPI(title="Airspace Lakehouse API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "timestamp": time.time()}

@app.get("/api/lakehouse/health")
def get_lakehouse_health():
    return {
        "last_bronze_ingestion": time.strftime("%Y-%m-%d %H:%M:%S UTC"),
        "silver_records_24h": 12408512 + random.randint(100, 1000),
        "dq_passed": True,
        "streams_active": True
    }

@app.get("/api/gold/airport_movements")
def get_airport_movements():
    # Returns simulated gold layer aggregations
    return [
        {"time": "00:00", "arrivals": 12, "departures": 8},
        {"time": "04:00", "arrivals": 8, "departures": 15},
        {"time": "08:00", "arrivals": 45, "departures": 60},
        {"time": "12:00", "arrivals": 50, "departures": 48},
        {"time": "16:00", "arrivals": 65, "departures": 75},
        {"time": "20:00", "arrivals": 35, "departures": 20},
    ]

@app.get("/api/gold/anomalies")
def get_anomalies():
    return [
        {"flight": "IGO6E14", "icao": "800af0", "type": "Altitude Drop", "val": f"-{random.randint(30, 60)} m/s", "time": time.strftime("%H:%M:%S")},
        {"flight": "AIC102", "icao": "800882", "type": "Emergency", "val": "Squawk 7700", "time": time.strftime("%H:%M:%S")},
    ]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
