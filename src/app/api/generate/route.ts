import { NextResponse } from 'next/server';
import { getConfig } from '@/lib/config';
import { generateImage } from '@/lib/providers/image';

export async function POST(req: Request) {
  try {
    const { pages, coverUrl, fullOutline, userTopic } = await req.json();

    const config = getConfig();
    if (!config.imageProvider.apiKey) {
      return NextResponse.json(
        { success: false, error: '请先在设置中配置图片生成 API Key' },
        { status: 400 }
      );
    }

    const highConcurrency = config.imageProvider.highConcurrency ?? false;
    const results: Array<{ index: number; url?: string; error?: string }> = [];

    const generateOne = async (page: any, index: number) => {
      const prompt = buildImagePrompt(page, userTopic, fullOutline);
      try {
        const url = await generateImage(prompt, config.imageProvider);
        results.push({ index, url });
      } catch (err: any) {
        results.push({ index, error: err.message });
      }
    };

    if (highConcurrency) {
      await Promise.all(pages.map((p: any, i: number) => generateOne(p, i)));
    } else {
      for (let i = 0; i < pages.length; i++) {
        await generateOne(pages[i], i);
      }
    }

    return NextResponse.json({ success: true, images: results });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || '生成图片失败' },
      { status: 500 }
    );
  }
}

function buildImagePrompt(
  page: { title: string; content: string; description: string },
  userTopic?: string,
  fullOutline?: string
): string {
  let prompt = `生成一张小红书风格的配图。\n`;
  if (userTopic) prompt += `主题：${userTopic}\n`;
  prompt += `页面标题：${page.title}\n`;
  prompt += `页面内容：${page.content}\n`;
  if (page.description) prompt += `图片描述：${page.description}\n`;
  prompt += `\n要求：竖版3:4比例，色彩鲜明，排版精美，适合小红书发布。文字清晰可读。`;
  return prompt;
}
