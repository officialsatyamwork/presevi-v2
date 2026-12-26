

(function () {
  'use strict';

  var STORAGE_KEY = 'presevi_enquiry_cart_v1';
  var ENQUIRY_EMAIL = 'marketing@presevi.in';
  var STYLE_ID = 'presevi-enquiry-cart-style';

  window.PreseviSubmitEnquiry = function (opts) {
    var record = Object.assign({ source: location.pathname || 'website' }, opts.record || {});
    var apiBase = (typeof window.PRESEVI_API_BASE === 'string')
      ? window.PRESEVI_API_BASE
      : (function () {
          var host = String(location.hostname || '');
          if (!host || host === 'localhost' || host === '127.0.0.1' || /\.onrender\.com$/i.test(host)) return '';
          return 'https://presevi-backend.onrender.com';
        })();
    var sendEmail;

    if (opts.formData) {
      var formData = opts.formData;
      if (!formData.has('_captcha')) formData.append('_captcha', 'false');
      if (!formData.has('_template')) formData.append('_template', 'table');
      var hasFile = formDataHasFile(formData);
      // FormSubmit AJAX accepts the text fields but drops file attachments.
      // Resume PDFs must go through the regular multipart endpoint.
      var emailUrl = hasFile
        ? ('https://formsubmit.co/' + ENQUIRY_EMAIL)
        : ('https://formsubmit.co/ajax/' + ENQUIRY_EMAIL);
      sendEmail = fetch(emailUrl, {
        method: 'POST',
        headers: { Accept: hasFile ? 'text/html,application/json' : 'application/json' },
        body: formData
      }).then(function (r) { return r.text(); }).then(function (text) {
        if (!hasFile) {
          try {
            var d = JSON.parse(text);
            return d && (d.success === true || d.success === 'true');
          } catch (e) {
            return false;
          }
        }
        return /submitted successfully/i.test(text) || /Thanks!/i.test(text);
      });
    } else {
      var emailFields = Object.assign({ _captcha: 'false', _template: 'table' }, opts.email || {});
      sendEmail = fetch('https://formsubmit.co/ajax/' + ENQUIRY_EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(emailFields)
      }).then(function (r) { return r.json(); }).then(function (d) {
        return d && (d.success === true || d.success === 'true');
      });
    }

    var saveRecord;
    if (opts.backendFormData) {
      saveRecord = fetch(apiBase + '/api/public/enquiries', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: opts.backendFormData
      }).then(function (r) { return r.ok; });
    } else {
      saveRecord = fetch(apiBase + '/api/public/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(record)
      }).then(function (r) { return r.ok; });
    }

    return Promise.all([
      sendEmail.catch(function () { return false; }),
      saveRecord.catch(function () { return false; })
    ]).then(function (results) {
      var ok = opts.requireBackend ? results[1] : results[0];
      if (opts.requireEmail) ok = ok && results[0];
      if (!results[0]) console.warn('Presevi: enquiry email failed');
      if (!results[1]) console.warn('Presevi: saving enquiry to admin panel failed');
      if (!opts.silentPopup) {
        var copy = Object.assign(popupCopy(record, ok), opts.popup || {});
        window.PreseviShowSubmitPopup({
          ok: ok,
          title: copy.title,
          message: copy.message
        });
      }
      return ok;
    });
  };

  var POPUP_STYLE_ID = 'presevi-submit-popup-style';
  var popupTimer = null;
  var popupLastFocus = null;

  function formDataHasFile(formData) {
    var found = false;
    if (!formData || typeof formData.forEach !== 'function') return false;
    formData.forEach(function (value) {
      if (typeof File !== 'undefined' && value instanceof File && value.size > 0) found = true;
    });
    return found;
  }

  function popupCopy(record, ok) {
    var type = String((record && record.type) || 'contact');
    if (!ok) {
      return {
        title: 'Could not send',
        message: 'Your form did not go through. Please try again, or email our marketing team directly.'
      };
    }
    if (type === 'career') {
      return {
        title: 'Application received',
        message: 'Thank you for applying. Our team has received your application and will contact you if your profile is a match.'
      };
    }
    if (type === 'feedback') {
      return {
        title: 'Feedback received',
        message: 'Thank you for sharing your experience. Your feedback has been sent to our team.'
      };
    }
    if (type === 'newsletter') {
      return {
        title: "You're on the list",
        message: 'We will notify you as soon as the Presevi blog launches.'
      };
    }
    if (type === 'product' || type === 'cart') {
      return {
        title: 'Enquiry sent',
        message: 'Thank you. Your product enquiry has been sent to our marketing team. We will get back to you shortly.'
      };
    }
    return {
      title: 'Message sent',
      message: 'Thank you. Your message has been sent to our marketing team. We will get back to you shortly.'
    };
  }

  function ensurePopupStyles() {
    if (document.getElementById(POPUP_STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = POPUP_STYLE_ID;
    style.textContent = [
      '.psp-overlay{position:fixed;inset:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.58);backdrop-filter:blur(8px);opacity:0;visibility:hidden;transition:opacity .22s ease,visibility .22s ease;}',
      '.psp-overlay.is-open{opacity:1;visibility:visible;}',
      '.psp-card{position:relative;width:min(440px,100%);background:#fff;border-radius:24px;padding:36px 28px 28px;text-align:center;box-shadow:0 28px 80px rgba(15,23,42,.28);transform:translateY(16px) scale(.96);transition:transform .24s ease;}',
      '.psp-overlay.is-open .psp-card{transform:translateY(0) scale(1);}',
      '.psp-close{position:absolute;top:14px;right:14px;width:36px;height:36px;border:0;border-radius:50%;background:#f8fafc;color:#64748b;font-size:22px;line-height:1;cursor:pointer;}',
      '.psp-close:hover{background:#e2e8f0;color:#0f172a;}',
      '.psp-icon{width:76px;height:76px;margin:0 auto 18px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:38px;}',
      '.psp-icon.ok{background:#ecfdf5;color:#059669;box-shadow:0 0 0 10px rgba(16,185,129,.12);}',
      '.psp-icon.err{background:#fef2f2;color:#dc2626;box-shadow:0 0 0 10px rgba(239,68,68,.12);}',
      '.psp-card h2{margin:0 0 10px;font-size:1.55rem;line-height:1.2;color:#0f172a;font-weight:800;}',
      '.psp-card p{margin:0 auto 18px;max-width:34ch;color:#475569;font-size:.98rem;line-height:1.55;}',
      '.psp-mail{display:inline-flex;align-items:center;gap:8px;margin:0 0 22px;padding:8px 14px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:.86rem;font-weight:700;text-decoration:none;}',
      '.psp-done{display:inline-flex;align-items:center;justify-content:center;min-width:148px;border:0;border-radius:999px;padding:12px 22px;background:#1d4ed8;color:#fff;font-size:.95rem;font-weight:700;cursor:pointer;box-shadow:0 10px 24px rgba(29,78,216,.28);}',
      '.psp-done:hover{background:#1e40af;}',
      '.psp-overlay.is-error .psp-done{background:#0f172a;box-shadow:none;}',
      '@media (max-width:480px){.psp-card{padding:32px 20px 22px;border-radius:20px;}.psp-card h2{font-size:1.35rem;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function closeSubmitPopup() {
    var overlay = document.getElementById('preseviSubmitPopup');
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (popupTimer) {
      clearTimeout(popupTimer);
      popupTimer = null;
    }
    if (popupLastFocus && popupLastFocus.focus) popupLastFocus.focus();
  }

  function ensurePopup() {
    ensurePopupStyles();
    var overlay = document.getElementById('preseviSubmitPopup');
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'preseviSubmitPopup';
    overlay.className = 'psp-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="psp-card" role="dialog" aria-modal="true" aria-labelledby="pspTitle" aria-describedby="pspMessage">' +
        '<button type="button" class="psp-close" aria-label="Close">&times;</button>' +
        '<div class="psp-icon ok" id="pspIcon"><i class="ri-checkbox-circle-fill"></i></div>' +
        '<h2 id="pspTitle">Message sent</h2>' +
        '<p id="pspMessage"></p>' +
        '<a class="psp-mail" href="mailto:' + ENQUIRY_EMAIL + '"><i class="ri-mail-line"></i>' + ENQUIRY_EMAIL + '</a>' +
        '<div><button type="button" class="psp-done">Done</button></div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSubmitPopup();
    });
    overlay.querySelector('.psp-close').addEventListener('click', closeSubmitPopup);
    overlay.querySelector('.psp-done').addEventListener('click', closeSubmitPopup);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) closeSubmitPopup();
    });
    return overlay;
  }

  window.PreseviShowSubmitPopup = function (opts) {
    opts = opts || {};
    var ok = opts.ok !== false;
    var overlay = ensurePopup();
    var icon = overlay.querySelector('#pspIcon');
    popupLastFocus = document.activeElement;
    overlay.classList.toggle('is-error', !ok);
    icon.className = 'psp-icon ' + (ok ? 'ok' : 'err');
    icon.innerHTML = ok ? '<i class="ri-checkbox-circle-fill"></i>' : '<i class="ri-error-warning-fill"></i>';
    overlay.querySelector('#pspTitle').textContent = opts.title || (ok ? 'Message sent' : 'Could not send');
    overlay.querySelector('#pspMessage').textContent = opts.message || (ok
      ? 'Thank you. Your message has been sent to our marketing team.'
      : 'Your form did not go through. Please try again, or email our marketing team directly.');
    overlay.querySelector('.psp-done').textContent = ok ? 'Done' : 'Try again';
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    overlay.querySelector('.psp-done').focus();
    if (popupTimer) clearTimeout(popupTimer);
    popupTimer = ok ? setTimeout(closeSubmitPopup, 8000) : null;
  };

  function readCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeCart(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list || []));
    window.dispatchEvent(new CustomEvent('presevi-cart-updated', { detail: { items: list || [] } }));
  }

  function getCart() {
    return readCart();
  }

  function findIndex(id) {
    var list = readCart();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return i;
    }
    return -1;
  }

  function hasItem(id) {
    return findIndex(id) !== -1;
  }

  function catalogModelsForProduct(id) {
    var resolved = (typeof window.resolveProductId === 'function') ? window.resolveProductId(id) : id;
    var catalog = (typeof window.getProductById === 'function')
      ? window.getProductById(id)
      : (window.PRESEVI_PRODUCTS || {})[resolved];
    if (typeof window.getProductModels === 'function') return window.getProductModels(catalog);
    if (catalog && Array.isArray(catalog.models)) return catalog.models.map(String);
    if (catalog && catalog.model) return [String(catalog.model)];
    return [];
  }

  function modelsForProduct(id, fallback) {
    if (Array.isArray(fallback)) return fallback.map(String).filter(Boolean);
    if (fallback) return [String(fallback)];
    var catalogModels = catalogModelsForProduct(id);
    return catalogModels.length === 1 ? catalogModels : [];
  }

  function selectedModelsForAdd(id, explicitModels) {
    if (Array.isArray(explicitModels) && explicitModels.length) {
      return explicitModels.map(String).filter(Boolean);
    }
    var params = new URLSearchParams(window.location.search);
    var pageId = params.get('id');
    var resolved = (typeof window.resolveProductId === 'function') ? window.resolveProductId(id) : id;
    var pageResolved = pageId && typeof window.resolveProductId === 'function' ? window.resolveProductId(pageId) : pageId;
    if (pageResolved && pageResolved === resolved && typeof window.getSelectedProductModels === 'function') {
      var selected = window.getSelectedProductModels() || [];
      if (selected.length) return selected.map(String);
    }
    return modelsForProduct(id);
  }

  function cartModelText() {
    var seen = {};
    var models = [];
    readCart().forEach(function (item) {
      var list = Array.isArray(item.models) ? item.models : [];
      if (!list.length) list = modelsForProduct(item.id);
      list.forEach(function (model) {
        var value = String(model || '').trim();
        if (!value || seen[value]) return;
        seen[value] = true;
        models.push(value);
      });
    });
    return models.join(', ');
  }

  function fillCartModelField() {
    var form = document.getElementById('eqCartForm');
    if (!form || !form.model) return;
    var text = cartModelText();
    form.model.value = text;
    var needsPick = readCart().some(function (item) {
      return catalogModelsForProduct(item.id).length > 1 && !(item.models && item.models.length);
    });
    form.model.placeholder = needsPick ? 'Select a model number above' : 'Enter model number';
  }

  function setItemModels(id, models) {
    var list = readCart();
    var idx = findIndex(id);
    if (idx === -1) return;
    list[idx].models = (models || []).map(String).filter(Boolean);
    writeCart(list);
  }

  function digitsOnlyPhone(value) {
    return String(value || '').replace(/\D/g, '').slice(0, 10);
  }

  function bindCartPhoneLimit(input) {
    if (!input || input.dataset.eqPhoneBound) return;
    input.dataset.eqPhoneBound = '1';
    input.setAttribute('type', 'tel');
    input.setAttribute('inputmode', 'numeric');
    input.setAttribute('maxlength', '10');
    input.setAttribute('pattern', '[0-9]{10}');
    input.setAttribute('placeholder', '10-digit number');
    input.addEventListener('input', function () {
      var next = digitsOnlyPhone(input.value);
      if (input.value !== next) input.value = next;
    });
    input.addEventListener('paste', function (e) {
      e.preventDefault();
      var pasted = '';
      try { pasted = (e.clipboardData || window.clipboardData).getData('text') || ''; } catch (err) {}
      input.value = digitsOnlyPhone(pasted);
    });
  }

  function addItem(item) {
    if (!item || !item.id) return false;
    var list = readCart();
    var idx = findIndex(item.id);
    var models = selectedModelsForAdd(item.id, item.models);
    if (idx !== -1) {
      list[idx].qty = (list[idx].qty || 1) + (item.qty || 1);
      if (models.length) list[idx].models = models;
      writeCart(list);
      return 'updated';
    }
    list.push({
      id: item.id,
      name: item.name || item.id,
      category: item.category || '',
      image: item.image || '',
      models: models,
      qty: item.qty || 1
    });
    writeCart(list);
    return 'added';
  }

  function removeItem(id) {
    writeCart(readCart().filter(function (x) { return x.id !== id; }));
  }

  function setQty(id, qty) {
    var list = readCart();
    var idx = findIndex(id);
    if (idx === -1) return;
    qty = Math.max(1, parseInt(qty, 10) || 1);
    list[idx].qty = qty;
    writeCart(list);
  }

  function clearCart() {
    writeCart([]);
  }

  function countItems() {
    return readCart().reduce(function (sum, item) { return sum + (item.qty || 1); }, 0);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '.eq-fab{position:fixed;right:18px;bottom:96px;z-index:60;display:flex;align-items:center;gap:10px;padding:12px 16px;border:0;border-radius:999px;background:#1d4ed8;color:#fff;font-weight:700;font-size:14px;box-shadow:0 12px 28px rgba(29,78,216,.35);cursor:pointer;transition:transform .2s,background .2s;}',
      '.eq-fab:hover{background:#1e40af;transform:translateY(-2px);}',
      '.eq-fab-badge{min-width:22px;height:22px;padding:0 6px;border-radius:999px;background:#fff;color:#1d4ed8;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;}',
      '.eq-fab.hidden-empty{display:none;}',
      '.eq-overlay{position:fixed;inset:0;background:rgba(15,23,42,.45);backdrop-filter:blur(2px);z-index:70;opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s;}',
      '.eq-overlay.open{opacity:1;visibility:visible;}',
      '.eq-drawer{position:fixed;top:0;right:0;height:100%;width:min(420px,100%);background:#fff;z-index:71;transform:translateX(100%);transition:transform .28s ease;display:flex;flex-direction:column;box-shadow:-12px 0 40px rgba(15,23,42,.18);}',
      '.eq-drawer.open{transform:translateX(0);}',
      '.eq-drawer-head{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;border-bottom:1px solid #e5e7eb;background:linear-gradient(135deg,#eff6ff,#fff);}',
      '.eq-drawer-head h3{margin:0;font-size:1.1rem;font-weight:800;color:#0f172a;}',
      '.eq-drawer-head p{margin:2px 0 0;font-size:12px;color:#64748b;}',
      '.eq-close{border:0;background:#f1f5f9;width:36px;height:36px;border-radius:10px;cursor:pointer;color:#334155;font-size:18px;}',
      '.eq-close:hover{background:#dbeafe;color:#1d4ed8;}',
      '.eq-body{flex:1;overflow:auto;padding:16px 20px;}',
      '.eq-empty{text-align:center;padding:40px 12px;color:#64748b;}',
      '.eq-empty i{font-size:36px;color:#bfdbfe;display:block;margin-bottom:8px;}',
      '.eq-item{display:grid;grid-template-columns:56px 1fr auto;gap:12px;align-items:center;padding:12px;border:1px solid #e5e7eb;border-radius:14px;margin-bottom:10px;background:#fff;}',
      '.eq-item img{width:56px;height:56px;object-fit:contain;background:#f8fafc;border-radius:10px;padding:4px;}',
      '.eq-item-name{font-size:14px;font-weight:700;color:#0f172a;line-height:1.3;}',
      '.eq-item-meta{font-size:12px;color:#64748b;margin-top:2px;}',
      '.eq-item-models{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;}',
      '.eq-model-chip{border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;border-radius:8px;padding:4px 8px;font-size:11px;font-weight:700;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;cursor:pointer;}',
      '.eq-model-chip:hover{border-color:#93c5fd;background:#eff6ff;color:#1d4ed8;}',
      '.eq-model-chip.is-selected{border-color:#2563eb;background:#2563eb;color:#fff;}',
      '.eq-model-hint{margin-top:6px;font-size:11px;color:#b45309;font-weight:600;}',
      '.eq-item-actions{display:flex;flex-direction:column;align-items:flex-end;gap:8px;}',
      '.eq-qty{display:inline-flex;align-items:center;border:1px solid #dbeafe;border-radius:8px;overflow:hidden;}',
      '.eq-qty button{border:0;background:#eff6ff;width:26px;height:26px;cursor:pointer;color:#1d4ed8;font-weight:700;}',
      '.eq-qty span{min-width:28px;text-align:center;font-size:13px;font-weight:700;}',
      '.eq-remove{border:0;background:transparent;color:#ef4444;cursor:pointer;font-size:16px;}',
      '.eq-form{border-top:1px solid #e5e7eb;padding:16px 20px 20px;background:#f8fafc;}',
      '.eq-form h4{margin:0 0 10px;font-size:14px;font-weight:800;color:#0f172a;}',
      '.eq-form .grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}',
      '.eq-form label{display:block;font-size:11px;font-weight:700;color:#64748b;margin-bottom:4px;}',
      '.eq-form input,.eq-form textarea{width:100%;border:1px solid #e5e7eb;border-radius:10px;padding:10px 12px;font-size:13px;background:#fff;}',
      '.eq-form input:focus,.eq-form textarea:focus{outline:none;border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.12);}',
      '.eq-form .full{grid-column:1 / -1;}',
      '.eq-submit{width:100%;margin-top:12px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-weight:700;padding:12px 14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;}',
      '.eq-submit:hover{background:#1d4ed8;}',
      '.eq-submit:disabled{opacity:.6;cursor:not-allowed;}',
      '.eq-msg{display:none;margin-top:10px;padding:10px 12px;border-radius:10px;font-size:13px;}',
      '.eq-msg.show{display:block;}',
      '.eq-msg.ok{background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;}',
      '.eq-msg.err{background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;}',
      '.eq-clear{border:0;background:transparent;color:#64748b;font-size:12px;font-weight:600;cursor:pointer;margin-top:8px;}',
      '.eq-clear:hover{color:#ef4444;}',
      '.eq-add-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:42px;padding:10px 14px;border-radius:10px;border:1.5px solid #2563eb;background:#fff;color:#2563eb;font-size:13px;font-weight:700;line-height:1.2;cursor:pointer;transition:all .2s;box-sizing:border-box;white-space:nowrap;}',
      '.eq-add-btn:hover{background:#eff6ff;}',
      '.eq-add-btn.in-cart{background:#16a34a;color:#fff;border-color:#16a34a;}',
      '.eq-add-btn.in-cart:hover{background:#15803d;border-color:#15803d;color:#fff;}',
      '.eq-card-actions{display:flex;flex-direction:column;gap:8px;width:100%;margin-top:4px;}',
      '.eq-card-actions .learn-more-btn{width:100% !important;min-height:42px;box-sizing:border-box;white-space:nowrap;flex-shrink:0;}',
      '.eq-card-actions .eq-add-btn{width:100%;flex-shrink:0;}',
      '#eqDetailAddBtn{display:flex !important;visibility:visible !important;opacity:1 !important;position:relative;z-index:2;width:100%;min-height:48px;margin:0 0 18px;padding:12px 16px;border-radius:12px;border:2px solid #2563eb;background:#2563eb;color:#fff;font-size:14px;font-weight:700;box-shadow:0 8px 20px rgba(37,99,235,.28);}',
      '#eqDetailAddBtn:hover{background:#1d4ed8;border-color:#1d4ed8;color:#fff;}',
      '#eqDetailAddBtn.in-cart{background:#16a34a;border-color:#16a34a;box-shadow:0 8px 20px rgba(22,163,74,.28);}',
      '#eqDetailAddBtn.in-cart:hover{background:#15803d;border-color:#15803d;}',
      '#eqDetailAddBtn i{font-size:18px;line-height:1;}',
      '@media (max-width:640px){.eq-form .grid{grid-template-columns:1fr;}.eq-fab{right:14px;bottom:88px;padding:11px 14px;}}'
    ].join('');
    document.head.appendChild(style);
  }

  function productFromCatalogueCard(card) {
    var link = card.querySelector('a[href*="/product?id="], a[href*="/product?id="], a[href*="product?id="]');
    if (!link) return null;
    var match = link.getAttribute('href').match(/[?&]id=([^&#]+)/);
    if (!match) return null;
    var id = decodeURIComponent(match[1]);
    var resolved = (typeof window.resolveProductId === 'function') ? window.resolveProductId(id) : id;
    var catalog = (typeof window.getProductById === 'function')
      ? (window.getProductById(id) || {})
      : ((window.PRESEVI_PRODUCTS || {})[resolved] || {});
    var nameEl = card.querySelector('h3');
    var imgEl = card.querySelector('img');
    return {
      id: resolved,
      name: catalog.name || (nameEl ? nameEl.textContent.trim() : id),
      category: catalog.category || '',
      image: catalog.image || (imgEl ? imgEl.getAttribute('src') : '')
    };
  }

  function productFromId(id) {
    var resolved = (typeof window.resolveProductId === 'function') ? window.resolveProductId(id) : id;
    var catalog = (typeof window.getProductById === 'function')
      ? window.getProductById(id)
      : (window.PRESEVI_PRODUCTS || {})[resolved];
    if (!catalog) return { id: id, name: id, category: '', image: '', models: [] };
    return {
      id: resolved,
      name: catalog.name,
      category: catalog.category || '',
      image: catalog.image || '',
      models: modelsForProduct(resolved)
    };
  }

  function toast(message) {
    var el = document.getElementById('eqToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'eqToast';
      el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:90;background:#0f172a;color:#fff;padding:10px 16px;border-radius:999px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,.25);opacity:0;transition:opacity .2s;pointer-events:none;';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; }, 1800);
  }

  function updateAddButtons() {
    document.querySelectorAll('[data-eq-add]').forEach(function (btn) {
      var id = btn.getAttribute('data-eq-add');
      var inCart = hasItem(id);
      btn.classList.toggle('in-cart', inCart);
      btn.innerHTML = inCart
        ? '<i class="ri-checkbox-circle-fill"></i><span>Added to cart</span>'
        : '<i class="ri-shopping-cart-2-line"></i><span>Add to Enquiry</span>';
    });
  }

  function renderDrawerItems() {
    var listEl = document.getElementById('eqCartList');
    var emptyEl = document.getElementById('eqCartEmpty');
    var formWrap = document.getElementById('eqFormWrap');
    var countLabel = document.getElementById('eqCountLabel');
    if (!listEl) return;

    var items = getCart();
    if (countLabel) countLabel.textContent = items.length ? (items.length + ' product' + (items.length === 1 ? '' : 's')) : 'Empty';

    if (!items.length) {
      listEl.innerHTML = '';
      if (emptyEl) emptyEl.style.display = 'block';
      if (formWrap) formWrap.style.display = 'none';
      fillCartModelField();
      return;
    }

    if (emptyEl) emptyEl.style.display = 'none';
    if (formWrap) formWrap.style.display = 'block';
    fillCartModelField();

    listEl.innerHTML = items.map(function (item) {
      var available = catalogModelsForProduct(item.id);
      var selected = Array.isArray(item.models) ? item.models : [];
      if (!selected.length && available.length === 1) selected = available.slice();
      var chips = available.length
        ? ('<div class="eq-item-models">' + available.map(function (model) {
            var on = selected.indexOf(model) !== -1;
            return '<button type="button" class="eq-model-chip' + (on ? ' is-selected' : '') + '" data-eq-model="' + escapeHtml(model) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + escapeHtml(model) + '</button>';
          }).join('') + '</div>' +
          (available.length > 1 && !selected.length ? '<div class="eq-model-hint">Select the model number</div>' : ''))
        : '';
      return (
        '<div class="eq-item" data-id="' + escapeHtml(item.id) + '">' +
          '<img src="' + escapeHtml(item.image || 'logo.png') + '" alt="' + escapeHtml(item.name) + '" onerror="this.src=\'logo.png\'">' +
          '<div>' +
            '<div class="eq-item-name">' + escapeHtml(item.name) + '</div>' +
            '<div class="eq-item-meta">' + escapeHtml(selected.length ? selected.join(', ') : (item.category || 'Product')) + '</div>' +
            chips +
          '</div>' +
          '<div class="eq-item-actions">' +
            '<div class="eq-qty">' +
              '<button type="button" data-eq-qty="-1" aria-label="Decrease">−</button>' +
              '<span>' + (item.qty || 1) + '</span>' +
              '<button type="button" data-eq-qty="1" aria-label="Increase">+</button>' +
            '</div>' +
            '<button type="button" class="eq-remove" data-eq-remove title="Remove"><i class="ri-delete-bin-line"></i></button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function updateFab() {
    var fab = document.getElementById('eqFab');
    var badge = document.getElementById('eqFabBadge');
    if (!fab || !badge) return;
    var count = countItems();
    badge.textContent = String(count);
    fab.classList.toggle('hidden-empty', count === 0);
  }

  function openDrawer() {
    document.getElementById('eqOverlay').classList.add('open');
    document.getElementById('eqDrawer').classList.add('open');
    renderDrawerItems();
  }

  function closeDrawer() {
    document.getElementById('eqOverlay').classList.remove('open');
    document.getElementById('eqDrawer').classList.remove('open');
  }

  function mountShell() {
    if (document.getElementById('eqDrawer')) return;

    var fab = document.createElement('button');
    fab.id = 'eqFab';
    fab.type = 'button';
    fab.className = 'eq-fab hidden-empty';
    fab.setAttribute('aria-label', 'Open enquiry cart');
    fab.innerHTML = '<i class="ri-shopping-cart-2-line text-lg"></i><span>Enquiry Cart</span><span class="eq-fab-badge" id="eqFabBadge">0</span>';

    var overlay = document.createElement('div');
    overlay.id = 'eqOverlay';
    overlay.className = 'eq-overlay';

    var drawer = document.createElement('aside');
    drawer.id = 'eqDrawer';
    drawer.className = 'eq-drawer';
    drawer.setAttribute('aria-label', 'Enquiry cart');
    drawer.innerHTML =
      '<div class="eq-drawer-head">' +
        '<div><h3>Enquiry Cart</h3><p id="eqCountLabel">Empty</p></div>' +
        '<button type="button" class="eq-close" id="eqClose" aria-label="Close"><i class="ri-close-line"></i></button>' +
      '</div>' +
      '<div class="eq-body">' +
        '<div id="eqCartEmpty" class="eq-empty"><i class="ri-shopping-cart-line"></i>No products yet.<br>Add products to enquire together.</div>' +
        '<div id="eqCartList"></div>' +
      '</div>' +
      '<div class="eq-form" id="eqFormWrap" style="display:none;">' +
        '<h4>Send enquiry for selected products</h4>' +
        '<form id="eqCartForm">' +
          '<div class="grid">' +
            '<div><label>Name *</label><input name="name" required placeholder="Your name"></div>' +
            '<div><label>Phone *</label><input name="phone" type="tel" inputmode="numeric" maxlength="10" pattern="[0-9]{10}" required placeholder="10-digit number"></div>' +
            '<div class="full"><label>Email *</label><input type="email" name="email" required placeholder="your@email.com"></div>' +
            '<div class="full"><label>Model No. *</label><input name="model" required placeholder="Enter model number"></div>' +
            '<div class="full"><label>Company</label><input name="company" placeholder="Company name"></div>' +
            '<div class="full"><label>Message</label><textarea name="message" rows="3" placeholder="Share quantity, application, or delivery needs..."></textarea></div>' +
          '</div>' +
          '<button type="submit" class="eq-submit" id="eqSubmitBtn"><span id="eqSubmitText">Send Enquiry</span><i id="eqSubmitIcon" class="ri-send-plane-line"></i></button>' +
          '<button type="button" class="eq-clear" id="eqClearBtn">Clear cart</button>' +
          '<div class="eq-msg" id="eqFormMsg"></div>' +
        '</form>' +
      '</div>';

    document.body.appendChild(fab);
    document.body.appendChild(overlay);
    document.body.appendChild(drawer);

    fab.addEventListener('click', openDrawer);
    overlay.addEventListener('click', closeDrawer);
    document.getElementById('eqClose').addEventListener('click', closeDrawer);
    bindCartPhoneLimit(document.querySelector('#eqCartForm [name="phone"]'));
    fillCartModelField();

    document.getElementById('eqCartList').addEventListener('click', function (e) {
      var itemEl = e.target.closest('.eq-item');
      if (!itemEl) return;
      var id = itemEl.getAttribute('data-id');
      var modelBtn = e.target.closest('[data-eq-model]');
      var qtyBtn = e.target.closest('[data-eq-qty]');
      var removeBtn = e.target.closest('[data-eq-remove]');
      if (modelBtn) {
        var chosen = modelBtn.getAttribute('data-eq-model') || '';
        var currentItem = getCart().find(function (x) { return x.id === id; });
        var availableModels = catalogModelsForProduct(id);
        var nextModels = currentItem && Array.isArray(currentItem.models) ? currentItem.models.slice() : [];
        if (!nextModels.length && availableModels.length === 1) nextModels = availableModels.slice();
        var modelIdx = nextModels.indexOf(chosen);
        if (availableModels.length === 1) nextModels = [chosen];
        else if (modelIdx === -1) nextModels.push(chosen);
        else nextModels.splice(modelIdx, 1);
        setItemModels(id, nextModels);
        renderDrawerItems();
        return;
      }
      if (qtyBtn) {
        var delta = parseInt(qtyBtn.getAttribute('data-eq-qty'), 10) || 0;
        var current = getCart().find(function (x) { return x.id === id; });
        if (current) setQty(id, (current.qty || 1) + delta);
        renderDrawerItems();
        updateFab();
      }
      if (removeBtn) {
        removeItem(id);
        renderDrawerItems();
        updateFab();
        updateAddButtons();
        toast('Removed from enquiry cart');
      }
    });

    document.getElementById('eqClearBtn').addEventListener('click', function () {
      clearCart();
      renderDrawerItems();
      updateFab();
      updateAddButtons();
      toast('Enquiry cart cleared');
    });

    document.getElementById('eqCartForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var items = getCart();
      if (!items.length) {
        toast('Add at least one product');
        return;
      }
      var form = e.target;
      form.phone.value = digitsOnlyPhone(form.phone.value);
      if (form.phone.value.length !== 10) {
        toast('Enter a 10-digit phone number');
        form.phone.focus();
        return;
      }
      if (!String(form.model.value || '').trim()) fillCartModelField();
      if (!String(form.model.value || '').trim()) {
        toast('Select a model number');
        form.model.focus();
        return;
      }
      var submitBtn = document.getElementById('eqSubmitBtn');
      var submitText = document.getElementById('eqSubmitText');
      var submitIcon = document.getElementById('eqSubmitIcon');
      var msg = document.getElementById('eqFormMsg');
      submitBtn.disabled = true;
      submitText.textContent = 'Sending...';
      submitIcon.className = 'ri-loader-4-line animate-spin';
      msg.className = 'eq-msg';

      var productLines = items.map(function (item, i) {
        return (i + 1) + '. ' + item.name + ' (' + (item.category || 'Product') + ') × ' + (item.qty || 1);
      }).join('\n');

      try {
        var sent = await window.PreseviSubmitEnquiry({
          email: {
            _subject: 'Multi-product enquiry (' + items.length + ' items) - Presevi website',
            Name: form.name.value,
            Phone: form.phone.value,
            Email: form.email.value,
            ModelNo: form.model.value,
            Company: form.company.value || '-',
            Message: form.message.value || '-',
            Products: productLines,
            ProductCount: String(items.length)
          },
          record: {
            type: 'cart',
            name: form.name.value,
            phone: form.phone.value,
            email: form.email.value,
            model: form.model.value,
            company: form.company.value,
            message: form.message.value,
            products: items.map(function (item) {
              return { id: item.id, name: item.name, category: item.category, qty: item.qty || 1 };
            })
          }
        });
        if (sent) {
          msg.className = 'eq-msg show ok';
          msg.textContent = 'Enquiry sent for ' + items.length + ' product(s). We will contact you soon.';
          form.reset();
          clearCart();
          renderDrawerItems();
          updateFab();
          updateAddButtons();
        } else {
          throw new Error('fail');
        }
      } catch (err) {
        msg.className = 'eq-msg show err';
        msg.textContent = 'Could not send. Please email ' + ENQUIRY_EMAIL + ' or try again.';
      } finally {
        submitBtn.disabled = false;
        submitText.textContent = 'Send Enquiry';
        submitIcon.className = 'ri-send-plane-line';
      }
    });
  }

  function handleAddToEnquiryClick(e) {
    var btn = e.target.closest && e.target.closest('[data-eq-add]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var id = btn.getAttribute('data-eq-add');
    if (!id) return;
    if (hasItem(id)) {
      updateAddButtons();
      openDrawer();
      return;
    }
    var product = productFromId(id);
    if (btn.getAttribute('data-name')) product.name = btn.getAttribute('data-name');
    if (btn.getAttribute('data-category')) product.category = btn.getAttribute('data-category');
    if (btn.getAttribute('data-image')) product.image = btn.getAttribute('data-image');
    product.models = selectedModelsForAdd(id);
    if (catalogModelsForProduct(id).length > 1 && !product.models.length && btn.id === 'eqDetailAddBtn') {
      toast('Select a model number first');
      var modelsBox = document.getElementById('productModels');
      if (modelsBox) modelsBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    addItem(product);
    updateFab();
    updateAddButtons();
    if (catalogModelsForProduct(id).length > 1 && !(product.models && product.models.length)) {
      toast('Select a model number in the cart');
      openDrawer();
      return;
    }
    toast('Added to enquiry cart');
  }

  function enhanceCatalogueCards() {
    document.querySelectorAll('.catalogue-card').forEach(function (card) {
      if (card.querySelector('[data-eq-add]')) return;
      var product = productFromCatalogueCard(card);
      if (!product) return;

      var actions = card.querySelector('.p-5');
      if (!actions) return;

      var learn = actions.querySelector('a.learn-more-btn') ||
        actions.querySelector('.eq-card-actions a[href*="/product"], .eq-card-actions a[href*="/product?"]') ||
        Array.prototype.slice.call(actions.querySelectorAll('a[href*="/product"], a[href*="/product?"]')).filter(function (a) {
          return !a.closest('h3') && /learn more/i.test(a.textContent || '');
        })[0];
      if (!learn) return;

      learn.classList.add('learn-more-btn');
      var wrap = learn.closest('.eq-card-actions');
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'eq-card-actions';
        learn.parentNode.insertBefore(wrap, learn);
        wrap.appendChild(learn);
      }

      var addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'eq-add-btn';
      addBtn.setAttribute('data-eq-add', product.id);
      addBtn.setAttribute('data-name', product.name || '');
      addBtn.setAttribute('data-category', product.category || '');
      addBtn.setAttribute('data-image', product.image || '');
      addBtn.innerHTML = '<i class="ri-shopping-cart-2-line"></i><span>Add to Enquiry</span>';
      wrap.appendChild(addBtn);
    });
  }

  function enhanceHomeProductCards() {
    document.querySelectorAll('a[href*="/product?id="], a[href*="/product?id="], a[href*="product?id="]').forEach(function (link) {

      if (link.closest('.catalogue-card') || link.closest('.eq-card-actions') || link.dataset.eqEnhanced) return;
      var parent = link.parentElement;
      if (!parent) return;

      var card = link.closest('.bg-white, .rounded-2xl, .rounded-xl, .shadow-sm, [class*="product"]') || parent;
      if (card.querySelector('[data-eq-add]')) return;

      var match = link.getAttribute('href').match(/[?&]id=([^&#]+)/);
      if (!match) return;
      var id = decodeURIComponent(match[1]);
      var product = productFromId(id);

      if (!/Learn More/i.test(link.textContent || '')) return;

      link.dataset.eqEnhanced = '1';
      var wrap = document.createElement('div');
      wrap.className = 'eq-card-actions mt-2';
      link.parentNode.insertBefore(wrap, link);
      wrap.appendChild(link);
      link.classList.add('learn-more-btn');

      var addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'eq-add-btn';
      addBtn.setAttribute('data-eq-add', id);
      addBtn.innerHTML = '<i class="ri-shopping-cart-2-line"></i><span>Add to Enquiry</span>';
      addBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (hasItem(id)) {
          openDrawer();
          return;
        }
        addItem(product);
        updateFab();
        updateAddButtons();
        if (catalogModelsForProduct(id).length > 1) {
          toast('Select a model number in the cart');
          openDrawer();
          return;
        }
        toast('Added to enquiry cart');
      });
      wrap.appendChild(addBtn);
    });
  }

  function enhanceProductDetailPage() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    if (!id || !/^product(?:\.html)?$/i.test((location.pathname.split('/').pop() || ''))) return;

    var product = productFromId(id);
    var title = document.getElementById('productTitle');
    var form = document.getElementById('productDetailForm');
    if (!form) return;

    if (!document.getElementById('eqDetailAddBtn')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'eqDetailAddBtn';
      btn.className = 'eq-add-btn';
      btn.setAttribute('data-eq-add', id);
      btn.setAttribute('aria-label', 'Add this product to enquiry cart');
      btn.innerHTML = '<i class="ri-shopping-cart-2-line" aria-hidden="true"></i><span>Add to Enquiry</span>';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (hasItem(id)) {
          openDrawer();
          return;
        }
        product.models = selectedModelsForAdd(id);
        if (catalogModelsForProduct(id).length > 1 && !product.models.length) {
          toast('Select a model number first');
          var modelsBox = document.getElementById('productModels');
          if (modelsBox) modelsBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        addItem(product);
        updateFab();
        updateAddButtons();
        toast('Added to enquiry cart');
        openDrawer();
      });
      form.parentNode.insertBefore(btn, form);
    }

    var label = document.getElementById('formProductLabel');
    function refreshLabel() {
      var items = getCart();
      if (!label) return;
      if (items.length > 1 || (items.length === 1 && items[0].id !== id)) {
        label.textContent = product.name + ' + ' + (items.length - (hasItem(id) ? 1 : 0)) + ' in cart';
      } else {
        label.textContent = product.name;
      }
    }
    refreshLabel();
    window.addEventListener('presevi-cart-updated', refreshLabel);

    form.addEventListener('submit', function (e) {

    }, true);

  }

  function refreshAll() {
    updateFab();
    updateAddButtons();
    if (document.getElementById('eqDrawer') && document.getElementById('eqDrawer').classList.contains('open')) {
      renderDrawerItems();
    } else {
      fillCartModelField();
    }
  }

  function init() {
    ensureStyles();
    mountShell();
    enhanceCatalogueCards();
    enhanceHomeProductCards();
    enhanceProductDetailPage();

    document.addEventListener('click', handleAddToEnquiryClick);
    refreshAll();
    window.addEventListener('presevi-cart-updated', refreshAll);

    var catalogueGrid = document.getElementById('catalogueGrid');
    if (catalogueGrid && !catalogueGrid.dataset.eqCartWatch) {
      catalogueGrid.dataset.eqCartWatch = '1';
      new MutationObserver(function () {
        updateAddButtons();
      }).observe(catalogueGrid, { childList: true });
    }

    window.PreseviEnquiryCart = {
      get: getCart,
      add: addItem,
      remove: removeItem,
      clear: clearCart,
      open: openDrawer,
      has: hasItem,
      count: countItems,
      refresh: refreshAll
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
