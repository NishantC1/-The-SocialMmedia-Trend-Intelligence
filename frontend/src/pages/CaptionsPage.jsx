import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function CaptionsPage() {
  const [keyword, setKeyword] = useState('');
  const [platform, setPlatform] = useState('twitter');
  const [tone, setTone] = useState('professional');
  const [count, setCount] = useState(3);
  const [context, setContext] = useState('');
  const [captions, setCaptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [platforms, setPlatforms] = useState({});
  const [tones, setTones] = useState({});

  // Load quick-pick trends
  const [topTrends, setTopTrends] = useState([]);

  useEffect(() => {
    api.getPlatforms().then(d => setPlatforms(d.platforms || {})).catch(() => {});
    api.getTones().then(d => setTones(d.tones || {})).catch(() => {});
    api.getTopTrends(8).then(d => setTopTrends(d.trends || [])).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!keyword.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.generateCaptions(keyword.trim(), platform, tone, count, context);
      setCaptions(result.captions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text).catch(() => {});
  };

  return (
    <div>
      <div className="grid-3">
        {/* Generator form */}
        <div>
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header">
              <div>
                <div className="card-title">Caption Generator</div>
                <div className="card-subtitle">AI-powered ad copy from viral trends</div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Trend Keyword / Topic</label>
              <input
                className="form-input"
                type="text"
                placeholder="e.g., AI Agents, No-Code Automation..."
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleGenerate()}
              />
            </div>

            {topTrends.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', width: '100%', marginBottom: 4 }}>Quick pick:</span>
                {topTrends.slice(0, 6).map((t, i) => (
                  <button
                    key={i}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: 11 }}
                    onClick={() => setKeyword(t.keyword)}
                  >
                    {t.keyword}
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Platform</label>
                <select className="form-select" value={platform} onChange={e => setPlatform(e.target.value)}>
                  {Object.keys(platforms).length > 0
                    ? Object.entries(platforms).map(([key, limit]) => (
                        <option key={key} value={key}>{key.charAt(0).toUpperCase() + key.slice(1)} ({limit} chars)</option>
                      ))
                    : ['twitter', 'instagram', 'linkedin', 'tiktok', 'facebook', 'threads'].map(p => (
                        <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                      ))
                  }
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tone</label>
                <select className="form-select" value={tone} onChange={e => setTone(e.target.value)}>
                  {Object.keys(tones).length > 0
                    ? Object.keys(tones).map(t => (
                        <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                      ))
                    : ['professional', 'casual', 'witty', 'urgent', 'educational', 'inspirational'].map(t => (
                        <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                      ))
                  }
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Count ({count} captions)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={count}
                onChange={e => setCount(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-blue)' }}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Additional Context (optional)</label>
              <textarea
                className="form-textarea"
                placeholder="Add any brand voice, product details, or campaign context..."
                value={context}
                onChange={e => setContext(e.target.value)}
              />
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleGenerate}
              disabled={loading || !keyword.trim()}
            >
              {loading ? (
                <><span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></span> Generating...</>
              ) : (
                '✦ Generate Captions'
              )}
            </button>

            {error && (
              <div style={{ marginTop: 12, padding: 12, background: 'rgba(239,68,68,0.1)', borderRadius: 8, fontSize: 13, color: 'var(--accent-red)' }}>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div>
          {captions.length > 0 ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 16, fontWeight: 600 }}>Generated Captions</h3>
                <span className="badge badge-blue">{captions.length} results</span>
              </div>
              {captions.map((cap, i) => (
                <div key={i} className="caption-card">
                  <div className="caption-text">{cap.text}</div>
                  <div className="caption-meta">
                    <div className="caption-tags">
                      {(cap.hashtags || []).map((tag, j) => (
                        <span key={j} className="caption-tag">#{tag}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {cap.cta && <span className="caption-cta">{cap.cta}</span>}
                      <span className="caption-chars">{cap.char_count} chars</span>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: 11, padding: '4px 8px' }}
                        onClick={() => handleCopy(cap.text)}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>Caption Studio</h3>
              <p>Enter a trending topic and choose your platform and tone to generate AI-powered ad copy.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
