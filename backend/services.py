import os
import google.generativeai as genai
import random
from models import Architecture, SimulationRequest, SimulationResult, SimulationRecord
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
api_key = os.getenv("GEMINI_API_KEY")
if api_key:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-pro-latest')
else:
    model = None

def run_simulation(req: SimulationRequest) -> SimulationResult:
    base_latency = {"Low Traffic": 50, "Medium Traffic": 100, "High Traffic": 250, "Viral Traffic": 800}.get(req.traffic_level, 100)
    base_error = {"Low Traffic": 0.1, "Medium Traffic": 0.5, "High Traffic": 2.0, "Viral Traffic": 10.0}.get(req.traffic_level, 0.5)
    base_cpu = {"Low Traffic": 20, "Medium Traffic": 40, "High Traffic": 70, "Viral Traffic": 95}.get(req.traffic_level, 40)
    base_tps = {"Low Traffic": 100, "Medium Traffic": 500, "High Traffic": 2000, "Viral Traffic": 10000}.get(req.traffic_level, 500)

    if req.failure_type == "Database Slowdown":
        base_latency *= 3
    elif req.failure_type == "API Timeout":
        base_error += 15
        base_latency *= 2
    elif req.failure_type == "Cache Failure":
        base_latency *= 2
        base_cpu += 20
    elif req.failure_type == "Service Crash":
        base_error += 50
        base_tps = max(0, base_tps - 5000)

    latency_data = []
    error_data = []
    throughput_data = []
    cpu_data = []

    for i in range(10):
        time_label = f"{i}s"
        latency_data.append({"time": time_label, "value": max(10, base_latency + random.randint(-20, 20))})
        error_data.append({"time": time_label, "value": max(0, min(100, base_error + random.uniform(-1, 1)))})
        throughput_data.append({"time": time_label, "value": max(0, base_tps + random.randint(-50, 50))})
        cpu_data.append({"time": time_label, "value": max(0, min(100, base_cpu + random.randint(-5, 5)))})

    return SimulationResult(
        latency=latency_data,
        error_rate=error_data,
        throughput=throughput_data,
        cpu_usage=cpu_data
    )

def analyze_incident(record: SimulationRecord) -> dict:
    if not model:
        return {
            "analysis": "## Missing Configuration\n\n**Root Cause**: Gemini API key is not configured.\n\n**Impact**: Cannot perform AI analysis on the simulated incident.\n\n**Evidence**: `GEMINI_API_KEY` is missing from the environment.\n\n**Recommended Fixes**: \n1. Get an API key from Google AI Studio.\n2. Add it to `backend/.env` file.\n3. Restart the backend server."
        }
    
    # Calculate summary metrics from record.result
    result = record.result
    avg_latency = sum(item['value'] for item in result.latency) / len(result.latency) if result.latency else 0
    max_error = max((item['value'] for item in result.error_rate), default=0)
    avg_cpu = sum(item['value'] for item in result.cpu_usage) / len(result.cpu_usage) if result.cpu_usage else 0
    avg_tps = sum(item['value'] for item in result.throughput) / len(result.throughput) if result.throughput else 0

    prompt = f"""
    You are an expert site reliability engineer. Analyze the following system simulation.
    Architecture Node Count: {record.architecture_nodes}
    Traffic Level: {record.traffic_level}
    Injected Failure: {record.failure_type}
    
    Simulation Metrics Summary:
    - Average Latency: {avg_latency:.2f} ms
    - Max Error Rate: {max_error:.2f} %
    - Average CPU Usage: {avg_cpu:.2f} %
    - Average Throughput: {avg_tps:.2f} req/s
    
    Provide a detailed incident report with EXACTLY these four sections, formatted in markdown:
    1. **Root Cause**: What caused the issue based on the failure injected and architecture.
    2. **Impact**: How it affected the metrics (latency, errors, etc).
    3. **Evidence**: Cite the specific simulation metrics data points provided above.
    4. **Recommended Fixes**: 2-3 actionable steps to improve the architecture.
    """
    
    try:
        response = model.generate_content(prompt)
        return {"analysis": response.text}
    except Exception as e:
        return {"analysis": f"Error calling Gemini API: {str(e)}"}
