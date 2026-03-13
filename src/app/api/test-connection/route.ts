import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: Request) {
  try {
    const { type, apiKey, baseUrl, model } = await req.json();

    if (!apiKey) {
      return NextResponse.json({ success: false, error: 'API Key 不能为空' });
    }

    const startTime = Date.now();

    if (type === 'google_gemini' || type === 'google_genai') {
      const genAI = new GoogleGenerativeAI(apiKey);
      const genModel = genAI.getGenerativeModel({ model });
      const result = await genModel.generateContent('Say "ok" in one word.');
      const text = result.response.text();
      const latency = Date.now() - startTime;

      return NextResponse.json({
        success: true,
        message: `连接成功`,
        latency,
        response: text.slice(0, 100),
        model,
      });
    }

    if (type === 'openai_compatible' || type === 'image_api') {
      const client = new OpenAI({
        apiKey,
        baseURL: baseUrl || 'https://api.openai.com/v1',
      });

      // For image API, just test listing models
      if (type === 'image_api') {
        const models = await client.models.list();
        const latency = Date.now() - startTime;
        const modelList = [];
        for await (const m of models) {
          modelList.push(m.id);
          if (modelList.length >= 5) break;
        }
        return NextResponse.json({
          success: true,
          message: '连接成功',
          latency,
          response: `可用模型: ${modelList.join(', ')}`,
          model,
        });
      }

      // For text API, send a simple chat completion
      const res = await client.chat.completions.create({
        model,
        messages: [{ role: 'user', content: 'Say "ok" in one word.' }],
        max_tokens: 10,
      });

      const latency = Date.now() - startTime;
      const text = res.choices[0]?.message?.content || '';

      return NextResponse.json({
        success: true,
        message: '连接成功',
        latency,
        response: text.slice(0, 100),
        model,
      });
    }

    return NextResponse.json({ success: false, error: `不支持的类型: ${type}` });
  } catch (err: any) {
    const message = err.message || String(err);
    // Extract useful error info
    if (message.includes('401') || message.includes('Unauthorized')) {
      return NextResponse.json({ success: false, error: 'API Key 无效或已过期' });
    }
    if (message.includes('404')) {
      return NextResponse.json({ success: false, error: '接口地址不正确或模型不存在' });
    }
    if (message.includes('ECONNREFUSED') || message.includes('ENOTFOUND')) {
      return NextResponse.json({ success: false, error: '无法连接到服务器，请检查 URL' });
    }
    return NextResponse.json({ success: false, error: message });
  }
}
