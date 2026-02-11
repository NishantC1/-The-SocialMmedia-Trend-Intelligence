import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import TrendsPage from './pages/TrendsPage';
import CaptionsPage from './pages/CaptionsPage';
import PipelinePage from './pages/PipelinePage';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'trends', label: 'Trends', icon: '↗' },
  { id: 'captions', label: 'Caption Studio', icon: '✎' },
  { id: 'pipeline', label: 'Pipeline', icon: '⚡' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'trends': return <TrendsPage />;
      case 'captions': return <CaptionsPage />;
      case 'pipeline': return <PipelinePage />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo">
            <div className="logo-icon">TI</div>
            <div>
              <h1>TrendIntel</h1>
              <div className="logo-subtitle">Social Media Intelligence</div>
            </div>
          </div>
          <div className="header-actions">
            <div className="header-status">
              <span className="status-dot"></span>
              <span>AI-Powered Analysis</span>
            </div>
          </div>
        </div>
      </header>

      <main className="main-content">
        <nav className="nav-tabs">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
        {renderPage()}
      </main>
    </div>
  );
}
