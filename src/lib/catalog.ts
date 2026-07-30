import 'server-only';

/**
 * The data layer, marked `server-only`.
 *
 * That import is load-bearing: it makes the build *fail* if any Client Component
 * ever imports this module. In an RSC app the most dangerous mistake is leaking
 * server code — a database handle, a secret, a private query — into the client
 * bundle, and it is an easy mistake because the import looks identical. `server-only`
 * turns "we hope nobody imports this on the client" into a compiler guarantee.
 *
 * The store is an in-memory Map with simulated latency. In a real app this is
 * Postgres or an API; the component code above it would not change, which is the
 * point of keeping the boundary here. The one caveat, noted honestly: module-level
 * state is per-process, so on a serverless platform with many instances the writes
 * would not be shared. For a demo on a single Node process it behaves correctly.
 */

export interface Product {
  id: string;
  name: string;
  tagline: string;
  priceCents: number;
  stock: number;
  category: string;
  description: string;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  body: string;
  createdAt: number;
}

const PRODUCTS: Product[] = [
  {
    id: 'kbd-01',
    name: 'Tactile Keyboard',
    tagline: 'Hot-swap, low-profile, made for long sessions',
    priceCents: 14900,
    stock: 12,
    category: 'Input',
    description:
      'A 75% mechanical keyboard with hot-swappable switches, a gasket mount for a softer typing feel, and QMK firmware so every key is remappable. Built for people who spend the whole day in an editor.',
  },
  {
    id: 'mon-01',
    name: 'Reference Monitor',
    tagline: '27-inch, factory-calibrated, USB-C one-cable',
    priceCents: 62900,
    stock: 4,
    category: 'Display',
    description:
      'A 27-inch 4K panel calibrated to Delta-E < 2 out of the box, with 90W USB-C power delivery so a laptop drives the display and charges over a single cable.',
  },
  {
    id: 'mic-01',
    name: 'Call Microphone',
    tagline: 'Cardioid USB mic that makes remote work sound right',
    priceCents: 11900,
    stock: 27,
    category: 'Audio',
    description:
      'A cardioid condenser microphone with a built-in shock mount and a hardware mute. The difference between sounding like a laptop and sounding like a person, on every stand-up.',
  },
  {
    id: 'dock-01',
    name: 'Desk Dock',
    tagline: 'One cable to the laptop, everything else to the dock',
    priceCents: 22900,
    stock: 0,
    category: 'Connectivity',
    description:
      'A Thunderbolt dock with dual 4K output, gigabit ethernet, and six USB ports. Currently out of stock — the detail page shows how the UI handles that honestly rather than hiding it.',
  },
];

/**
 * The mutable review store lives on `globalThis`, not in a module-level `const`.
 *
 * This is the fix for a bug I hit while testing: a plain module-level Map is *not*
 * reliably shared across requests in Next's server runtime — the module gets
 * re-evaluated (HMR in dev, separate evaluations in production), so a write from a
 * Server Action and a read from the next render can land on different Map
 * instances. The write appears to succeed and then vanishes. Pinning the store to
 * `globalThis` gives one instance per process that survives module re-evaluation.
 * It is the same singleton pattern the Next docs use for a dev-mode Prisma client.
 *
 * Still per-process, so it remains a demo store, not a database — the honest
 * boundary noted above. A real app swaps this one module for Postgres and nothing
 * upstream changes.
 */
const globalStore = globalThis as typeof globalThis & {
  __reviewStore?: Map<string, Review[]>;
};

function reviewStore(): Map<string, Review[]> {
  if (!globalStore.__reviewStore) {
    globalStore.__reviewStore = new Map<string, Review[]>([
      [
        'kbd-01',
        [
          {
            id: 'r1',
            productId: 'kbd-01',
            author: 'Mira',
            rating: 5,
            body: 'The gasket mount is the real thing. Typed on it for a week and my wrists thanked me.',
            createdAt: Date.now() - 86_400_000 * 3,
          },
        ],
      ],
    ]);
  }
  return globalStore.__reviewStore;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fast query — the catalog list should feel instant. */
export async function getProducts(): Promise<Product[]> {
  await wait(120);
  return PRODUCTS;
}

export async function getProduct(id: string): Promise<Product | null> {
  await wait(120);
  return PRODUCTS.find((product) => product.id === id) ?? null;
}

/**
 * Deliberately slow, to make streaming visible. The detail page renders instantly
 * and this fills in a beat later inside a Suspense boundary, rather than the whole
 * page blocking on it.
 */
export async function getReviews(productId: string): Promise<Review[]> {
  await wait(1400);
  return reviewStore().get(productId) ?? [];
}

export async function addReview(input: {
  productId: string;
  author: string;
  rating: number;
  body: string;
}): Promise<Review> {
  await wait(300);
  const review: Review = {
    id: `r${Math.random().toString(36).slice(2, 8)}`,
    productId: input.productId,
    author: input.author,
    rating: input.rating,
    body: input.body,
    createdAt: Date.now(),
  };
  const store = reviewStore();
  const existing = store.get(input.productId) ?? [];
  store.set(input.productId, [review, ...existing]);
  return review;
}

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(cents / 100);
}
