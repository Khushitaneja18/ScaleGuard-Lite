from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class Node(BaseModel):
    id: str = Field(..., description="Unique node identifier")
    type: str = Field(..., description="Node component type (e.g., Load Balancer)")
    position: Dict[str, float]
    data: Dict[str, Any]

class Edge(BaseModel):
    id: str
    source: str
    target: str

class Architecture(BaseModel):
    id: Optional[str] = None
    nodes: List[Node] = Field(default_factory=list)
    edges: List[Edge] = Field(default_factory=list)

class SimulationRequest(BaseModel):
    architecture: Architecture
    traffic_level: str = Field(..., min_length=1)
    failure_type: str = Field(..., min_length=1)

class SimulationResult(BaseModel):
    id: Optional[str] = None
    latency: List[Dict[str, Any]] = Field(default_factory=list)
    error_rate: List[Dict[str, Any]] = Field(default_factory=list)
    throughput: List[Dict[str, Any]] = Field(default_factory=list)
    cpu_usage: List[Dict[str, Any]] = Field(default_factory=list)

class SimulationRecord(BaseModel):
    id: Optional[str] = None
    timestamp: datetime
    traffic_level: str
    failure_type: str
    architecture_nodes: int
    result: SimulationResult
    analysis: Optional[str] = None
