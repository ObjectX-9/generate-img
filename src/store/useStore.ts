'use client';

import { create } from 'zustand';
import { OutlinePage } from '@/types';
import { v4 as uuid } from 'uuid';

interface ImageItem {
  index: number;
  url: string;
  status: 'pending' | 'generating' | 'done' | 'error' | 'retrying';
  error?: string;
}

interface AppState {
  topic: string;
  styleId: string;
  aspectRatio: string;
  // Skill-based generation
  activeSkill: {
    id: string;
    name: string;
    dirPath: string;
    promptStructure: string;
    artistId?: string;       // selected artist within the skill
    artistPrompt?: string;   // the artist's prompt modifier
  } | null;
  outline: { raw: string; pages: OutlinePage[] };
  images: ImageItem[];
  progress: { current: number; total: number; status: string };
  taskId: string | null;
  recordId: string | null;

  setTopic: (t: string) => void;
  setStyleId: (id: string) => void;
  setAspectRatio: (r: string) => void;
  setActiveSkill: (skill: AppState['activeSkill']) => void;
  setOutline: (raw: string, pages: OutlinePage[]) => void;
  updatePage: (id: string, content: string) => void;
  addPage: () => void;
  deletePage: (idx: number) => void;
  movePage: (from: number, to: number) => void;
  startGeneration: () => void;
  updateImage: (index: number, url: string) => void;
  setImageStatus: (index: number, status: ImageItem['status'], error?: string) => void;
  finishGeneration: (taskId: string) => void;
  reset: () => void;
}

export const useStore = create<AppState>((set) => ({
  topic: '',
  styleId: 'xiaohongshu',
  aspectRatio: '3:4',
  activeSkill: null,
  outline: { raw: '', pages: [] },
  images: [],
  progress: { current: 0, total: 0, status: 'idle' },
  taskId: null,
  recordId: null,

  setTopic: (topic) => set({ topic }),

  setStyleId: (styleId) => set({ styleId }),

  setAspectRatio: (aspectRatio) => set({ aspectRatio }),

  setActiveSkill: (activeSkill) => set({ activeSkill }),

  setOutline: (raw, pages) => set({ outline: { raw, pages } }),

  updatePage: (id, content) =>
    set((s) => ({
      outline: {
        ...s.outline,
        pages: s.outline.pages.map((p) =>
          p.id === id ? { ...p, content } : p
        ),
      },
    })),

  addPage: () =>
    set((s) => ({
      outline: {
        ...s.outline,
        pages: [
          ...s.outline.pages,
          { id: uuid(), title: '', content: '', description: '' },
        ],
      },
    })),

  deletePage: (idx) =>
    set((s) => ({
      outline: {
        ...s.outline,
        pages: s.outline.pages.filter((_, i) => i !== idx),
      },
    })),

  movePage: (from, to) =>
    set((s) => {
      const pages = [...s.outline.pages];
      const [moved] = pages.splice(from, 1);
      pages.splice(to, 0, moved);
      return { outline: { ...s.outline, pages } };
    }),

  startGeneration: () =>
    set((s) => ({
      progress: { current: 0, total: s.outline.pages.length, status: 'generating' },
      images: s.outline.pages.map((_, i) => ({
        index: i,
        url: '',
        status: 'pending' as const,
      })),
    })),

  updateImage: (index, url) =>
    set((s) => ({
      images: s.images.map((img) =>
        img.index === index ? { ...img, url, status: 'done' as const } : img
      ),
      progress: {
        ...s.progress,
        current: s.images.filter((img) => img.index !== index && img.status === 'done').length + 1,
      },
    })),

  setImageStatus: (index, status, error) =>
    set((s) => ({
      images: s.images.map((img) =>
        img.index === index ? { ...img, status, error } : img
      ),
    })),

  finishGeneration: (taskId) =>
    set((s) => ({
      taskId,
      progress: { ...s.progress, status: 'done' },
    })),

  reset: () =>
    set({
      topic: '',
      styleId: 'xiaohongshu',
      aspectRatio: '3:4',
      activeSkill: null,
      outline: { raw: '', pages: [] },
      images: [],
      progress: { current: 0, total: 0, status: 'idle' },
      taskId: null,
      recordId: null,
    }),
}));
