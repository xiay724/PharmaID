// ==================== 应用状态 ====================
const state = {
  currentPage: 'home',
  searchQuery: '',
  activeCategory: 'all',
  currentPageNum: 1,
  pageSize: 12,
  viewMode: 'grid',
  favorites: JSON.parse(localStorage.getItem('tcm_favorites') || '[]'),
  filteredHerbs: [],
  allHerbs: []
};

// ==================== 初始化 ====================
function init() {
  state.allHerbs = HERB_DATABASE || [];
  state.filteredHerbs = [...state.allHerbs];
  updateHeroCount();
  updateFavCount();
  updateStats();
  renderCategoryFilters();
  renderHerbs();
  setupEventListeners();
  setupScrollListener();
}

function setupEventListeners() {
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.nav-links') && !e.target.closest('.mobile-menu-btn')) {
      closeMobileMenu();
    }
  });
}

function setupScrollListener() {
  const scrollBtn = document.getElementById('scrollTopBtn');
  window.addEventListener('scroll', function() {
    if (window.scrollY > 400) {
      scrollBtn.classList.add('visible');
    } else {
      scrollBtn.classList.remove('visible');
    }
  });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateHeroCount() {
  const heroCount = document.getElementById('heroCount');
  if (heroCount && state.allHerbs.length > 0) {
    heroCount.textContent = state.allHerbs.length + '+';
  }
  const aboutCount = document.getElementById('aboutHerbCount');
  if (aboutCount && state.allHerbs.length > 0) {
    aboutCount.textContent = state.allHerbs.length + '种中药材';
  }
}

// ==================== 导航 ====================
var _renderTimerId = null;

function startPageTransition() {
  var pc = document.getElementById('pageContent');
  if (pc) pc.classList.add('fading');
  if (_renderTimerId) {
    clearTimeout(_renderTimerId);
    _renderTimerId = null;
  }
  _imgLoadQueue = [];
  if (_imgLoadTimer) {
    clearInterval(_imgLoadTimer);
    _imgLoadTimer = null;
  }
}

function endPageTransition() {
  var pc = document.getElementById('pageContent');
  if (pc) pc.classList.remove('fading');
}

function navigateTo(page) {
  startPageTransition();
  setTimeout(function() {
    state.currentPage = page;
    state.searchQuery = '';
    state.activeCategory = 'all';
    state.currentPageNum = 1;
    state.showAll = false;

    document.getElementById('searchInput').value = '';

    document.querySelectorAll('.nav-links a').forEach(function(a) { a.classList.remove('active'); });
    var navLink = document.querySelector('[data-nav="' + page + '"]');
    if (navLink) navLink.classList.add('active');

    closeMobileMenu();

    var heroSection = document.getElementById('heroSection');
    var statsBar = document.getElementById('statsBar');
    var filterSection = document.getElementById('filterSection');
    var contentArea = document.getElementById('contentArea');
    var aboutSection = document.getElementById('aboutSection');
    var pagination = document.getElementById('pagination');
    var contentHeader = document.querySelector('.content-header');
    var heroBadge = document.querySelector('.hero-badge');
    var heroTitle = document.querySelector('.hero h2');
    var heroDesc = document.querySelector('.hero p');

    heroSection.style.display = 'none';
    statsBar.style.display = 'none';
    filterSection.style.display = 'none';
    contentArea.style.display = 'none';
    pagination.style.display = 'none';
    aboutSection.style.display = 'none';
    if (heroBadge) heroBadge.style.display = '';
    if (heroTitle) heroTitle.style.display = '';
    if (heroDesc) heroDesc.style.display = '';
    if (contentHeader) contentHeader.style.display = '';

    var herbGridBody = document.getElementById('herbGridBody');
    if (herbGridBody) {
      herbGridBody.style.maxHeight = '';
      herbGridBody.style.overflow = '';
    }

    if (page === 'about') {
      aboutSection.style.display = 'block';
      setTimeout(endPageTransition, 30);
      return;
    }

    if (page === 'search') {
      heroSection.style.display = '';
      if (heroBadge) heroBadge.style.display = 'none';
      if (heroTitle) heroTitle.style.display = 'none';
      if (heroDesc) heroDesc.style.display = 'none';
      statsBar.style.display = '';
      contentArea.style.display = '';
      if (contentHeader) contentHeader.style.display = 'none';
      pagination.style.display = '';
      state.filteredHerbs = [];
      updateStats();
      renderHerbs();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(function() { document.getElementById('searchInput').focus(); }, 300);
      setTimeout(endPageTransition, 30);
      return;
    }

    if (page === 'favorites') {
      statsBar.style.display = '';
      contentArea.style.display = '';
      if (contentHeader) contentHeader.style.display = 'none';
      pagination.style.display = '';
      state.filteredHerbs = state.allHerbs.filter(function(h) { return state.favorites.includes(h.id); });
      updateStats();
      renderHerbs();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(endPageTransition, 30);
      return;
    }

    heroSection.style.display = '';
    statsBar.style.display = '';
    filterSection.style.display = '';
    contentArea.style.display = '';
    pagination.style.display = '';
    state.filteredHerbs = state.allHerbs.slice();
    updateStats();
    renderHerbs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(endPageTransition, 30);
  }, 180);
}

function focusSearch() {
  navigateTo('search');
}

function navigateToAll() {
  startPageTransition();
  setTimeout(function() {
    state.currentPage = 'all';
    state.searchQuery = '';
    state.activeCategory = 'all';
    state.currentPageNum = 1;
    state.showAll = true;

    document.getElementById('searchInput').value = '';

    document.querySelectorAll('.nav-links a').forEach(function(a) { a.classList.remove('active'); });
    var allLink = document.querySelector('[data-nav="all"]');
    if (allLink) allLink.classList.add('active');

    closeMobileMenu();

    document.getElementById('heroSection').style.display = '';
    document.getElementById('statsBar').style.display = '';
    document.getElementById('filterSection').style.display = 'none';
    document.getElementById('contentArea').style.display = '';
    document.getElementById('aboutSection').style.display = 'none';

    var heroBadge = document.querySelector('.hero-badge');
    var heroTitle = document.querySelector('.hero h2');
    var heroDesc = document.querySelector('.hero p');
    var contentHeader = document.querySelector('.content-header');
    if (heroBadge) heroBadge.style.display = '';
    if (heroTitle) heroTitle.style.display = '';
    if (heroDesc) heroDesc.style.display = '';
    if (contentHeader) contentHeader.style.display = '';

    var herbBody = document.getElementById('herbGridBody');
    if (herbBody) {
      herbBody.classList.remove('collapsed');
      herbBody.style.maxHeight = 'none';
      herbBody.style.overflow = 'visible';
    }
    var contentToggle = document.getElementById('contentToggle');
    if (contentToggle) contentToggle.classList.remove('collapsed');

    state.filteredHerbs = state.allHerbs.slice();

    updateStats();
    renderHerbs();

    setTimeout(function() {
      var contentArea = document.getElementById('contentArea');
      if (contentArea) {
        contentArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 400);

    setTimeout(endPageTransition, 30);
  }, 180);
}

function toggleMobileMenu() {
  var nav = document.getElementById('navLinks');
  nav.classList.toggle('open');
  var btn = document.querySelector('.mobile-menu-btn');
  var isOpen = nav.classList.contains('open');
  if (btn) btn.textContent = isOpen ? '\u2715' : '\u2630';
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

function closeMobileMenu() {
  document.getElementById('navLinks').classList.remove('open');
  var btn = document.querySelector('.mobile-menu-btn');
  if (btn) btn.textContent = '\u2630';
  document.body.style.overflow = '';
}

// ==================== 统计更新 ====================
function updateStats() {
  document.getElementById('totalCount').textContent = state.allHerbs.length;
  const categories = new Set(state.allHerbs.map(h => h.category));
  document.getElementById('categoryCount').textContent = categories.size;
  const types = new Set(state.allHerbs.map(h => h.type));
  document.getElementById('typeCount').textContent = types.size;
  document.getElementById('favTotal').textContent = state.favorites.length;
}

function updateFavCount() {
  document.getElementById('favCount').textContent = state.favorites.length;
}

// ==================== 分类筛选 ====================
function renderCategoryFilters() {
  const container = document.getElementById('filterChips');
  const categories = {};
  state.allHerbs.forEach(h => {
    if (!categories[h.category]) categories[h.category] = 0;
    categories[h.category]++;
  });

  let html = '<span class="filter-chip active" data-cat="all" onclick="filterByCategory(\'all\')">全部 (' + state.allHerbs.length + ')</span>';
  const sortedCats = Object.entries(categories).sort((a, b) => b[1] - a[1]);
  sortedCats.forEach(([cat, count]) => {
    html += `<span class="filter-chip" data-cat="${escapeHtml(cat)}" onclick="filterByCategory('${escapeHtml(cat)}')">${cat} (${count})</span>`;
  });
  container.innerHTML = html;
}

function filterByCategory(category) {
  state.activeCategory = category;
  state.currentPageNum = 1;

  document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.remove('active'));
  const activeChip = document.querySelector(`[data-cat="${escapeHtml(category)}"]`);
  if (activeChip) activeChip.classList.add('active');

  applyFilters();
  renderHerbs();
}

// ==================== 搜索 ====================
let searchDebounceTimer = null;

function handleSearch() {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(function() {
    var query = document.getElementById('searchInput').value.trim();
    state.searchQuery = query;
    state.currentPageNum = 1;
    applyFilters();
    renderHerbs();
  }, 300);
}

function performSearch() {
  clearTimeout(searchDebounceTimer);
  const query = document.getElementById('searchInput').value.trim();

  state.searchQuery = query;
  state.currentPageNum = 1;
  state.activeCategory = 'all';
  state.showAll = false;

  document.querySelectorAll('.filter-chip').forEach(function(chip) { chip.classList.remove('active'); });
  var allChip = document.querySelector('[data-cat="all"]');
  if (allChip) allChip.classList.add('active');

  applyFilters();
  renderHerbs();
  updateStats();

  if (query) {
    setTimeout(function() { scrollToSearchResult(query); }, 650);
  }
}

function scrollToSearchResult(query) {
  if (!query || state.filteredHerbs.length === 0) return;
  var q = query.toLowerCase();
  var exactMatch = state.filteredHerbs.find(function(h) { return h.name.toLowerCase() === q; });
  var targetHerb = exactMatch || state.filteredHerbs[0];
  if (!targetHerb) return;

  document.querySelectorAll('.herb-card.search-highlight').forEach(function(el) { el.classList.remove('search-highlight'); });

  var herbGridBody = document.getElementById('herbGridBody');
  if (herbGridBody && herbGridBody.classList.contains('collapsed')) {
    herbGridBody.classList.remove('collapsed');
    var contentToggle = document.getElementById('contentToggle');
    if (contentToggle) contentToggle.classList.remove('collapsed');
  }

  function highlightAndScroll() {
    var card = document.querySelector('.herb-card[data-id="' + targetHerb.id + '"]');
    if (card) {
      card.classList.add('search-highlight');
      var headerHeight = 80;
      var cardTop = card.getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo({ top: cardTop - headerHeight - 16, behavior: 'smooth' });
    } else {
      document.getElementById('contentArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  if (state.showAll) {
    highlightAndScroll();
    return;
  }

  var idx = state.filteredHerbs.findIndex(function(h) { return h.id === targetHerb.id; });
  if (idx === -1) return;
  var targetPage = Math.floor(idx / state.pageSize) + 1;

  if (state.currentPageNum !== targetPage) {
    state.currentPageNum = targetPage;
    renderHerbs();
    setTimeout(highlightAndScroll, 500);
  } else {
    highlightAndScroll();
  }
}

function quickSearch(keyword) {
  document.getElementById('searchInput').value = keyword;
  performSearch();
}

function applyFilters() {
  let results = [...state.allHerbs];

  if (state.currentPage === 'favorites') {
    results = results.filter(h => state.favorites.includes(h.id));
  }

  if (state.activeCategory !== 'all') {
    results = results.filter(h => h.category === state.activeCategory);
  }

  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    results = results.filter(h => {
      var inName = h.name.toLowerCase().includes(q) ||
                   h.pinyin.toLowerCase().includes(q) ||
                   h.latin.toLowerCase().includes(q);
      var inContent = h.efficacy.toLowerCase().includes(q) ||
                      h.diseases.toLowerCase().includes(q) ||
                      (h.origin && h.origin.toLowerCase().includes(q)) ||
                      (h.nature && h.nature.toLowerCase().includes(q)) ||
                      (h.category && h.category.toLowerCase().includes(q));
      h._rankScore = inName ? 2 : (inContent ? 1 : 0);
      return h._rankScore > 0;
    });
    results.sort(function(a, b) { return b._rankScore - a._rankScore; });
  }

  state.filteredHerbs = results;
}

// ==================== 渲染药材列表 ====================
function renderHerbs() {
  const grid = document.getElementById('herbGrid');
  const pagination = document.getElementById('pagination');
  const emptyState = document.getElementById('emptyState');
  const loadingSpinner = document.getElementById('loadingSpinner');

  if (state.currentPage === 'about') {
    grid.innerHTML = '';
    pagination.innerHTML = '';
    emptyState.style.display = 'none';
    loadingSpinner.style.display = 'none';
    return;
  }

  loadingSpinner.style.display = 'flex';
  grid.innerHTML = '';
  pagination.innerHTML = '';
  emptyState.style.display = 'none';

  if (_renderTimerId) clearTimeout(_renderTimerId);
  _renderTimerId = setTimeout(function() {
    _renderTimerId = null;
    loadingSpinner.style.display = 'none';

    var resultInfo = document.getElementById('resultInfo');
    if (resultInfo) {
      resultInfo.textContent = '共 ' + state.filteredHerbs.length + ' 种药材';
    }

    if (state.filteredHerbs.length === 0) {
      emptyState.style.display = 'block';
      return;
    }

    grid.className = state.viewMode === 'list' ? 'herb-grid list-view' : 'herb-grid';

    if (state.showAll) {
      grid.innerHTML = state.filteredHerbs.map(h => createHerbCard(h)).join('');
      pagination.innerHTML = '';
    } else {
      var herbGridBody = document.getElementById('herbGridBody');
      if (herbGridBody) {
        herbGridBody.style.maxHeight = '';
        herbGridBody.style.overflow = '';
      }
      const totalPages = Math.ceil(state.filteredHerbs.length / state.pageSize);
      if (state.currentPageNum > totalPages) state.currentPageNum = totalPages;
      const start = (state.currentPageNum - 1) * state.pageSize;
      const pageHerbs = state.filteredHerbs.slice(start, start + state.pageSize);

      grid.innerHTML = pageHerbs.map(h => createHerbCard(h)).join('');
      renderPagination(totalPages);
    }

    lazyLoadImages();
  }, 200);
}

function createHerbCard(herb) {
  const isFav = state.favorites.includes(herb.id);
  const cachedSrc = _imgSrcCache[herb.id];
  const imageUrl = getHerbImageUrl(herb);
  const fallbackUrl = getHerbImageUrl(herb.name);
  var imgTag, loadingStyle;
  if (cachedSrc) {
    imgTag = '<img src="' + cachedSrc + '" alt="' + escapeAttr(herb.name) + '" data-id="' + herb.id + '">';
    loadingStyle = ' style="display:none"';
  } else {
    imgTag = '<img data-src="' + imageUrl + '" alt="' + escapeAttr(herb.name) + '" data-id="' + herb.id + '" data-fallback="' + escapeAttr(fallbackUrl) + '" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 300 200\'%3E%3Crect fill=\'%23fdf6ec\' width=\'300\' height=\'200\'/%3E%3C/svg%3E" onerror="handleImgError(this)">';
    loadingStyle = '';
  }
  return `
    <div class="herb-card" onclick="openHerbDetail(${herb.id})" data-id="${herb.id}">
      <div class="card-img">
        ${imgTag}
        <div class="card-img-loading" id="ld-${herb.id}"${loadingStyle}>
          <div class="loading-pulse"></div>
          <span class="loading-text">加载中...</span>
        </div>
        <div class="card-img-placeholder" style="display:none;">
          <div class="placeholder-frame">
            <span class="placeholder-icon">🌿</span>
          </div>
          <span class="placeholder-name">${herb.name}</span>
          <span class="placeholder-cat">${herb.category}</span>
          <span class="placeholder-hint">暂无实物图片</span>
        </div>
        <span class="card-badge">${herb.category}</span>
        <button class="card-fav ${isFav ? 'favorited' : ''}" onclick="event.stopPropagation();toggleFavorite(${herb.id})" title="${isFav ? '取消收藏' : '添加收藏'}">
          <svg class="heart-svg" viewBox="0 0 24 24">
            <path class="heart-path" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </button>
      </div>
      <div class="card-body">
        <h3>${herb.name}</h3>
        <div class="latin-name">${herb.pinyin} · ${herb.latin}</div>
        <div class="card-tags">
          <span class="card-tag">${herb.type}</span>
          <span class="card-tag">${herb.nature ? herb.nature.substring(0,4) : ''}</span>
        </div>
        <div class="card-efficiency">${herb.efficacy}</div>
      </div>
    </div>
  `;
}

// ==================== 分页 ====================
function renderPagination(totalPages) {
  const pagination = document.getElementById('pagination');
  if (totalPages <= 1) {
    pagination.innerHTML = '';
    return;
  }

  let html = '';
  html += `<button class="page-btn arrow" onclick="goToPage(${state.currentPageNum - 1})" ${state.currentPageNum === 1 ? 'disabled' : ''}>◀</button>`;

  const maxVisible = 7;
  let startPage = Math.max(1, state.currentPageNum - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  if (startPage > 1) {
    html += `<button class="page-btn" onclick="goToPage(1)">1</button>`;
    if (startPage > 2) html += `<span class="page-info">…</span>`;
  }

  for (let i = startPage; i <= endPage; i++) {
    html += `<button class="page-btn ${i === state.currentPageNum ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
  }

  if (endPage < totalPages) {
    if (endPage < totalPages - 1) html += `<span class="page-info">…</span>`;
    html += `<button class="page-btn" onclick="goToPage(${totalPages})">${totalPages}</button>`;
  }

  html += `<button class="page-btn arrow" onclick="goToPage(${state.currentPageNum + 1})" ${state.currentPageNum === totalPages ? 'disabled' : ''}>▶</button>`;
  html += `<span class="page-info">共 ${state.filteredHerbs.length} 条</span>`;

  pagination.innerHTML = html;
}

function goToPage(page) {
  const totalPages = Math.ceil(state.filteredHerbs.length / state.pageSize);
  if (page < 1 || page > totalPages) return;
  state.currentPageNum = page;
  renderHerbs();
  document.getElementById('contentArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ==================== 药材详情弹窗 ====================
function openHerbDetail(id) {
  const herb = state.allHerbs.find(h => h.id === id);
  if (!herb) return;

  const overlay = document.getElementById('modalOverlay');
  const modalImg = document.getElementById('modalImg');
  const modalBody = document.getElementById('modalBody');
  const isFav = state.favorites.includes(herb.id);

  const imageUrl = getHerbImageUrl(herb);
  const fallbackUrl = getHerbImageUrl(herb.name);
  modalImg.innerHTML = `
    <img data-src="${imageUrl}" alt="${herb.name}" data-fallback="${escapeAttr(fallbackUrl)}"
      src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23fdf6ec' width='400' height='300'/%3E%3C/svg%3E"
      onerror="handleImgError(this)">
    <div class="card-img-loading">
      <div class="loading-pulse"></div>
      <span class="loading-text">加载中...</span>
    </div>
    <div class="modal-img-placeholder" style="display:none;">
      <div class="placeholder-frame">
        <span class="placeholder-icon">🌿</span>
      </div>
      <span class="placeholder-name">${herb.name}</span>
      <span class="placeholder-cat">${herb.category}</span>
      <span class="placeholder-hint">暂无实物图片</span>
    </div>
  `;
  setTimeout(function() {
    var modalImgEl = modalImg.querySelector('img');
    if (modalImgEl && modalImgEl.dataset.src) {
      showImgLoading(modalImgEl);
      modalImgEl.onload = function() { hideImgLoading(modalImgEl); };
      modalImgEl.src = modalImgEl.dataset.src;
      modalImgEl.removeAttribute('data-src');
    }
  }, 100);

  modalBody.innerHTML = `
    <div class="modal-header-info">
      <h2>${herb.name}</h2>
      <div class="pinyin">${herb.pinyin}</div>
      <div class="latin">${herb.latin}</div>
    </div>
    <div class="info-sections">
      <div class="info-row">
        <span class="info-label">分类</span>
        <span class="info-value">${herb.category} · ${herb.type}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">产地</span>
        <span class="info-value">${herb.origin || '—'}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">性味归经</span>
        <span class="info-value">${herb.nature || '—'}${herb.meridians ? ' · ' + herb.meridians : ''}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">功效</span>
        <span class="info-value" style="color:var(--accent);font-weight:600;">${herb.efficacy || '—'}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">主治</span>
        <span class="info-value">${herb.diseases || '—'}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">用法用量</span>
        <span class="info-value">${herb.usage || '—'}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">配伍</span>
        <span class="info-value">${herb.compatibility || '—'}</span>
      </div>
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">配伍禁忌</span>
        <span class="info-value" style="color:var(--accent);">${herb.contraindications || '—'}</span>
      </div>
      ${herb.combinations ? `
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">常用方剂</span>
        <span class="info-value">${herb.combinations}</span>
      </div>` : ''}
      ${herb.toxicity ? `
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">毒性</span>
        <span class="info-value" style="color:${herb.toxicity.includes('毒') ? 'var(--accent)' : 'var(--green)'};">${herb.toxicity}</span>
      </div>` : ''}
      ${herb.processing ? `
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">炮制</span>
        <span class="info-value">${herb.processing}</span>
      </div>` : ''}
      ${herb.storage ? `
      <div class="info-divider"></div>
      <div class="info-row">
        <span class="info-label">贮藏</span>
        <span class="info-value">${herb.storage}</span>
      </div>` : ''}
    </div>
    <div class="modal-actions">
      <button class="btn btn-primary" onclick="toggleFavorite(${herb.id});updateModalFavBtn(${herb.id})">
        ${isFav ? '❤️ 已收藏' : '🤍 加入收藏'}
      </button>
      <button class="btn btn-outline" onclick="closeModalDirect()">关闭</button>
    </div>
  `;

  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function updateModalFavBtn(id) {
  const isFav = state.favorites.includes(id);
  const btn = document.querySelector('.modal-actions .btn-primary');
  if (btn) {
    btn.innerHTML = isFav ? '❤️ 已收藏' : '🤍 加入收藏';
  }
}

function closeModal(e) {
  if (e.target === document.getElementById('modalOverlay')) {
    closeModalDirect();
  }
}

function closeModalDirect() {
  document.getElementById('modalOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

// ==================== 收藏功能 ====================
function toggleFavorite(id) {
  const idx = state.favorites.indexOf(id);
  if (idx > -1) {
    state.favorites.splice(idx, 1);
    showToast('已取消收藏');
  } else {
    state.favorites.push(id);
    showToast('已加入收藏 🌟');
  }

  localStorage.setItem('tcm_favorites', JSON.stringify(state.favorites));
  updateFavCount();
  updateStats();

  var card = document.querySelector('.herb-card[data-id="' + id + '"]');
  if (card) {
    var favBtn = card.querySelector('.card-fav');
    if (favBtn) {
      if (state.favorites.indexOf(id) > -1) {
        favBtn.classList.add('favorited');
      } else {
        favBtn.classList.remove('favorited');
      }
    }
  }

  if (state.currentPage === 'favorites') {
    state.filteredHerbs = state.allHerbs.filter(h => state.favorites.includes(h.id));
    renderHerbs();
  }

  var overlay = document.getElementById('modalOverlay');
  if (overlay.style.display === 'flex') {
    updateModalFavBtn(id);
  }
}

// ==================== Toast 提示 ====================
function showToast(message) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) toast.parentNode.removeChild(toast);
  }, 3000);
}

// ==================== 图片URL生成 ====================
function getHerbImageUrl(herb) {
  var name = typeof herb === 'string' ? herb : herb.name;
  var typeHint = typeof herb === 'string' ? 'natural medicine' : herb.type;
  var prompt = encodeURIComponent(
    'a single isolated ' + name + ' ' + typeHint + ' specimen on pure white background, clean professional studio photography, top-down flat lay view, ultra detailed natural texture, sharp focus, no shadows no decorations no text'
  );
  return 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=' + prompt + '&image_size=square_hd';
}

// ==================== 懒加载图片 ====================
var _imgLoadQueue = [];
var _imgLoadTimer = null;
var _imgSrcCache = {};

function lazyLoadImages() {
  var fresh = document.querySelectorAll('.herb-card img[data-src]:not([data-queued])');
  for (var i = 0; i < fresh.length; i++) {
    fresh[i].dataset.queued = '1';
    _imgLoadQueue.push(fresh[i]);
  }
  _flushQueue();
}

function _flushQueue() {
  if (_imgLoadTimer) return;
  _imgLoadTimer = setInterval(function() {
    if (_imgLoadQueue.length === 0) {
      clearInterval(_imgLoadTimer);
      _imgLoadTimer = null;
      return;
    }
    var img = _imgLoadQueue.shift();
    if (img && img.dataset.src && document.body.contains(img)) {
      showImgLoading(img);
      img.onload = function() {
        hideImgLoading(img);
        var herbId = img.dataset.id;
        if (herbId && img.src) _imgSrcCache[herbId] = img.src;
      };
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    }
  }, 250);
}

function hideImgLoading(img) {
  var loading = img.parentElement.querySelector('.card-img-loading');
  if (loading) loading.style.display = 'none';
}

function showImgLoading(img) {
  var loading = img.parentElement.querySelector('.card-img-loading');
  if (loading) loading.style.display = '';
  var placeholder = img.parentElement.querySelector('.card-img-placeholder');
  if (placeholder) placeholder.style.display = 'none';
}

var _imgRetries = {};

function handleImgError(img) {
  var uid = img.dataset.retryUid;
  if (!uid) {
    uid = 'r' + Date.now() + '_' + Math.random().toString(36).slice(2);
    img.dataset.retryUid = uid;
  }
  var tried = (_imgRetries[uid] = (_imgRetries[uid] || 0) + 1);
  if (tried > 3) {
    img.style.display = 'none';
    hideImgLoading(img);
    var placeholder = img.parentElement.querySelector('.card-img-placeholder');
    if (placeholder) placeholder.style.display = 'flex';
    return;
  }
  showImgLoading(img);
  img.style.display = '';
  var delay = tried === 1 ? 2000 : (tried === 2 ? 4000 : 8000);
  setTimeout(function() {
    var retrySrc = (tried >= 2 && img.dataset.fallback) ? img.dataset.fallback : img.dataset.src;
    img.onload = function() {
      hideImgLoading(img);
      var herbId = img.dataset.id;
      if (herbId && img.src) _imgSrcCache[herbId] = img.src;
    };
    img.src = retrySrc;
  }, delay);
}

// ==================== 收放面板 ====================
function toggleSection(bodyId, toggleEl) {
  var body = document.getElementById(bodyId);
  if (!body) return;
  var isCollapsed = body.classList.toggle('collapsed');
  function setCollapsed(el) {
    if (!el || !el.classList) return;
    if (isCollapsed) el.classList.add('collapsed');
    else el.classList.remove('collapsed');
  }
  setCollapsed(toggleEl);
  if (toggleEl && !toggleEl.classList.contains('section-toggle')) {
    setCollapsed(toggleEl.querySelector('.section-toggle'));
  }
}

// ==================== 视图模式切换 ====================
function toggleViewMode(mode) {
  state.viewMode = mode;
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  const btn = document.querySelector(`.view-btn[data-mode="${mode}"]`);
  if (btn) btn.classList.add('active');
  renderHerbs();
}

// ==================== 键盘快捷键 ====================
document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    const overlay = document.getElementById('modalOverlay');
    if (overlay.style.display === 'flex') {
      closeModalDirect();
    }
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    focusSearch();
  }
});

// ==================== 工具函数 ====================
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function escapeAttr(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ==================== 启动 ====================
function startApp() {
  if (!window.__introActive) {
    init();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp);
} else {
  startApp();
}