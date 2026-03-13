'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import { DESIGN_STYLES } from '@/lib/styles';
import styles from './page.module.css';

interface SkillSummary {
  id: string;
  name: string;
  description: string;
  dirPath: string;
  artistCount: number;
  hasExamples: boolean;
}

interface SkillDetail {
  id: string;
  name: string;
  description: string;
  dirPath: string;
  promptStructure: string;
  examplePrompts: string[];
  artists: Array<{
    id: string;
    name: string;
    description: string;
    promptModifier: string;
    bestFor: string;
  }>;
  exampleImages: string[];
}

export default function OutlinePage() {
  const router = useRouter();
  const store = useStore();
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);
  const draggedIdx = useRef<number | null>(null);

  // Skill state
  const [skills, setSkills] = useState<SkillSummary[]>([]);
  const [loadedSkill, setLoadedSkill] = useState<SkillDetail | null>(null);
  const [loadingSkill, setLoadingSkill] = useState(false);
  const [tab, setTab] = useState<'preset' | 'skill'>(store.activeSkill ? 'skill' : 'preset');

  const pages = store.outline.pages;

  useEffect(() => {
    // Load available skills
    fetch('/api/skills').then(r => r.json()).then(d => {
      if (d.success) setSkills(d.skills);
    });
  }, []);

  // If there's an active skill, load its detail
  useEffect(() => {
    if (store.activeSkill && !loadedSkill) {
      loadSkillDetail(store.activeSkill.dirPath);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (pages.length === 0) {
    router.push('/');
    return null;
  }

  const loadSkillDetail = async (dirPath: string) => {
    setLoadingSkill(true);
    try {
      const res = await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dirPath }),
      });
      const data = await res.json();
      if (data.success) {
        setLoadedSkill(data.skill);
        // Auto-activate skill
        store.setActiveSkill({
          id: data.skill.id,
          name: data.skill.name,
          dirPath: data.skill.dirPath,
          promptStructure: data.skill.promptStructure,
        });
        setTab('skill');
      }
    } finally {
      setLoadingSkill(false);
    }
  };

  const selectArtist = (artist: SkillDetail['artists'][0]) => {
    if (!loadedSkill) return;
    store.setActiveSkill({
      id: loadedSkill.id,
      name: loadedSkill.name,
      dirPath: loadedSkill.dirPath,
      promptStructure: loadedSkill.promptStructure,
      artistId: artist.id,
      artistPrompt: artist.promptModifier,
    });
  };

  const clearSkill = () => {
    store.setActiveSkill(null);
    setLoadedSkill(null);
    setTab('preset');
  };

  const onDragStart = (idx: number) => { draggedIdx.current = idx; };
  const onDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (draggedIdx.current !== idx) setDragOverIdx(idx);
  };
  const onDrop = (idx: number) => {
    setDragOverIdx(null);
    if (draggedIdx.current !== null && draggedIdx.current !== idx) {
      store.movePage(draggedIdx.current, idx);
    }
    draggedIdx.current = null;
  };

  return (
    <div className="container" style={{ maxWidth: '100%' }}>
      <div className="page-header" style={{ maxWidth: 1200, margin: '0 auto 30px' }}>
        <div>
          <h1 className="page-title">编辑大纲</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>
            调整页面顺序，修改文案，选择生成风格
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-secondary" onClick={() => router.back()}>上一步</button>
          <button className="btn btn-primary" onClick={() => router.push('/generate')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: 6 }}>
              <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
              <line x1="16" y1="8" x2="2" y2="22" /><line x1="17.5" y1="15" x2="9" y2="15" />
            </svg>
            开始生成图片
          </button>
        </div>
      </div>

      {/* Style / Skill selector */}
      <div className={styles.styleSection}>
        {/* Aspect ratio selector */}
        <div className={styles.ratioBar}>
          <span className={styles.ratioLabel}>📐 图片比例</span>
          {[
            { value: '3:4', label: '3:4', desc: '竖版' },
            { value: '4:3', label: '4:3', desc: '横版' },
            { value: '16:9', label: '16:9', desc: '宽屏' },
            { value: '9:16', label: '9:16', desc: '长图' },
            { value: '1:1', label: '1:1', desc: '方形' },
            { value: '21:9', label: '21:9', desc: '超宽' },
          ].map((r) => (
            <button
              key={r.value}
              className={`${styles.ratioBtn} ${store.aspectRatio === r.value ? styles.ratioBtnActive : ''}`}
              onClick={() => store.setAspectRatio(r.value)}
            >
              {r.label}<span className={styles.ratioDesc}>{r.desc}</span>
            </button>
          ))}
        </div>

        <div className={styles.tabBar}>
          <button
            className={`${styles.tabBtn} ${tab === 'preset' ? styles.tabActive : ''}`}
            onClick={() => setTab('preset')}
          >
            🎨 预设风格
          </button>
          <button
            className={`${styles.tabBtn} ${tab === 'skill' ? styles.tabActive : ''}`}
            onClick={() => setTab('skill')}
          >
            🧩 Skill 插件
            {store.activeSkill && <span className={styles.activeDot} />}
          </button>
        </div>

        {tab === 'preset' && (
          <div className={styles.styleGrid}>
            {DESIGN_STYLES.map((ds) => (
              <div
                key={ds.id}
                className={`${styles.styleCard} ${!store.activeSkill && store.styleId === ds.id ? styles.styleCardActive : ''}`}
                onClick={() => { store.setStyleId(ds.id); store.setActiveSkill(null); setLoadedSkill(null); }}
              >
                <div className={styles.stylePreview} style={{ background: ds.colorHint }} />
                <div className={styles.styleInfo}>
                  <div className={styles.styleName}><span>{ds.icon}</span> {ds.name}</div>
                  <div className={styles.styleDesc}>{ds.description}</div>
                </div>
                {!store.activeSkill && store.styleId === ds.id && <div className={styles.styleCheck}>✓</div>}
              </div>
            ))}
          </div>
        )}

        {tab === 'skill' && (
          <div className={styles.skillPanel}>
            {/* Active skill info */}
            {store.activeSkill && loadedSkill && (
              <div className={styles.activeSkillBanner}>
                <div className={styles.activeSkillInfo}>
                  <span className={styles.skillBadge}>🧩 已激活</span>
                  <span className={styles.activeSkillName}>{loadedSkill.name}</span>
                  {store.activeSkill.artistId && (
                    <span className={styles.artistBadge}>
                      🎨 {loadedSkill.artists.find(a => a.id === store.activeSkill?.artistId)?.name}
                    </span>
                  )}
                </div>
                <button className={styles.clearBtn} onClick={clearSkill}>取消使用</button>
              </div>
            )}

            {/* Skill list */}
            {skills.length === 0 && !loadedSkill && (
              <div className={styles.emptySkill}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>🧩</div>
                <div>未找到 Skill 插件</div>
                <div className={styles.emptyHint}>
                  将 Skill 放入 <code>.kiro/skills/</code> 或 <code>.kode/skills/</code> 目录
                </div>
              </div>
            )}

            {skills.length > 0 && !loadedSkill && (
              <div className={styles.skillList}>
                {skills.map(sk => (
                  <div key={sk.id} className={styles.skillItem} onClick={() => loadSkillDetail(sk.dirPath)}>
                    <div className={styles.skillItemIcon}>🧩</div>
                    <div className={styles.skillItemInfo}>
                      <div className={styles.skillItemName}>{sk.name}</div>
                      <div className={styles.skillItemDesc}>{sk.description.slice(0, 80)}...</div>
                      <div className={styles.skillItemMeta}>
                        {sk.artistCount > 0 && <span>🎨 {sk.artistCount} 位艺术家风格</span>}
                        {sk.hasExamples && <span>🖼️ 示例图片</span>}
                      </div>
                    </div>
                    {loadingSkill ? <div className="spinner" style={{ width: 20, height: 20 }} /> : <span className={styles.skillArrow}>→</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Loaded skill detail: artist picker */}
            {loadedSkill && (
              <div>
                {/* Example images */}
                {loadedSkill.exampleImages.length > 0 && (
                  <div className={styles.exampleSection}>
                    <div className={styles.exampleTitle}>示例作品</div>
                    <div className={styles.exampleGrid}>
                      {loadedSkill.exampleImages.map(img => (
                        <div key={img} className={styles.exampleThumb}>
                          <img
                            src={`/api/skills/image?dir=${encodeURIComponent(loadedSkill.dirPath)}&file=${encodeURIComponent(img)}`}
                            alt={img}
                            loading="lazy"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Artist selector */}
                {loadedSkill.artists.length > 0 && (
                  <div className={styles.artistSection}>
                    <div className={styles.artistTitle}>
                      选择艺术家风格 <span className={styles.artistHint}>（可选，不选则使用通用风格）</span>
                    </div>
                    <div className={styles.artistGrid}>
                      {loadedSkill.artists.map(artist => (
                        <div
                          key={artist.id}
                          className={`${styles.artistCard} ${store.activeSkill?.artistId === artist.id ? styles.artistCardActive : ''}`}
                          onClick={() => selectArtist(artist)}
                        >
                          <div className={styles.artistName}>{artist.name}</div>
                          <div className={styles.artistDesc}>{artist.description}</div>
                          {artist.bestFor && <div className={styles.artistBestFor}>适合: {artist.bestFor}</div>}
                          {store.activeSkill?.artistId === artist.id && <div className={styles.styleCheck}>✓</div>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={styles.outlineGrid}>
        {pages.map((page, idx) => (
          <div
            key={page.id}
            className={`${styles.outlineCard} ${dragOverIdx === idx ? styles.draggingOver : ''}`}
            draggable
            onDragStart={() => onDragStart(idx)}
            onDragOver={(e) => onDragOver(e, idx)}
            onDrop={() => onDrop(idx)}
          >
            <div className={styles.cardTopBar}>
              <div className={styles.pageInfo}>
                <span className={styles.pageNumber}>P{idx + 1}</span>
                <span className={`${styles.pageType} ${idx === 0 ? styles.cover : styles.content}`}>
                  {idx === 0 ? '封面' : '内容'}
                </span>
              </div>
              <div className={styles.cardControls}>
                <div className={styles.dragHandle} title="拖拽排序">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#999" strokeWidth="2">
                    <circle cx="9" cy="5" r="1" /><circle cx="9" cy="12" r="1" /><circle cx="9" cy="19" r="1" />
                    <circle cx="15" cy="5" r="1" /><circle cx="15" cy="12" r="1" /><circle cx="15" cy="19" r="1" />
                  </svg>
                </div>
                <button className={styles.iconBtn} onClick={() => store.deletePage(idx)} title="删除">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            <textarea
              className={styles.textareaPaper}
              value={page.content}
              onChange={(e) => store.updatePage(page.id, e.target.value)}
              placeholder="在此输入文案..."
            />
            <div className={styles.wordCount}>{page.content.length} 字</div>
          </div>
        ))}

        <div className={styles.addCard} onClick={() => store.addPage()}>
          <div className={styles.addContent}>
            <div className={styles.addIcon}>+</div>
            <span>添加页面</span>
          </div>
        </div>
      </div>
    </div>
  );
}
