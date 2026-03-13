export interface OutlinePage {
  id: string;
  title: string;
  content: string;
  description: string;
  imageUrl?: string;
}

export interface Outline {
  topic: string;
  pages: OutlinePage[];
}

export interface ProviderConfig {
  type: 'openai_compatible' | 'google_gemini' | 'google_genai' | 'image_api';
  apiKey: string;
  baseUrl?: string;
  model: string;
  highConcurrency?: boolean;
}

export interface AppConfig {
  textProvider: ProviderConfig;
  imageProvider: ProviderConfig;
}

export interface GenerationRecord {
  id: string;
  topic: string;
  outline: Outline;
  coverUrl?: string;
  pageUrls: string[];
  copywriting?: string;
  createdAt: string;
}
