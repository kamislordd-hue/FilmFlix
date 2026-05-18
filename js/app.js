// ============================================================
//  FilmFlix — app.js
//  API: TMDB (https://www.themoviedb.org/)
//  Troque API_KEY pela sua chave em https://www.themoviedb.org/settings/api
// ============================================================

const API_KEY  = "2dca580c2a14b55200e784d157207b4d";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_W342 = "https://image.tmdb.org/t/p/w342";
const IMG_W780 = "https://image.tmdb.org/t/p/w780";
const IMG_W45  = "https://image.tmdb.org/t/p/w45";

// ---- Estado global ----
let favorites        = JSON.parse(localStorage.getItem("ffx_favs") || "[]");
let continueWatching = JSON.parse(localStorage.getItem("ffx_cw")   || "[]");
let currentSection   = "home";
let genreFilter      = 0;
let searchTimeout    = null;

// ---- Gêneros ----
const GENRES = [
  { id: 0,     name: "Todos"           },
  { id: 28,    name: "Ação"            },
  { id: 35,    name: "Comédia"         },
  { id: 18,    name: "Drama"           },
  { id: 27,    name: "Terror"          },
  { id: 878,   name: "Ficção Científica"},
  { id: 10749, name: "Romance"         },
  { id: 16,    name: "Animação"        },
  { id: 53,    name: "Suspense"        },
  { id: 99,    name: "Documentário"    },
  { id: 12,    name: "Aventura"        },
];

// ================================================================
//  UTILITÁRIOS
// ================================================================

async function apiGet(path) {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${BASE_URL}${path}${sep}api_key=${API_KEY}&language=pt-BR`);
  return res.json();
}

function saveFavs() { localStorage.setItem("ffx_favs", JSON.stringify(favorites)); }
function saveCW()   { localStorage.setItem("ffx_cw",   JSON.stringify(continueWatching)); }

function isFav(id) { return favorites.some(f => f.id === id); }

function toggleFav(movie) {
  if (isFav(movie.id)) {
    favorites = favorites.filter(f => f.id !== movie.id);
    showToast("Removido da lista");
  } else {
    favorites.push(movie);
    showToast("Adicionado à Minha Lista!");
  }
  saveFavs();
  refreshFavButtons(movie.id);
}

function addToContinue(movie) {
  if (!continueWatching.find(m => m.id === movie.id)) {
    continueWatching.unshift(movie);
    if (continueWatching.length > 12) continueWatching.pop();
    saveCW();
    showToast(`Assistindo: ${movie.title || movie.name}`);
  }
  closeModal();
}

function refreshFavButtons(id) {
  const on = isFav(id);
  document.querySelectorAll(`.card-fav-btn[data-id="${id}"]`).forEach(btn => {
    btn.classList.toggle("on", on);
    btn.innerHTML = on ? heartIconFilled() : heartIconOutline();
  });
  // modal button
  const mBtn = document.querySelector(".modal-fav-btn");
  if (mBtn && parseInt(mBtn.dataset.id) === id) {
    mBtn.textContent = on ? "✓ Na lista" : "+ Minha Lista";
    mBtn.classList.toggle("danger", on);
    mBtn.classList.toggle("secondary", !on);
  }
}

function heartIconOutline() {
  return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
}
function heartIconFilled() {
  return `<svg width="13" height="13" viewBox="0 0 24 24" fill="#E50914" stroke="#E50914" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

function playIcon(size = 16) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>`;
}
function infoIcon(size = 16) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
}
function closeIcon(size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
}
function shareIcon(size = 14) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`;
}

// ================================================================
//  COMPONENTES HTML
// ================================================================

