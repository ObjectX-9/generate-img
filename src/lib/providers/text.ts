import { ProviderConfig } from '@/types';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

const OUTLINE_SYSTEM_PROMPT = `你是一个小红书内容创作专家。用户会给你一个主题，你需要生成一个小红书图文大纲。

要求：
1. 生成 6-10 页内容
2. 第一页是封面，包含吸引人的标题
3. 每页包含 title（标题）、content（正文内容，50-100字）、description（图片描述，用于AI生图）
4. 内容要符合小红书风格：实用、有趣、有干货

请以 JSON 格式返回，格式如下：
{
  "pages": [
    { "title": "封面标题", "content": "封面文案", "description": "封面图片描述" },
    { "title": "第一页标题", "content": "内容...", "description": "图片描述..." }
  ]
}

只返回 JSON，不要其他内容。`;

export async function generateOutlineText(
  topic: string,
  config: ProviderConfig
): Promise<{ raw: string; pages: Array<{ title: string; content: string; description: string }> }> {
  if (config.type === 'google_gemini') {
    return generateWithGemini(topic, config);
  }
  return generateWithOpenAI(topic, config);
}

async function generateWithOpenAI(topic: string, config: ProviderConfig) {
  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseUrl || 'https://api.openai.com/v1',
  });

  const res = await client.chat.completions.create({
    model: config.model,
    messages: [
      { role: 'system', content: OUTLINE_SYSTEM_PROMPT },
      { role: 'user', content: `主题：${topic}` },
    ],
    temperature: 0.8,
  });

  const raw = res.choices[0]?.message?.content || '';
  return parseOutline(raw);
}

async function generateWithGemini(topic: string, config: ProviderConfig) {
  const genAI = new GoogleGenerativeAI(config.apiKey);
  const model = genAI.getGenerativeModel({ model: config.model });

  const result = await model.generateContent([
    OUTLINE_SYSTEM_PROMPT,
    `主题：${topic}`,
  ]);

  const raw = result.response.text();
  return parseOutline(raw);
}

function parseOutline(raw: string) {
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('无法解析大纲 JSON');

  const parsed = JSON.parse(jsonMatch[0]);
  const pages = (parsed.pages || []).map((p: any, i: number) => ({
    title: p.title || `第${i + 1}页`,
    content: p.content || '',
    description: p.description || '',
  }));

  return { raw, pages };
}
