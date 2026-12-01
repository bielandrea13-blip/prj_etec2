# Backend — Kroma API (Node.js + Express + NoSQL)

Esta pasta contém o backend **totalmente independente** do projeto Kroma, pronto para ser executado localmente, entregue separadamente ou implantado na **Railway** / **Render**.

## Scripts disponíveis

```bash
# Instalar dependências do backend
npm install

# Rodar em desenvolvimento com reload automático
npm run dev

# Compilar TypeScript para dist/
npm run build

# Rodar build compilado em produção
npm start
```

## Variáveis de ambiente

Copie `.env.example` para `.env`:

- `PORT`: Porta HTTP (padrão `3000`, preenchida automaticamente pela Railway).
- `MONGODB_URI`: String de conexão do **MongoDB Atlas** (se não for informada, usa persistência local JSON automaticamente).
- `JWT_SECRET`: Chave secreta para assinatura dos tokens HMAC-SHA256.
- `CORS_ORIGIN`: URL do frontend na Vercel (ex: `https://seu-projeto.vercel.app`) ou `*`.
