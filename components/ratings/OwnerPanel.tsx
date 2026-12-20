"use client";

import { useActionState } from "react";
import { signIn, signOut } from "@/app/interests/ratings/actions";
import type { Kind } from "@/lib/ratings/types";

/** Small sign-in for the owner. Visitors only ever see a quiet link. */
export function OwnerPanel({ signedIn, canWrite, kind }: { signedIn: boolean; canWrite: boolean; kind: Kind }) {
  const [state, action, pending] = useActionState(signIn, undefined);

  if (signedIn) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 p-4 text-sm dark:border-zinc-800">
        <span className="text-zinc-600 dark:text-zinc-400">
          {canWrite
            ? `Signed in. Scores save to ${kind === "anime" ? "your AniList list" : "your TMDB account"}. Tap a score again to clear it.`
            : kind === "anime"
              ? "Signed in, but ANILIST_TOKEN isn't set, so anime can't be rated here yet."
              : "Signed in, but TMDB_SESSION_ID isn't set, so films can't be rated here yet."}
        </span>
        <form action={signOut} className="ml-auto">
          <button className="text-zinc-500 underline underline-offset-4 hover:text-zinc-900 dark:hover:text-zinc-100">Sign out</button>
        </form>
      </div>
    );
  }

  return (
    <details className="text-sm text-zinc-500">
      <summary className="cursor-pointer select-none hover:text-zinc-900 dark:hover:text-zinc-100">Owner sign-in</summary>
      <form action={action} className="mt-3 flex max-w-sm gap-2">
        <label htmlFor="rater-password" className="sr-only">Password</label>
        <input
          id="rater-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="min-w-0 flex-1 rounded-full border border-zinc-200 bg-transparent px-4 py-2 outline-none focus:border-purple-500 dark:border-zinc-800"
        />
        <button disabled={pending} className="rounded-full bg-zinc-900 px-4 py-2 font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900">
          {pending ? "Checking" : "Sign in"}
        </button>
      </form>
      {state?.error && <p role="alert" className="mt-2 text-rose-600 dark:text-rose-400">{state.error}</p>}
    </details>
  );
}
