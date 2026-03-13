'use client';

import { useRef, useState, useCallback } from 'react';
import styles from './ComposerInput.module.css';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onGenerate: () => void;
  loading: boolean;
}

export default function ComposerInput({ value, onChange, onGenerate, loading }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [images, setImages] = useState<{ file: File; preview: string }[]>([]);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(44, Math.min(el.scrollHeight, 200)) + 'px';
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages = files.slice(0, 5 - images.length).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages]);
    e.target.value = '';
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onGenerate();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.inputWrapper}>
        <div className={styles.searchIcon}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="#999" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => { onChange(e.target.value); adjustHeight(); }}
          onKeyDown={handleKeyDown}
          className={styles.textarea}
          placeholder="输入主题，例如：秋季显白美甲..."
          disabled={loading}
          rows={1}
        />
      </div>

      {images.length > 0 && (
        <div className={styles.imagesPreview}>
          {images.map((img, idx) => (
            <div key={idx} className={styles.imageItem}>
              <img src={img.preview} alt={`图片 ${idx + 1}`} />
              <button className={styles.removeBtn} onClick={() => removeImage(idx)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          ))}
          <div className={styles.uploadHint}>这些图片将用于生成封面和内容参考</div>
        </div>
      )}

      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <label className={`${styles.toolBtn} ${images.length > 0 ? styles.active : ''}`}>
            <input type="file" accept="image/*" multiple onChange={handleImageUpload} disabled={loading} style={{ display: 'none' }} />
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" />
            </svg>
            {images.length > 0 && <span className={styles.badge}>{images.length}</span>}
          </label>
        </div>
        <button
          className="btn btn-primary"
          style={{ borderRadius: 100, padding: '10px 24px', fontSize: 15 }}
          onClick={onGenerate}
          disabled={!value.trim() || loading}
        >
          {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : '生成大纲'}
        </button>
      </div>
    </div>
  );
}
