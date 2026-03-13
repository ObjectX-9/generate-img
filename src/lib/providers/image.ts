import { ProviderConfig } from '@/types';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function generateImage(
  prompt: string,
  config: ProviderConfig,
  aspectRatio?: string,
  referenceImage?: string
): Promise<string> {
  if (config.type === 'google_genai') {
    return generateWithGemini(prompt, config, referenceImage);
  }
  return generateWithOpenAICompatible(prompt, config, aspectRatio, referenceImage);
}

async function generateWithGemini(
  prompt: string,
  config: ProviderConfig,
  referenceImage?: string
): Promise<string> {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({ model: config.model });
  const inputParts: any[] = [{ text: prompt }];
  if (referenceImage) {
    const match = referenceImage.match(/^data:(.+?);base64,(.+)$/);
    if (match) {
      inputParts.unshift({ inlineData: { mimeType: match[1], data: match[2] } });
    }
  }
  const result = await model.generateContent({
    contents: [{ role: 'user', parts: inputParts }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'] as any } as any,
  });
  const resParts = result.response.candidates?.[0]?.content?.parts || [];
  for (const part of resParts) {
    if ((part as any).inlineData) {
      const { data, mimeType } = (part as any).inlineData;
      return `data:${mimeType};base64,${data}`;
    }
  }
  throw new Error('Gemini 未返回图片');
}

async function generateWithOpenAICompatible(
  prompt: string, config: ProviderConfig,
  aspectRatio?: string, referenceImage?: string
): Promise<string> {
  const baseUrl = (config.baseUrl || 'https://api.openai.com/v1').replace(/\/$/, '');

  if (referenceImage) {
    return generateEditWithOpenAI(prompt, config, baseUrl, aspectRatio, referenceImage);
  }

  const url = `${baseUrl}/images/generations`;
  console.log(`[image] POST ${url}, model=${config.model}`);
  const body: Record<string, any> = { model: config.model, prompt, size: aspectRatio || '3:4' };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.apiKey}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`图片 API 返回 ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  const item = data?.data?.[0];
  if (!item) throw new Error('图片 API 返回数据为空: ' + JSON.stringify(data).slice(0, 200));
  if (item.url) return item.url;
  if (item.b64_json) return `data:image/png;base64,${item.b64_json}`;
  throw new Error('图片 API 返回格式未知: ' + JSON.stringify(item).slice(0, 200));
}

async function generateEditWithOpenAI(
  prompt: string, config: ProviderConfig, baseUrl: string,
  aspectRatio?: string, referenceImage?: string
): Promise<string> {
  // Try /images/edits first (standard OpenAI edit endpoint)
  const url = `${baseUrl}/images/edits`;
  console.log(`[image-edit] POST ${url}, model=${config.model}`);

  // Extract base64 data from data URI
  const match = referenceImage?.match(/^data:(.+?);base64,(.+)$/);
  if (!match) throw new Error('参考图片格式无效');
  const mimeType = match[1];
  const b64Data = match[2];
  const ext = mimeType.includes('png') ? 'png' : 'jpg';

  // Convert base64 to Blob for FormData
  const binaryStr = atob(b64Data);
  const bytes = new Uint8Array(binaryStr.length);
  for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
  const blob = new Blob([bytes], { type: mimeType });

  const formData = new FormData();
  formData.append('model', config.model);
  formData.append('prompt', prompt);
  formData.append('image', blob, `input.${ext}`);
  if (aspectRatio) formData.append('size', aspectRatio);

  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}` },
    body: formData,
  });

  if (!res.ok) {
    const text = await res.text();
    // If edits endpoint not supported, fall back to generations with prompt hint
    if (res.status === 404) {
      console.log('[image-edit] /images/edits not found, falling back to generations');
      const fallbackPrompt = `Based on the reference image style, generate: ${prompt}`;
      const genUrl = `${baseUrl}/images/generations`;
      const body: Record<string, any> = { model: config.model, prompt: fallbackPrompt, size: aspectRatio || '3:4' };
      const r2 = await fetch(genUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.apiKey}` },
        body: JSON.stringify(body),
      });
      if (!r2.ok) { const t = await r2.text(); throw new Error(`图片 API 返回 ${r2.status}: ${t.slice(0, 200)}`); }
      const d2 = await r2.json();
      const item = d2?.data?.[0];
      if (!item) throw new Error('图片 API 返回空');
      if (item.url) return item.url;
      if (item.b64_json) return `data:image/png;base64,${item.b64_json}`;
      throw new Error('图片 API 返回格式未知');
    }
    throw new Error(`图片编辑 API 返回 ${res.status}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  const item = data?.data?.[0];
  if (!item) throw new Error('图片编辑 API 返回空');
  if (item.url) return item.url;
  if (item.b64_json) return `data:image/png;base64,${item.b64_json}`;
  throw new Error('图片编辑 API 返回格式未知');
}
