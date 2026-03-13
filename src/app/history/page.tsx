'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HistoryPage() {
  const router = useRouter();
  const [tab, setTab] = useState('all');

  return (
    <div className="container" style={{ maxWidth: 1200 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">我的创作</h1>
        </div>
        <button className="btn btn-primary" onClick={() => router.push('/')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          新建图文
        </button>
      </div>

      <div className="tabs-container">
        {['all', 'completed', 'draft'].map((t) => (
          <div key={t} className={`tab-item ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'all' ? '全部' : t === 'completed' ? '已完成' : '草稿箱'}
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-sub)' }}>
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ opacity: 0.5, marginBottom: 16 }}>
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
          <polyline points="3.27 6.96 12 12.01 20.73 6.96" /><line x1="12" y1="22.08" x2="12" y2="12" />
        </svg>
        <h3>暂无相关记录</h3>
        <p style={{ marginTop: 10, color: 'var(--text-placeholder)' }}>去创建一个新的作品吧</p>
      </div>

      <footer className="global-footer">
        <div className="footer-content">
          <div className="footer-text">© 2025 RedInk Clone</div>
        </div>
      </footer>
    </div>
  );
}
