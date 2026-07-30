'use client';

import { useEffect } from 'react';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter } from 'next/navigation';
import { submitReview, type ReviewFormState } from '@/app/actions';

/**
 * A Client Component — it needs `useActionState` and `useFormStatus`, which are
 * hooks, which means state, which means the client. The `"use client"` directive
 * marks the boundary: this component and its imports ship to the browser; the
 * Server Component that renders it does not.
 *
 * The elegant part of the App Router model is what crosses that boundary here: the
 * form's `action` is `submitReview`, an actual server function imported directly.
 * There is no `/api/reviews` route, no `fetch`, no manual JSON. The client calls
 * the server function; Next handles the wire.
 */
const INITIAL: ReviewFormState = { ok: false, error: null, values: { author: '', body: '', rating: 5 } };

export function ReviewForm({ productId }: { productId: string }) {
  const [state, action] = useActionState(submitReview, INITIAL);
  const router = useRouter();

  /**
   * `revalidatePath` in the action purges the server cache, but this page is
   * statically generated (`generateStaticParams`), so the already-rendered client
   * tree does not automatically re-pull the review list. `router.refresh()` asks
   * the server for a fresh render of the current route and reconciles it in place —
   * no full reload, scroll and form state preserved. Together the two cover both
   * cases: revalidatePath fixes what the *next* visitor sees, refresh fixes what
   * *this* one sees now.
   */
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state.ok, router]);

  return (
    <form action={action} className="review-form">
      <input name="productId" type="hidden" value={productId} />

      {state.error ? (
        <p className="review-form__error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.ok ? (
        <p className="review-form__ok" role="status">
          Thanks — your review was added.
        </p>
      ) : null}

      <div className="review-form__row">
        <div className="field">
          <label className="label" htmlFor="author">
            Name
          </label>
          <input
            className="input"
            defaultValue={state.values.author}
            id="author"
            name="author"
            required
          />
        </div>
        <div className="field field--rating">
          <label className="label" htmlFor="rating">
            Rating
          </label>
          <select className="input" defaultValue={state.values.rating} id="rating" name="rating">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} ★
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor="body">
          Review
        </label>
        <textarea
          className="input"
          defaultValue={state.values.body}
          id="body"
          name="body"
          rows={3}
        />
      </div>

      <SubmitButton />
    </form>
  );
}

/**
 * `useFormStatus` reads the pending state of the enclosing form, so it must be a
 * child of the `<form>` — the same constraint as the lab's Actions demo. The
 * button disables itself while the Server Action is in flight, with no prop passed
 * down to tell it to.
 */
function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="button button--primary" disabled={pending} type="submit">
      {pending ? 'Posting…' : 'Post review'}
    </button>
  );
}
