// Server-only module — do NOT import from client components
import { AppConfig } from '@/types';

let fs: typeof import('fs');
let path: typeof import('path');

function ensureModules() {
  if (!fs) {
    // Dynamic require so Next.js doesn't bundle fs into client chunks
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    fs = require('fs');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    path = require('path');
  }
}

function getConfigPath() {
  ensureModules();
  return path.join(process.cwd(), 'config.json');
}

const defaultConfig: AppConfig = {
  textProvider: {
    type: 'google_gemini',
    apiKey: '',
    model: 'gemini-2.0-flash',
  },
  imageProvider: {
    type: 'google_genai',
    apiKey: '',
    model: 'gemini-2.0-flash-preview-image-generation',
    highConcurrency: false,
  },
};

export function getConfig(): AppConfig {
  try {
    ensureModules();
    const configPath = getConfigPath();
    if (fs.existsSync(configPath)) {
      const raw = fs.readFileSync(configPath, 'utf-8');
      return { ...defaultConfig, ...JSON.parse(raw) };
    }
  } catch (e) {
    console.error('读取配置失败:', e);
  }
  return defaultConfig;
}

export function updateConfig(config: Partial<AppConfig>): AppConfig {
  const current = getConfig();
  const merged = { ...current, ...config };
  try {
    ensureModules();
    fs.writeFileSync(getConfigPath(), JSON.stringify(merged, null, 2), 'utf-8');
  } catch (e) {
    console.error('写入配置失败:', e);
  }
  return merged;
}
