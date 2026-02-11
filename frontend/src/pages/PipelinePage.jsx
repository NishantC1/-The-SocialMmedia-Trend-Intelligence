import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

export default function PipelinePage() {
  const [status, setStatus] = useState(null);
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Pipeline config
  const [industry, setIndustry] = useState('SaaS');
  const [platform, setPlatform] = useState('twitter');
  const [tone, setTone] = useState('professional');

  const loadStatus = useCallback(async () => {
    try {
      const [s, h] = await Promise.all([
        api.getPipelineStatus(),
        api.getPipelineHistory(),
      ]);
      setStatus(s);
      setHistory(h.history || []);
    } catch (err) {
      // ignore on initial load
    }
  }, []);

  useEffect(() => { loadStatus(); }, [loadStatus]);

  const runPipeline = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.runPipeline(industry, platform, tone);
      setResult(data);
      await loadStatus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const runCollectionOnly = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.runCollection();
      setResult({ collection: data });
      await loadStatus();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Pipeline Status */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Pipeline Control</div>
            <div className="card-subtitle">Automated data collection, analysis, and caption generation</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={loadStatus}>↻ Refresh Status</button>
        </div>

        {status && (
          <div className="pipeline-indicators" style={{ marginBottom: 20 }}>
            <div className="pipeline-indicator">
              <span className={`indicator-dot ${status.twitter_live ? 'active' : 'inactive'}`}></span>
              Twitter API {status.twitter_live ? '(Live)' : '(Demo)'}
            </div>
            <div className="pipeline-indicator">
              <span className={`indicator-dot ${status.reddit_live ? 'active' : 'inactive'}`}></span>
              Reddit API {status.reddit_live ? '(Live)' : '(Demo)'}
            </div>
            <div className="pipeline-indicator">
              <span className={`indicator-dot ${status.openai_configured ? 'active' : 'inactive'}`}></span>
              OpenAI {status.openai_configured ? '(Active)' : '(Fallback)'}
            </div>
            <div className="pipeline-indicator">
              <span className={`indicator-dot ${status.last_run ? 'active' : 'inactive'}`}></span>
              Last run: {status.last_run ? new Date(status.last_run).toLocaleString() : 'Never'}
            </div>
          </div>
        )}

        {/* Config */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Industry</label>
            <select className="form-select" value={industry} onChange={e => setIndustry(e.target.value)}>
              <option value="SaaS">SaaS</option>
              <option value="FinTech">FinTech</option>
              <option value="HealthTech">HealthTech</option>
              <option value="EdTech">EdTech</option>
              <option value="E-Commerce">E-Commerce</option>
              <option value="AI/ML">AI/ML</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Caption Platform</label>
            <select className="form-select" value={platform} onChange={e => setPlatform(e.target.value)}>
              <option value="twitter">Twitter</option>
              <option value="linkedin">LinkedIn</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Caption Tone</label>
            <select className="form-select" value={tone} onChange={e => setTone(e.target.value)}>
              <option value="professional">Professional</option>
              <option value="casual">Casual</option>
              <option value="witty">Witty</option>
              <option value="urgent">Urgent</option>
              <option value="educational">Educational</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-primary" onClick={runPipeline} disabled={loading}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Running...</> : '⚡ Run Full Pipeline'}
          </button>
          <button className="btn btn-secondary" onClick={runCollectionOnly} disabled={loading}>
            Collect Data Only
          </button>
        </div>

        {error && (
          <div style={{ marginTop: 12, padding: 12, background: 'rgba(239,68,68,0.1)', borderRadius: 8, fontSize: 13, color: 'var(--accent-red)' }}>
            {error}
          </div>
        )}
      </div>

      <div className="grid-2">
        {/* Results */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Pipeline Output</div>
          </div>
          {result ? (
            <div>
              {result.analysis && (
                <div style={{ marginBottom: 20 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: 'var(--accent-blue-light)' }}>Analysis</h4>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>
                    {result.analysis.summary}
                  </p>
                  {result.analysis.insights && (
                    <div className="insights-list">
                      {result.analysis.insights.map((ins, i) => (
                        <div key={i} className="insight-item">
                          <div className="insight-icon blue">◆</div>
                          <span>{ins}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {result.captions && Object.keys(result.captions).length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: 'var(--accent-green)' }}>Generated Captions</h4>
                  {Object.entries(result.captions).map(([kw, caps]) => (
                    <div key={kw} style={{ marginBottom: 16 }}>
                      <div className="badge badge-purple" style={{ marginBottom: 8 }}>{kw}</div>
                      {caps.map((c, i) => (
                        <div key={i} className="caption-card">
                          <div className="caption-text">{c.text}</div>
                          <div className="caption-tags">
                            {(c.hashtags || []).map((tag, j) => (
                              <span key={j} className="caption-tag">#{tag}</span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {result.collection && (
                <div>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: 'var(--accent-orange)' }}>Collection Results</h4>
                  <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                    Collected {result.collection.count} data points from social media sources.
                  </p>
                </div>
              )}

              {result.saas_insights && (
                <div style={{ marginTop: 20 }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8, color: 'var(--accent-purple)' }}>SaaS Insights</h4>
                  <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr', marginBottom: 0 }}>
                    <div className="stat-card">
                      <div className="stat-label">SaaS Trends</div>
                      <div className="stat-value" style={{ fontSize: 20 }}>{result.saas_insights.total_saas_trends}</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-label">Avg Sentiment</div>
                      <div className="stat-value" style={{ fontSize: 20 }}>{result.saas_insights.saas_sentiment?.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No Output Yet</h3>
              <p>Run the pipeline to collect trends, analyze data, and generate captions.</p>
            </div>
          )}
        </div>

        {/* History */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Run History</div>
          </div>
          {history.length > 0 ? (
            <div className="trend-list">
              {history.slice(0, 15).map((entry, i) => (
                <div key={i} className="trend-item">
                  <div className={`trend-rank ${i < 3 ? 'top-3' : 'regular'}`}>{i + 1}</div>
                  <div className="trend-info">
                    <div className="trend-keyword">{entry.top_trend || 'Collection run'}</div>
                    <div className="trend-meta">
                      <span>{entry.trend_count} trends</span>
                      <span>{new Date(entry.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <p>No pipeline runs yet. Execute the pipeline to see history.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
