/**
 * syncApi.ts
 *
 * Thin wrapper around the sync-server REST API.
 * The base URL is read from VITE_SYNC_SERVER_URL at build time and falls
 * back to http://localhost:4000 for local development.
 */

const SYNC_SERVER_URL =
  (import.meta.env.VITE_SYNC_SERVER_URL as string | undefined) ||
  'http://localhost:4000';

export interface SyncUserPayload {
  id: string;
  email: string;
  fullName?: string | null;
}

/**
 * POST /api/sync-user
 * Upserts the currently authenticated user into the local SQLite mirror.
 * Errors are swallowed so they never block the auth flow.
 */
export async function syncUser(payload: SyncUserPayload): Promise<void> {
  try {
    const res = await fetch(`${SYNC_SERVER_URL}/api/sync-user`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      console.warn('[syncApi] sync-user failed:', body);
    }
  } catch (err) {
    // Network error — sync-server may be offline; continue silently.
    console.warn('[syncApi] sync-user network error:', err);
  }
}

/**
 * POST /api/sync-older
 * Triggers a bulk back-fill of ALL Supabase users into the local SQLite DB.
 * Should only be called by admin flows or on server startup.
 */
export async function syncOlderUsers(): Promise<{ synced: number; failed: number } | null> {
  try {
    const res = await fetch(`${SYNC_SERVER_URL}/api/sync-older`, {
      method: 'POST',
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      console.warn('[syncApi] sync-older failed:', body);
      return null;
    }

    const data = await res.json();
    return { synced: data.synced ?? 0, failed: data.failed ?? 0 };
  } catch (err) {
    console.warn('[syncApi] sync-older network error:', err);
    return null;
  }
}

/**
 * DELETE /api/sync-user/:id
 * Removes a user from the local SQLite mirror by their Supabase UID.
 * Errors are swallowed — a missing mirror entry is not fatal.
 */
export async function deleteUserFromMirror(id: string): Promise<void> {
  try {
    const res = await fetch(`${SYNC_SERVER_URL}/api/sync-user/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      console.warn('[syncApi] delete-user failed:', body);
    }
  } catch (err) {
    // Network error — sync-server may be offline; continue silently.
    console.warn('[syncApi] delete-user network error:', err);
  }
}
