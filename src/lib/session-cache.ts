import type { QueryClient } from "@tanstack/react-query";

export function shouldClearPrivateCache(event: string, previousUserId: string | null, nextUserId: string | null) {
  return event === "SIGNED_OUT" || ((event === "SIGNED_IN" || event === "INITIAL_SESSION") && previousUserId !== nextUserId);
}

export function clearPrivateCache(client: QueryClient) {
  void client.cancelQueries();
  client.clear();
}