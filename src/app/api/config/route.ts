import { NextResponse } from 'next/server';
import { getConfig, updateConfig } from '@/lib/config';

export async function GET() {
  return NextResponse.json({ success: true, config: getConfig() });
}

export async function POST(req: Request) {
  const body = await req.json();
  const config = updateConfig(body);
  return NextResponse.json({ success: true, config });
}
