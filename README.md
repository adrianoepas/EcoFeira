# 🌱 EcoFeira — Marketplace Agrícola Local

> Plataforma que conecta pequenos agricultores a consumidores urbanos, eliminando intermediários e promovendo comércio justo com rastreabilidade sustentável.

**Versão:** 2.0 | **Status:** Em desenvolvimento  
**Arquiteto:** Guilherme Gomes RA 22554183 | **Segurança:** Adriano Andrade RA 22554158  
**Disciplina:** Desenvolvimento Web Orientado a IA — Professor: William Ribeiro (CEUB)

---

## 📐 Arquitetura do Sistema

### Estilo Arquitetural
**Monolito Modular** — escolhido para acelerar o MVP mantendo separação lógica de domínios (Catálogo, Pedidos, Usuários). Facilita migração futura para microsserviços conforme escala.

### Visão Geral

```
┌─────────────────────────────────────────────────────────┐
│                      USUÁRIO                            │
│            (Browser / Mobile First)                     │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTPS / TLS 1.3
                        ▼
┌─────────────────────────────────────────────────────────┐
│              FRONTEND — React 18 + Vite                 │
│         Zustand · Tailwind CSS · React Query            │
│         Porta: 5173 (dev) / 80 (prod)                   │
└───────────────────────┬─────────────────────────────────┘
                        │ REST API (JWT Bearer)
                        ▼
┌─────────────────────────────────────────────────────────┐
│              BACKEND — NestJS (TypeScript)               │
│         Prisma ORM · Passport JWT · Swagger             │
│         Porta: 3000                                     │
│                                                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │
│  │   Auth   │ │ Produtos │ │ Pedidos  │ │Produtores│  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │
│  ┌──────────┐ ┌──────────┐                             │
│  │Pagamentos│ │ Usuários │                             │
│  └──────────┘ └──────────┘                             │
└───────┬─────────────────────────┬───────────────────────┘
        │                         │
        ▼                         ▼
┌───────────────┐         ┌───────────────┐
│  PostgreSQL   │         │    Stripe     │
│  (Docker)     │         │  (Pagamentos) │
│  Porta: 5432  │         │  (Externo)    │
└───────────────┘         └───────────────┘
        │
        ▼
┌───────────────┐
│   Portainer   │
│  (Docker UI)  │
│  Porta: 9000  │
└───────────────┘
```

### Fluxo de Requisição
```
Frontend → JWT no header → NestJS Guard → Service → Prisma → PostgreSQL
                                       ↓
                                   Stripe API (pagamentos)
```

---

## 🗄️ Banco de Dados — Padrão de Tabelas

> **Regra do Prof. William:** `tbl` + número + nome = `tbl_001_usuarios`

```
tbl_001_usuarios        → Contas de acesso (CONSUMIDOR / PRODUTOR / ADMIN)
tbl_002_produtores      → Perfil do produtor + certificação orgânica
tbl_003_produtos        → Catálogo com geolocalização e estoque
tbl_004_pedidos         → Pedidos com status e endereço de entrega
tbl_005_itens_pedido    → Itens de cada pedido (produto + quantidade + preço)
tbl_006_pagamentos      → Integração Stripe por pedido
```

#### Diagrama ER simplificado
```
tbl_001_usuarios
    │── id (PK, UUID)
    │── nome, email (UNIQUE), senha (bcrypt)
    │── role: CONSUMIDOR | PRODUTOR | ADMIN
    │
    ├──► tbl_002_produtores
    │        │── usuarioId (FK → usuarios)
    │        │── nomeFantasia, cpfCnpj (UNIQUE)
    │        │── certificacaoOrganica, latitude, longitude, cidade
    │        │
    │        └──► tbl_003_produtos
    │                 │── produtorId (FK → produtores)
    │                 │── nome, preco, unidade, estoque, categoria
    │                 │
    │                 └──► tbl_005_itens_pedido ◄──┐
    │                                               │
    └──► tbl_004_pedidos ───────────────────────────┘
              │── usuarioId (FK → usuarios)
              │── status, total, enderecoEntrega
              │
              └──► tbl_006_pagamentos
                        │── pedidoId (FK → pedidos, UNIQUE)
                        └── stripePaymentId, valor, status
```

---

## 🛠️ Stack Tecnológica

### Backend
| Item | Tecnologia | Por quê |
|------|-----------|---------|
| Linguagem | TypeScript | Tipagem forte, segurança |
| Framework | **NestJS** | Regra do Prof. William |
| ORM | **Prisma** | Migrations, type-safe, anti SQL Injection |
| Autenticação | **JWT + Passport** | Stateless, escalável |
| Validação | class-validator | Previne entrada maliciosa (OWASP) |
| Senhas | bcryptjs (salt 10) | Hash seguro (OWASP) |
| Documentação | **Swagger** | Regra do Prof. William |
| Testes | Jest + Mockito | Unitários e integração |

