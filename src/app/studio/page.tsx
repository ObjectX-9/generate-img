'use client';

import { useState, useRef, useCallback } from 'react';
import styles from './page.module.css';

type Mode = 'txt2img' | 'img2img';
interface HistoryItem { url: string; prompt: string; mode: Mode; }

function downloadImg(url: string, name: string) {
  const a = document.createElement('a');
  a.download = name;
  if (url.startsWith('data:')) { a.href = url; a.click(); }
  else { fetch(url).then(r => r.blob()).then(b => { a.href = URL.createObjectURL(b); a.click(); }); }
}

export default function StudioPage() {
  const [mode, setMode] = useState<Mode>('txt2img');
  const [prompt, setPrompt] = useState('');
  const [ratio, setRatio] = useState('3:4');
  const [refImage, setRefImage] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => { setRefImage(reader.result as string); setMode('img2img'); };
    reader.readAsDataURL(file);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const body: Record<string, any> = { prompt: prompt.trim(), aspectRatio: ratio };
      if (mode === 'img2img' && refImage) body.referenceImage = refImage;
      const res = await fetch('/api/studio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success && data.url) {
        setResult(data.url);
        setHistory(prev => [{ url: data.url, prompt: prompt.trim(), mode }, ...prev].slice(0, 20));
      } else {
        setError(data.error || '生成失败');
      }
    } catch (e: any) { setError(e.message || '网络错误'); }
    finally { setLoading(false); }
  };

  const ratios = [
    { v: '3:4', l: '3:4 竖版' }, { v: '4:3', l: '4:3 横版' },
    { v: '16:9', l: '16:9 宽屏' }, { v: '9:16', l: '9:16 长图' },
    { v: '1:1', l: '1:1 方形' },
  ];

  return (
    <div className="container" style={{ maxWidth: 1400 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">创意工坊</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>文生图 · 图生图，自由创作</p>
        </div>
      </div>
      <div className={styles.layout}>
        <div className={styles.panel}>
          <div className={styles.tabBar}>
            <button className={`${styles.tabBtn} ${mode === 'txt2img' ? styles.tabActive : ''}`} onClick={() => setMode('txt2img')}>✨ 文生图</button>
            <button className={`${styles.tabBtn} ${mode === 'img2img' ? styles.tabActive : ''}`} onClick={() => setMode('img2img')}>🖼️ 图生图</button>
          </div>

          <div>
            <label className={styles.fieldLabel}>提示词 Prompt</label>
            <textarea className={styles.promptArea} value={prompt} onChange={e => setPrompt(e.target.value)}
              placeholder={mode === 'txt2img' ? '描述你想生成的图片...\n例如：一只橘猫坐在窗台上，窗外是雨天的城市' : '描述你想要的变化...\n例如：将风格改为水彩画，增加暖色调'}
              onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) generate(); }}
            />
          </div>

          {mode === 'img2img' && (
            <div>
              <label className={styles.fieldLabel}>参考图片</label>
              <div className={`${styles.uploadZone} ${refImage ? styles.uploadZoneActive : ''}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={e => e.preventDefault()} onDrop={onDrop}>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={e => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }} />
                {refImage ? (<>
                  <img src={refImage} alt="参考图" className={styles.previewThumb} />
                  <button className={styles.clearImgBtn} onClick={e => { e.stopPropagation(); setRefImage(null); }}>✕</button>
                </>) : (<>
                  <div className={styles.uploadIcon}>📁</div>
                  <div>点击上传或拖拽图片到此处</div>
                  <div className={styles.uploadHint}>支持 PNG / JPG / WebP</div>
                </>)}
              </div>
            </div>
          )}

          <div>
            <label className={styles.fieldLabel}>图片比例</label>
            <div className={styles.ratioRow}>
              {ratios.map(r => (
                <button key={r.v} className={`${styles.ratioChip} ${ratio === r.v ? styles.ratioChipActive : ''}`} onClick={() => setRatio(r.v)}>{r.l}</button>
              ))}
            </div>
          </div>

          <button className={styles.genBtn} disabled={loading || !prompt.trim() || (mode === 'img2img' && !refImage)} onClick={generate}>
            {loading ? <><div className="spinner" style={{ width: 18, height: 18 }} /> 生成中...</> : <>{mode === 'txt2img' ? '✨ 生成图片' : '🖼️ 以图生图'}</>}
          </button>
        </div>

        <div className={styles.resultArea}>
          {loading && !result && (
            <div className={styles.emptyResult}>
              <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto 16px' }} />
              <div className={styles.emptyText}>正在生成，请稍候...</div>
            </div>
          )}
          {error && <div className={styles.resultError}>{error}</div>}
          {result && (<>
            <img src={result} alt="生成结果" className={styles.resultImg} />
            <div className={styles.resultActions}>
              <button className={styles.actionBtn} onClick={() => downloadImg(result, `studio-${Date.now()}.png`)}>
                📥 下载图片
              </button>
              <button className={styles.actionBtn} onClick={() => { setRefImage(result); setMode('img2img'); }}>
                🔄 以此图继续生成
              </button>
              <button className={styles.actionBtn} onClick={() => { setResult(null); setError(''); }}>
                🗑️ 清除
              </button>
            </div>
          </>)}
          {!loading && !result && !error && (
            <div className={styles.emptyResult}>
              <div className={styles.emptyIcon}>{mode === 'txt2img' ? '✨' : '🖼️'}</div>
              <div className={styles.emptyText}>{mode === 'txt2img' ? '输入提示词，开始创作' : '上传参考图 + 提示词，开始创作'}</div>
            </div>
          )}
          {history.length > 0 && (
            <div className={styles.historySection}>
              <div className={styles.historyTitle}>生成历史</div>
              <div className={styles.historyGrid}>
                {history.map((h, i) => (
                  <div key={i} className={styles.historyItem} onClick={() => setResult(h.url)} title={h.prompt}>
                    <img src={h.url} alt={h.prompt.slice(0, 20)} loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
