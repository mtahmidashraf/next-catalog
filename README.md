# Next Catalog — App Router / Server Components

A small Next.js 15 App Router app built to demonstrate the thing every 2026 German posting now
asks for and most React portfolios don't show: **React Server Components, Server Actions, and
streaming SSR, used correctly.**

**[Live demo](#)** · **[Source](#)**
<!-- Replace both once deployed. See "Deploying" — this needs a Node runtime, not GitHub Pages. -->

---

## Why this exists

The 2026 market research (see [../../07-JOB-REQUIREMENTS-AND-PROJECT-MAP.md](../../07-JOB-REQUIREMENTS-AND-PROJECT-MAP.md))
was blunt about it: *"Next.js Server Components and the App Router — the highest-leverage skill
on the list right now. Engineers who've shipped real production work in the App Router are
scarce relative to demand."* The three flagship projects and the React 19 lab are all
client-rendered Vite apps. This is the one that lives on the server.

## What it demonstrates

**Server Components by default.** The catalog and product pages are `async` functions that
`await` their data on the server. No `useEffect`, no client fetch, no loading spinner wired by
hand — the HTML arrives populated and the pages ship almost no JavaScript. The client bundle
carries only the two interactive islands.

**A `server-only` data layer.** `src/lib/catalog.ts` imports `server-only`, which makes the
build *fail* if a Client Component ever imports it. Leaking a server module — a query, a secret
— into the client bundle is the signature RSC mistake, and this turns "we hope nobody does" into
a compiler guarantee.

**Server Actions.** `src/app/actions.ts` is a `"use server"` module. The review form's `action`
is the server function itself, imported and passed directly — no API route, no `fetch`, no
client/server type duplication. Validation runs on the server because a Server Action is a trust
boundary. The form uses `useActionState` + `useFormStatus`, the same React 19 mechanism as the
lab's Actions demo.

**Streaming SSR.** The product page renders instantly; its reviews (a deliberately slow 1.4s
query) stream in behind a `<Suspense>` boundary. The user sees a complete, useful page in
~120ms instead of waiting on the slowest query — the server-side counterpart to the lab's client
Suspense demo.

**The mutation → revalidation loop, verified.** Submit a review: the Server Action writes it,
`revalidatePath` purges the server cache, and `router.refresh()` re-pulls a fresh server render
so the new review appears in place without a full reload. Confirmed end to end in the browser.

**A route handler.** `src/app/api/health/route.ts` is an actual HTTP endpoint (`GET
/api/health`) returning JSON, with `dynamic = 'force-dynamic'` so a health check never serves a
build-time snapshot.

**Per-route rendering strategy.** The catalog list is static (`○`); the product pages and the
API are dynamic (`ƒ`). Choosing the mode per route — static where data is stable, dynamic where
it changes per request — is the whole point of the App Router, and the build output labels each.

## Two things I got right by testing, not by reading the docs

Both are commented at the point they matter in the source.

**The in-memory store had to move to `globalThis`.** A plain module-level `Map` is not reliably
shared across requests in Next's server runtime — the module gets re-evaluated, so a write from
the Server Action and the read from the next render landed on different instances. The write
"succeeded" and then vanished. Pinning the store to `globalThis` (the same singleton pattern the
Next docs use for a dev Prisma client) fixes it. It is still per-process — a demo store, not a
database — which is the honest boundary; a real app swaps that one module for Postgres and
nothing above it changes.

**`notFound()` renders the right page but returns a 200, not a 404, on the streamed HTML
document.** I chased this properly: an unconditional `notFound()` on a trivial route does it too,
so it is not my page — it is a Next 15 App Router characteristic where the document response
commits its status before the render resolves, and the 404 is carried on the RSC/navigation
layer instead. The *user-visible* behaviour is correct (the Not Found page shows). I tried
`generateStaticParams` + `dynamicParams: false` to force a hard routing-level 404 and found it
is incompatible with `revalidatePath` (it throws `NoFallbackError` and 404s valid products after
a mutation), so on-demand dynamic rendering is the right trade here. If a hard 404 status were a
hard requirement, the fix is a `middleware.ts` existence check that returns a real 404 before the
route renders — noted rather than built, because it adds a second source of truth for what
products exist.

## Stack

| | |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript (strict, `noUncheckedIndexedAccess`) |
| Rendering | Server Components, Server Actions, streaming SSR |
| Runtime | Node 20+ (Next 15 requires it) |

## Running it

```bash
npm install
npm run dev
```

```bash
npm run build
```

Requires **Node 20+**. The build (`next build`) refuses to run on older Node, which is worth
knowing if you have an 18.x on your PATH.

## Deploying

**This does not deploy to GitHub Pages.** Pages serves static files only, and this app needs a
Node runtime for its Server Actions, the dynamic product pages, and the route handler. Deploy it
to **Vercel** (zero-config for Next) or any Node host:

```bash
npx vercel
```

The other four repositories in this portfolio are static and do deploy to GitHub Pages — see
[../../DEPLOYMENT.md](../../DEPLOYMENT.md). This one is the exception, and that split (static
apps on Pages, the server app on Vercel) is itself the correct call.

CI (`.github/workflows/ci.yml`) runs `next build`, `tsc`, and `next lint` on Node 20 on every
push, so a broken build is caught before it can be promoted.

## Structure

```
src/
  lib/catalog.ts              server-only data layer (globalThis store)
  app/
    layout.tsx                root layout, declarative metadata
    page.tsx                  catalog — static Server Component
    loading.tsx               route-transition Suspense fallback
    actions.ts                "use server" — submitReview
    not-found.tsx             404 UI
    product/[id]/page.tsx     dynamic Server Component + generateMetadata
    api/health/route.ts       route handler
  components/
    Reviews.tsx               async Server Component, streamed
    ReviewForm.tsx            "use client" — useActionState + router.refresh
    QuantityStepper.tsx       "use client" island
```
