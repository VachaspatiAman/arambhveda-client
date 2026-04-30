import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import Database from 'better-sqlite3';
import express from 'express';
import cors from 'cors';

const adapter = new PrismaBetterSqlite3({ url: 'dev.db' });
const prisma = new PrismaClient({ adapter });
const app = express();

app.use(cors());
app.use(express.json());

app.post('/api/sync-user', async (req, res) => {
  const { id, email, fullName } = req.body;
  if (!id | !email | !fullName) {
    res.status(400).json({success: false})
  }
  console.log(`Syncing user: ${email} (${id})`);
  
  try {
    const user = await prisma.userSync.upsert({
      where: { id },
      update: { 
        lastLogin: new Date(), 
        fullName: fullName || null 
      },
      create: { 
        id, 
        email, 
        fullName: fullName || null 
      },
    });
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Failed to sync user:", error);
    res.status(500).json({ error: "Failed to sync user" });
  }
});

app.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    server: 'arambhveda-sync-server',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`🚀 Sync server running at http://localhost:${PORT}`);
});