### Frontend
| Item | Tecnologia | Por quê |
|------|-----------|---------|
| Framework | **React 18** | Doc. Arquitetura v2.0 |
| Build | **Vite** | Doc. Arquitetura v2.0 |
| Estado | **Zustand** | Doc. Arquitetura v2.0 |
| Estilização | **Tailwind CSS** | Mobile First, Doc. v2.0 |
| Formulários | React Hook Form + Zod | Validação client-side |
| HTTP | Axios | Interceptors JWT automáticos |
| Testes E2E | **Cypress** | Doc. Arquitetura v2.0 |

### Infraestrutura
| Item | Tecnologia |
|------|-----------|
| Banco de Dados | **PostgreSQL 16** (Docker) |
| Docker UI | **Portainer** |
| Pagamentos | **Stripe** |
| Segurança transporte | TLS 1.3 |

---

## 📁 Estrutura de Pastas

```
EcoFeira/
│
├── 📄 README.md
├── 📄 docker-compose.yml          # PostgreSQL + Portainer
├── 📄 .gitignore
│
├── 📂 backend/                    # API NestJS
│   ├── 📄 package.json
│   ├── 📄 tsconfig.json
│   ├── 📄 nest-cli.json
│   ├── 📄 .env.example            # ← copie para .env
│   │
│   ├── 📂 prisma/
│   │   └── 📄 schema.prisma       # Modelos tbl_001 → tbl_006
│   │
│   └── 📂 src/
│       ├── 📄 main.ts             # Bootstrap + Swagger + CORS
│       ├── 📄 app.module.ts       # Módulo raiz
│       │
│       ├── 📂 prisma/             # PrismaService (singleton)
│       │
│       ├── 📂 common/
│       │   ├── 📂 guards/         # JwtAuthGuard
│       │   └── 📂 decorators/     # @UsuarioAtual, @Roles
│       │
│       └── 📂 modules/
│           ├── 📂 auth/           # Login, registro, JWT strategy
│           │   ├── dto/           # LoginDto, RegisterDto
│           │   └── strategies/    # jwt.strategy.ts
│           ├── 📂 usuarios/       # Perfil, listagem
│           ├── 📂 produtores/     # Cadastro + certificação orgânica
│           ├── 📂 produtos/       # CRUD + filtro geolocalizado
│           ├── 📂 pedidos/        # Checkout + validação de estoque
│           └── 📂 pagamentos/     # Integração Stripe
│
└── 📂 frontend/                   # SPA React + Vite
    ├── 📄 package.json
    ├── 📄 vite.config.ts          # Proxy /api → localhost:3000
    ├── 📄 tailwind.config.js
    ├── 📄 index.html              # Mobile First
    │
    └── 📂 src/
        ├── 📄 main.tsx            # QueryClient + Toast
        ├── 📄 App.tsx             # Rotas (react-router-dom v6)
        ├── 📄 index.css           # Tailwind + a11y global
        │
        ├── 📂 components/
        │   ├── Layout.tsx         # Header nav + footer
        │   └── CardProduto.tsx    # Card do catálogo
        │
        ├── 📂 pages/
        │   ├── HomePage.tsx       # Hero + benefícios
        │   ├── CatalogoPage.tsx   # Filtro por categoria/cidade
        │   ├── LoginPage.tsx      # Form validado (Zod)
        │   ├── CarrinhoPage.tsx   # Zustand carrinho
        │   ├── MeusPedidosPage.tsx
        │   ├── ProdutoPage.tsx
        │   ├── ProdutorPage.tsx
        │   └── RegisterPage.tsx
        │
        ├── 📂 store/
        │   ├── auth.store.ts      # Token + usuário (persist)
        │   └── carrinho.store.ts  # Itens + total (persist)
        │
        └── 📂 services/
            ├── api.ts             # Axios + interceptors JWT
            └── index.ts           # authService, produtosService...
```

---

## 🚀 Como Subir o Projeto

