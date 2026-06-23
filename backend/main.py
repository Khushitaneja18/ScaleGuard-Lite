from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from bson import ObjectId
from datetime import datetime
import os
from dotenv import load_dotenv

from models import Architecture, SimulationRequest, SimulationResult, SimulationRecord
from services import run_simulation, analyze_incident
from database import db_connected, architectures_col, simulations_col

load_dotenv()

app = FastAPI(title="ScaleGuard Lite API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to ScaleGuard Lite API", "db_connected": db_connected}

@app.post("/api/architecture")
def save_architecture(arch: Architecture):
    if not db_connected:
        return {"id": "mock-id-123", "message": "Architecture 'saved' (MongoDB disconnected)"}
    try:
        arch_dict = arch.model_dump(exclude={"id"})
        result = architectures_col.insert_one(arch_dict)
        return {"id": str(result.inserted_id), "message": "Architecture saved successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.get("/api/architecture/{arch_id}")
def get_architecture(arch_id: str):
    if not db_connected:
        raise HTTPException(status_code=503, detail="MongoDB is not connected")
    try:
        doc = architectures_col.find_one({"_id": ObjectId(arch_id)})
        if doc:
            doc["id"] = str(doc["_id"])
            del doc["_id"]
            return doc
        raise HTTPException(status_code=404, detail="Architecture not found")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid architecture ID")

@app.post("/api/simulate", response_model=SimulationRecord)
def simulate(req: SimulationRequest):
    try:
        result = run_simulation(req)
        record = SimulationRecord(
            timestamp=datetime.utcnow(),
            traffic_level=req.traffic_level,
            failure_type=req.failure_type,
            architecture_nodes=len(req.architecture.nodes),
            result=result
        )
        if db_connected:
            record_dict = record.model_dump(exclude={"id"}, mode="json")
            insert_res = simulations_col.insert_one(record_dict)
            record.id = str(insert_res.inserted_id)
        else:
            record.id = "mock-id-" + str(datetime.utcnow().timestamp())
        return record
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Simulation error: {str(e)}")

@app.get("/api/simulations")
def get_simulations():
    if not db_connected:
        return []
    try:
        runs = []
        for doc in simulations_col.find().sort("timestamp", -1).limit(50):
            doc["id"] = str(doc["_id"])
            del doc["_id"]
            runs.append(doc)
        return runs
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@app.post("/api/analyze")
def analyze(record: SimulationRecord):
    try:
        analysis_res = analyze_incident(record)
        analysis_text = analysis_res.get("analysis", "")
        
        if db_connected and record.id and not record.id.startswith("mock-"):
            simulations_col.update_one(
                {"_id": ObjectId(record.id)},
                {"$set": {"analysis": analysis_text}}
            )
        return analysis_res
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")
