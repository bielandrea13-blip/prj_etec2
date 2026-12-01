# Kroma — Catálogo & Gestão de Produtos de Áudio e Hardware

Aplicação web **Full Stack** desenvolvida como Projeto Prático utilizando Inteligência Artificial como copiloto na arquitetura, implementação e revisão do código.

---

## 1. Integrantes do Grupo e Tema Escolhido

- **Tema escolhido:** Loja e Catálogo de Equipamentos de Áudio Profissional e Hardware (**Kroma Audio & Hardware**)
- **Integrantes do grupo:**
  - Gabriel Oliveira

---

## 2. Estrutura do Projeto e Stack Tecnológica

- **Frontend (`src/`):** React 19 + TypeScript + Vite + React Router DOM + Tailwind CSS
- **Backend Separado (`backend/`):** Projeto Node.js + Express independente (`backend/package.json`, `backend/src/index.ts`, `backend/src/app.ts`, `backend/src/auth.ts`, `backend/src/db.ts`) com CORS configurável e porta dinâmica (`process.env.PORT`)
- **Função Serverless na Vercel (`api/index.ts`):** Expõe as mesmas rotas `/api/*` diretamente na Vercel caso o projeto seja implantado em um único domínio
- **Autenticação:** Validação de e-mail e senha no backend com hash `scrypt` + token assinado HMAC-SHA256 (`Authorization: Bearer <token>`)
- **Banco de Dados (NoSQL):** MongoDB (MongoDB Atlas via driver oficial `mongodb` quando `MONGODB_URI` está configurada) com fallback automático para armazenamento NoSQL local em JSON.

---

## 3. Funcionalidades Implementadas

1. **Autenticação de Usuários (`/login` e `/cadastro`):**
   - Tela de login com e-mail e senha e tela de cadastro de novo usuário.
   - Validação de credenciais e criação de usuários diretamente no backend Express (`POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`).
   - Redirecionamento automático para a área interna (`/produtos`) apenas quando o token é validado pelo backend.
2. **Cadastro de Produtos (`/produtos/novo`):**
   - Rota protegida acessível apenas após login válido.
   - Campos: Nome do produto, Categoria, Preço (R$), Quantidade em estoque, SKU, Descrição e Imagem (via URL ou upload convertido em Base64 com pré-visualização em tempo real).
3. **Listagem e Gestão de Produtos (`/produtos`):**
   - Exibição dinâmica dos produtos salvos no banco de dados em dois formatos: **Cards** e **Tabela**.
   - Busca por nome/descrição/SKU, filtro por categoria, ordenação por preço/data, edição e exclusão com atualização imediata da interface.

---

## 4. Como Rodar Localmente

### Opção 1 — Tudo junto na raiz (Frontend + Backend)

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente (opcional em dev; há fallback automático)
cp .env.example .env

# 3. Iniciar servidor Express + Frontend Vite na porta 3000
npm run dev
```

### Opção 2 — Apenas o Backend separado (`backend/`)

```bash
cd backend
npm install
npm run dev
```

Conta de demonstração pré-cadastrada para testes rápidos:
- **E-mail:** `admin@kromastudio.com.br`
- **Senha:** `kroma2026`

---

## 5. Guia de Deploy em Produção (MongoDB Atlas + Vercel / Railway)

### A. Banco de Dados (MongoDB Atlas)
1. Crie um cluster gratuito no **MongoDB Atlas**.
2. Em **Network Access**, libere o acesso `0.0.0.0/0` para permitir conexões externas.
3. Copie a *Connection String* (`MONGODB_URI`).

### B. Opção 1 — Deploy Completo Direto na Vercel (Frontend + API `/api`)
1. Importe o repositório na **Vercel**.
2. Em **Environment Variables**, configure:
   - `MONGODB_URI` = sua string de conexão do MongoDB Atlas (recomendado para persistência permanente; sem ela, a API usa `/tmp` apenas em memória temporária)
   - `JWT_SECRET` = chave secreta forte e aleatória
3. Deixe `VITE_API_URL` vazia. O arquivo `vercel.json` direciona `/api/*` para `api/index.ts` e as demais rotas para `/index.html`.

### C. Opção 2 — Backend Separado na Railway (`backend/`) + Frontend na Vercel
1. Na **Railway**, configure o **Root Directory** como `backend`.
2. Em **Variables** na Railway, configure `MONGODB_URI`, `JWT_SECRET` e `CORS_ORIGIN` (URL da Vercel).
3. Na **Vercel**, configure `VITE_API_URL` com a URL pública gerada pela Railway (ex: `https://seu-backend.up.railway.app`).

---

## 6. Exemplos de 3 Prompts Utilizados no Desenvolvimento

1. **Estrutura da API Express e Camada NoSQL:**
   > *"Crie um backend em Node.js com Express e TypeScript que exponha rotas de autenticação (`/api/auth/login`, `/api/auth/register`, `/api/auth/me`) e CRUD de produtos (`/api/products`), usando porta dinâmica `process.env.PORT`, CORS configurável via variável de ambiente e suporte a MongoDB Atlas com fallback para persistência local em JSON quando `MONGODB_URI` não estiver definida."*
2. **Proteção de Rotas e Validação no Backend:**
   > *"Implemente no backend a verificação de senha com `crypto.scryptSync` e geração de token assinado HMAC-SHA256, além de um middleware `requireAuth` para bloquear qualquer requisição às rotas `/api/products` sem um token válido. No React Router, crie um componente `ProtectedRoute` que valide o token no endpoint `/api/auth/me` antes de liberar o acesso ao painel."*
3. **Upload de Imagem Base64/URL e Pré-visualização em Tempo Real:**
   > *"Desenvolva o formulário de cadastro de produtos permitindo que o usuário escolha entre colar uma URL de imagem ou enviar um arquivo local convertido para Base64 via `FileReader`, exibindo uma pré-visualização em tempo real do card do produto ao lado do formulário antes de enviar o `POST` para a API."*
