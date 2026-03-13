'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import ComposerInput from '@/components/ComposerInput';
import styles from './page.module.css';

export default function HomePage() {
  const router = useRouter();
  const store = useStore();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim() }),
      });
      const data = await res.json();

      if (data.success) {
        store.setTopic(topic.trim());
        store.setOutline(data.outline || '', data.pages);
        router.push('/outline');
      } else {
        setError(data.error || '生成大纲失败');
      }
    } catch (err: any) {
      setError(err.message || '网络错误，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`container ${styles.homeContainer}`}>
      <div className={styles.heroSection}>
        <div className={styles.heroContent}>
          <div className={styles.brandPill}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
            </svg>
            AI 驱动的红墨创作助手
          </div>
          <div className={styles.slogan}>让传播不再需要门槛，让创作从未如此简单</div>
          <h1 className="page-title" style={{ textAlign: 'center' }}>灵感一触即发</h1>
          <p className="page-subtitle">输入你的创意主题，让 AI 帮你生成爆款标题、正文和封面图</p>
        </div>
        <ComposerInput value={topic} onChange={setTopic} onGenerate={handleGenerate} loading={loading} />
      </div>

      {error && (
        <div className="error-toast">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </div>
      )}

      <div className={styles.pageFooter}>
        <div className="footer-text">© 2025 RedInk Clone</div>
      </div>
    </div>
  );
}
