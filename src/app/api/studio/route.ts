import { NextResponse } from 'next/server';
import { getConfig } from '@/lib/config';
import { generateImage } from '@/lib/providers/image';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { prompt, aspectRatio, referenceImage } = body;

    if (!prompt?.trim()) {
      return NextResponse.json({ success: false, error: '请输入提示词' });
    }

    const config = getConfig();
    if (!config.imageProvider.apiKey) {
      return NextResponse.json({ success: false, error: '请先在设置中配置图片生成 API Key' });
    }

    const ratio = aspectRatio || '3:4';
    const fullPrompt = `${prompt.trim()}\n\nAspect ratio: ${ratio}`;

    console.log(`[studio] mode=${referenceImage ? 'img2img' : 'txt2img'}, ratio=${ratio}, prompt=${prompt.slice(0, 80)}`);

    const url = await generateImage(fullPrompt, config.imageProvider, ratio, referenceImage || undefined);

    if (!url) {
      return NextResponse.json({ success: false, error: '图片生成返回空结果' });
    }

    return NextResponse.json({ success: true, url });
  } catch (err: any) {
    console.error('[studio] error:', err?.message || err);
    return NextResponse.json({ success: false, error: err?.message || String(err) });
  }
}
