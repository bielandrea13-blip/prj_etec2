import 'dotenv/config';
import { createBackendApp } from './app.js';
import { initDatabase } from './db.js';

const PORT = Number(process.env.PORT) || 3000;

async function start(): Promise<void> {
  await initDatabase();
  const app = createBackendApp();

  app.get('/', (_req, res) => {
    res.json({
      service: 'kroma-backend',
      status: 'online',
      health: '/api/health',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend Kroma rodando na porta ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Erro fatal ao iniciar backend:', err);
  process.exit(1);
});
