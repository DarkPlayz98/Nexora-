(() => {
  const brand = {
    name: 'Nexora',
    tagline: 'Build, play, and publish anywhere — even offline.',
  };

  const categories = [
    'Adventure',
    'Horror',
    'Survival',
    'Racing',
    'Simulator',
    'RPG',
    'Fighting',
    'Shooter',
    'Strategy',
    'Obby',
    'Sandbox',
    'Tycoon',
    'Casual',
    'Educational',
  ];

  const games = [
    {
      id: 'skyforge',
      name: 'Skyforge Islands',
      creator: 'Nexora Studio',
      genre: 'Adventure',
      players: 1284,
      rating: 4.8,
      favorites: 9180,
      offline: true,
      version: 10,
      description: 'Explore floating islands, build routes, and test lightweight multiplayer traversal.',
      assets: [
        { id: 'terrain-sky', version: 3, hash: 'sha256-terrain-sky-v3', size: 8200000 },
        { id: 'castle-kit', version: 2, hash: 'sha256-castle-kit-v2', size: 5100000 },
      ],
    },
    {
      id: 'neon-karts',
      name: 'Neon Karts',
      creator: 'Pixel Drift',
      genre: 'Racing',
      players: 842,
      rating: 4.6,
      favorites: 6210,
      offline: false,
      version: 7,
      description: 'Fast arcade racing with server-authoritative checkpoints and parties.',
      assets: [{ id: 'kart-core', version: 4, hash: 'sha256-kart-core-v4', size: 2400000 }],
    },
    {
      id: 'botany-base',
      name: 'Botany Base',
      creator: 'Greenlight',
      genre: 'Educational',
      players: 293,
      rating: 4.5,
      favorites: 2180,
      offline: true,
      version: 3,
      description: 'A cozy science sandbox that teaches plant systems and resource loops.',
      assets: [{ id: 'plant-pack', version: 1, hash: 'sha256-plant-pack-v1', size: 900000 }],
    },
  ];

  class ContentAddressableCache {
    constructor() {
      this.assets = new Map(JSON.parse(localStorage.getItem('nexora.assets') || '[]'));
      this.downloads = new Map(JSON.parse(localStorage.getItem('nexora.downloads') || '[]'));
    }

    hasAsset(asset) {
      return this.assets.get(asset.hash)?.version === asset.version;
    }

    missingAssets(game) {
      return game.assets.filter((asset) => !this.hasAsset(asset));
    }

    installGame(game) {
      this.missingAssets(game).forEach((asset) => {
        this.assets.set(asset.hash, { ...asset, storedAt: new Date().toISOString() });
      });
      this.downloads.set(game.id, {
        gameId: game.id,
        version: game.version,
        assetHashes: game.assets.map((asset) => asset.hash),
        lastPlayed: new Date().toISOString(),
        keepOffline: true,
      });
      this.persist();
    }

    persist() {
      localStorage.setItem('nexora.assets', JSON.stringify([...this.assets]));
      localStorage.setItem('nexora.downloads', JSON.stringify([...this.downloads]));
    }

    storageUsed() {
      return [...this.assets.values()].reduce((total, asset) => total + asset.size, 0);
    }
  }

  const cache = new ContentAddressableCache();
  const state = {
    route: 'Home',
    offline: !navigator.onLine,
    project: {
      id: 'proj-new-island',
      name: 'New Island',
      version: 1,
      scene: { terrain: 'flat', objects: [] },
      scripts: [],
      offlineEditable: true,
    },
  };

  const navItems = ['Home', 'Discover', 'Create', 'Friends', 'Profile'];

  function recommend({ offlineOnly = false } = {}) {
    return games
      .filter((game) => !offlineOnly || cache.downloads.has(game.id) || game.offline)
      .sort((a, b) => Number(b.offline) - Number(a.offline) || b.players - a.players);
  }

  function formatBytes(bytes) {
    return `${(bytes / 1000000).toFixed(1)} MB`;
  }

  function gameCard(game) {
    const downloaded = cache.downloads.has(game.id);
    return `
      <article class="card">
        <div class="thumb"><span>${game.genre}</span></div>
        <div class="card-body">
          <p class="eyebrow">${downloaded ? 'AVAILABLE OFFLINE' : game.offline ? 'OFFLINE SUPPORTED' : 'ONLINE'}</p>
          <h3>${game.name}</h3>
          <p>${game.description}</p>
          <p class="meta">by ${game.creator} • ${game.players.toLocaleString()} playing • ★ ${game.rating}</p>
          <div class="actions">
            <button data-play="${game.id}">Play</button>
            <button data-download="${game.id}">${downloaded ? '✓ Ready Offline' : 'Download for Offline'}</button>
          </div>
        </div>
      </article>`;
  }

  function renderHome() {
    const rows = [
      ['Continue Playing', recommend().slice(0, 2)],
      ['Recommended', recommend().slice(0, 3)],
      ['Trending', [...games].sort((a, b) => b.players - a.players)],
      ['Popular', [...games].sort((a, b) => b.favorites - a.favorites)],
      ['Recently Played', recommend().slice(0, 1)],
      ['New Games', [...games].reverse()],
      ['Games From Friends', games.slice(1, 3)],
      ['Offline Games', recommend({ offlineOnly: true })],
      ['Downloaded Games', games.filter((game) => cache.downloads.has(game.id))],
    ];

    return `
      <section class="hero">
        <p class="eyebrow">AI creation + mobile creation + PC creation + offline-first</p>
        <h1>${brand.name}</h1>
        <p>${brand.tagline}</p>
      </section>
      ${rows
        .map(
          ([title, rowGames]) => `
            <section>
              <div class="section-heading"><h2>${title}</h2><button>See all</button></div>
              <div class="grid">${rowGames.length ? rowGames.map(gameCard).join('') : '<p class="empty">No downloads yet. Choose a game and tap Download for Offline.</p>'}</div>
            </section>`,
        )
        .join('')}`;
  }

  function renderDiscover() {
    return `
      <section class="toolbar">
        <input id="search" placeholder="Search games, creators, assets, groups" />
        <select>${categories.map((category) => `<option>${category}</option>`).join('')}</select>
        <button>AI recommendations</button>
      </section>
      <div class="grid">${games.map(gameCard).join('')}</div>`;
  }

  function renderCreate() {
    return `
      <section class="editor">
        <aside>
          <h2>Hierarchy</h2>
          <button id="addCube">Add Cube</button>
          <button id="aiZombie">Nexora AI: zombie survival</button>
          <button id="publish">Publish</button>
          <pre>${JSON.stringify(state.project, null, 2)}</pre>
        </aside>
        <main>
          <div class="viewport">
            <strong>3D Viewport</strong>
            <small>Touch: one finger camera • two fingers pan • pinch zoom • long press menu</small>
          </div>
          <div class="tools">
            <button>Move</button><button>Rotate</button><button>Scale</button><button>Terrain</button>
            <button>Materials</button><button>Scripts</button><button>Play-test</button><button>Undo</button>
          </div>
        </main>
        <aside>
          <h2>Inspector</h2>
          <p>Scripts are sandboxed. AI changes use Preview → Apply → Undo.</p>
          <p>Offline cache: ${formatBytes(cache.storageUsed())}</p>
        </aside>
      </section>`;
  }

  function renderPlaceholder(route) {
    return `
      <section class="hero">
        <p class="eyebrow">Foundational MVP</p>
        <h1>${route}</h1>
        <p>This area is available as a real navigation surface. Advanced social, profile, and marketplace actions are clearly unavailable until implemented.</p>
      </section>`;
  }

  function render() {
    document.body.classList.toggle('offline', state.offline);
    document.querySelector('#app').innerHTML = `
      <header>
        <b>${brand.name}</b>
        <span>${brand.tagline}</span>
        <mark>${state.offline ? 'OFFLINE MODE' : 'ONLINE'}</mark>
      </header>
      <nav>${navItems.map((item) => `<button data-route="${item}" class="${state.route === item ? 'active' : ''}">${item}</button>`).join('')}</nav>
      <main>${state.route === 'Home' ? renderHome() : state.route === 'Discover' ? renderDiscover() : state.route === 'Create' ? renderCreate() : renderPlaceholder(state.route)}</main>`;
  }

  document.addEventListener('click', (event) => {
    const route = event.target.dataset.route;
    const downloadId = event.target.dataset.download;

    if (route) {
      state.route = route;
      render();
      return;
    }

    if (downloadId) {
      cache.installGame(games.find((game) => game.id === downloadId));
      render();
      return;
    }

    if (event.target.id === 'addCube') {
      state.project.scene.objects.push({ type: 'cube', position: [0, 1, 0] });
      state.project.version += 1;
      render();
      return;
    }

    if (event.target.id === 'aiZombie') {
      state.project.scene.objects.push({ type: 'npc', name: 'Zombie', behavior: 'chase-player' });
      state.project.scripts.push({ name: 'round-system.nx', status: 'preview' });
      state.project.version += 1;
      render();
    }
  });

  window.addEventListener('online', () => {
    state.offline = false;
    render();
  });
  window.addEventListener('offline', () => {
    state.offline = true;
    render();
  });
  window.addEventListener('error', (event) => {
    document.querySelector('#app').innerHTML = `<section class="hero"><h1>Nexora could not start</h1><p>${event.message}</p></section>`;
  });

  render();
})();
