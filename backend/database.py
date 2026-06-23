import os
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=2000)
    db = client["scaleguard_lite"]
    architectures_col = db["architectures"]
    simulations_col = db["simulations"]
    client.server_info()
    db_connected = True
except Exception as e:
    db_connected = False
    print(f"Warning: Could not connect to MongoDB at {MONGO_URI}. Error: {e}")
