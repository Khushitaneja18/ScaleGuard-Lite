import React, { useState } from 'react';
import { Play } from 'lucide-react';

const SimulatorControls = ({ onSimulate, isSimulating }) => {
  const [trafficLevel, setTrafficLevel] = useState('Medium Traffic');
  const [failureType, setFailureType] = useState('None');

  const trafficOptions = ['Low Traffic', 'Medium Traffic', 'High Traffic', 'Viral Traffic'];
  const failureOptions = ['None', 'Database Slowdown', 'API Timeout', 'Cache Failure', 'Service Crash'];

  return (
    <div>
      <div className="panel-header">Traffic & Incident Injection</div>
      <div className="grid-2">
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Traffic Volume</label>
          <select value={trafficLevel} onChange={(e) => setTrafficLevel(e.target.value)}>
            {trafficOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Inject Failure</label>
          <select value={failureType} onChange={(e) => setFailureType(e.target.value)}>
            {failureOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
      </div>
      <div style={{ marginTop: '1.5rem' }}>
        <button 
          className="btn" 
          onClick={() => onSimulate(trafficLevel, failureType)}
          disabled={isSimulating}
        >
          <Play size={16} />
          {isSimulating ? 'Simulating...' : 'Run Simulation'}
        </button>
      </div>
    </div>
  );
};

export default SimulatorControls;
