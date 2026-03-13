import { NextResponse } from 'next/server';
import { getConfig } from '@/lib/config';
import { generateOutlineText } from '@/lib/providers/text';
import { v4 as uuid } from 'uuid';

export async function POST(req: Request) {
  try {
    const { topic } = await req.json();
    if (!topic) {
      return NextResponse.json({ success: false, error: '请输入主题' }, { status: 400 });
    }

    const config = getConfig();
    if (!config.textProvider.apiKey) {
      return NextResponse.json(
        { success: false, error: '请先在设置中配置文本生成 API Key' },
        { status: 400 }
      );
    }

    const result = await generateOutlineText(topic, config.textProvider);

    const pages = result.pages.map((p, i) => ({
      id: uuid(),
      ...p,
    }));

    return NextResponse.json({
      success: true,
      outline: result.raw,
      pages,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err.message || '生成大纲失败' },
      { status: 500 }
    );
  }
}
