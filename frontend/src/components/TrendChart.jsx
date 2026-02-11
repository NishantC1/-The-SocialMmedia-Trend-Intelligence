import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#14b8a6', '#f97316'];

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
      <div style={{ color: '#94a3b8' }}>Virality: <strong style={{ color: '#60a5fa' }}>{d.virality_score}</strong></div>
      <div style={{ color: '#94a3b8' }}>Volume: {(d.volume / 1000).toFixed(1)}K</div>
      <div style={{ color: '#94a3b8' }}>Velocity: {d.velocity.toFixed(1)}</div>
    </div>
  );
};

export default function TrendChart({ trends = [] }) {
  const data = trends.slice(0, 10).map(t => ({
    ...t,
    name: t.keyword.length > 18 ? t.keyword.slice(0, 16) + '...' : t.keyword,
  }));

  if (!data.length) return <div className="empty-state"><p>No trend data</p></div>;

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#64748b', fontSize: 11 }}
            angle={-35}
            textAnchor="end"
            height={80}
          />
          <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} />
          <Bar dataKey="virality_score" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
