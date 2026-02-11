import React, { useEffect, useState, useCallback } from 'react';
import { api } from '../services/api';
import TrendChart from '../components/TrendChart';
import SentimentChart from '../components/SentimentChart';
import CategoryChart from '../components/CategoryChart';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getDashboard();
      setDashboard(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        Analyzing social media trends...
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <h3>Connection Error</h3>
        <p>Could not reach the backend server. Make sure it is running on port 5000.</p>
        <button className="btn btn-primary" onClick={loadDashboard}>Retry</button>
      </div>
    );
  }

  const { overview, top_trends, summary, insights, recommendations } = dashboard;

  const sentimentLabel = overview.avg_sentiment > 0.1
    ? 'Positive' : overview.avg_sentiment < -0.1 ? 'Negative' : 'Neutral';

  return (
    <div>
      {/* Stats row */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Trends Tracked</div>
          <div className="stat-value">{overview.total_trends}</div>
          <div className="stat-change positive">↗ Live monitoring</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Average Virality</div>
          <div className="stat-value">{overview.avg_virality}</div>
          <div className="stat-change positive">↗ Score 0-100</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Sentiment</div>
          <div className="stat-value">{sentimentLabel}</div>
          <div className={`stat-change ${overview.avg_sentiment > 0 ? 'positive' : 'negative'}`}>
            {overview.avg_sentiment > 0 ? '↗' : '↘'} {overview.avg_sentiment.toFixed(3)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Platforms</div>
          <div className="stat-value">{Object.keys(overview.platforms).length}</div>
          <div className="stat-change positive">
            {Object.entries(overview.platforms).map(([k, v]) => `${k}: ${v}`).join(', ')}
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <div className="card-title">AI Analysis Summary</div>
            <div className="card-subtitle">Powered by trend intelligence engine</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={loadDashboard}>
            ↻ Refresh
          </button>
        </div>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          {summary}
        </p>
      </div>

      {/* Charts row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Trend Virality Scores</div>
          </div>
          <TrendChart trends={top_trends} />
        </div>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Sentiment Distribution</div>
          </div>
          <SentimentChart trends={top_trends} />
        </div>
      </div>

      {/* Bottom section: trends + insights */}
      <div className="grid-3">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Top Trending Topics</div>
          </div>
          <div className="trend-list">
            {top_trends.slice(0, 8).map((trend, i) => (
              <div key={i} className="trend-item">
                <div className={`trend-rank ${i < 3 ? 'top-3' : 'regular'}`}>{i + 1}</div>
                <div className="trend-info">
                  <div className="trend-keyword">{trend.keyword}</div>
                  <div className="trend-meta">
                    <span className={`platform-${trend.platform}`}>{trend.platform}</span>
                    <span>Vol: {(trend.volume / 1000).toFixed(1)}K</span>
                    <span className={`sentiment ${trend.sentiment > 0.1 ? 'positive' : trend.sentiment < -0.1 ? 'negative' : 'neutral'}`}>
                      {trend.sentiment > 0.1 ? '↗' : trend.sentiment < -0.1 ? '↘' : '→'} {trend.sentiment.toFixed(2)}
                    </span>
                  </div>
                  <div className="virality-bar">
                    <div
                      className="virality-fill"
                      style={{
                        width: `${trend.virality_score}%`,
                        background: trend.virality_score > 70
                          ? 'var(--gradient-primary)'
                          : trend.virality_score > 40
                            ? 'var(--accent-orange)'
                            : 'var(--text-muted)',
                      }}
                    />
                  </div>
                </div>
                <div className="trend-score">
                  <div className="trend-score-value">{trend.virality_score}</div>
                  <div className="trend-score-label">Virality</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div className="card-title">Key Insights</div>
            </div>
            <div className="insights-list">
              {insights.map((insight, i) => (
                <div key={i} className="insight-item">
                  <div className={`insight-icon ${['blue', 'green', 'orange', 'blue', 'green'][i % 5]}`}>
                    {['◆', '▲', '●', '◈', '★'][i % 5]}
                  </div>
                  <span>{insight}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Recommendations</div>
            </div>
            <div className="insights-list">
              {recommendations.map((rec, i) => (
                <div key={i} className="insight-item">
                  <div className="insight-icon green">→</div>
                  <span>{rec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-header">
              <div className="card-title">Categories</div>
            </div>
            <CategoryChart categories={overview.categories} />
          </div>
        </div>
      </div>
    </div>
  );
}
