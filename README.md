# 🎬 FilmFlix

App de streaming estilo Netflix com dados reais da API do TMDB.

## Estrutura do projeto

```
filmflix/
├── index.html        ← página principal
├── css/
│   └── style.css     ← todos os estilos
├── js/
│   └── app.js        ← toda a lógica (API, navegação, modal)
└── README.md
```

## Como rodar

### Opção 1 — VS Code com Live Server (recomendado)
1. Abra a pasta `filmflix/` no VS Code
2. Instale a extensão **Live Server** (ritwickdey.liveserver)
3. Clique com botão direito no `index.html` → **Open with Live Server**
4. Acesse `http://127.0.0.1:5500`

### Opção 2 — Abrir direto no navegador
Dê duplo clique no `index.html` — funciona sem servidor pois usa apenas fetch para API externa.

---

## Funcionalidades

| Feature | Descrição |
|---|---|
| 🏠 Início | Hero banner + linhas por categoria |
| 🎬 Filmes | 6 gêneros com rows dedicadas |
| 📺 Séries | Populares, avaliadas, drama, crime |
| ❤️ Minha Lista | Favoritos salvos no localStorage |
| 🔍 Busca | Filmes + séries em tempo real |
| 🎭 Gêneros | Filtro por pill na barra |
| 🎞️ Modal | Backdrop, elenco, sinopse, tags |
| ▶️ Continuar | Histórico de "assistidos" |
| 📱 Responsivo | Adaptado para mobile |

---

## Trocar a API Key (opcional)

A chave atual é pública e pode ter limite de requisições.
Para usar a sua própria:

1. Crie conta gratuita em https://www.themoviedb.org/
2. Vá em Configurações → API → Crie uma chave
3. Abra `js/app.js` e substitua na linha 8:

```js
const API_KEY = "SUA_CHAVE_AQUI";
```

---

## Tecnologias

- HTML5 + CSS3 (sem frameworks)
- JavaScript puro (vanilla ES2020+)
- [TMDB API](https://developers.themoviedb.org/) — dados de filmes e séries
- Google Fonts: Bebas Neue + DM Sans
- localStorage para persistência de favoritos

---

## Próximos passos sugeridos

- [ ] Adicionar paginação / scroll infinito
- [ ] Página de detalhes dedicada (em vez de modal)
- [ ] Trailer do YouTube embutido
- [ ] Sistema de avaliação do usuário
- [ ] Modo offline com cache
