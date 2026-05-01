import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import express from 'express';
import cors from 'cors';

const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// ─── POST /api/sync-user ────────────────────────────────────────────────────
// Called by the frontend after every sign-in / session restore to keep the
// local SQLite mirror up-to-date with the latest user data from Supabase.
app.post('/api/sync-user', async (req, res) => {
  const { id, email, fullName } = req.body;

  if (!id || !email) {
    res.status(400).json({ error: 'id and email are required' });
    return;
  }

  console.log(`Syncing user: ${email} (${id})`);

  try {
    const user = await prisma.userSync.upsert({
      where: { id },
      update: {
        lastLogin: new Date(),
        fullName: fullName || undefined,
      },
      create: {
        id,
        email,
        fullName: fullName || null,
      },
    });
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error('Failed to sync user:', error);
    res.status(500).json({ error: 'Failed to sync user' });
  }
});

// ─── POST /api/sync-older ───────────────────────────────────────────────────
// Pulls ALL users from Supabase auth.users (via the service-role key) and
// upserts them into the local SQLite mirror.  Call this on server start or on
// demand to back-fill historical data.
app.post('/api/sync-older', async (_req, res) => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    res.status(500).json({
      error: 'SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in .env',
    });
    return;
  }

  try {
    // Fetch users from Supabase Admin API (requires service-role key)
    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users?per_page=1000`, {
      headers: {
        apikey: supabaseServiceKey,
        Authorization: `Bearer ${supabaseServiceKey}`,
      },
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Supabase admin users fetch failed:', text);
      res.status(502).json({ error: 'Failed to fetch users from Supabase', details: text });
      return;
    }

    const { users } = (await response.json()) as {
      users: Array<{ id: string; email?: string; user_metadata?: { display_name?: string; full_name?: string } }>;
    };

    let synced = 0;
    let failed = 0;

    for (const u of users) {
      if (!u.email) continue;
      const fullName =
        u.user_metadata?.full_name ?? u.user_metadata?.display_name ?? null;

      try {
        await prisma.userSync.upsert({
          where: { id: u.id },
          update: { fullName: fullName || undefined },
          create: { id: u.id, email: u.email, fullName },
        });
        synced++;
      } catch (err) {
        console.error(`Failed to upsert user ${u.id}:`, err);
        failed++;
      }
    }

    console.log(`sync-older complete: ${synced} synced, ${failed} failed`);
    res.status(200).json({ success: true, synced, failed });
  } catch (error) {
    console.error('sync-older error:', error);
    res.status(500).json({ error: 'Internal server error during sync-older' });
  }
});

// ─── DELETE /api/sync-user/:id ──────────────────────────────────────────────
// Removes a user from the local SQLite mirror by their Supabase UID.
// Call this when a user is deleted from Supabase so the mirror stays in sync.
app.delete('/api/sync-user/:id', async (req, res) => {
  const { id } = req.params;

  if (!id) {
    res.status(400).json({ error: 'id param is required' });
    return;
  }

  try {
    await prisma.userSync.delete({ where: { id } });
    console.log(`Deleted user from mirror: ${id}`);
    res.status(200).json({ success: true, id });
  } catch (error: any) {
    // P2025 = record not found — treat as success (idempotent delete)
    if (error?.code === 'P2025') {
      res.status(200).json({ success: true, id, note: 'user not found in mirror' });
    } else {
      console.error('Failed to delete user from mirror:', error);
      res.status(500).json({ error: 'Failed to delete user from mirror' });
    }
  }
});

// ─── GET / ──────────────────────────────────────────────────────────────────
// Health-check endpoint.
app.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    server: 'arambhveda-sync-server',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ─── Start ───────────────────────────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 4000;
const HOST = process.env.HOST || 'localhost';

app.listen(PORT, () => {
  console.log(`🚀 Sync server running at http://${HOST}:${PORT}`);
});
