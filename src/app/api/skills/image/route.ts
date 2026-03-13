import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const dirPath = searchParams.get('dir');
  const file = searchParams.get('file');

  if (!dirPath || !file) {
    return new NextResponse('Missing params', { status: 400 });
  }

  // Security: only allow image files from examples dir
  if (!/^[\w.-]+\.(png|jpg|jpeg|webp)$/i.test(file)) {
    return new NextResponse('Invalid file', { status: 400 });
  }

  const filePath = path.join(dirPath, 'examples', file);
  if (!fs.existsSync(filePath)) {
    return new NextResponse('Not found', { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  const ext = path.extname(file).toLowerCase();
  const mimeMap: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
  };

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': mimeMap[ext] || 'image/png',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