function movieCardHTML(movie, badge = "", progress = 0) {
  const fav     = isFav(movie.id);
  const title   = movie.title || movie.name || "";
  const year    = (movie.release_date || movie.first_air_date || "").slice(0, 4);
  const score   = (movie.vote_average || 0).toFixed(1);
  const imgSrc  = movie.poster_path ? `${IMG_W342}${movie.poster_path}` : null;
  const movieJSON = JSON.stringify(movie).replace(/"/g, "&quot;");

  return `
    <div class="card" onclick="openModal(${movie.id}, '${movie.media_type || "movie"}')">
      ${imgSrc
        ? `<img src="${imgSrc}" alt="${title}" loading="lazy">`
        : `<div class="card-ph">🎬</div>`}
      ${badge ? `<div class="card-badge">${badge}</div>` : ""}
      <button
        class="card-fav-btn ${fav ? "on" : ""}"
        data-id="${movie.id}"
        onclick="event.stopPropagation(); toggleFav(${movieJSON})"
        title="${fav ? "Remover" : "Adicionar à lista"}"
      >${fav ? heartIconFilled() : heartIconOutline()}</button>
      <div class="card-hover-overlay">
        <div class="score-circle">${score}</div>
      </div>
      <div class="card-overlay">
        <div class="card-title">${title}</div>
        <div class="card-year">${year}</div>
      </div>
      ${progress > 0
        ? `<div class="progress-bar"><div class="progress-fill" style="width:${progress}%"></div></div>`
        : ""}
    </div>`;
}

function rowHTML(title, movies, badges = []) {
  if (!movies || !movies.length) return "";
  return `
    <div class="row-section">
      <div class="row-header">
        <span class="row-title">${title}</span>
        <button class="see-all">Ver tudo</button>
      </div>
      <div class="cards-row">
        ${movies.slice(0, 20).map((m, i) => movieCardHTML(m, badges[i] || "")).join("")}
      </div>
    </div>`;
}

function heroHTML(movie) {
  if (!movie) return "";
  const title   = movie.title || movie.name || "";
  const year    = (movie.release_date || movie.first_air_date || "").slice(0, 4);
  const score   = (movie.vote_average || 0).toFixed(1);
  const match   = Math.min(99, Math.round(70 + (movie.vote_average || 5) * 2));
  const fav     = isFav(movie.id);
  const movieJSON = JSON.stringify(movie).replace(/'/g, "&#39;").replace(/"/g, "&quot;");

  return `
    <div class="hero">
      ${movie.backdrop_path
        ? `<img class="hero-backdrop" src="${IMG_W780}${movie.backdrop_path}" alt="${title}">`
        : `<div class="hero-backdrop-ph"></div>`}
      <div class="hero-overlay"></div>
      <div class="hero-content">
        <div class="hero-eyebrow">
          <span class="hero-badge">EM ALTA</span>
          <span class="hero-rank">#1 no Brasil hoje</span>
        </div>
        <div class="hero-title">${title}</div>
        <div class="hero-meta">
          <span class="match">${match}% relevante</span>
          <span class="year">${year}</span>
          <span class="score">★ ${score}</span>
        </div>
        <div class="hero-desc">${movie.overview || "Sem descrição disponível."}</div>
        <div class="hero-actions">
          <button class="btn btn-play" onclick="openModal(${movie.id})">
            ${playIcon(18)} Assistir
          </button>
          <button class="btn btn-info" onclick="openModal(${movie.id})">
            ${infoIcon(18)} Mais info
          </button>
          <button class="btn btn-fav ${fav ? "on" : ""}" onclick="toggleFav(${movieJSON})">
            ${fav ? heartIconFilled() : heartIconOutline()} ${fav ? "Na lista" : "Minha lista"}
          </button>
        </div>
      </div>
    </div>`;
}

function genreBarHTML() {
  return `
    <div class="genre-bar">
      ${GENRES.map(g => `
        <button class="genre-pill ${genreFilter === g.id ? "active" : ""}" onclick="filterGenre(${g.id})">
          ${g.name}
        </button>`).join("")}
    </div>`;
}

function loadingHTML() {
  return `<div class="loading">Carregando</div>`;
}

// ================================================================
//  SEÇÕES PRINCIPAIS
// ================================================================

async function renderHome() {
  const mc = document.getElementById("main-content");
  mc.innerHTML = loadingHTML();

  const [popular, topRated, action, upcoming, animation] = await Promise.all([
    apiGet("/movie/popular"),
    apiGet("/movie/top_rated"),
    apiGet("/discover/movie?with_genres=28"),
    apiGet("/movie/upcoming"),
    apiGet("/discover/movie?with_genres=16"),
  ]);

  const topBadges = ["#1","#2","#3","#4","#5","#6","#7","#8","#9","#10"];

  const cwSection = continueWatching.length
    ? `<div class="row-section">
        <div class="row-header">
          <span class="row-title">Continuar assistindo</span>
        </div>
        <div class="cards-row">
          ${continueWatching.map(m => movieCardHTML(m, "", Math.round(15 + Math.random() * 75))).join("")}
        </div>
      </div>`
    : "";

  mc.innerHTML =
    heroHTML(popular.results[0]) +
    genreBarHTML() +
    cwSection +
    rowHTML("Em alta agora",    popular.results.slice(0, 20), topBadges) +
    rowHTML("Mais bem avaliados", topRated.results.slice(0, 20)) +
    rowHTML("Ação & Aventura",    action.results.slice(0, 20)) +
    rowHTML("Em breve",           upcoming.results.slice(0, 20)) +
    rowHTML("Animações",          animation.results.slice(0, 20));
}

async function renderMovies() {
  const mc = document.getElementById("main-content");
  mc.innerHTML = loadingHTML();

  const [popular, action, comedy, scifi, thriller, horror] = await Promise.all([
    apiGet("/movie/popular"),
    apiGet("/discover/movie?with_genres=28"),
    apiGet("/discover/movie?with_genres=35"),
    apiGet("/discover/movie?with_genres=878"),
    apiGet("/discover/movie?with_genres=53"),
    apiGet("/discover/movie?with_genres=27"),
  ]);

  mc.innerHTML =
    heroHTML(popular.results[1]) +
    rowHTML("Filmes populares",   popular.results.slice(0, 20)) +
    rowHTML("Ação",               action.results.slice(0,  20)) +
    rowHTML("Comédia",            comedy.results.slice(0,  20)) +
    rowHTML("Ficção Científica",  scifi.results.slice(0,   20)) +
    rowHTML("Suspense",           thriller.results.slice(0,20)) +
    rowHTML("Terror",             horror.results.slice(0,  20));
}

async function renderSeries() {
  const mc = document.getElementById("main-content");
  mc.innerHTML = loadingHTML();

  const [popular, topRated, drama, crime] = await Promise.all([
    apiGet("/tv/popular"),
    apiGet("/tv/top_rated"),
    apiGet("/discover/tv?with_genres=18"),
    apiGet("/discover/tv?with_genres=80"),
  ]);

  const heroMovie = { ...popular.results[0], title: popular.results[0].name };

  mc.innerHTML =
    heroHTML(heroMovie) +
    rowHTML("Séries populares",   popular.results.slice(0, 20).map(m => ({ ...m, title: m.name }))) +
    rowHTML("Mais bem avaliadas", topRated.results.slice(0, 20).map(m => ({ ...m, title: m.name }))) +
    rowHTML("Drama",              drama.results.slice(0, 20).map(m => ({ ...m, title: m.name }))) +
    rowHTML("Crime",              crime.results.slice(0, 20).map(m => ({ ...m, title: m.name })));
}

function renderFavorites() {
  const mc = document.getElementById("main-content");

  if (!favorites.length) {
    mc.innerHTML = `
      <div style="padding-top:80px">
        <div class="empty-state">
          <div class="icon">♡</div>
          <p>Sua lista está vazia.<br>Adicione filmes e séries clicando no coração.</p>
        </div>
      </div>`;
    return;
  }

  mc.innerHTML = `
    <div style="padding-top:80px">
      <div class="row-header">
        <span class="row-title">Minha Lista</span>
        <span style="font-size:13px;color:var(--hint)">${favorites.length} título${favorites.length > 1 ? "s" : ""}</span>
      </div>
      <div class="movies-grid">
        ${favorites.map(m => movieCardHTML(m)).join("")}
      </div>
    </div>`;
}

async function renderSearch(query) {
  const mc = document.getElementById("main-content");
  mc.innerHTML = loadingHTML();

  const [movies, tv] = await Promise.all([
    apiGet(`/search/movie?query=${encodeURIComponent(query)}`),
    apiGet(`/search/tv?query=${encodeURIComponent(query)}`),
  ]);

  const movieResults = movies.results || [];
  const tvResults    = (tv.results || []).map(m => ({ ...m, title: m.name }));

  mc.innerHTML = `
    <div style="padding-top:80px">
      <div class="search-header">
        Resultados para "<b>${query}</b>"
        — ${movieResults.length + tvResults.length} encontrados
      </div>
      ${movieResults.length ? rowHTML("Filmes", movieResults) : ""}
      ${tvResults.length    ? rowHTML("Séries", tvResults)    : ""}
      ${!movieResults.length && !tvResults.length
        ? `<div class="empty-state" style="padding-top:60px">
            <div class="icon">🔍</div>
            <p>Nenhum resultado para "<b style="color:var(--text)">${query}</b>"</p>
          </div>`
        : ""}
    </div>`;
}

async function filterGenre(id) {
  genreFilter = id;
  if (id === 0) { renderHome(); return; }

  const mc = document.getElementById("main-content");
  mc.innerHTML = loadingHTML();

  const genreName = GENRES.find(g => g.id === id)?.name || "";
  const [page1, page2] = await Promise.all([
    apiGet(`/discover/movie?with_genres=${id}&page=1`),
    apiGet(`/discover/movie?with_genres=${id}&page=2`),
  ]);

  const movies = [...(page1.results || []), ...(page2.results || [])];

  mc.innerHTML =
    genreBarHTML() +
    rowHTML(genreName, movies);
}

// ================================================================
//  MODAL
// ================================================================

async function openModal(id, type = "movie") {
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
      <div class="modal">${loadingHTML()}</div>
    </div>`;

  try {
    const endpoint = type === "tv" ? `/tv/${id}` : `/movie/${id}`;
    const [details, credits] = await Promise.all([
      apiGet(endpoint),
      apiGet(`${endpoint}/credits`),
    ]);

    const title   = details.title || details.name || "";
    const year    = (details.release_date || details.first_air_date || "").slice(0, 4);
    const score   = (details.vote_average || 0).toFixed(1);
    const votes   = (details.vote_count || 0).toLocaleString("pt-BR");
    const runtime = details.runtime
      ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`
      : details.number_of_seasons
        ? `${details.number_of_seasons} temporada${details.number_of_seasons > 1 ? "s" : ""}`
        : "";
    const genres  = (details.genres || []).map(g => `<span class="tag">${g.name}</span>`).join("");
    const fav     = isFav(details.id);
    const cast    = (credits.cast || []).slice(0, 8);
    const detailsJSON = JSON.stringify(details).replace(/"/g, "&quot;");

    const castHTML = cast.length ? `
      <div class="cast-section">
        <div class="cast-label">Elenco</div>
        <div class="cast-list">
          ${cast.map(c => `
            <div class="cast-item">
              <div class="cast-avatar">
                ${c.profile_path
                  ? `<img src="${IMG_W45}${c.profile_path}" alt="${c.name}" loading="lazy">`
                  : c.name.slice(0, 2)}
              </div>
              <div class="cast-name">${c.name}</div>
            </div>`).join("")}
        </div>
      </div>` : "";

    root.innerHTML = `
      <div class="modal-overlay" onclick="if(event.target===this)closeModal()">
        <div class="modal">
          ${details.backdrop_path
            ? `<img class="modal-img" src="${IMG_W780}${details.backdrop_path}" alt="${title}">`
            : `<div class="modal-img-ph">🎬</div>`}
          <div class="modal-img-overlay">
            <button class="modal-play-btn" onclick="addToContinue(${detailsJSON})">
              ${playIcon(18)} Assistir agora
            </button>
          </div>
          <div class="modal-body">
            <div class="modal-top">
              <div class="modal-title">${title}</div>
              <button class="modal-close" onclick="closeModal()">${closeIcon()}</button>
            </div>
            <div class="modal-tags">
              <span class="tag gold">★ ${score}</span>
              <span class="tag" style="color:var(--hint)">${votes} votos</span>
              ${year ? `<span class="tag">${year}</span>` : ""}
              ${runtime ? `<span class="tag">${runtime}</span>` : ""}
              ${genres}
            </div>
            ${details.overview ? `<div class="modal-overview">${details.overview}</div>` : ""}
            <div class="modal-actions">
              <button class="mact primary" onclick="addToContinue(${detailsJSON})">
                ${playIcon(14)} Assistir
              </button>
              <button
                class="mact ${fav ? "danger" : "secondary"} modal-fav-btn"
                data-id="${details.id}"
                onclick="toggleFav(${detailsJSON})"
              >${fav ? "✓ Na lista" : "+ Minha Lista"}</button>
              <button class="mact secondary" onclick="shareTitle('${title.replace(/'/g, "\\'")}')">
                ${shareIcon()} Compartilhar
              </button>
            </div>
            ${castHTML}
          </div>
        </div>
      </div>`;
  } catch (err) {
    console.error(err);
    closeModal();
    showToast("Erro ao carregar detalhes.");
  }
}

function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

function shareTitle(title) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(`Assistindo "${title}" no FilmFlix!`);
  }
  showToast(`Link copiado: ${title}`);
}

// ================================================================
//  NAVEGAÇÃO
// ================================================================

function navigate(section) {
  currentSection = section;
  genreFilter    = 0;
  closeModal();

  document.querySelectorAll(".nav-btn[data-section]").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.section === section);
  });

  if (section === "home")      renderHome();
  else if (section === "movies")    renderMovies();
  else if (section === "series")    renderSeries();
  else if (section === "favorites") renderFavorites();
}

// ================================================================
//  EVENTOS
// ================================================================

document.querySelectorAll(".nav-btn[data-section]").forEach(btn => {
  btn.addEventListener("click", () => navigate(btn.dataset.section));
});

document.getElementById("search-input").addEventListener("input", e => {
  clearTimeout(searchTimeout);
  const q = e.target.value.trim();
  if (q.length < 2) { navigate(currentSection); return; }
  searchTimeout = setTimeout(() => renderSearch(q), 420);
});

document.getElementById("notif-btn").addEventListener("click", () => {
  showToast("Sem novas notificações");
});

window.addEventListener("scroll", () => {
  document.getElementById("navbar").classList.toggle("scrolled", window.scrollY > 40);
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

// ================================================================
//  INICIALIZAR
// ================================================================

renderHome();
