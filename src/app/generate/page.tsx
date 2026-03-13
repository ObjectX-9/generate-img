'use client';

import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { DESIGN_STYLES } from '@/lib/styles';
import styles from './page.module.css';

async function generateOneImage(
  page: any, index: number, userTopic: string,
  fullOutline: string, styleId: string, skill: any, aspectRatio: string
) {
  const res = await fetch('/api/generate-one', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ page, index, userTopic, fullOutline, styleId, skill, aspectRatio }),
  });
  return res.json();
}

export default function GeneratePage() {
  const router = useRouter();
  const store = useStore();
  const [error, setError] = useState('');
  const started = useRef(false);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const pages = store.outline.pages;
  const images = store.images;
  const progress = store.progress;
  const currentStyle = DESIGN_STYLES.find((s) => s.id === store.styleId) || DESIGN_STYLES[0];
  const cssAR = store.aspectRatio.replace(':', '/');
  const modeLabel = store.activeSkill
    ? `🧩 ${store.activeSkill.name}${store.activeSkill.artistId ? ' · ' + store.activeSkill.artistId : ''}`
    : `${currentStyle.icon} ${currentStyle.name}`;
  const doneCount = useMemo(() => images.filter((img) => img.status === 'done').length, [images]);
  const progressPct = useMemo(() => progress.total === 0 ? 0 : (doneCount / progress.total) * 100, [doneCount, progress.total]);
  const hasFailedImages = useMemo(() => images.some((img) => img.status === 'error'), [images]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (pages.length === 0) { router.push('/'); return; }
    store.startGeneration();
    (async () => {
      for (let i = 0; i < pages.length; i++) {
        store.setImageStatus(i, 'generating');
        try {
          const d = await generateOneImage(pages[i], i, store.topic, store.outline.raw, store.styleId, store.activeSkill, store.aspectRatio);
          if (d.success && d.url) store.updateImage(i, d.url);
          else store.setImageStatus(i, 'error', d.error || '生成失败');
        } catch (e: any) { store.setImageStatus(i, 'error', e.message || '网络错误'); }
      }
      store.finishGeneration('local');
    })().catch((e) => setError(e.message || '生成失败'));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const retryImage = async (idx: number) => {
    store.setImageStatus(idx, 'generating');
    try {
      const d = await generateOneImage(pages[idx], idx, store.topic, store.outline.raw, store.styleId, store.activeSkill, store.aspectRatio);
      if (d.success && d.url) store.updateImage(idx, d.url);
      else store.setImageStatus(idx, 'error', d.error || '重试失败');
    } catch (e: any) { store.setImageStatus(idx, 'error', e.message || '网络错误'); }
  };

  const statusLabel = (s: string) => ({ generating: '生成中', done: '已完成', error: '失败', retrying: '重试中', pending: '等待中' }[s] || '等待中');

  const doDownload = useCallback((url: string, idx: number) => {
    const fname = (store.topic || 'image') + '-page' + (idx + 1) + '.png';
    const a = document.createElement('a');
    a.download = fname;
    if (url.startsWith('data:')) { a.href = url; a.click(); }
    else { fetch(url).then(r => r.blob()).then(b => { a.href = URL.createObjectURL(b); a.click(); URL.revokeObjectURL(a.href); }); }
  }, [store.topic]);

  const downloadAll = useCallback(() => {
    images.forEach((img) => { if (img.status === 'done' && img.url) doDownload(img.url, img.index); });
  }, [images, doDownload]);

  // Lightbox keyboard nav
  useEffect(() => {
    if (previewIdx === null) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewIdx(null);
      if (e.key === 'ArrowLeft') setPreviewIdx(p => { if (p === null || p <= 0) return p; for (let i = p - 1; i >= 0; i--) { if (images[i]?.status === 'done') return i; } return p; });
      if (e.key === 'ArrowRight') setPreviewIdx(p => { if (p === null) return p; for (let i = p + 1; i < images.length; i++) { if (images[i]?.status === 'done') return i; } return p; });
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [previewIdx, images]);

  const pvImg = previewIdx !== null ? images[previewIdx] : null;
  const hasPrev = previewIdx !== null && images.slice(0, previewIdx).some(i => i.status === 'done');
  const hasNext = previewIdx !== null && images.slice(previewIdx + 1).some(i => i.status === 'done');
  const goPrev = () => { if (previewIdx === null) return; for (let i = previewIdx - 1; i >= 0; i--) { if (images[i]?.status === 'done') { setPreviewIdx(i); return; } } };
  const goNext = () => { if (previewIdx === null) return; for (let i = previewIdx + 1; i < images.length; i++) { if (images[i]?.status === 'done') { setPreviewIdx(i); return; } } };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">生成结果</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>
            {progress.status === 'generating' ? `正在生成第 ${doneCount + 1} / ${progress.total} 页` : hasFailedImages ? '部分图片生成失败，可点击重试' : `全部 ${progress.total} 张图片生成完成`}
            {' · '}<span style={{ color: 'var(--primary)' }}>{modeLabel}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {doneCount > 0 && <button className="btn btn-primary" onClick={downloadAll}>全部下载 ({doneCount})</button>}
          <button className="btn btn-secondary" onClick={() => router.push('/outline')}>返回大纲</button>
        </div>
      </div>

      <div className="card">
        <div style={{ marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 600 }}>生成进度</span>
          <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{Math.round(progressPct)}%</span>
        </div>
        <div className="progress-container"><div className="progress-bar" style={{ width: `${progressPct}%` }} /></div>
        {error && <div className="error-msg">{error}</div>}

        <div className="grid-cols-4" style={{ marginTop: 40 }}>
          {images.map((image) => (
            <div key={image.index} className="image-card">
              {image.url && image.status === 'done' ? (
                <div className={styles.imagePreview} style={{ aspectRatio: cssAR }}>
                  <img src={image.url} alt={`P${image.index + 1}`} onClick={() => setPreviewIdx(image.index)} style={{ cursor: 'pointer' }} />
                  <div className={styles.imageOverlay}>
                    <button className={styles.overlayBtn} onClick={() => setPreviewIdx(image.index)}>预览</button>
                    <button className={styles.overlayBtn} onClick={() => doDownload(image.url, image.index)}>下载</button>
                    <button className={styles.overlayBtn} onClick={() => retryImage(image.index)}>重试</button>
                  </div>
                </div>
              ) : image.status === 'generating' || image.status === 'retrying' ? (
                <div className={styles.placeholder} style={{ aspectRatio: cssAR }}>
                  <div className="spinner" />
                  <div className={styles.statusText}>{image.status === 'retrying' ? '重试中...' : '生成中...'}</div>
                </div>
              ) : image.status === 'error' ? (
                <div className={`${styles.placeholder} ${styles.error}`} style={{ aspectRatio: cssAR }}>
                  <div className={styles.errorIcon}>!</div>
                  <div className={styles.statusText}>生成失败</div>
                  {image.error && <div style={{ fontSize: 11, color: '#999', padding: '0 12px', textAlign: 'center', wordBreak: 'break-all' }}>{image.error}</div>}
                  <button className={styles.retryBtn} onClick={() => retryImage(image.index)}>点击重试</button>
                </div>
              ) : (
                <div className={styles.placeholder} style={{ aspectRatio: cssAR }}>
                  <div className={styles.statusText}>等待中</div>
                </div>
              )}
              <div className={styles.imageFooter}>
                <span className={styles.pageLabel}>Page {image.index + 1}</span>
                <span className={`${styles.statusBadge} ${styles[image.status]}`}>{statusLabel(image.status)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {pvImg && pvImg.url && (
        <div className={styles.lightbox} onClick={() => setPreviewIdx(null)}>
          <div className={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <img src={pvImg.url} alt={`P${pvImg.index + 1}`} className={styles.lightboxImg} />
            <div className={styles.lightboxToolbar}>
              <span className={styles.lightboxLabel}>Page {pvImg.index + 1} / {images.length}</span>
              <div className={styles.lightboxActions}>
                <button className={styles.lightboxBtn} disabled={!hasPrev} onClick={goPrev}>← 上一张</button>
                <button className={styles.lightboxBtn} onClick={() => doDownload(pvImg.url, pvImg.index)}>下载</button>
                <button className={styles.lightboxBtn} disabled={!hasNext} onClick={goNext}>下一张 →</button>
              </div>
            </div>
          </div>
          <button className={styles.lightboxClose} onClick={() => setPreviewIdx(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
