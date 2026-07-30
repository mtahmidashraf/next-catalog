'use server';

import { revalidatePath } from 'next/cache';
import { addReview } from '@/lib/catalog';

/**
 * A Server Action. The `"use server"` directive means this function runs on the
 * server but can be called directly from a Client Component as if it were local —
 * Next generates the fetch, the serialization, and the endpoint. No API route to
 * write, no client-side fetch to wire, no request/response types to keep in sync.
 *
 * The shape matches `useActionState`'s reducer signature: `(prevState, formData)`.
 * Validation failures are *returned* as state, not thrown — a thrown error would
 * hit the error boundary and lose the user's input. Only unexpected failures throw.
 */
export interface ReviewFormState {
  ok: boolean;
  error: string | null;
  values: { author: string; body: string; rating: number };
}

export async function submitReview(
  _prev: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const author = String(formData.get('author') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const rating = Number(formData.get('rating') ?? 0);
  const productId = String(formData.get('productId') ?? '');

  const values = { author, body, rating };

  // Server-side validation, because a Server Action is a trust boundary: the
  // client cannot be relied on to have validated anything. This is the same
  // reason the schema in Stepwise is isolated so it can run on a server.
  if (!author || !body) {
    return { ok: false, error: 'A name and a review are both required.', values };
  }
  if (body.length > 500) {
    return { ok: false, error: 'Keep the review under 500 characters.', values };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, error: 'Choose a rating from 1 to 5.', values };
  }
  if (!productId) {
    return { ok: false, error: 'Missing product.', values };
  }

  await addReview({ productId, author, rating, body });

  // Tell Next the cached render of this product page is stale, so the new review
  // shows on the next render without a full reload. This is the server-driven
  // equivalent of invalidating a client cache — no client state to update.
  revalidatePath(`/product/${productId}`);

  return { ok: true, error: null, values: { author: '', body: '', rating: 5 } };
}
