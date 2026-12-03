import { readJson, updateJson } from '@/lib/server-store';

export const dynamic = 'force-dynamic';

type Store = { count: number; lamps: { id: string; text: string; at: string }[] };
const empty: Store = { count: 0, lamps: [] };

// Only id and text are public. Nothing about the author is stored or returned.
const publicView = (s: Store) => ({ count: s.count, lamps: s.lamps.slice(-24).map(({ id, text }) => ({ id, text })) });

export async function GET() {
  return Response.json(publicView(await readJson('blessings.json', empty)));
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ accepted: false }, { status: 400 });
  }
  const increment = Math.min(50, Math.max(0, Math.floor(Number(body.increment) || 0)));
  const text = typeof body.message === 'string' ? body.message.replace(/\s+/g, ' ').trim().slice(0, 140) : '';
  if (!increment && !text) return Response.json({ accepted: false }, { status: 400 });

  try {
    const next = await updateJson<Store>('blessings.json', empty, (s) => {
      const lamps = text ? [...s.lamps, { id: crypto.randomUUID(), text, at: new Date().toISOString() }].slice(-200) : s.lamps;
      return { count: s.count + increment + (text ? 1 : 0), lamps };
    });
    return Response.json({ accepted: true, ...publicView(next) });
  } catch {
    return Response.json({ accepted: false }, { status: 500 });
  }
}
