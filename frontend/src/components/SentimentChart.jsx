import React from 'react';
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{
      background: '#1e293b',
      border: '1px solid #334155',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 12,
    }}>
      <div style={{ fontWeight: 600, color: '#f1f5f9', marginBottom: 4 }}>{d.keyword}</div>
      <div style={{ color: '#94a3b8' }}>Sentiment: <strong style={{ color: d.sentiment > 0 ? '#10b981' : '#ef4444' }}>{d.sentiment.toFixed(3)}</strong></div>
      <div style={{ color: '#94a3b8' }}>Velocity: {d.velocity.toFixed(1)}</div>
    </div>
  );
};

export default function SentimentChart({ trends = [] }) {
  const data = trends.slice(0, 10).map(t => ({
    ...t,
    size: Math.max(t.volume / 1000, 10),
  }));

  if (!data.length) return <div className="empty-state"><p>No data</p></div>;

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="sentiment"
            name="Sentiment"
            tick={{ fill: '#64748b', fontSize: 11 }}
            domain={[-0.5, 1]}
            label={{ value: 'Sentiment', position: 'bottom', fill: '#64748b', fontSize: 11 }}
          />
          <YAxis
            dataKey="velocity"
            name="Velocity"
            tick={{ fill: '#64748b', fontSize: 11 }}
            label={{ value: 'Velocity', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#475569' }} />
          <Scatter data={data}>
            {data.map((d, i) => (
              <Cell
                key={i}
                fill={d.sentiment > 0.3 ? '#10b981' : d.sentiment > 0 ? '#06b6d4' : d.sentiment > -0.1 ? '#f59e0b' : '#ef4444'}
                fillOpacity={0.7}
                r={Math.max(Math.min(d.size / 5, 15), 4)}
              />
            ))}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
