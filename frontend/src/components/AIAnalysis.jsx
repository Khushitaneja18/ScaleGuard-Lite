import React from 'react';
import { Bot, AlertTriangle } from 'lucide-react';

export default function AIAnalysis({ analysisResult, isAnalyzing }) {
  if (isAnalyzing) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div className="loading-spinner"></div>
        <div style={{ color: 'var(--text-muted)' }}>Gemini AI is analyzing the incident data...</div>
      </div>
    );
  }

  if (!analysisResult) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
        <Bot size={48} style={{ margin: '0 auto 10px', opacity: 0.5 }} />
        <div>Run a simulation and click "Run AI Incident Analysis" to see results here.</div>
      </div>
    );
  }

  // Simple markdown renderer for the analysis text (handles bold and newlines)
  const renderMarkdown = (text) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('## ')) {
        return <h2 key={i}>{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ') || line.startsWith('4. ')) {
         return <li key={i}>{parseBold(line)}</li>;
      }
      if (line.trim() === '') {
        return <br key={i} />;
      }
      return <p key={i}>{parseBold(line)}</p>;
    });
  };

  const parseBold = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div>
      <div className="panel-header" style={{ color: 'var(--accent-purple)' }}>
        <Bot size={24} />
        Gemini AI Incident Report
      </div>
      {analysisResult.includes('Missing Configuration') && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '15px', borderRadius: '8px', border: '1px solid var(--accent-red)', marginBottom: '20px', display: 'flex', gap: '10px' }}>
          <AlertTriangle color="var(--accent-red)" />
          <span>API Key not found. Please add GEMINI_API_KEY to your .env file to enable AI analysis.</span>
        </div>
      )}
      <div className="ai-analysis-content" style={{ background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '8px' }}>
        {renderMarkdown(analysisResult)}
      </div>
    </div>
  );
}
