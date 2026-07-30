import Link from 'next/link';

/** Rendered by `notFound()` and for unmatched routes, with a real 404 status. */
export default function NotFound() {
  return (
    <div className="notfound">
      <h1 className="notfound__title">Not found</h1>
      <p>That product does not exist, or has been removed.</p>
      <Link className="button" href="/">
        Back to the catalog
      </Link>
    </div>
  );
}
