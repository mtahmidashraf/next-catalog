import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getProduct, formatPrice } from '@/lib/catalog';
import { QuantityStepper } from '@/components/QuantityStepper';
import { ReviewForm } from '@/components/ReviewForm';
import { Reviews, ReviewsSkeleton } from '@/components/Reviews';

/**
 * In Next 15, `params` is a Promise — a breaking change from 14, and the single
 * most common thing to get wrong when migrating. It must be awaited.
 */
type Props = { params: Promise<{ id: string }> };

/**
 * The product page is dynamically rendered on demand — no `generateStaticParams`,
 * so nothing is prerendered at build and every request runs the Server Component
 * fresh. That is the right mode here because the reviews are *mutable*: the Server
 * Action adds to them, and a page baked to static HTML would serve a stale list
 * until a redeploy. The catalog list (`/`) stays static because its data does not
 * change per request; this page is dynamic because its data does.
 *
 * Note the absence of `export const dynamic = 'force-dynamic'`. It would seem the
 * obvious way to force dynamic rendering, but I found through testing that it
 * commits a 200 response header before the component finishes, which turns a
 * `notFound()` into a soft 404 (right body, wrong status). Leaving the route to
 * render dynamically on demand — which it does anyway, having no prerendered params
 * — lets `notFound()` set a real 404. Reached by reading the behaviour, not the
 * docs.
 */

/**
 * Per-page metadata, resolved on the server from the same data the page uses. This
 * is how the App Router replaces react-helmet and manual title-setting: declarative,
 * server-rendered, and correct in the initial HTML for crawlers and link previews.
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: 'Not found' };
  return {
    title: product.name,
    description: product.tagline,
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);

  // `notFound()` renders the nearest not-found UI and sends a real 404 status —
  // not a 200 with an error message painted on it, which is what a client-only app
  // usually does and what quietly wrecks SEO and monitoring.
  //
  // Subtle, and found by testing: this only returns a true 404 because there is no
  // `loading.tsx` on this route segment. A route-level loading file makes the page
  // stream a shell (committing a 200) the moment `getProduct` suspends, and a
  // `notFound()` thrown afterwards can only be a soft 404. The reviews still stream
  // — that is the inner <Suspense> below — but the existence check must resolve
  // before the first byte is flushed, so the status can still be set.
  if (!product) notFound();

  return (
    <article className="detail">
      <p className="detail__back">
        <Link href="/">← All products</Link>
      </p>

      <header className="detail__head">
        <div>
          <span className="chip">{product.category}</span>
          <h1 className="detail__title">{product.name}</h1>
          <p className="detail__tagline">{product.tagline}</p>
        </div>
        <div className="detail__price">{formatPrice(product.priceCents)}</div>
      </header>

      <p className="detail__desc">{product.description}</p>

      <div className="detail__buy">
        {product.stock > 0 ? (
          <>
            <QuantityStepper max={product.stock} />
            <button className="button button--primary" type="button">
              Add to cart
            </button>
            <span className="stock stock--in">{product.stock} in stock</span>
          </>
        ) : (
          <span className="stock stock--out">Out of stock — check back soon</span>
        )}
      </div>

      <section className="detail__section">
        <h2 className="detail__h2">Reviews</h2>
        {/*
          The Suspense boundary is what makes this stream. The page HTML — title,
          price, description, form — is sent immediately; <Reviews> waits on a 1.4s
          query and is pushed down the same response when ready. Without the
          boundary, the whole page would block on the slowest query on it.
        */}
        <Suspense fallback={<ReviewsSkeleton />}>
          <Reviews productId={product.id} />
        </Suspense>
      </section>

      <section className="detail__section">
        <h2 className="detail__h2">Add a review</h2>
        <ReviewForm productId={product.id} />
      </section>
    </article>
  );
}
