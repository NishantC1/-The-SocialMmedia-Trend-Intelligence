import React from 'react';

const CATEGORY_COLORS = {
  ai: '#8b5cf6',
  saas: '#3b82f6',
  growth: '#10b981',
  devtools: '#06b6d4',
  automation: '#f59e0b',
  analytics: '#ec4899',
  productivity: '#6366f1',
  general: '#64748b',
};

export default function CategoryChart({ categories = {} }) {
  const entries = Object.entries(categories);
  if (!entries.length) return <div className="empty-state"><p>No category data</p></div>;

  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  return (
    <div>
      {entries
        .sort((a, b) => b[1] - a[1])
        .map(([cat, count]) => {
          const pct = ((count / total) * 100).toFixed(0);
          const color = CATEGORY_COLORS[cat] || '#64748b';
          return (
            <div key={cat} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                  {cat}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{count} ({pct}%)</span>
              </div>
              <div style={{
                height: 6,
                background: 'var(--bg-input)',
                borderRadius: 3,
                overflow: 'hidden',
              }}>
                <div style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: color,
                  borderRadius: 3,
                  transition: 'width 0.5s ease',
                }} />
              </div>
            </div>
          );
        })}
    </div>
  );
}
