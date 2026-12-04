# 🌿 EcoFeira — Plantas direto do viveiro

> Marketplace que conecta viveiros e pequenos cultivadores locais a quem quer mais verde em casa: folhagens, orquídeas, suculentas, cactos, ervas e mudas frutíferas, sem intermediários e com guia de cuidados (luz e rega) em cada planta.

**Versão:** 2.1 | **Status:** MVP funcional
**Arquiteto:** Guilherme Gomes RA 22554183 | **Segurança:** Adriano Andrade RA 22554158
**Disciplina:** Desenvolvimento Web Orientado a IA — Professor: William Ribeiro (CEUB)

### 🔗 Acesse online: **https://guigomes2001.github.io/EcoFeira/**
### 📚 Swagger da API: **https://guigomes2001.github.io/EcoFeira/swagger/**
> Documentação gerada pela própria API Java (springdoc-openapi). Com a API rodando localmente, o mesmo Swagger fica em **http://localhost:8080/api/docs** e permite testar as rotas (botão **Authorize** com o JWT do login).

| Conta de demonstração | E-mail | Senha |
|---|---|---|
| Consumidor | `cliente@ecofeira.com` | `123456` |
| Viveiro (Viveiro Mata Viva) | `produtor@ecofeira.com` | `123456` |
| Administrador | `admin@ecofeira.com` | `admin123` |

