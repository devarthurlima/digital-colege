# 🛍️ Digital Store

Uma aplicação web de comércio eletrônico desenvolvida em React para a plataforma **Digital Store**, com catálogo interativo de calçados, carrinho de compras, navegação fluida, integração com API REST externa e fidelidade ao protótipo do Figma.

---

## 🚀 Funcionalidades

- **Página Inicial (`/`):**
  - Carrossel rotativo com destaques promocionais.
  - Seções de coleções e categorias em destaque (consumidas da API com fallback local).
  - Grade de produtos em alta (8 itens alinhados em 4 colunas).
  - Banner de oferta especial com recorte em PNG transparente.
- **Listagem de Produtos (`/produtos`):**
  - Consumo da API de busca (`GET /product/search`) e categorias (`GET /category/search`).
  - Busca por palavra-chave via `?filter=` e filtro por categoria via `?categoria=`.
  - Barra lateral sticky com múltiplos filtros (marca, categoria, gênero, estado) e ordenação por preço.
- **Detalhes do Produto (`/produtos/:id`):**
  - Carregamento dinâmico via `GET /product/:id` com estado de *loading* e fallback local.
  - Galeria interativa com imagem principal e 5 miniaturas proporcionais.
  - `BuyBox` dinâmico (descrição, tamanhos, cores, avaliação e botão **Comprar**).
  - Seção de produtos recomendados.
- **Carrinho de Compras (Context API):**
  - Mini-cart no cabeçalho com contador dinâmico, remoção de itens, subtotal e fechamento ao clicar fora ou pressionar `Esc`.
- **Resiliência e Navegação:**
  - Fallback gracioso para catálogo local (`src/data/products.js` e `src/data/categories.js`) caso o back-end esteja offline.
  - Página 404 personalizada (`NotFoundPage`) e retorno automático ao topo (`ScrollToTop`).
  - Layout responsivo para monitores grandes, notebooks, tablets e celulares.

---

## 🔌 Integração com a API REST

Este front-end consome a API REST do repositório **[digital-store-api](https://github.com/devarthurlima/digital-store-api)** através da camada de serviço centralizada em `src/services/api.js`, configurada via variável de ambiente `VITE_API_URL` (padrão: `http://localhost:3000/v1`).

### Endpoints consumidos

| Endpoint | Uso no Front-end |
| :--- | :--- |
| `GET /product/search` | Listagem de produtos em alta na Home, catálogo com busca/filtros/ordenação (`match`, `category_ids`, `sort`, `limit`) na `ProductListingPage` e recomendados na `ProductViewPage`. |
| `GET /product/:id` | Detalhes, imagens e variações de tamanho/cor do produto na `ProductViewPage`. |
| `GET /category/search` | Categorias em destaque (`FeaturedCollections`), links de categorias do rodapé (`Footer`), página `/categorias` e opções de filtro na `ProductListingPage`. |
| `POST /user/token` | Autenticação de usuário na página `/login` (com persistência de sessão e fallback offline). |
| `POST /user` | Cadastro de novo usuário na página `/cadastro` (com fallback offline). |

### Fallback offline
Caso o servidor da API não esteja em execução ou retorne erro de rede/HTTP, os serviços em `src/services/api.js` capturam a falha automaticamente (com timeout configurado) e exibem os dados locais de demonstração com um aviso discreto na tela, evitando que a aplicação quebre.

---

## 🛠️ Tecnologias Utilizadas

- **React 19** — Biblioteca para interfaces declarativas
- **Vite 8** — Bundler e servidor de desenvolvimento rápido
- **React Router DOM 7** — Roteamento SPA com rotas aninhadas e `<Outlet />`
- **Lucide React** — Ícones vetoriais
- **Fetch API** — Comunicação HTTP com suporte a `AbortController` e timeout
- **CSS3** — CSS Grid, Flexbox, `aspect-ratio` e media queries responsivas

---

## 📦 Como Executar o Projeto Localmente

### Pré-requisitos
- Node.js (v18+) e Git instalados
- *(Opcional)* Back-end **[digital-store-api](https://github.com/devarthurlima/digital-store-api)** rodando em `http://localhost:3000`

### Passo a passo

1. Clone o repositório:
   ```bash
   git clone https://github.com/devarthurlima/digital-colege.git
   cd digital-colege
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente copiando o arquivo de exemplo:
   ```bash
   cp .env.example .env
   ```
   Edite o `.env` caso sua API esteja em outra URL/porta:
   ```env
   VITE_API_URL=http://localhost:3000/v1
   ```
   *(O arquivo `.env` já está listado no `.gitignore` para não ser versionado.)*

4. *(Opcional)* Em outro terminal, inicie a API **[digital-store-api](https://github.com/devarthurlima/digital-store-api)** na porta `3000`. Se preferir testar apenas o front-end, o modo de fallback local será ativado automaticamente.

5. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

---

## 👤 Autor

Desenvolvido por **Arthur Mendes Lima**.
