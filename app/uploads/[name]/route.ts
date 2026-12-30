// app/uploads/[name]/route.ts
import { readFile } from 'fs/promises';
import path from 'path';

const TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp',
  svg: 'image/svg+xml', ico: 'image/x-icon', pdf: 'application/pdf',
};

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9-]{36}\.(png|jpg|webp|svg|ico|pdf)$/.test(name)) return new Response('Not found', { status: 404 });

  try {
    const buf = await readFile(path.join(process.cwd(), 'storage', 'uploads', name));
    const ext = name.split('.').pop()!;
    return new Response(buf, {
      headers: {
        'Content-Type': TYPES[ext],
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
        ...(ext === 'svg' && { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" }),
      },
    });

  } catch {
    return new Response('Not found', { status: 404 });
    
  }
}