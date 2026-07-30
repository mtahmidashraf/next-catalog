import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/catalog';

/**
 * A Route Handler — the App Router's replacement for `pages/api`. This is how you
 * expose an actual HTTP endpoint (webhooks, health checks, a JSON API for a
 * non-React client) alongside the rendered app. It runs on the server and returns
 * a standard Web `Response`.
 *
 * `dynamic = 'force-dynamic'` opts this route out of static caching, because a
 * health check that returns a build-time snapshot is not a health check. It is the
 * per-route control over caching that the App Router gives you — the same knob that
 * lets the catalog pages be static while this one is live.
 */
export const dynamic = 'force-dynamic';

export async function GET() {
  const products = await getProducts();
  return NextResponse.json({
    status: 'ok',
    productCount: products.length,
    timestamp: new Date().toISOString(),
  });
}
