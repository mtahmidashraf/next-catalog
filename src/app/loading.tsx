/**
 * `loading.tsx` is the App Router's built-in Suspense fallback for this route
 * segment. Next wraps the page in a boundary automatically and shows this while
 * the async Server Component above is resolving on the server — so navigation
 * feels instant even though the data takes a moment.
 *
 * No wiring, no state: the file's existence is the whole mechanism.
 */
export default function Loading() {
  return (
    <>
      <section className="intro">
        <div className="skeleton skeleton--title" />
        <div className="skeleton skeleton--line" />
      </section>
      <ul className="grid" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => (
          <li key={index}>
            <div className="card card--skeleton">
              <div className="skeleton skeleton--line" style={{ width: '60%' }} />
              <div className="skeleton skeleton--line" style={{ width: '85%' }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">
        Loading catalog…
      </p>
    </>
  );
}
