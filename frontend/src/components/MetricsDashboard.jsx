import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function MetricsDashboard({ data }) {
  if (!data) return null;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#1e293b', border: '1px solid #334155', padding: '10px', borderRadius: '4px' }}>
          <p style={{ margin: 0, color: '#f8fafc' }}>{label}</p>
          <p style={{ margin: 0, color: payload[0].color }}>{`${payload[0].name}: ${payload[0].value}`}</p>
        </div>
      );
    }
    return null;
  };

  const ChartCard = ({ title, dataKey, color, series }) => (
    <div className="metric-card">
      <div className="metric-title">{title}</div>
      <div style={{ height: '200px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="value" name={title} stroke={color} strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  return (
    <div className="grid-2">
      <ChartCard title="Latency (ms)" color="var(--accent-purple)" series={data.latency} />
      <ChartCard title="Error Rate (%)" color="var(--accent-red)" series={data.error_rate} />
      <ChartCard title="Throughput (req/s)" color="var(--accent-blue)" series={data.throughput} />
      <ChartCard title="CPU Usage (%)" color="var(--accent-green)" series={data.cpu_usage} />
    </div>
  );
}
