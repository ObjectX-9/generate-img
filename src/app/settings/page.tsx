'use client';

import { useState, useEffect } from 'react';
import { AppConfig } from '@/types';
import styles from './page.module.css';

interface TestResult {
  success: boolean;
  message?: string;
  error?: string;
  latency?: number;
  response?: string;
}

export default function SettingsPage() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [saved, setSaved] = useState(false);
  const [testingText, setTestingText] = useState(false);
  const [testingImage, setTestingImage] = useState(false);
  const [textResult, setTextResult] = useState<TestResult | null>(null);
  const [imageResult, setImageResult] = useState<TestResult | null>(null);

  const testConnection = async (provider: 'text' | 'image') => {
    if (!config) return;
    const isText = provider === 'text';
    const setTesting = isText ? setTestingText : setTestingImage;
    const setResult = isText ? setTextResult : setImageResult;
    const providerConfig = isText ? config.textProvider : config.imageProvider;

    setTesting(true);
    setResult(null);

    try {
      const res = await fetch('/api/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(providerConfig),
      });
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setResult({ success: false, error: err.message || '网络错误' });
    } finally {
      setTesting(false);
    }
  };

  useEffect(() => {
    fetch('/api/config').then((r) => r.json()).then((d) => {
      if (d.success) setConfig(d.config);
    });
  }, []);

  const save = async () => {
    if (!config) return;
    const res = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    const data = await res.json();
    if (data.success) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  if (!config) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
        <div className="spinner" />
      </div>
    );
  }

  const updateText = (key: string, value: string) => {
    setConfig({ ...config, textProvider: { ...config.textProvider, [key]: value } });
  };

  const updateImage = (key: string, value: any) => {
    setConfig({ ...config, imageProvider: { ...config.imageProvider, [key]: value } });
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">系统设置</h1>
          <p className="page-subtitle" style={{ margin: 0 }}>配置文本生成和图片生成的 API 服务</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {saved && <span className={styles.savedMsg}>✓ 已保存</span>}
          <button className="btn btn-primary" onClick={save}>保存配置</button>
        </div>
      </div>

      <div className={styles.settingsContainer}>
        {/* 文本生成配置 */}
        <div className="card">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>文本生成配置</h2>
              <p className={styles.sectionDesc}>用于生成小红书图文大纲</p>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>服务类型</label>
            <select className={styles.select} value={config.textProvider.type} onChange={(e) => updateText('type', e.target.value)}>
              <option value="google_gemini">Google Gemini</option>
              <option value="openai_compatible">OpenAI 兼容接口</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>API Key</label>
            <input className={styles.input} type="password" value={config.textProvider.apiKey} onChange={(e) => updateText('apiKey', e.target.value)} placeholder="输入 API Key" />
          </div>
          {config.textProvider.type === 'openai_compatible' && (
            <div className={styles.formGroup}>
              <label className={styles.label}>Base URL</label>
              <input className={styles.input} value={config.textProvider.baseUrl || ''} onChange={(e) => updateText('baseUrl', e.target.value)} placeholder="https://api.openai.com/v1" />
            </div>
          )}
          <div className={styles.formGroup}>
            <label className={styles.label}>模型</label>
            <input className={styles.input} value={config.textProvider.model} onChange={(e) => updateText('model', e.target.value)} placeholder="gemini-2.0-flash" />
          </div>
          <div className={styles.formGroup}>
            <button
              className="btn btn-secondary"
              style={{ fontSize: 14, padding: '8px 20px' }}
              onClick={() => testConnection('text')}
              disabled={testingText}
            >
              {testingText ? (
                <><span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> 测试中...</>
              ) : '🔗 测试连接'}
            </button>
            {textResult && (
              <div className={textResult.success ? styles.testSuccess : styles.testError} style={{ marginTop: 10 }}>
                <div>{textResult.success ? '✅' : '❌'} {textResult.message || textResult.error}</div>
                {textResult.latency && <div style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 4 }}>延迟: {textResult.latency}ms</div>}
                {textResult.response && <div style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 2 }}>响应: {textResult.response}</div>}
              </div>
            )}
          </div>
        </div>

        {/* 图片生成配置 */}
        <div className="card">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>图片生成配置</h2>
              <p className={styles.sectionDesc}>用于生成小红书配图</p>
            </div>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>服务类型</label>
            <select className={styles.select} value={config.imageProvider.type} onChange={(e) => updateImage('type', e.target.value)}>
              <option value="google_genai">Google Gemini 图片生成</option>
              <option value="image_api">OpenAI 兼容图片接口</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label className={styles.label}>API Key</label>
            <input className={styles.input} type="password" value={config.imageProvider.apiKey} onChange={(e) => updateImage('apiKey', e.target.value)} placeholder="输入 API Key" />
          </div>
          {config.imageProvider.type === 'image_api' && (
            <div className={styles.formGroup}>
              <label className={styles.label}>Base URL</label>
              <input className={styles.input} value={config.imageProvider.baseUrl || ''} onChange={(e) => updateImage('baseUrl', e.target.value)} placeholder="https://api.openai.com/v1" />
            </div>
          )}
          <div className={styles.formGroup}>
            <label className={styles.label}>模型</label>
            <input className={styles.input} value={config.imageProvider.model} onChange={(e) => updateImage('model', e.target.value)} />
          </div>
          <div className={styles.formGroup}>
            <div className={styles.toggle}>
              <div className={`${styles.toggleSwitch} ${config.imageProvider.highConcurrency ? styles.on : ''}`} onClick={() => updateImage('highConcurrency', !config.imageProvider.highConcurrency)} />
              <span>高并发模式（需要 API 支持）</span>
            </div>
          </div>
          <div className={styles.formGroup}>
            <button
              className="btn btn-secondary"
              style={{ fontSize: 14, padding: '8px 20px' }}
              onClick={() => testConnection('image')}
              disabled={testingImage}
            >
              {testingImage ? (
                <><span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> 测试中...</>
              ) : '🔗 测试连接'}
            </button>
            {imageResult && (
              <div className={imageResult.success ? styles.testSuccess : styles.testError} style={{ marginTop: 10 }}>
                <div>{imageResult.success ? '✅' : '❌'} {imageResult.message || imageResult.error}</div>
                {imageResult.latency && <div style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 4 }}>延迟: {imageResult.latency}ms</div>}
                {imageResult.response && <div style={{ fontSize: 12, color: 'var(--text-sub)', marginTop: 2 }}>响应: {imageResult.response}</div>}
              </div>
            )}
          </div>
        </div>
      </div>

      <footer className="global-footer">
        <div className="footer-content">
          <div className="footer-text">© 2025 RedInk Clone</div>
        </div>
      </footer>
    </div>
  );
}