### Pré-requisitos
Certifique-se de ter instalado:
- [Node.js 18+](https://nodejs.org/) — `node -v`
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — `docker -v`
- [Git](https://git-scm.com/) — `git -v`

---

### PASSO 1 — Clonar / Abrir o Projeto

```bash
# Se ainda não está no diretório
cd C:\Users\gui.gomes\Documents\EcoFeira
```

---

### PASSO 2 — Subir o Banco de Dados (Docker)

```bash
# Na raiz do projeto (onde está o docker-compose.yml)
docker compose up -d
```

Isso sobe dois containers:
| Container | URL | Usuário | Senha |
|-----------|-----|---------|-------|
| PostgreSQL | `localhost:5432` | `ecofeira` | `ecofeira_pass` |
| Portainer | http://localhost:9000 | *(configurar na 1ª vez)* | — |

Verificar se está rodando:
```bash
docker ps
```

---

### PASSO 3 — Configurar e Subir o Backend

```bash
cd backend

# Instalar dependências
npm install

# Copiar e editar variáveis de ambiente
copy .env.example .env
```

Edite o arquivo `.env`:
```env
DATABASE_URL="postgresql://ecofeira:ecofeira_pass@localhost:5432/ecofeira_db?schema=public"
JWT_SECRET="troque_por_uma_chave_muito_secreta_aqui"
JWT_EXPIRES_IN="7d"
PORT=3000
NODE_ENV=development
STRIPE_SECRET_KEY="sk_test_..."
```

```bash
# Criar as tabelas no banco (migrations Prisma)
npx prisma migrate dev --name init

# Verificar as tabelas criadas
npx prisma studio
# → Abre interface visual em http://localhost:5555

# Subir o servidor em modo desenvolvimento
npm run start:dev
```

✅ Backend rodando em: http://localhost:3000  
📚 Swagger (docs): http://localhost:3000/api/docs

---

### PASSO 4 — Configurar e Subir o Frontend

```bash
# Abra um novo terminal
cd frontend

# Instalar dependências
npm install

# Subir em modo desenvolvimento
npm run dev
```

✅ Frontend rodando em: http://localhost:5173

> O Vite já está configurado com proxy: qualquer chamada para `/api` é redirecionada para `http://localhost:3000` automaticamente.

---

### PASSO 5 — Testar a Aplicação

1. Acesse http://localhost:5173
2. Clique em **Cadastrar** e crie uma conta
3. Vá ao **Catálogo** (os produtos virão do banco assim que cadastrar)
4. Teste o fluxo completo via **Swagger**: http://localhost:3000/api/docs

---

## 📋 Endpoints da API

| Método | Rota | Descrição | Auth |
|--------|------|-----------|:----:|
| `POST` | `/api/v1/auth/register` | Cadastrar usuário | ❌ |
| `POST` | `/api/v1/auth/login` | Login → retorna JWT | ❌ |
| `GET` | `/api/v1/usuarios/me` | Meu perfil | ✅ |
| `GET` | `/api/v1/produtores` | Listar produtores | ❌ |
| `POST` | `/api/v1/produtores` | Cadastrar como produtor | ✅ |
| `GET` | `/api/v1/produtos` | Catálogo (filtro categoria/cidade) | ❌ |
| `GET` | `/api/v1/produtos/:id` | Detalhe do produto | ❌ |
| `POST` | `/api/v1/produtos` | Criar produto | ✅ |
| `PUT` | `/api/v1/produtos/:id` | Atualizar produto | ✅ |
| `DELETE` | `/api/v1/produtos/:id` | Remover produto (soft delete) | ✅ |
| `POST` | `/api/v1/pedidos` | Criar pedido (checkout) | ✅ |
| `GET` | `/api/v1/pedidos` | Meus pedidos | ✅ |
| `GET` | `/api/v1/pedidos/:id` | Detalhar pedido | ✅ |
| `POST` | `/api/v1/pagamentos/:pedidoId/iniciar` | Iniciar pagamento Stripe | ✅ |
| `POST` | `/api/v1/pagamentos/:id/confirmar` | Confirmar pagamento | ✅ |

> **Auth ✅** = requer header `Authorization: Bearer <token>`

---

## 🔒 Segurança (OWASP Top 10 + LGPD)

| Ameaça | Solução Implementada |
|--------|----------------------|
| SQL Injection | Prisma ORM — sem SQL cru |
| XSS | React escapa HTML por padrão; CSP headers |
| CSRF | JWT stateless (não usa cookies de sessão) |
| Quebra de Autenticação | JWT com expiração + bcrypt salt 10 |
| Dados Sensíveis | `.env` para segredos; TLS 1.3 em produção |
| Validação de Entrada | `class-validator` em todos os DTOs |
| CORS | Configurado no NestJS para origem do frontend |
| LGPD | Dados mínimos coletados; senha nunca retornada |

---

## 📊 Requisitos Não Funcionais

| Requisito | Meta | Como |
|-----------|------|------|
| Disponibilidade | 99,9% | Docker restart always |
| Performance | < 300ms/req | Prisma query otimizado |
| Escalabilidade | Horizontal | Monolito modular → microsserviços |
| Segurança | LGPD + OWASP Top 10 | Ver tabela acima |
| Manutenibilidade | Alta | Módulos independentes |

---

## 🧪 Testes

```bash
# Backend — unitários (Jest)
cd backend
npm run test

# Backend — cobertura
npm run test:cov

# Frontend — E2E (Cypress)
cd frontend
npm run test:e2e
```

---

## 🐳 Comandos Docker Úteis

```bash
# Subir tudo
docker compose up -d

# Parar tudo
docker compose down

# Ver logs do PostgreSQL
docker logs ecofeira_postgres

# Reiniciar um container
docker restart ecofeira_postgres

# Remover volumes (APAGA OS DADOS!)
docker compose down -v
```

---

## ⚠️ Problemas Comuns

| Problema | Solução |
|----------|---------|
| `DATABASE_URL` inválida | Verifique se o Docker está rodando com `docker ps` |
| Porta 5432 ocupada | Mude a porta no `docker-compose.yml` para `5433:5432` |
| Erro de CORS | Verifique `FRONTEND_URL` no `.env` do backend |
| JWT expirado | Faça login novamente para obter novo token |
| `npx prisma migrate dev` falha | Verifique se o banco está acessível |

---

*EcoFeira v2.0 — Arquitetura aprovada em 30/10/2026*
