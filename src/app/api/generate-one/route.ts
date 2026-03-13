import { NextResponse } from 'next/server';
import { getConfig } from '@/lib/config';
import { generateImage } from '@/lib/providers/image';
import { DESIGN_STYLES } from '@/lib/styles';

export async function POST(req: Request) {
  let index = 0;
  try {
    const body = await req.json();
    const { page, userTopic, styleId, skill, aspectRatio } = body;
    index = body.index ?? 0;
    const ratio = aspectRatio || '3:4';

    const config = getConfig();
    if (!config.imageProvider.apiKey) {
      return NextResponse.json({
        success: false,
        index,
        error: '请先在设置中配置图片生成 API Key',
      });
    }

    let prompt: string;
    if (skill?.promptStructure) {
      prompt = buildSkillPrompt(page, userTopic, skill.promptStructure, skill.artistPrompt, ratio);
    } else {
      const style = DESIGN_STYLES.find((s) => s.id === styleId) || DESIGN_STYLES[0];
      prompt = buildStylePrompt(page, userTopic, style.promptTemplate, ratio);
    }

    console.log(`[generate-one] index=${index}, ratio=${ratio}, mode=${skill ? 'skill:' + (skill.artistId || 'default') : 'preset:' + styleId}, prompt length=${prompt.length}`);

    const url = await generateImage(prompt, config.imageProvider, ratio);

    if (!url) {
      return NextResponse.json({ success: false, index, error: '图片生成返回空结果' });
    }

    console.log(`[generate-one] index=${index} success, url length=${url.length}`);
    return NextResponse.json({ success: true, index, url });
  } catch (err: any) {
    const errMsg = err?.message || String(err);
    console.error(`[generate-one] index=${index} error:`, errMsg);
    return NextResponse.json({ success: false, index, error: errMsg });
  }
}

function buildSkillPrompt(
  page: { title: string; content: string; description: string },
  userTopic: string | undefined,
  promptStructure: string,
  artistPrompt?: string,
  ratio?: string
): string {
  let prompt = '';
  if (artistPrompt) {
    prompt += artistPrompt + '\n\n';
  } else if (promptStructure) {
    prompt += promptStructure + '\n\n';
  }
  if (userTopic) prompt += `Subject/Topic: ${userTopic}\n`;
  if (page.title) prompt += `Title: ${page.title}\n`;
  prompt += `Content: ${page.content}\n`;
  if (page.description) prompt += `Visual description: ${page.description}\n`;
  if (ratio) prompt += `\nAspect ratio: ${ratio}\n`;
  return prompt;
}

function buildStylePrompt(
  page: { title: string; content: string; description: string },
  userTopic: string | undefined,
  styleTemplate: string,
  ratio?: string
): string {
  let prompt = styleTemplate + '\n\n';
  if (userTopic) prompt += `Topic: ${userTopic}\n`;
  if (page.title) prompt += `Page title: ${page.title}\n`;
  prompt += `Page content: ${page.content}\n`;
  if (page.description) prompt += `Image description: ${page.description}\n`;
  if (ratio) prompt += `\nAspect ratio: ${ratio}\n`;
  return prompt;
}
