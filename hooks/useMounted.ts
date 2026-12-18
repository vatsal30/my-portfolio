import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** True after hydration on the client, false during SSR. No effect or extra render needed. */
export function useMounted(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}
