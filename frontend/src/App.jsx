import React, { useState } from 'react';
import { LayoutDashboard, Server, Activity, Bot, ShieldAlert, History } from 'lucide-react';
import ArchitectureBuilder from './components/ArchitectureBuilder';
import SimulatorControls from './components/SimulatorControls';
import MetricsDashboard from './components/MetricsDashboard';
import AIAnalysis from './components/AIAnalysis';
import HistoryDashboard from './components/HistoryDashboard';
import Toast from './components/Toast';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

function App() {
  const [activeTab, setActiveTab] = useState('architecture');
  const [architecture, setArchitecture] = useState({ nodes: [], edges: [] });
  const [simulationResult, setSimulationResult] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [lastRequest, setLastRequest] = useState(null);
  
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleSaveArchitecture = async (nodes, edges) => {
    setArchitecture({ nodes, edges });
    try {
      const res = await fetch(`${API_BASE}/architecture`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to save');
      addToast(data.message || 'Architecture saved successfully!', 'success');
    } catch (error) {
      console.error('Failed to save architecture', error);
      addToast('Architecture saved locally, but backend or MongoDB is unavailable.', 'error');
    }
  };

  const handleSimulate = async (trafficLevel, failureType) => {
    setIsSimulating(true);
    const req = {
      architecture,
      traffic_level: trafficLevel,
      failure_type: failureType
    };
    try {
      const res = await fetch(`${API_BASE}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req)
      });
      if (!res.ok) throw new Error('Simulation failed');
      const record = await res.json();
      setSimulationResult(record.result);
      setLastRequest(record); // We now store the entire SimulationRecord
      setAnalysisResult(null); // Reset analysis on new simulation
      addToast('Simulation completed and saved to history.', 'success');
    } catch (error) {
      console.error('Simulation failed', error);
      addToast('Could not connect to backend. Ensure FastAPI is running.', 'error');
    } finally {
      setIsSimulating(false);
    }
  };

  const handleAnalyze = async () => {
    if (!lastRequest) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE}/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lastRequest) // Send SimulationRecord
      });
      if (!res.ok) throw new Error('Analysis request failed');
      const data = await res.json();
      setAnalysisResult(data.analysis);
      setActiveTab('analysis');
      addToast('AI Analysis generated successfully.', 'success');
    } catch (error) {
      console.error('Analysis failed', error);
      setAnalysisResult('## Connection Error\n\n**Root Cause**: Frontend cannot reach backend.\n\n**Impact**: Analysis failed to generate.\n\n**Recommended Fixes**: \n1. Check if backend is running on ' + API_BASE);
      setActiveTab('analysis');
      addToast('Failed to generate AI Analysis.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="app-container">
      <div className="toast-container">
        {toasts.map(t => (
          <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
        ))}
      </div>

      <aside className="sidebar">
        <div className="logo">
          <ShieldAlert size={28} color="#3b82f6" />
          ScaleGuard Lite
        </div>
        <nav>
          <div 
            className={`nav-item ${activeTab === 'architecture' ? 'active' : ''}`}
            onClick={() => setActiveTab('architecture')}
          >
            <Server size={20} />
            Architecture
          </div>
          <div 
            className={`nav-item ${activeTab === 'simulation' ? 'active' : ''}`}
            onClick={() => setActiveTab('simulation')}
          >
            <Activity size={20} />
            Simulation
          </div>
          <div 
            className={`nav-item ${activeTab === 'analysis' ? 'active' : ''}`}
            onClick={() => setActiveTab('analysis')}
          >
            <Bot size={20} />
            AI Analysis
          </div>
          <div 
            className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <History size={20} />
            Run History
          </div>
        </nav>
      </aside>
      
      <main className="main-content">
        <header className="top-bar">
          <h2>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Dashboard</h2>
          <div style={{ color: 'var(--text-muted)' }}>API: {API_BASE}</div>
        </header>

        {activeTab === 'architecture' && (
          <div className="panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <ArchitectureBuilder onSave={handleSaveArchitecture} initialNodes={architecture.nodes} initialEdges={architecture.edges} />
          </div>
        )}

        {activeTab === 'simulation' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', flex: 1 }}>
            <div className="panel">
              <SimulatorControls onSimulate={handleSimulate} isSimulating={isSimulating} />
            </div>
            {simulationResult && (
              <div className="panel" style={{ flex: 1 }}>
                <div className="panel-header">
                  Simulation Results
                  <button className="btn btn-success" onClick={handleAnalyze} disabled={isAnalyzing} style={{ marginLeft: 'auto' }}>
                    <Bot size={16} />
                    {isAnalyzing ? 'Analyzing...' : 'Run AI Incident Analysis'}
                  </button>
                </div>
                <MetricsDashboard data={simulationResult} />
              </div>
            )}
          </div>
        )}

        {activeTab === 'analysis' && (
          <div className="panel" style={{ flex: 1 }}>
            <AIAnalysis analysisResult={analysisResult} isAnalyzing={isAnalyzing} />
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryDashboard API_BASE={API_BASE} />
        )}
      </main>
    </div>
  );
}

export default App;
