import type { ApiMessage, CacheKeyRef, CacheStoreInfo, ClearKeysResponse } from "./types";

const BASE = "/umbraco/management/api/v1/cache-manager";

/**
 * Umbraco 19 has no client-side access token: the httpOnly backoffice cookie is the only
 * credential, so every request must be allowed to carry it.
 */
const REQUEST = {
  credentials: "include",
  headers: { Accept: "application/json" },
} satisfies RequestInit;

/**
 * Thin fetch wrapper over the Cache Manager Management API, authenticated by the backoffice
 * cookie. No OpenAPI codegen — the surface is six endpoints.
 */
export class CacheManagerRepository {
  async getCaches(): Promise<CacheStoreInfo[]> {
    const res = await fetch(`${BASE}/caches`, REQUEST);
    if (!res.ok) {
      throw new Error(`Failed to load caches (HTTP ${res.status}).`);
    }
    return (await res.json()) as CacheStoreInfo[];
  }

  async clearKey(store: string, key: string): Promise<ApiMessage> {
    const query = `store=${encodeURIComponent(store)}&key=${encodeURIComponent(key)}`;
    const res = await fetch(`${BASE}/key?${query}`, {
      ...REQUEST,
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(`Failed to clear '${key}' (HTTP ${res.status}).`);
    }
    return (await res.json()) as ApiMessage;
  }

  /**
   * Clears an explicit batch in ONE request. Deliberately not a client-side loop over clearKey:
   * the server clears a whole batch in two cache enumerations per store, where N requests would
   * cost 2N, and a mid-loop failure would leave the view inconsistent until the next refresh.
   */
  async clearKeys(items: CacheKeyRef[]): Promise<ClearKeysResponse> {
    const res = await fetch(`${BASE}/keys`, {
      ...REQUEST,
      method: "DELETE",
      headers: { ...REQUEST.headers, "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    if (!res.ok) {
      throw new Error(`Failed to clear the selected entries (HTTP ${res.status}).`);
    }
    return (await res.json()) as ClearKeysResponse;
  }

  async clearAll(): Promise<ApiMessage> {
    const res = await fetch(`${BASE}/all`, {
      ...REQUEST,
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(`Failed to clear all caches (HTTP ${res.status}).`);
    }
    return (await res.json()) as ApiMessage;
  }

  async clearCustom(store?: string): Promise<ApiMessage> {
    const query = store ? `?store=${encodeURIComponent(store)}` : "";
    const res = await fetch(`${BASE}/custom${query}`, {
      ...REQUEST,
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(`Failed to clear your cache (HTTP ${res.status}).`);
    }
    return (await res.json()) as ApiMessage;
  }

  /**
   * The complement of clearCustom. Weaker than clearAll by construction — the server can only
   * remove entries it can enumerate, where clearAll uses each store's native Clear().
   */
  async clearSystem(store?: string): Promise<ApiMessage> {
    const query = store ? `?store=${encodeURIComponent(store)}` : "";
    const res = await fetch(`${BASE}/system${query}`, {
      ...REQUEST,
      method: "DELETE",
    });
    if (!res.ok) {
      throw new Error(`Failed to clear the Umbraco & system cache (HTTP ${res.status}).`);
    }
    return (await res.json()) as ApiMessage;
  }
}
