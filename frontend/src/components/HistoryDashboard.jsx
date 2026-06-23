import React, { useState, useEffect } from 'react';
import { Clock, Activity, AlertTriangle, Cpu, TrendingUp } from 'lucide-react';

export default function HistoryDashboard({ API_BASE }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/simulations`);
        if (!res.ok) throw new Error('Failed to fetch history');
        const data = await res.json();
        setHistory(data);
      } catch (err) {
        console.error(err);
        setError('Could not load simulation history. Backend may be offline.');
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [API_BASE]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div className="loading-spinner"></div>
        <div style={{ color: 'var(--text-muted)' }}>Loading simulation history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
        <AlertTriangle size={48} style={{ margin: '0 auto 10px', opacity: 0.5, color: 'var(--accent-red)' }} />
        <p>{error}</p>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="panel" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
        <Clock size={48} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
        <p>No simulation history found. Run a simulation first!</p>
      </div>
    );
  }

  return (
    <div className="history-grid">
      {history.map((run) => {
        // Compute averages
        const avgLatency = run.result.latency.reduce((acc, curr) => acc + curr.value, 0) / (run.result.latency.length || 1);
        const maxError = Math.max(...run.result.error_rate.map(item => item.value));
        const avgCpu = run.result.cpu_usage.reduce((acc, curr) => acc + curr.value, 0) / (run.result.cpu_usage.length || 1);

        return (
          <div key={run.id} className="history-card panel">
            <div className="history-card-header">
              <span className="timestamp">
                {new Date(run.timestamp).toLocaleString()}
              </span>
              <span className={`badge ${run.analysis ? 'badge-success' : 'badge-default'}`}>
                {run.analysis ? 'AI Analyzed' : 'Raw Run'}
              </span>
            </div>
            
            <div className="history-config">
              <div><strong>Traffic:</strong> {run.traffic_level}</div>
              <div><strong>Failure:</strong> {run.failure_type}</div>
              <div><strong>Nodes:</strong> {run.architecture_nodes}</div>
            </div>

            <div className="history-metrics">
              <div className="h-metric">
                <Activity size={14} color="var(--accent-purple)" />
                <span>{avgLatency.toFixed(0)} ms avg</span>
              </div>
              <div className="h-metric">
                <AlertTriangle size={14} color="var(--accent-red)" />
                <span>{maxError.toFixed(1)}% max err</span>
              </div>
              <div className="h-metric">
                <Cpu size={14} color="var(--accent-green)" />
                <span>{avgCpu.toFixed(0)}% avg</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
