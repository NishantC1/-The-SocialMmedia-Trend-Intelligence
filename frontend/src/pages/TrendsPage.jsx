import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';

const PLATFORM_FILTERS = ['all', 'twitter', 'reddit'];

export default function TrendsPage() {
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState('all');
  const [sortBy, setSortBy] = useState('virality_score');
  const [saasInsights, setSaasInsights] = useState(null);

  const loadTrends = useCallback(async () => {
    setLoading(true);
    try {
      const plat = platform === 'all' ? '' : platform;
      const data = await api.getTopTrends(30, plat);
      setTrends(data.trends || []);

      const saas = await api.getSaaSInsights();
      setSaasInsights(saas);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [platform]);

  useEffect(() => { loadTrends(); }, [loadTrends]);

  const sorted = [...trends].sort((a, b) => {
    if (sortBy === 'volume') return b.volume - a.volume;
    if (sortBy === 'sentiment') return b.sentiment - a.sentiment;
    if (sortBy === 'velocity') return b.velocity - a.velocity;
    // virality_score is computed only on backend model, use volume*velocity as proxy
    const scoreA = a.virality_score || (a.volume * 0.4 + a.velocity * 0.4);
    const scoreB = b.virality_score || (b.volume * 0.4 + b.velocity * 0.4);
    return scoreB - scoreA;
  });

  return (
    <div>
      {/* Filters */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {PLATFORM_FILTERS.map(p => (
              <button
                key={p}
                className={`btn btn-sm ${platform === p ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPlatform(p)}
              >
                {p === 'all' ? 'All Platforms' : p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Sort by:</span>
            <select className="form-select" style={{ width: 'auto' }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="virality_score">Virality Score</option>
              <option value="volume">Volume</option>
              <option value="sentiment">Sentiment</option>
              <option value="velocity">Velocity</option>
            </select>
            <button className="btn btn-secondary btn-sm" onClick={loadTrends}>↻ Refresh</button>
          </div>
        </div>
      </div>

      <div className="grid-3">
        {/* Trends list */}
        <div>
          {loading ? (
            <div className="loading"><div className="spinner"></div>Loading trends...</div>
          ) : (
            <div className="trend-list">
              {sorted.map((trend, i) => {
                const viralityScore = trend.virality_score ||
                  Math.round(trend.volume * 0.4 + trend.velocity * 0.4 + ((trend.sentiment + 1) / 2 * 100 * 0.2));
                return (
                  <div key={i} className="trend-item">
                    <div className={`trend-rank ${i < 3 ? 'top-3' : 'regular'}`}>{i + 1}</div>
                    <div className="trend-info">
                      <div className="trend-keyword">{trend.keyword}</div>
                      <div className="trend-meta">
                        <span className={`platform-${trend.platform}`}>{trend.platform}</span>
                        <span className={`badge badge-${trend.category === 'ai' ? 'purple' : trend.category === 'saas' ? 'blue' : trend.category === 'growth' ? 'green' : 'orange'}`}>
                          {trend.category}
                        </span>
                        <span>Vol: {trend.volume >= 1000 ? `${(trend.volume / 1000).toFixed(1)}K` : trend.volume}</span>
                        <span>Vel: {trend.velocity.toFixed(1)}</span>
                      </div>
                      <div className="virality-bar">
                        <div
                          className="virality-fill"
                          style={{
                            width: `${Math.min(viralityScore, 100)}%`,
                            background: viralityScore > 70 ? 'var(--gradient-primary)' : viralityScore > 40 ? 'var(--accent-orange)' : 'var(--text-muted)',
                          }}
                        />
                      </div>
                    </div>
                    <div className="trend-score">
                      <div className="trend-score-value">{viralityScore}</div>
                      <div className="trend-score-label">Virality</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* SaaS Insights sidebar */}
        <div>
          {saasInsights && (
            <>
              <div className="card" style={{ marginBottom: 20 }}>
                <div className="card-header">
                  <div className="card-title">SaaS Intelligence</div>
                </div>
                <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
                  <div className="stat-card">
                    <div className="stat-label">SaaS Trends</div>
                    <div className="stat-value" style={{ fontSize: 22 }}>{saasInsights.total_saas_trends}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Sentiment</div>
                    <div className="stat-value" style={{ fontSize: 22 }}>{saasInsights.saas_sentiment.toFixed(2)}</div>
                  </div>
                </div>
              </div>

              {saasInsights.top_saas_trends?.length > 0 && (
                <div className="card" style={{ marginBottom: 20 }}>
                  <div className="card-header">
                    <div className="card-title">Top SaaS Trends</div>
                  </div>
                  <div className="insights-list">
                    {saasInsights.top_saas_trends.map((t, i) => (
                      <div key={i} className="insight-item">
                        <div className="insight-icon blue">↗</div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{t.keyword}</div>
                          <span style={{ fontSize: 11 }}>Score: {t.virality_score} | Vol: {(t.volume / 1000).toFixed(1)}K</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {saasInsights.categories?.length > 0 && (
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">Active Categories</div>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {saasInsights.categories.map((cat, i) => (
                      <span key={i} className={`badge badge-${['blue', 'purple', 'green', 'orange'][i % 4]}`}>
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