> A versão publicada no GitHub Pages roda em **modo demonstração**: como o GitHub Pages só hospeda arquivos estáticos, a API é simulada no navegador com as **mesmas rotas e regras** da API Java (os dados ficam no `localStorage`; o botão no rodapé reinicia tudo).
> Para ver a **API Java real** funcionando, siga o [passo a passo local](#-como-rodar-localmente) — leva 1 minuto e não precisa de banco instalado.

---

## 📐 Arquitetura

**Monolito modular em camadas** — rápido para o MVP, com os domínios separados (Catálogo de plantas, Viveiros, Pedidos, Usuários, Pagamentos) para virar microsserviços no futuro.

```
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND — React 18 + Vite + TypeScript                     │
│  Tailwind CSS · Zustand · React Query · React Hook Form + Zod│
│  GitHub Pages (HashRouter)                                   │
└────────────────────────────┬─────────────────────────────────┘
                             │ REST/JSON · Authorization: Bearer <JWT>
                             ▼
┌──────────────────────────────────────────────────────────────┐
│  BACKEND — Java 17 + Spring Boot 3                           │
│                                                              │
│  web/controller  →  service  →  repository  →  domain/entity │
│   (HTTP + DTO)     (regras)    (Spring Data JPA)  (JPA)      │
│                                                              │
│  security/ JwtAuthFilter + JwtService (jjwt) + BCrypt        │
│  exception/ GlobalExceptionHandler (erros padronizados)      │
│  Swagger (springdoc-openapi) em /api/docs                    │
└────────────────────────────┬─────────────────────────────────┘
                             ▼
        H2 em memória (dev/apresentação)  ou  PostgreSQL 16 (Docker)
```

### Fluxo de uma requisição
```
React → axios (injeta o JWT) → JwtAuthFilter → SecurityConfig (regras de acesso)
      → Controller (valida DTO com @Valid) → Service (@Transactional, regra de negócio)
      → Repository (JPA) → Banco
Erros: Service lança exceção de negócio → GlobalExceptionHandler → { statusCode, message }
```

### Estrutura do backend
```
backend/src/main/java/br/ceub/ecofeira/
├── EcoFeiraApplication.java
├── config/        SecurityConfig, OpenApiConfig, DadosDemoSeeder
├── security/      JwtService, JwtAuthFilter, UsuarioAutenticado
├── domain/
│   ├── entity/    Usuario, Produtor, Produto, Pedido, ItemPedido, Pagamento (+ EntidadeBase)
│   └── enums/     Role, Categoria, StatusPedido, StatusPagamento
├── repository/    interfaces Spring Data JPA
├── service/       AuthService, ProdutoService, PedidoService, PagamentoService...
├── web/
│   ├── controller/  um controller REST por módulo
│   └── dto/         records Java de entrada (Request) e saída (Response)
└── exception/     exceções de negócio + GlobalExceptionHandler
```

---

## 🗄️ Banco de Dados — padrão `tbl_NNN_nome`

| Tabela | Conteúdo |
|---|---|
| `tbl_001_usuarios` | Contas de acesso (CONSUMIDOR / PRODUTOR / ADMIN), senha em BCrypt |
| `tbl_002_produtores` | Perfil do viveiro, CPF/CNPJ, certificação de cultivo orgânico, geolocalização |
| `tbl_003_produtos` | Catálogo de plantas: preço (`NUMERIC(10,2)`), estoque, categoria, foto, luz e rega |
| `tbl_004_pedidos` | Pedido, status, total e endereço de entrega |
| `tbl_005_itens_pedido` | Produto + quantidade + **preço congelado no momento da compra** |
| `tbl_006_pagamentos` | Um pagamento por pedido (integração Stripe simulada) |

```
tbl_001_usuarios 1──1 tbl_002_produtores 1──N tbl_003_produtos
       │                                             │
       1                                             │
       N                                             │
tbl_004_pedidos 1──N tbl_005_itens_pedido N──1 ──────┘
       1
       1
tbl_006_pagamentos
```

As tabelas são criadas pelo Hibernate a partir das entidades JPA (`@Table(name = "tbl_00X_...")`).

---

## 🛠️ Stack

| Camada | Tecnologia | Por quê |
|---|---|---|
| Linguagem (back) | **Java 17** | Tipagem forte, LTS, padrão de mercado |
| Framework | **Spring Boot 3.3** | Injeção de dependência, Web, Data JPA, Security |
| Persistência | **Spring Data JPA / Hibernate** | Consultas parametrizadas (anti SQL Injection) |
| Autenticação | **Spring Security + JWT (jjwt)** | Stateless, escalável |
| Senhas | **BCrypt** (custo 10) | Hash seguro (OWASP) |
| Validação | **Bean Validation** (`@NotBlank`, `@Email`, `@Min`...) | Rejeita entrada inválida antes da regra de negócio |
| Documentação | **springdoc-openapi (Swagger)** | `/api/docs` |
| Testes | **JUnit 5 + MockMvc** | Testes de integração da API |
| Banco | **H2** (dev) / **PostgreSQL 16** (Docker) | Zero configuração para apresentar; Postgres em produção |
| Frontend | **React 18 + Vite + TypeScript** | SPA rápida, mobile first |
| Estilo | **Tailwind CSS** | Design system próprio (verde mata, creme, tomate) |
| Estado | **Zustand** (sessão e carrinho) + **React Query** (dados da API) | |
| Formulários | **React Hook Form + Zod** | Validação no cliente |
| Hospedagem | **GitHub Pages** (front) · **Render** (API, opcional) | |

---

## 🚀 Como rodar localmente

**Pré-requisitos:** Java 17+ e Maven, Node.js 18+. (Docker só se quiser PostgreSQL.)

### 1. API Java (H2 em memória, já com dados de demonstração)
```bash
cd backend
mvn spring-boot:run
```
- API: http://localhost:8080/api/v1/produtos
- **Swagger:** http://localhost:8080/api/docs (faça login em `/auth/login`, copie o `access_token` e clique em **Authorize**)
- Console do banco H2: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:ecofeira`, usuário `sa`, sem senha)

### 2. Frontend ligado à API Java
```bash
cd frontend
npm install
npm run dev
```
Acesse http://localhost:5173 — o Vite redireciona `/api` para `localhost:8080`.

> Se a porta 8080 estiver ocupada: `PORT=8090 mvn spring-boot:run` e `API_PROXY=http://localhost:8090 npm run dev`.

### Alternativa: tudo com Docker + PostgreSQL
```bash
docker compose up -d --build
```
Sobe PostgreSQL (5432), API Java (8080) e Portainer (9000).

### Testes
```bash
cd backend
mvn test
```
Cobrem: catálogo público com filtro, login inválido (401), rota protegida sem token (401), bloqueio de cadastro como ADMIN, checkout baixando estoque, cancelamento devolvendo estoque, estoque insuficiente (400) e produtor tentando alterar produto de outro (403).

---

## 📋 Endpoints da API (`/api/v1`)

📚 **Swagger:** [online](https://guigomes2001.github.io/EcoFeira/swagger/) (documentação) · `http://localhost:8080/api/docs` (com a API rodando, permite executar as rotas).

Como testar no Swagger local:
1. Abra `POST /api/v1/auth/login` → **Try it out** → envie `{"email":"cliente@ecofeira.com","senha":"123456"}`.
2. Copie o `access_token` da resposta.
3. Clique em **Authorize** (cadeado no topo), cole o token e confirme.
4. Agora as rotas protegidas (pedidos, pagamentos, produtos do viveiro) funcionam.

> O arquivo `frontend/public/swagger/openapi.json` é exportado de `http://localhost:8080/v3/api-docs`. Se mudar a API, gere de novo:
> `curl -s localhost:8080/v3/api-docs > frontend/public/swagger/openapi.json`

| Método | Rota | Descrição | Auth |
|---|---|---|:-:|
| `POST` | `/auth/register` | Cadastro (CONSUMIDOR ou PRODUTOR) | ❌ |
| `POST` | `/auth/login` | Login → JWT | ❌ |
| `GET` | `/usuarios/me` | Meu perfil | ✅ |
| `GET` | `/usuarios` | Listar usuários | 🔒 ADMIN |
| `GET` | `/produtores?cidade=` | Listar produtores | ❌ |
| `GET` | `/produtores/{id}` | Perfil do produtor + produtos | ❌ |
| `GET` | `/produtores/me` | Meu perfil de produtor | ✅ |
| `POST` | `/produtores` | Criar perfil de produtor | ✅ |
| `GET` | `/produtos?categoria=&cidade=&busca=` | Catálogo de plantas com filtros (`FOLHAGENS`, `ORQUIDEAS`, `SUCULENTAS`...) | ❌ |
| `GET` | `/produtos/{id}` | Detalhe do produto | ❌ |
| `GET` | `/produtos/meus` | Produtos do produtor logado | ✅ |
| `POST` | `/produtos` | Anunciar produto | ✅ produtor |
| `PUT` | `/produtos/{id}` | Atualizar produto | ✅ dono/ADMIN |
| `DELETE` | `/produtos/{id}` | Remover (exclusão lógica) | ✅ dono/ADMIN |
| `POST` | `/pedidos` | Checkout (baixa estoque) | ✅ |
| `GET` | `/pedidos` | Meus pedidos | ✅ |
| `GET` | `/pedidos/{id}` | Detalhe do pedido | ✅ dono |
| `POST` | `/pedidos/{id}/cancelar` | Cancelar pendente (devolve estoque) | ✅ dono |
| `POST` | `/pagamentos/{pedidoId}/iniciar?metodo=PIX` | Iniciar pagamento | ✅ dono |
| `POST` | `/pagamentos/{id}/confirmar` | Confirmar pagamento | ✅ dono |

Erros sempre no formato `{ "statusCode": 400, "message": "Estoque insuficiente para Rosa-do-deserto", "path": "...", "timestamp": "..." }`.

---

## 🧠 Regras de negócio implementadas

- **Checkout transacional** (`@Transactional`): se qualquer item falhar (sem estoque, inativo), nada é gravado e nenhum estoque é baixado.
- **Preço vem do banco**, nunca do front — o cliente não consegue alterar o valor do pedido. O preço fica congelado no item do pedido.
- **Estoque** baixa no checkout e volta no cancelamento; a entidade `Produto` impede saldo negativo.
- **Dinheiro em `BigDecimal`** (Java) e `NUMERIC(10,2)` (banco) — sem erro de arredondamento de `double`.
- **A planta sempre pertence ao viveiro logado** — o id do viveiro não vem do cliente.
- **Exclusão lógica** de produto: some do catálogo, mas pedidos antigos continuam íntegros.
- **Pagamento idempotente**: clicar duas vezes em "pagar" não cria dois pagamentos.
- Quem cadastra um viveiro passa a ter o papel `PRODUTOR`.

---

## 🔒 Segurança (OWASP Top 10 + LGPD)

| Ameaça | Solução |
|---|---|
| SQL Injection | JPA/JPQL com parâmetros — sem SQL concatenado |
| Quebra de autenticação | JWT assinado (HS256) com expiração + BCrypt |
| Escalada de privilégio | Cadastro nunca cria ADMIN; `/usuarios` exige `ROLE_ADMIN` |
| IDOR (acessar dado de outro usuário) | Pedidos/pagamentos sempre filtrados pelo id do usuário do token; produto só é alterado pelo dono |
| XSS | React escapa HTML por padrão |
| CSRF | API stateless com Bearer token (sem cookie de sessão) |
| Validação de entrada | Bean Validation em todos os DTOs + Zod no front |
| Vazamento de informação | Login com mensagem única ("Credenciais inválidas"); erro 500 sem stack trace |
| CORS | Somente origens configuradas (`CORS_ORIGENS`) |
| LGPD | Dados mínimos; senha nunca é devolvida pela API |

---

## 🌐 Publicação

- **Frontend (GitHub Pages):** branch `gh-pages`, gerada com
  ```bash
  cd frontend
  VITE_DEMO=true BASE_PATH=/EcoFeira/ npm run build   # modo demonstração
  ```
- **API Java na nuvem (opcional):** o arquivo `render.yaml` permite criar o serviço no [Render](https://render.com) em *New → Blueprint*. Depois, gere o front apontando para ela:
  ```bash
  VITE_API_URL=https://ecofeira-api.onrender.com BASE_PATH=/EcoFeira/ npm run build
  ```

---

## ⚠️ Problemas comuns

| Problema | Solução |
|---|---|
| Porta 8080 ocupada | `PORT=8090 mvn spring-boot:run` e `API_PROXY=http://localhost:8090 npm run dev` |
| `mvn` usa Java 8 | Aponte `JAVA_HOME` para um JDK 17+ |
| Erro de CORS | Inclua a origem do front em `CORS_ORIGENS` |
| Token expirado (401) | O front desloga sozinho; faça login de novo |
| Quero zerar a demonstração online | Rodapé do site → "reiniciar dados" |

---

## 📷 Créditos das fotos

As fotos das plantas são **reais**, do [Wikimedia Commons](https://commons.wikimedia.org), sob licenças Creative Commons / domínio público. Autor e licença de cada uma estão na página **Créditos das fotos** do site (`#/creditos`) e em `frontend/src/mock/creditos-fotos.json`.

---

*EcoFeira v2.1 — backend migrado de NestJS para Java/Spring Boot · nova interface · catálogo de plantas*
