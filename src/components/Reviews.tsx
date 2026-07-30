import { getReviews } from '@/lib/catalog';

/**
 * An async Server Component that is deliberately slow (its query waits 1.4s). It
 * is rendered inside a `<Suspense>` on the detail page, so the rest of the page —
 * the product info, the review form — paints immediately and this streams in when
 * the data is ready.
 *
 * This is streaming SSR: the server sends the shell first and pushes this chunk
 * down the same response when it resolves. The user sees a complete, useful page
 * in ~120ms instead of staring at nothing for 1.4s waiting on the slowest query.
 * It is the server-side counterpart to the lab's client Suspense demo.
 */
export async function Reviews({ productId }: { productId: string }) {
  const reviews = await getReviews(productId);

  if (reviews.length === 0) {
    return <p className="reviews__empty">No reviews yet. Be the first.</p>;
  }

  return (
    <ul className="reviews">
      {reviews.map((review) => (
        <li className="review" key={review.id}>
          <div className="review__head">
            <span className="review__author">{review.author}</span>
            <span className="review__stars" aria-label={`${review.rating} out of 5`}>
              {'★'.repeat(review.rating)}
              <span className="review__stars-dim">{'★'.repeat(5 - review.rating)}</span>
            </span>
          </div>
          <p className="review__body">{review.body}</p>
        </li>
      ))}
    </ul>
  );
}

/** The fallback the detail page shows in the Suspense boundary while Reviews loads. */
export function ReviewsSkeleton() {
  return (
    <div aria-hidden="true" className="reviews">
      {Array.from({ length: 2 }, (_, index) => (
        <div className="review" key={index}>
          <div className="skeleton skeleton--line" style={{ width: '30%' }} />
          <div className="skeleton skeleton--line" style={{ width: '90%' }} />
        </div>
      ))}
    </div>
  );
}
