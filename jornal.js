(() => {
  "use strict";

  // Edite esta lista para alterar as notícias do portal.
  const ARTICLES = [
    {
      id: 1,
      category: "Jogos",
      title: "Uma nova aventura em Lumiose City está chegando",
      description:
        "Tudo o que você precisa saber sobre Pokémon Legends: Z-A e o retorno à região de Kalos.",
      time: "Há 2 horas",
      pokemon: 718,
      color: "mint",
    },
    {
      id: 2,
      category: "TCG",
      title: "Megaevoluções: o poder que vai transformar seu próximo deck",
      description: "Relembre as cartas e os Pokémon que conquistaram os treinadores.",
      time: "Há 3 horas",
      pokemon: 6,
      color: "peach",
    },
    {
      id: 3,
      category: "Pokémon GO",
      title: "Prepare as Pokébolas: a próxima aventura começa lá fora",
      description: "Dicas para aproveitar cada encontro e explorar o mundo com seu parceiro.",
      time: "Há 5 horas",
      pokemon: 25,
      color: "blue",
    },
    {
      id: 4,
      category: "Anime",
      title: "Novos horizontes, novas histórias e muitos Pokémon",
      description: "Conheça os companheiros que tornam cada jornada inesquecível.",
      time: "Há 6 horas",
      pokemon: 906,
      color: "mint",
    },
    {
      id: 5,
      category: "Jogos",
      title: "De volta a Kalos: conheça os parceiros desta jornada",
      description: "Chikorita, Tepig e Totodile: qual deles vai acompanhar você?",
      time: "Há 8 horas",
      pokemon: 158,
      color: "blue",
    },
    {
      id: 6,
      category: "Comunidade",
      title: "O que faz de um Pokémon o seu favorito?",
      description: "Histórias, memórias e os encontros que ficam para sempre.",
      time: "Ontem",
      pokemon: 133,
      color: "peach",
    },
  ];

  const DAILY_POKEMON = [
    {
      id: 1,
      name: "Bulbasaur",
      types: ["Planta", "Veneno"],
      text: "Uma pequena semente. Um mundo de possibilidades.",
    },
    {
      id: 4,
      name: "Charmander",
      types: ["Fogo"],
      text: "Uma pequena chama para uma grande aventura.",
    },
    {
      id: 7,
      name: "Squirtle",
      types: ["Água"],
      text: "Pequeno no tamanho. Gigante no espírito de aventura.",
    },
  ];

  const CATEGORY_LABELS = {
    TCG: "TRADING CARD GAME",
    "Pokémon GO": "O MUNDO É A SUA AVENTURA",
    DEFAULT: "EXPLORE. DESCUBRA. EVOLUA.",
  };

  const CATEGORY_BODIES = {
    TCG: "Para quem gosta do Pokémon Estampas Ilustradas, conhecer as habilidades de cada carta é o primeiro passo. Experimente combinações, explore estratégias e, acima de tudo, divirta-se montando um deck com a sua personalidade.",
    "Pokémon GO":
      "Antes de sair para explorar, confira seus itens, prepare as Pokébolas e escolha o seu companheiro. Lembre-se de respeitar os espaços públicos e prestar atenção ao seu redor durante a aventura.",
    DEFAULT:
      "De treinadores iniciantes a fãs de longa data, sempre existe algo novo para conhecer. Explore os Pokémon, descubra suas características e escolha os parceiros que mais combinam com você.",
  };

  const ICON_PATHS = {
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    external: '<path d="M14 4h6v6M20 4 10 14"/><path d="M10 4H4v16h16v-6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    refresh:
      '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1"/>',
    flame:
      '<path d="M13 3s1 5-2 7c-1-2-3-3-3-3s1 3-2 6a7 7 0 1 0 12-1c-1-2-3-3-3-3s0 3-2 4c2-5 0-10 0-10Z"/>',
  };

  const INITIAL_VISIBLE = 3;
  const state = {
    category: "Tudo",
    query: "",
    visible: INITIAL_VISIBLE,
    dailyIndex: 0,
    previousOverflow: "",
  };

  // Cache de elementos do DOM
  const byId = (id) => document.getElementById(id);
  const els = {
    mainNav: byId("main-nav"),
    menuToggle: byId("menu-toggle"),
    searchBar: byId("search-bar"),
    searchToggle: byId("search-toggle"),
    searchInput: byId("search-input"),
    searchClose: byId("search-close"),
    searchResult: byId("search-result"),
    newsSection: byId("noticias"),
    newsGrid: byId("news-grid"),
    emptyState: byId("empty-state"),
    resetFilters: byId("reset-filters"),
    loadMore: byId("load-more"),
    dailyRefresh: byId("daily-refresh"),
    dailyId: byId("daily-id"),
    dailyImage: byId("daily-image"),
    dailyName: byId("daily-name"),
    dailyDescription: byId("daily-description"),
    dailyTypes: byId("daily-types"),
    dailyLink: byId("daily-link"),
    dialog: byId("article-dialog"),
    articleClose: byId("article-close"),
    articleArt: byId("article-art"),
    articleImage: byId("article-image"),
    articleCategory: byId("article-category"),
    articleTitle: byId("article-title"),
    articleDescription: byId("article-description"),
    articleBody: byId("article-body"),
  };

  // Utilitários
  const getArtworkUrl = (id) =>
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

  const normalizeText = (text) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const escapeHTML = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
    );

  const createIcon = (name, size = 20) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ICON_PATHS.arrow}</svg>`;

  const debounce = (fn, delay = 150) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  // Inicialização de Ícones
  function initIcons() {
    document.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = createIcon(el.dataset.icon, Number(el.dataset.size) || 20);
    });
  }

  // Renderização de Notícias
  function renderNews() {
    const normalizedQuery = normalizeText(state.query);
    const filtered = ARTICLES.filter((article) => {
      const matchesCategory = state.category === "Tudo" || article.category === state.category;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      const searchableText = normalizeText(
        `${article.title} ${article.description} ${article.category}`,
      );
      return searchableText.includes(normalizedQuery);
    });

    els.newsGrid.innerHTML = filtered
      .slice(0, state.visible)
      .map((article) => {
        const badgeLabel = CATEGORY_LABELS[article.category] || CATEGORY_LABELS.DEFAULT;
        const formattedNumber = String(article.id).padStart(2, "0");

        return `
          <article class="news-card" data-article="${article.id}" tabindex="0" role="button" aria-label="Ler: ${escapeHTML(article.title)}">
            <div class="card-art art-${article.color}">
              <span class="card-art-circle"></span>
              <span class="card-number">${formattedNumber}</span>
              <img src="${getArtworkUrl(article.pokemon)}" alt="" loading="lazy" decoding="async" width="155" height="140" />
              <span class="image-label">${badgeLabel}</span>
              <span class="card-open">${createIcon("arrow", 17)}</span>
            </div>
            <div class="card-body">
              <span class="category-label ${article.color}">${escapeHTML(article.category)}</span>
              <h3>${escapeHTML(article.title)}</h3>
              <p>${escapeHTML(article.description)}</p>
              <span class="time">${escapeHTML(article.time)}<span>•</span> 4 min de leitura</span>
            </div>
          </article>`;
      })
      .join("");

    els.emptyState.hidden = filtered.length !== 0;
    els.loadMore.hidden = filtered.length <= state.visible;
    els.searchResult.hidden = !state.query;

    if (state.query) {
      const countLabel = filtered.length === 1 ? "notícia" : "notícias";
      els.searchResult.textContent = `Resultados para “${state.query}” · ${filtered.length} ${countLabel}`;
    }

    syncCategoryButtons();
  }

  function syncCategoryButtons() {
    document
      .querySelectorAll(".nav-links [data-category], .category-tabs [data-category]")
      .forEach((button) => {
        const isActive = button.dataset.category === state.category;
        const activeClass = button.closest(".nav-links") ? "active" : "selected";
        button.classList.toggle(activeClass, isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
  }

  // Navegação & Filtros
  function setCategory(category, shouldScroll = false) {
    state.category = category;
    state.visible = INITIAL_VISIBLE;
    els.mainNav.classList.remove("is-open");
    els.menuToggle.setAttribute("aria-expanded", "false");
    renderNews();

    if (shouldScroll) {
      els.newsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setSearchOpen(isOpen) {
    els.searchBar.hidden = !isOpen;
    els.searchToggle.setAttribute("aria-expanded", String(isOpen));
    els.searchToggle.setAttribute("aria-label", isOpen ? "Fechar busca" : "Abrir busca");

    if (isOpen) {
      els.searchInput.focus();
    } else {
      state.query = "";
      state.visible = INITIAL_VISIBLE;
      els.searchInput.value = "";
      renderNews();
      els.searchToggle.focus();
    }
  }

  // Pokémon do Dia
  function updateDailyPokemon() {
    state.dailyIndex = (state.dailyIndex + 1) % DAILY_POKEMON.length;
    const pokemon = DAILY_POKEMON[state.dailyIndex];

    els.dailyId.textContent = `Nº ${String(pokemon.id).padStart(4, "0")}`;
    els.dailyImage.src = getArtworkUrl(pokemon.id);
    els.dailyImage.alt = pokemon.name;
    els.dailyName.textContent = pokemon.name;
    els.dailyDescription.textContent = pokemon.text;

    els.dailyTypes.replaceChildren(
      ...pokemon.types.map((type) => {
        const span = document.createElement("span");
        span.textContent = type;
        return span;
      }),
    );

    els.dailyLink.href = `https://pokemondb.net/pokedex/${pokemon.name.toLowerCase()}`;
  }

  // Modal de Artigo
  function openArticle(id) {
    const article = ARTICLES.find((item) => item.id === Number(id));
    if (!article || els.dialog.open) return;

    els.articleArt.className = `modal-art art-${article.color}`;
    els.articleImage.src = getArtworkUrl(article.pokemon);
    els.articleCategory.className = `category-label ${article.color}`;
    els.articleCategory.textContent = `${article.category} · ESPECIAL POKÉPOST`;
    els.articleTitle.textContent = article.title;
    els.articleDescription.textContent = article.description;
    els.articleBody.textContent = CATEGORY_BODIES[article.category] || CATEGORY_BODIES.DEFAULT;

    state.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    els.dialog.showModal();
    els.dialog.scrollTop = 0;
    els.dialog.querySelector(".article-modal").scrollTop = 0;
  }

  // Event Listeners
  function bindEvents() {
    els.searchToggle.addEventListener("click", () => setSearchOpen(els.searchBar.hidden));
    els.searchClose.addEventListener("click", () => setSearchOpen(false));

    const handleSearchInput = debounce((value) => {
      state.query = value;
      state.visible = ARTICLES.length;
      renderNews();
    }, 150);

    els.searchInput.addEventListener("input", (e) => handleSearchInput(e.target.value));
    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setSearchOpen(false);
      if (e.key === "Enter") els.newsSection.scrollIntoView({ behavior: "smooth" });
    });

    els.menuToggle.addEventListener("click", () => {
      const isOpen = els.mainNav.classList.toggle("is-open");
      els.menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    els.loadMore.addEventListener("click", () => {
      const previousCount = state.visible;
      state.visible += INITIAL_VISIBLE;
      renderNews();
      els.newsGrid.children[previousCount]?.focus();
    });

    els.resetFilters.addEventListener("click", () => {
      state.query = "";
      els.searchInput.value = "";
      setCategory("Tudo", false);
      document.querySelector(".category-tabs button")?.focus();
    });

    els.dailyRefresh.addEventListener("click", updateDailyPokemon);

    els.articleClose.addEventListener("click", () => els.dialog.close());
    els.dialog.addEventListener("click", (e) => {
      if (e.target === els.dialog) els.dialog.close();
    });
    els.dialog.addEventListener("close", () => {
      document.body.style.overflow = state.previousOverflow;
    });

    document.addEventListener("click", (e) => {
      const categoryButton = e.target.closest("[data-category]");
      if (categoryButton) {
        const shouldScroll = !categoryButton.closest(".category-tabs");
        setCategory(categoryButton.dataset.category, shouldScroll);
      }

      const articleEl = e.target.closest("[data-article]");
      if (articleEl) openArticle(articleEl.dataset.article);
    });

    document.addEventListener("keydown", (e) => {
      const articleEl = e.target.closest('[data-article][role="button"]');
      if (articleEl && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openArticle(articleEl.dataset.article);
      }
    });
  }

  // Inicialização
  initIcons();
  bindEvents();
  renderNews();
})();