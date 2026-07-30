import Link from 'next/link';
import { getProducts, formatPrice } from '@/lib/catalog';

/**
 * The catalog list — an async Server Component.
 *
 * It `await`s the data directly in the component body. No `useEffect`, no
 * `useState`, no loading spinner wired by hand, and critically no client-side
 * fetch waterfall: the data is fetched on the server and the HTML arrives already
 * populated. The browser downloads no JavaScript for this page at all, because
 * nothing here is interactive.
 *
 * This is the shift the App Router is built around, and the reason "have you
 * shipped Server Components?" is on every 2026 job posting: data-fetching moves to
 * the server by default, and the client bundle shrinks to only the parts that
 * genuinely need the browser.
 */
export default async function CatalogPage() {
  const products = await getProducts();

  return (
    <>
      <section className="intro">
        <h1 className="intro__title">Workspace catalog</h1>
        <p className="intro__lede">
          Server-rendered on every request. Open a product to see streaming SSR — the page
          arrives instantly and the reviews stream in behind a Suspense boundary — and a Server
          Action that adds a review without a client-side API call.
        </p>
      </section>

      <ul className="grid">
        {products.map((product) => (
          <li key={product.id}>
            <Link className="card" href={`/product/${product.id}`}>
              <div className="card__head">
                <h2 className="card__name">{product.name}</h2>
                <span className="card__price">{formatPrice(product.priceCents)}</span>
              </div>
              <p className="card__tagline">{product.tagline}</p>
              <div className="card__foot">
                <span className="chip">{product.category}</span>
                {product.stock > 0 ? (
                  <span className="stock stock--in">{product.stock} in stock</span>
                ) : (
                  <span className="stock stock--out">Out of stock</span>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
