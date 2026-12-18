/**
 * Presevi site-wide navbar search
 * Depends on products-data.js (window.PRESEVI_PRODUCTS) when available.
 */
(function () {
  'use strict';

  var PAGE_INDEX = [
    { title: 'Home', url: 'index.html', type: 'Page', keywords: 'home presevi industries electronic controllers' },
    { title: 'About Us', url: 'about.html', type: 'Page', keywords: 'about company history 1986 odm chennai manufacturing' },
    { title: 'Sectors', url: 'sector.html', type: 'Page', keywords: 'sectors industries solutions' },
    { title: 'Products & Services', url: 'products-services.html', type: 'Page', keywords: 'products services catalogue catalog controllers list sectors' },
    { title: 'Product Catalogue', url: 'catalogue.html', type: 'Page', keywords: 'catalogue catalog products controllers list' },
    { title: 'Careers', url: 'career.html', type: 'Page', keywords: 'career careers jobs hiring join' },
    { title: 'Blogs', url: 'blogs.html', type: 'Page', keywords: 'blogs news articles updates' },
    { title: 'Contact', url: 'contact.html', type: 'Page', keywords: 'contact support enquire inquiry' },
    { title: 'Marketing & Sales', url: 'sales.html', type: 'Page', keywords: 'marketing sales support quote pricing' },
    { title: 'Service Support', url: 'service.html', type: 'Page', keywords: 'service support repair maintenance' },
    { title: 'Design Support', url: 'design.html', type: 'Page', keywords: 'design support engineering odm' },
    { title: 'Administrative', url: 'adminstrative.html', type: 'Page', keywords: 'administrative office' },
    { title: 'Customer Feedback', url: 'feedback.html', type: 'Page', keywords: 'feedback review customer' },
    { title: 'HVAC & Climate Control', url: 'hvac-system.html', type: 'Sector', keywords: 'hvac air conditioning climate cooling freecooling thermostat' },
    { title: 'Energy Management', url: 'energy.html', type: 'Sector', keywords: 'energy power dimmer timer socket management' },
    { title: 'Hospitality', url: 'hospitality.html', type: 'Sector', keywords: 'hospitality hotel room control key card guest' },
    { title: 'Telecommunications', url: 'Telecommunication.html', type: 'Sector', keywords: 'telecom telecommunications shelter network' },
    { title: 'Agriculture', url: 'agriculture.html', type: 'Sector', keywords: 'agriculture farming irrigation' },
    { title: 'General Controllers', url: 'general.html', type: 'Sector', keywords: 'general purpose controllers industrial' },
    { title: 'HVAC Sector Overview', url: 'sector.html#hvac', type: 'Sector', keywords: 'hvac sector' },
    { title: 'Energy Sector Overview', url: 'sector.html#energy', type: 'Sector', keywords: 'energy sector' },
    { title: 'Hospitality Sector Overview', url: 'sector.html#hospitality', type: 'Sector', keywords: 'hospitality sector' },
    { title: 'Telecom Sector Overview', url: 'sector.html#telecom', type: 'Sector', keywords: 'telecom sector' },
    { title: 'Agriculture Sector Overview', url: 'sector.html#agriculture', type: 'Sector', keywords: 'agriculture sector' },
    { title: 'General Sector Overview', url: 'sector.html#general', type: 'Sector', keywords: 'general sector' }
  ];

  var STYLE_ID = 'presevi-site-search-style';
  var activeIndex = -1;
  var lastResults = [];

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      /* Compact height; restore full desktop side margins */
      '.navbar-inner{gap:8px !important;overflow:visible;height:72px !important;padding-left:2.5rem !important;padding-right:2.5rem !important;}',
      '.navbar-brand{display:flex !important;align-items:center !important;gap:8px !important;flex-shrink:0 !important;max-width:none !important;min-width:auto !important;}',
      '.navbar-brand > div{display:flex;flex-direction:column;justify-content:center;min-width:0;}',
      '.navbar-logo,.main-navbar img.navbar-logo,.main-navbar a img{height:3.25rem !important;width:auto !important;max-height:none !important;object-fit:contain !important;flex-shrink:0 !important;display:block !important;}',
      '@media (min-width:768px){.navbar-logo,.main-navbar img.navbar-logo,.main-navbar a img{height:3.5rem !important;max-height:none !important;}}',
      '.main-navbar .brand-name{font-size:1.35rem !important;line-height:1.1 !important;font-weight:800 !important;display:block !important;}',
      '.main-navbar .brand-sub{font-size:0.75rem !important;line-height:1.1 !important;display:block !important;}',
      '@media (max-width:1279px){.main-navbar .brand-name{font-size:1.15rem !important;display:block !important;}.main-navbar .brand-sub{font-size:0.7rem !important;display:block !important;}.navbar-logo,.main-navbar img.navbar-logo,.main-navbar a img{height:2.75rem !important;}.navbar-inner{width:100% !important;height:64px !important;padding-left:1rem !important;padding-right:1rem !important;}}',
      '@media (min-width:1280px){.navbar-inner{width:90% !important;padding-left:0 !important;padding-right:0 !important;}}',
      '@media (max-width:480px){.main-navbar .brand-name{font-size:1.05rem !important;display:block !important;}.main-navbar .brand-sub{font-size:0.65rem !important;display:block !important;letter-spacing:0.01em !important;}.navbar-logo,.main-navbar img.navbar-logo,.main-navbar a img{height:2.4rem !important;}.navbar-brand{gap:6px !important;}.navbar-inner{height:58px !important;gap:6px !important;padding-left:0.75rem !important;padding-right:0.75rem !important;}}',
      '@media (max-width:360px){.main-navbar .brand-name{font-size:0.95rem !important;}.main-navbar .brand-sub{font-size:0.58rem !important;}.navbar-logo,.main-navbar img.navbar-logo,.main-navbar a img{height:2.15rem !important;}}',
      '.main-navbar nav.navbar-center-links,.main-navbar nav.hidden.xl\\:flex,.main-navbar nav.hidden.lg\\:flex{gap:1rem !important;}',
      '@media (min-width:1280px){.main-navbar nav.navbar-center-links,.main-navbar nav.hidden.xl\\:flex,.main-navbar nav.hidden.lg\\:flex{gap:1.25rem !important;}.navbar-inner{display:grid !important;grid-template-columns:1fr auto 1fr !important;align-items:center !important;}.navbar-brand{justify-self:start !important;}.navbar-center-links{justify-self:center !important;display:flex !important;}.navbar-end-actions{justify-self:end !important;display:inline-flex !important;align-items:center !important;gap:0.75rem !important;}}',
      '.main-navbar .nav-link{font-size:0.95rem !important;padding:8px 10px !important;font-weight:500 !important;position:relative !important;}',
      /* Underline on hover + sticky underline for current page (must beat :hover/:active) */
      '.main-navbar .nav-link::after{content:\'\' !important;position:absolute !important;left:10px !important;bottom:0 !important;height:2px !important;width:0 !important;max-width:calc(100% - 20px) !important;background:linear-gradient(90deg,#2563eb 0%,#60a5fa 100%) !important;border-radius:2px !important;transform:none !important;transition:width .25s ease !important;opacity:1 !important;pointer-events:none !important;display:block !important;}',
      '.main-navbar .nav-link:hover::after,.main-navbar .nav-link:focus-visible::after{width:calc(100% - 20px) !important;}',
      '.main-navbar .nav-link.nav-current::after,.main-navbar .nav-link.nav-current:hover::after,.main-navbar .nav-link.nav-current:focus::after,.main-navbar .nav-link.nav-current:active::after,.main-navbar .nav-link.active.nav-current::after{width:calc(100% - 20px) !important;}',
      '.main-navbar .nav-link:hover{color:#2563eb !important;}',
      '.main-navbar .nav-link.nav-current,.main-navbar .nav-link.nav-current:hover{color:#2563eb !important;font-weight:600 !important;}',
      '.main-navbar a.bg-blue-600{font-size:0.875rem !important;padding:0.45rem 0.95rem !important;}',
      '.main-navbar a.contact-current{box-shadow:0 0 0 3px rgba(37,99,235,.35) !important;background:#1d4ed8 !important;}',
      '.main-navbar .lang-btn{font-size:0.875rem !important;padding:5px 11px !important;border-radius:8px !important;}',
      '.main-navbar .lang-btn > span:first-child{font-size:9px !important;letter-spacing:0.08em !important;}',
      '.main-navbar .lang-btn .lang-row{gap:5px !important;font-size:0.875rem !important;}',
      '.main-navbar .lang-btn .lang-row i{font-size:0.8rem !important;}',
      '.site-search{position:relative;flex-shrink:0;}',
      '.site-search-form{display:flex;align-items:center;gap:6px;background:#fff;border:1.5px solid #dbeafe;border-radius:999px;padding:5px 10px 5px 12px;min-width:150px;max-width:190px;transition:border-color .2s,box-shadow .2s,max-width .25s;}',
      '.site-search-form:focus-within{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.15);max-width:240px;}',
      '.site-search-form i{color:#2563eb;font-size:15px;flex-shrink:0;}',
      '.site-search-input{border:0;outline:0;background:transparent;width:100%;font-size:.825rem;color:#1f2937;min-width:0;}',
      '.site-search-input::placeholder{color:#9ca3af;}',
      '.site-search-clear{display:none;border:0;background:transparent;color:#9ca3af;cursor:pointer;padding:0;line-height:1;font-size:16px;}',
      '.site-search-clear.visible{display:inline-flex;}',
      '.site-search-clear:hover{color:#2563eb;}',
      '.site-search-results{position:absolute;top:calc(100% + 8px);right:0;width:min(360px,calc(100vw - 2rem));background:#fff;border:1px solid #e5e7eb;border-radius:14px;box-shadow:0 16px 40px rgba(15,23,42,.14);overflow:hidden;z-index:80;display:none;}',
      '.site-search-results.open{display:block;}',
      '.site-search-results-header{padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b7280;background:#f8fafc;border-bottom:1px solid #f1f5f9;}',
      '.site-search-list{max-height:320px;overflow-y:auto;padding:6px;}',
      '.site-search-item{display:flex;align-items:flex-start;gap:10px;padding:10px 12px;border-radius:10px;text-decoration:none;color:inherit;cursor:pointer;}',
      '.site-search-item:hover,.site-search-item.active{background:#eff6ff;}',
      '.site-search-item-icon{width:34px;height:34px;border-radius:9px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:16px;}',
      '.site-search-item-body{min-width:0;flex:1;}',
      '.site-search-item-title{font-size:.875rem;font-weight:600;color:#111827;line-height:1.3;}',
      '.site-search-item-meta{font-size:.75rem;color:#6b7280;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
      '.site-search-empty{padding:18px 14px;text-align:center;color:#6b7280;font-size:.875rem;}',
      '.site-search-empty i{display:block;font-size:22px;color:#bfdbfe;margin-bottom:6px;}',
      '.site-search-mobile{margin-bottom:14px;}',
      '.site-search-mobile .site-search-form{max-width:none;width:100%;border-radius:12px;}',
      '.site-search-mobile .site-search-results{position:static;width:100%;margin-top:8px;box-shadow:none;border-radius:12px;}',
      '.navbar-mobile-actions{display:none;align-items:center;gap:8px;margin-left:auto;flex-shrink:0;}',
      '.site-search-toggle{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:auto;min-width:0;height:40px;padding:0 14px;border-radius:999px;border:1.5px solid #bfdbfe;background:linear-gradient(180deg,#fff 0%,#f8fbff 100%);color:#1d4ed8;cursor:pointer;font-size:0.8125rem;font-weight:600;letter-spacing:.01em;box-shadow:0 1px 2px rgba(37,99,235,.08);flex-shrink:0;}',
      '.site-search-toggle:hover,.site-search-toggle[aria-expanded="true"]{background:#eff6ff;border-color:#93c5fd;color:#1e40af;}',
      '.site-search-toggle i{font-size:1rem;line-height:1;}',
      '.site-search-toggle .site-search-toggle-label{display:inline;white-space:nowrap;line-height:1;}',
      '.site-search-panel{display:none;position:absolute;top:100%;left:0;right:0;padding:14px 1rem 16px;background:#fff;border-bottom:1px solid #dbeafe;box-shadow:0 12px 28px rgba(15,23,42,.10);z-index:70;}',
      '.site-search-panel.open{display:block;}',
      '.site-search-panel .site-search{width:100%;}',
      '.site-search-panel .site-search-form{max-width:none;width:100%;min-width:0;padding:10px 14px;border-radius:12px;}',
      '.site-search-panel .site-search-input{font-size:0.95rem;}',
      '.site-search-panel .site-search-results{left:0;right:0;width:100%;}',
      '@media (max-width: 1279px){',
      '.site-search-desktop{display:none !important;}',
      '.navbar-mobile-actions{display:inline-flex !important;align-items:center !important;gap:8px !important;margin-left:auto !important;flex-shrink:0 !important;position:relative !important;z-index:5 !important;}',
      '.main-navbar nav.navbar-center-links,.main-navbar nav.hidden.xl\\:flex,.main-navbar nav.hidden.lg\\:flex,.main-navbar .navbar-end-actions{display:none !important;}',
      '.site-search-toggle{width:auto !important;min-width:0 !important;max-width:none !important;height:40px !important;padding:0 14px !important;gap:6px !important;overflow:visible !important;flex-shrink:0 !important;}',
      '.site-search-toggle .site-search-toggle-label{display:inline !important;font-size:0.8125rem !important;font-weight:600 !important;white-space:nowrap !important;}',
      '.site-search-toggle i{margin:0 !important;line-height:1 !important;font-size:1rem !important;}',
      '.navbar-mobile-actions .mobile-menu-btn{width:40px !important;min-width:40px !important;max-width:40px !important;height:40px !important;padding:0 !important;flex-shrink:0 !important;}',
      '}',
      '@media (max-width: 480px){',
      '.navbar-mobile-actions{gap:6px !important;}',
      '.site-search-toggle{height:38px !important;padding:0 12px !important;gap:5px !important;}',
      '.site-search-toggle .site-search-toggle-label{font-size:0.75rem !important;}',
      '}',
      '@media (min-width: 1280px){',
      '.site-search-panel{display:none !important;}',
      '.navbar-mobile-actions{display:none !important;}',
      '.main-navbar nav.navbar-center-links,.main-navbar nav.hidden.xl\\:flex,.main-navbar nav.hidden.lg\\:flex{display:flex !important;}',
      '.main-navbar .navbar-end-actions{display:inline-flex !important;}',
      '}',
      /* Mobile drawer layout */
      'body.mobile-menu-open{overflow:hidden !important;}',
      '#mobileMenuOverlay{z-index:60 !important;}',
      '#mobileMenuNav{display:flex !important;flex-direction:column !important;overflow:hidden !important;max-height:100vh !important;max-height:100dvh !important;width:min(100%,22rem) !important;max-width:100% !important;box-shadow:-12px 0 40px rgba(15,23,42,.18) !important;padding-top:env(safe-area-inset-top,0) !important;padding-bottom:env(safe-area-inset-bottom,0) !important;}',
      '@media (max-width:640px){#mobileMenuNav{width:100% !important;max-width:100% !important;border-radius:0 !important;}}',
      '#mobileMenuNav .mobile-menu-header{display:flex !important;align-items:center !important;justify-content:space-between !important;gap:12px !important;flex-shrink:0 !important;background:#fff !important;min-height:60px !important;padding:12px 16px !important;}',
      '#mobileMenuNav .mobile-menu-header a{display:inline-flex !important;align-items:center !important;gap:10px !important;min-width:0 !important;text-decoration:none !important;color:#111827 !important;}',
      '#mobileMenuNav .mobile-menu-header img{height:36px !important;width:auto !important;flex-shrink:0 !important;}',
      '#mobileMenuNav .mobile-menu-header #mobileMenuClose{width:42px !important;height:42px !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;border-radius:999px !important;border:1px solid #e5e7eb !important;background:#fff !important;color:#4b5563 !important;flex-shrink:0 !important;}',
      '#mobileMenuNav .mobile-menu-header #mobileMenuClose:hover{background:#f9fafb !important;color:#111827 !important;}',
      '#mobileMenuNav .mobile-menu-body{flex:1 1 auto !important;min-height:0 !important;overflow-y:auto !important;-webkit-overflow-scrolling:touch !important;overscroll-behavior:contain !important;padding:12px 12px 16px !important;}',
      '#mobileMenuNav .mobile-menu-footer{flex-shrink:0 !important;padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px)) !important;}',
      '#mobileMenuNav .mobile-menu-links{display:flex !important;flex-direction:column !important;gap:2px !important;padding-bottom:0.25rem !important;}',
      '#mobileMenuNav .mobile-nav-link,#mobileMenuNav .mobile-accordion-btn{letter-spacing:0.01em !important;font-weight:500 !important;line-height:1.35 !important;min-height:44px !important;}',
      '#mobileMenuNav .site-search-mobile{margin:0 0 12px !important;}',
      '#mobileMenuNav .mobile-accordion-panel{max-height:min(48vh,360px) !important;overflow-y:auto !important;-webkit-overflow-scrolling:touch !important;border-left:2px solid #dbeafe !important;margin-left:0.5rem !important;margin-bottom:0.35rem !important;background:#f8fafc !important;border-radius:0 0.75rem 0.75rem 0 !important;padding-top:0.25rem !important;padding-bottom:0.35rem !important;}',
      '#mobileMenuNav .mobile-accordion-btn[aria-expanded="true"]{background:#eff6ff !important;color:#1d4ed8 !important;}',
      '#mobileMenuNav .mobile-accordion-btn[aria-expanded="true"] i{color:#2563eb !important;}'
    ].join('');
    document.head.appendChild(style);
  }

  function productModels(product) {
    if (typeof window.getProductModels === 'function') return window.getProductModels(product);
    if (!product) return [];
    if (Array.isArray(product.models) && product.models.length) return product.models.slice();
    return product.model ? [product.model] : [];
  }

  function normalizeModel(value) {
    if (typeof window.normalizeModelNo === 'function') return window.normalizeModelNo(value);
    return String(value || '')
      .toUpperCase()
      .replace(/[\s\u00A0]/g, '')
      .replace(/[–—−]/g, '-')
      .replace(/[^A-Z0-9\-]/g, '');
  }

  function buildIndex() {
    var items = PAGE_INDEX.slice();
    var products = window.PRESEVI_PRODUCTS || {};
    Object.keys(products).forEach(function (id) {
      var p = products[id];
      if (!p) return;
      var models = productModels(p);
      items.push({
        title: p.name,
        url: 'product.html?id=' + encodeURIComponent(id),
        type: 'Product',
        keywords: [p.name, p.category || '', p.about || '', (p.features || []).join(' '), models.join(' ')].join(' '),
        category: p.category || 'Product',
        models: models,
        modelText: models.join(' · ')
      });
    });
    return items;
  }

  function normalize(text) {
    return String(text || '').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function scoreItem(item, query) {
    var q = normalize(query);
    if (!q) return 0;
    var title = normalize(item.title);
    var keywords = normalize(item.keywords);
    var type = normalize(item.type);
    var category = normalize(item.category || '');
    var tokens = q.split(' ').filter(Boolean);
    var score = 0;
    var qModel = normalizeModel(query);
    var models = item.models || [];

    if (qModel && models.length) {
      models.forEach(function (model) {
        var norm = normalizeModel(model);
        if (!norm) return;
        if (norm === qModel) score += 220;
        else if (norm.indexOf(qModel) !== -1 || qModel.indexOf(norm) !== -1) score += 90;
      });
      // Prefer the specific variant (fewer listed models) on exact model hits
      if (score >= 220) score += Math.max(0, 12 - models.length);
    }

    if (title === q) score += 100;
    if (title.indexOf(q) === 0) score += 60;
    else if (title.indexOf(q) !== -1) score += 40;

    tokens.forEach(function (token) {
      if (title.indexOf(token) !== -1) score += 18;
      if (category.indexOf(token) !== -1) score += 10;
      if (type.indexOf(token) !== -1) score += 6;
      if (keywords.indexOf(token) !== -1) score += 4;
    });

    return score;
  }

  function search(query) {
    var q = normalize(query);
    if (!q) return [];
    return buildIndex()
      .map(function (item) {
        return { item: item, score: scoreItem(item, q) };
      })
      .filter(function (row) { return row.score > 0; })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.item.title.localeCompare(b.item.title);
      })
      .slice(0, 8)
      .map(function (row) { return row.item; });
  }

  function iconFor(type) {
    if (type === 'Product') return 'ri-cpu-line';
    if (type === 'Sector') return 'ri-building-2-line';
    return 'ri-file-list-3-line';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlight(text, query) {
    var safe = escapeHtml(text);
    var q = normalize(query);
    if (!q) return safe;
    var tokens = q.split(' ').filter(Boolean).map(function (t) {
      return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    });
    if (!tokens.length) return safe;
    var re = new RegExp('(' + tokens.join('|') + ')', 'ig');
    return safe.replace(re, '<mark style="background:#dbeafe;color:#1e40af;border-radius:3px;padding:0 2px;">$1</mark>');
  }

  function renderResults(container, results, query) {
    lastResults = results;
    activeIndex = results.length ? 0 : -1;

    if (!normalize(query)) {
      container.classList.remove('open');
      container.innerHTML = '';
      return;
    }

    if (!results.length) {
      container.classList.add('open');
      container.innerHTML =
        '<div class="site-search-empty"><i class="ri-search-eye-line"></i>No matches for “' +
        escapeHtml(query) +
        '”. Try a product, sector, or page name.</div>';
      return;
    }

    var html = '<div class="site-search-results-header">' + results.length + ' result' + (results.length === 1 ? '' : 's') + '</div>';
    html += '<div class="site-search-list" role="listbox">';
    results.forEach(function (item, i) {
      var meta = item.type + (item.category ? ' · ' + item.category : '');
      if (item.modelText) meta += ' · ' + item.modelText;
      html +=
        '<a class="site-search-item' + (i === 0 ? ' active' : '') + '" href="' + escapeHtml(item.url) + '" role="option" data-index="' + i + '">' +
        '<span class="site-search-item-icon"><i class="' + iconFor(item.type) + '"></i></span>' +
        '<span class="site-search-item-body">' +
        '<div class="site-search-item-title">' + highlight(item.title, query) + '</div>' +
        '<div class="site-search-item-meta">' + highlight(meta, query) + '</div>' +
        '</span></a>';
    });
    html += '</div>';
    container.classList.add('open');
    container.innerHTML = html;
  }

  function setActive(container, index) {
    var items = container.querySelectorAll('.site-search-item');
    if (!items.length) {
      activeIndex = -1;
      return;
    }
    activeIndex = (index + items.length) % items.length;
    items.forEach(function (el, i) {
      el.classList.toggle('active', i === activeIndex);
      if (i === activeIndex) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function goActive(container) {
    var active = container.querySelector('.site-search-item.active');
    if (active && active.href) {
      window.location.href = active.getAttribute('href');
      return true;
    }
    if (lastResults.length === 1) {
      window.location.href = lastResults[0].url;
      return true;
    }
    return false;
  }

  function closeAllResults(except) {
    document.querySelectorAll('.site-search-results.open').forEach(function (el) {
      if (except && el === except) return;
      el.classList.remove('open');
    });
  }

  function createSearchWidget(options) {
    options = options || {};
    var wrap = document.createElement('div');
    wrap.className = 'site-search' + (options.extraClass ? ' ' + options.extraClass : '');
    wrap.innerHTML =
      '<form class="site-search-form" role="search" action="catalogue.html" method="get" autocomplete="off">' +
      '<i class="ri-search-line" aria-hidden="true"></i>' +
      '<input class="site-search-input" type="search" name="q" placeholder="Search products or model no..." aria-label="Search site" aria-autocomplete="list" aria-expanded="false">' +
      '<button type="button" class="site-search-clear" aria-label="Clear search"><i class="ri-close-line"></i></button>' +
      '</form>' +
      '<div class="site-search-results" role="listbox" aria-label="Search results"></div>';

    var form = wrap.querySelector('.site-search-form');
    var input = wrap.querySelector('.site-search-input');
    var clearBtn = wrap.querySelector('.site-search-clear');
    var results = wrap.querySelector('.site-search-results');
    var debounceTimer = null;

    function updateClear() {
      clearBtn.classList.toggle('visible', !!input.value);
    }

    function runSearch() {
      renderResults(results, search(input.value), input.value);
      input.setAttribute('aria-expanded', results.classList.contains('open') ? 'true' : 'false');
      updateClear();
    }

    function onQueryChange() {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(runSearch, 120);
      updateClear();
    }

    input.addEventListener('input', onQueryChange);
    input.addEventListener('keyup', onQueryChange);

    input.addEventListener('focus', function () {
      closeAllResults(results);
      if (normalize(input.value)) runSearch();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = input.value;
      var byModel = typeof window.findProductIdByModel === 'function'
        ? window.findProductIdByModel(raw)
        : null;
      if (byModel) {
        window.location.href = 'product.html?id=' + encodeURIComponent(byModel);
        return;
      }
      if (!goActive(results)) {
        var q = normalize(raw);
        if (q) window.location.href = 'catalogue.html?q=' + encodeURIComponent(q);
      }
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!results.classList.contains('open')) runSearch();
        setActive(results, activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(results, activeIndex - 1);
      } else if (e.key === 'Escape') {
        results.classList.remove('open');
        input.blur();
      } else if (e.key === 'Enter') {
        if (results.classList.contains('open') && activeIndex >= 0) {
          e.preventDefault();
          goActive(results);
        }
      }
    });

    clearBtn.addEventListener('click', function () {
      input.value = '';
      results.classList.remove('open');
      results.innerHTML = '';
      updateClear();
      input.focus();
    });

    results.addEventListener('mousedown', function (e) {
      var item = e.target.closest('.site-search-item');
      if (!item) return;
      e.preventDefault();
      window.location.href = item.getAttribute('href');
    });

    return wrap;
  }

  function injectDesktopSearch() {
    var endActions = document.querySelector('.main-navbar .navbar-end-actions');
    var nav = document.querySelector('.main-navbar nav.navbar-center-links, .main-navbar nav.hidden.xl\\:flex, .main-navbar nav.hidden.lg\\:flex, .main-navbar nav');
    var host = endActions || nav;
    if (!host) return null;

    var widget = createSearchWidget({ extraClass: 'site-search-desktop ml-1' });

    var lang = host.querySelector('.lang-switcher');
    var contactGroup = null;
    host.querySelectorAll('.relative.group').forEach(function (group) {
      if (group.querySelector('a[href="contact.html"]')) contactGroup = group;
    });

    if (lang) {
      host.insertBefore(widget, lang);
    } else if (contactGroup) {
      host.insertBefore(widget, contactGroup);
    } else {
      host.appendChild(widget);
    }
    return widget;
  }

  function injectMobileToggleAndPanel() {
    var navbar = document.querySelector('.main-navbar .navbar-inner');
    if (!navbar) return;

    var menuBtn = navbar.querySelector('button.xl\\:hidden') || navbar.querySelector('button.lg\\:hidden');
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'site-search-toggle';
    toggle.setAttribute('aria-label', 'Open search');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<i class="ri-search-line text-lg" aria-hidden="true"></i><span class="site-search-toggle-label">Search</span>';

    var panel = document.createElement('div');
    panel.className = 'site-search-panel';
    panel.setAttribute('role', 'search');
    var widget = createSearchWidget({ extraClass: 'site-search-mobile-panel' });
    panel.appendChild(widget);

    var header = document.querySelector('header.fixed, header');
    if (header) {
      if (getComputedStyle(header).position === 'static') {
        header.style.position = 'relative';
      }
      header.appendChild(panel);
    }

    var actions = document.createElement('div');
    actions.className = 'navbar-mobile-actions';
    actions.appendChild(toggle);
    if (menuBtn) {
      actions.appendChild(menuBtn);
      navbar.appendChild(actions);
    } else {
      navbar.appendChild(actions);
    }

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = panel.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close search' : 'Open search');
      toggle.querySelector('.site-search-toggle-label').textContent = open ? 'Close' : 'Search';
      if (open) {
        var input = panel.querySelector('.site-search-input');
        if (input) setTimeout(function () { input.focus(); }, 30);
      } else {
        var results = panel.querySelector('.site-search-results');
        if (results) results.classList.remove('open');
      }
    });
  }

  function injectMobileMenuSearch() {
    var links = document.querySelector('#mobileMenuNav .mobile-menu-links, #mobileMenuNav .space-y-1, #mobileMenuNav .space-y-0\\.5');
    var body = document.querySelector('#mobileMenuNav .mobile-menu-body') || document.getElementById('mobileMenuNav');
    if (!body) return;
    if (body.querySelector('.site-search-mobile')) return;
    var widget = createSearchWidget({ extraClass: 'site-search-mobile' });
    if (links && links.parentNode) {
      links.parentNode.insertBefore(widget, links);
    } else {
      body.insertBefore(widget, body.firstChild);
    }
  }

  function applyCatalogueQuery() {
    var params = new URLSearchParams(window.location.search);
    var q = params.get('q');
    if (!q) return;
    if (!/catalogue\.html$/i.test(window.location.pathname.split('/').pop() || '')) return;

    var input = document.getElementById('catalogueSearch') || document.getElementById('catalogueSearchRight');
    if (input) {
      input.value = q;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  function wireMobileAccordions() {
    document.querySelectorAll('[data-mobile-accordion]').forEach(function (box) {
      var btn = box.querySelector('.mobile-accordion-btn');
      var panel = box.querySelector('.mobile-accordion-panel');
      if (!btn || !panel || btn.dataset.wired === '1') return;
      btn.dataset.wired = '1';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var willOpen = panel.classList.contains('hidden');
        document.querySelectorAll('[data-mobile-accordion]').forEach(function (other) {
          if (other === box) return;
          var ob = other.querySelector('.mobile-accordion-btn');
          var op = other.querySelector('.mobile-accordion-panel');
          var oi = ob ? ob.querySelector('i') : null;
          if (op) op.classList.add('hidden');
          if (ob) ob.setAttribute('aria-expanded', 'false');
          if (oi) oi.style.transform = '';
        });
        panel.classList.toggle('hidden', !willOpen);
        btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        var icon = btn.querySelector('i');
        if (icon) icon.style.transform = willOpen ? 'rotate(180deg)' : '';
        if (willOpen) {
          setTimeout(function () {
            try {
              btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
              panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            } catch (err) {}
          }, 40);
        }
      });
    });
  }

  function init() {
    if (!document.querySelector('.main-navbar')) return;
    ensureStyles();
    injectDesktopSearch();
    injectMobileToggleAndPanel();
    injectMobileMenuSearch();
    wireMobileAccordions();
    applyCatalogueQuery();

    document.addEventListener('click', function (e) {
      if (e.target.closest('.site-search') || e.target.closest('.site-search-toggle') || e.target.closest('.site-search-panel')) {
        return;
      }
      closeAllResults();
      var panel = document.querySelector('.site-search-panel.open');
      if (panel) panel.classList.remove('open');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
