(function () {
    function qs(name) {
        var params = new URLSearchParams(window.location.search);
        return params.get(name) || '';
    }

    function getCartItems() {
        if (window.PreseviEnquiryCart && typeof window.PreseviEnquiryCart.get === 'function') {
            return window.PreseviEnquiryCart.get() || [];
        }
        try {
            var raw = localStorage.getItem('presevi_enquiry_cart_v1');
            var list = raw ? JSON.parse(raw) : [];
            return Array.isArray(list) ? list : [];
        } catch (e) {
            return [];
        }
    }

    function render() {
        var id = qs('id');
        var resolvedId = (typeof window.resolveProductId === 'function') ? window.resolveProductId(id) : id;
        var products = window.PRESEVI_PRODUCTS || {};
        var product = (typeof window.getProductById === 'function')
            ? window.getProductById(id)
            : products[resolvedId] || products[id];
        id = resolvedId;

        var missing = document.getElementById('productMissing');
        var content = document.getElementById('productContent');
        if (!product) {
            if (missing) missing.classList.remove('hidden');
            if (content) content.classList.add('hidden');
            document.title = 'Product Not Found - Presevi';
            return;
        }

        if (missing) missing.classList.add('hidden');
        if (content) content.classList.remove('hidden');

        document.title = product.name + ' - Presevi Industries';
        document.getElementById('crumbName').textContent = product.name;
        document.getElementById('productTitle').textContent = product.name;
        document.getElementById('productAbout').textContent = product.about;
        document.getElementById('formProductLabel').textContent = product.name;
        document.getElementById('detailProductField').value = product.name;

        renderModels(product);
        setupGallery(product);

        var feats = document.getElementById('productFeatures');
        feats.innerHTML = '';
        (product.features || []).forEach(function (f) {
            var li = document.createElement('li');
            li.className = 'flex items-start gap-3 text-gray-700';
            li.innerHTML = '<i class="ri-checkbox-circle-fill text-blue-600 mt-0.5"></i><span>' + f + '</span>';
            feats.appendChild(li);
        });

        var pdf = product.pdf || '';
        var pdfLink = document.getElementById('productPdfLink');
        var pdfFrame = document.getElementById('productPdfFrame');
        var pdfNote = document.getElementById('productPdfNote');
        if (pdf) {
            var pdfUrl = encodeURI(pdf);
            pdfLink.href = pdfUrl;
            pdfLink.classList.remove('hidden');
            pdfFrame.src = pdfUrl + '#toolbar=1';
            pdfNote.classList.add('hidden');
        } else {
            pdfLink.classList.add('hidden');
            pdfFrame.removeAttribute('src');
            pdfNote.classList.remove('hidden');
        }

        renderRelated(id, product);
        setupBackButton();
    }

    function setupBackButton() {
        var btn = document.getElementById('productBackBtn');
        if (!btn || btn.dataset.bound === '1') return;
        btn.dataset.bound = '1';
        btn.addEventListener('click', function () {
            var ref = document.referrer || '';
            var sameOrigin = false;
            try {
                sameOrigin = ref && new URL(ref).origin === window.location.origin;
            } catch (e) {
                sameOrigin = false;
            }
            if (sameOrigin && window.history.length > 1) {
                window.history.back();
                return;
            }
            window.location.href = '/products-services';
        });
    }

    function productModels(product) {
        if (window.getProductModels) return window.getProductModels(product);
        if (!product) return [];
        if (Array.isArray(product.models) && product.models.length) return product.models.slice();
        return product.model ? [product.model] : [];
    }

    var selectedProductModels = [];

    function chipClass(selected) {
        return 'product-model-chip inline-flex items-center px-3 py-1.5 rounded-lg border text-sm font-mono font-semibold transition-colors ' +
            (selected
                ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700 hover:border-blue-700'
                : 'bg-slate-100 hover:bg-blue-50 border-slate-200 hover:border-blue-300 text-slate-800 hover:text-blue-700');
    }

    function syncSelectedModelFields() {
        var modelInput = document.querySelector('#productDetailForm [name=model]');
        var text = selectedProductModels.join(', ');
        if (modelInput) {
            modelInput.value = text;
            if (!text && selectedProductModels.length === 0) {
                modelInput.placeholder = 'Select a model number';
            }
        }
        window.PRESEVI_SELECTED_MODELS = selectedProductModels.slice();
    }

    window.getSelectedProductModels = function () {
        return selectedProductModels.slice();
    };

    function renderModels(product) {
        var wrap = document.getElementById('productModelsWrap');
        var box = document.getElementById('productModels');
        var hint = document.getElementById('productModelsHint');
        var modelInput = document.querySelector('#productDetailForm [name=model]');
        var models = productModels(product);
        selectedProductModels = [];
        if (!wrap || !box) return;

        if (!models.length) {
            wrap.classList.add('hidden');
            box.innerHTML = '';
            if (hint) hint.classList.add('hidden');
            window.PRESEVI_SELECTED_MODELS = [];
            return;
        }

        wrap.classList.remove('hidden');
        if (models.length === 1) selectedProductModels = [models[0]];
        if (hint) hint.classList.toggle('hidden', models.length < 2);

        box.innerHTML = models.map(function (model) {
            var selected = selectedProductModels.indexOf(model) !== -1;
            return (
                '<button type="button" class="' + chipClass(selected) + '" ' +
                'data-model="' + escapeHtml(model) + '" aria-pressed="' + (selected ? 'true' : 'false') + '" ' +
                'title="Select this model number">' +
                escapeHtml(model) +
                '</button>'
            );
        }).join('');

        box.querySelectorAll('[data-model]').forEach(function (chip) {
            chip.addEventListener('click', function () {
                var value = chip.getAttribute('data-model') || '';
                if (!value) return;
                var idx = selectedProductModels.indexOf(value);
                if (models.length === 1) {
                    selectedProductModels = [value];
                } else if (idx === -1) {
                    selectedProductModels.push(value);
                } else {
                    selectedProductModels.splice(idx, 1);
                }
                box.querySelectorAll('[data-model]').forEach(function (other) {
                    var on = selectedProductModels.indexOf(other.getAttribute('data-model')) !== -1;
                    other.className = chipClass(on);
                    other.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
                syncSelectedModelFields();
                if (modelInput) modelInput.focus();
            });
        });

        syncSelectedModelFields();
        if (modelInput && !modelInput.value && models[0] && models.length === 1) {
            modelInput.placeholder = models[0];
        }
    }

    function productImages(product) {
        if (window.getProductImages) return window.getProductImages(product);
        if (!product) return [];
        if (Array.isArray(product.images) && product.images.length) return product.images.slice();
        return product.image ? [product.image] : [];
    }

    function encodeAsset(path) {
        try {
            return encodeURI(String(path || ''));
        } catch (e) {
            return String(path || '');
        }
    }

    function setupGallery(product) {
        var images = productImages(product);
        var main = document.getElementById('productImage');
        var zoomBox = document.getElementById('productImageZoom');
        var zoomBtn = document.getElementById('productImageZoomBtn');
        var thumbs = document.getElementById('productThumbs');
        var countEl = document.getElementById('productImageCount');
        var prevBtn = document.getElementById('productImagePrev');
        var nextBtn = document.getElementById('productImageNext');
        var lightbox = document.getElementById('productImageLightbox');
        var lbImg = document.getElementById('productLightboxImage');
        var lbWrap = lightbox ? lightbox.querySelector('.lb-img-wrap') : null;
        var lbClose = document.getElementById('productLightboxClose');
        var lbPrev = document.getElementById('productLightboxPrev');
        var lbNext = document.getElementById('productLightboxNext');
        var lbZoomIn = document.getElementById('productLightboxZoomIn');
        var lbZoomOut = document.getElementById('productLightboxZoomOut');
        var lbZoomReset = document.getElementById('productLightboxZoomReset');
        var lbZoomLabel = document.getElementById('productLightboxZoomLabel');
        var index = 0;
        var hoverZoom = 2.2;
        var lbScale = 1;
        var lbMin = 1;
        var lbMax = 4;
        var lbPanX = 0;
        var lbPanY = 0;
        var dragging = false;
        var dragStartX = 0;
        var dragStartY = 0;
        var panStartX = 0;
        var panStartY = 0;

        function resetInlineZoom() {
            if (!main || !zoomBox) return;
            zoomBox.classList.remove('is-zoomed');
            main.style.transform = '';
            main.style.transformOrigin = 'center center';
        }

        function applyLightboxTransform() {
            if (!lbImg) return;
            lbImg.style.transform = 'translate(' + lbPanX + 'px, ' + lbPanY + 'px) scale(' + lbScale + ')';
            if (lbZoomLabel) lbZoomLabel.textContent = Math.round(lbScale * 100) + '%';
        }

        function setLightboxZoom(next) {
            lbScale = Math.min(lbMax, Math.max(lbMin, next));
            if (lbScale === 1) {
                lbPanX = 0;
                lbPanY = 0;
            }
            applyLightboxTransform();
        }

        function syncLightboxNav() {
            var multi = images.length > 1;
            [lbPrev, lbNext].forEach(function (btn) {
                if (!btn) return;
                if (multi) {
                    btn.classList.remove('hidden');
                    btn.classList.add('inline-flex');
                } else {
                    btn.classList.add('hidden');
                    btn.classList.remove('inline-flex');
                }
            });
        }

        function openLightbox() {
            if (!lightbox || !lbImg || !main || !main.src) return;
            lbImg.src = main.src;
            lbImg.alt = main.alt || (product.name || 'Product');
            lbScale = 1;
            lbPanX = 0;
            lbPanY = 0;
            applyLightboxTransform();
            syncLightboxNav();
            lightbox.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }

        function closeLightbox() {
            if (!lightbox) return;
            lightbox.classList.add('hidden');
            document.body.style.overflow = '';
            dragging = false;
            if (lbWrap) lbWrap.classList.remove('is-dragging');
        }

        function show(i) {
            if (!images.length || !main) return;
            index = (i + images.length) % images.length;
            main.src = encodeAsset(images[index]);
            main.alt = product.name + (images.length > 1 ? (' — image ' + (index + 1)) : '');
            resetInlineZoom();
            if (lightbox && !lightbox.classList.contains('hidden') && lbImg) {
                lbImg.src = main.src;
                lbImg.alt = main.alt;
                setLightboxZoom(1);
            }
            if (countEl) {
                if (images.length > 1) {
                    countEl.textContent = (index + 1) + ' / ' + images.length;
                    countEl.classList.remove('hidden');
                } else {
                    countEl.classList.add('hidden');
                }
            }
            if (thumbs) {
                Array.prototype.forEach.call(thumbs.querySelectorAll('[data-gallery-index]'), function (btn) {
                    var active = Number(btn.getAttribute('data-gallery-index')) === index;
                    btn.classList.toggle('ring-2', active);
                    btn.classList.toggle('ring-blue-500', active);
                    btn.classList.toggle('border-blue-500', active);
                    btn.classList.toggle('opacity-100', active);
                    btn.classList.toggle('opacity-70', !active);
                });
            }
        }

        if (!images.length) {
            if (main) {
                main.src = 'logo.png';
                main.alt = product.name || 'Product';
            }
            if (thumbs) {
                thumbs.innerHTML = '';
                thumbs.classList.add('hidden');
            }
            if (prevBtn) prevBtn.classList.add('hidden');
            if (nextBtn) nextBtn.classList.add('hidden');
            if (countEl) countEl.classList.add('hidden');
            resetInlineZoom();
            return;
        }

        show(0);

        if (thumbs) {
            if (images.length > 1) {
                thumbs.classList.remove('hidden');
                thumbs.innerHTML = images.map(function (src, i) {
                    return (
                        '<button type="button" data-gallery-index="' + i + '" ' +
                        'class="flex-shrink-0 w-16 h-16 rounded-lg border border-gray-200 bg-white p-1 opacity-70 hover:opacity-100 transition">' +
                        '<img src="' + encodeAsset(src) + '" alt="" class="w-full h-full object-contain" onerror="this.src=\'logo.png\'">' +
                        '</button>'
                    );
                }).join('');
                thumbs.querySelectorAll('[data-gallery-index]').forEach(function (btn) {
                    btn.addEventListener('click', function () {
                        show(Number(btn.getAttribute('data-gallery-index')));
                    });
                });
            } else {
                thumbs.innerHTML = '';
                thumbs.classList.add('hidden');
            }
        }

        if (prevBtn && nextBtn) {
            if (images.length > 1) {
                prevBtn.classList.remove('hidden');
                nextBtn.classList.remove('hidden');
                prevBtn.classList.add('inline-flex');
                nextBtn.classList.add('inline-flex');
                prevBtn.onclick = function () { show(index - 1); };
                nextBtn.onclick = function () { show(index + 1); };
            } else {
                prevBtn.classList.add('hidden');
                nextBtn.classList.add('hidden');
                prevBtn.classList.remove('inline-flex');
                nextBtn.classList.remove('inline-flex');
                prevBtn.onclick = null;
                nextBtn.onclick = null;
            }
        }

        if (zoomBox && main) {
            zoomBox.onmousemove = function (e) {
                if (window.matchMedia && window.matchMedia('(hover: none)').matches) return;
                var rect = zoomBox.getBoundingClientRect();
                var x = ((e.clientX - rect.left) / rect.width) * 100;
                var y = ((e.clientY - rect.top) / rect.height) * 100;
                zoomBox.classList.add('is-zoomed');
                main.style.transformOrigin = x + '% ' + y + '%';
                main.style.transform = 'scale(' + hoverZoom + ')';
            };
            zoomBox.onmouseleave = function () {
                resetInlineZoom();
            };
            zoomBox.onclick = function () {
                openLightbox();
            };
        }

        if (zoomBtn) {
            zoomBtn.onclick = function (e) {
                e.stopPropagation();
                openLightbox();
            };
        }

        if (lbClose) lbClose.onclick = closeLightbox;
        if (lightbox) {
            lightbox.onclick = function (e) {
                if (e.target === lightbox) closeLightbox();
            };
        }
        if (lbPrev) lbPrev.onclick = function () { show(index - 1); };
        if (lbNext) lbNext.onclick = function () { show(index + 1); };
        if (lbZoomIn) lbZoomIn.onclick = function () { setLightboxZoom(lbScale + 0.25); };
        if (lbZoomOut) lbZoomOut.onclick = function () { setLightboxZoom(lbScale - 0.25); };
        if (lbZoomReset) lbZoomReset.onclick = function () { setLightboxZoom(1); };

        if (lbWrap && lbImg) {
            lbWrap.onwheel = function (e) {
                if (lightbox.classList.contains('hidden')) return;
                e.preventDefault();
                setLightboxZoom(lbScale + (e.deltaY < 0 ? 0.2 : -0.2));
            };
            lbWrap.onpointerdown = function (e) {
                if (lbScale <= 1) return;
                dragging = true;
                dragStartX = e.clientX;
                dragStartY = e.clientY;
                panStartX = lbPanX;
                panStartY = lbPanY;
                lbWrap.classList.add('is-dragging');
                try { lbWrap.setPointerCapture(e.pointerId); } catch (err) {}
            };
            lbWrap.onpointermove = function (e) {
                if (!dragging) return;
                lbPanX = panStartX + (e.clientX - dragStartX);
                lbPanY = panStartY + (e.clientY - dragStartY);
                applyLightboxTransform();
            };
            lbWrap.onpointerup = lbWrap.onpointercancel = function () {
                dragging = false;
                lbWrap.classList.remove('is-dragging');
            };
        }

        document.addEventListener('keydown', function (e) {
            if (!lightbox || lightbox.classList.contains('hidden')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowLeft') show(index - 1);
            if (e.key === 'ArrowRight') show(index + 1);
            if (e.key === '+' || e.key === '=') setLightboxZoom(lbScale + 0.25);
            if (e.key === '-') setLightboxZoom(lbScale - 0.25);
        });
    }

    function tokenize(text) {
        return String(text || '')
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter(function (t) { return t.length > 2; });
    }

    function scoreRelated(currentId, current, candidateId, candidate) {
        var score = 0;

        if (current.family && candidate.family && current.family === candidate.family) {
            score += 200;
            if (candidate.suggestOnly) score += 40;
        }

        if (candidate.category && current.category && candidate.category === current.category) {
            score += 50;
        }

        var currentTokens = tokenize(current.name + ' ' + (current.about || '') + ' ' + (current.features || []).join(' '));
        var candidateTokens = tokenize(candidate.name + ' ' + (candidate.about || ''));
        var seen = {};
        currentTokens.forEach(function (token) {
            if (seen[token]) return;
            seen[token] = true;
            if (candidateTokens.indexOf(token) !== -1) score += 4;
        });

        if (candidate.image) score += 1;
        if (candidate.pdf) score += 1;

        score += (candidateId.charCodeAt(0) % 3);

        if (candidateId === currentId) score = -9999;
        return score;
    }

    function figSortKey(product) {
        var m = String((product && product.fig) || '').match(/(\d+(?:\.\d+)?)/);
        return m ? parseFloat(m[1]) : 999;
    }

    function getRelatedProducts(currentId, current, limit) {
        var products = window.PRESEVI_PRODUCTS || {};
        var ranked = Object.keys(products).map(function (pid) {
            return {
                id: pid,
                product: products[pid],
                score: scoreRelated(currentId, current, pid, products[pid])
            };
        }).filter(function (row) {
            return row.score > 0;
        }).sort(function (a, b) {
            if (b.score !== a.score) return b.score - a.score;
            return a.product.name.localeCompare(b.product.name);
        });

        var family = ranked.filter(function (row) {
            return current.family && row.product.family === current.family;
        }).sort(function (a, b) {
            var fa = figSortKey(a.product);
            var fb = figSortKey(b.product);
            if (fa !== fb) return fa - fb;
            return a.product.name.localeCompare(b.product.name);
        });
        var sameCategory = ranked.filter(function (row) {
            return (!current.family || row.product.family !== current.family) &&
                row.product.category === current.category;
        });
        var others = ranked.filter(function (row) {
            return (!current.family || row.product.family !== current.family) &&
                row.product.category !== current.category;
        });

        var max = Math.max(limit || 4, family.length);
        return family.concat(sameCategory).concat(others).slice(0, max);
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderRelated(currentId, current) {
        var section = document.getElementById('relatedProductsSection');
        var grid = document.getElementById('relatedProductsGrid');
        var subtitle = document.getElementById('relatedProductsSubtitle');
        if (!section || !grid) return;

        var related = getRelatedProducts(currentId, current, 4);
        if (!related.length) {
            section.classList.add('hidden');
            grid.innerHTML = '';
            return;
        }

        var familyCount = related.filter(function (row) {
            return current.family && row.product.family === current.family;
        }).length;
        var sameCount = related.filter(function (row) {
            return row.product.category === current.category;
        }).length;

        if (subtitle) {
            if (familyCount) {
                subtitle.textContent = 'Related variants and suggestions';
            } else if (sameCount) {
                subtitle.textContent = 'More from ' + current.category +
                    (sameCount < related.length ? ' and similar categories' : '');
            } else {
                subtitle.textContent = 'Customers also look at these controllers';
            }
        }

        grid.innerHTML = related.map(function (row) {
            var p = row.product;
            var models = productModels(p);
            var figLabel = p.fig ? String(p.fig) : '';
            var metaBits = [];
            if (figLabel) metaBits.push(figLabel);
            if (models[0]) metaBits.push(models[0]);
            var metaHtml = metaBits.length
                ? ('<p class="text-[11px] text-gray-500 font-mono mb-2 line-clamp-1">' +
                    escapeHtml(metaBits.join(' · ')) + '</p>')
                : '';
            var inCart = false;
            try {
                if (window.PreseviEnquiryCart && window.PreseviEnquiryCart.has) {
                    inCart = window.PreseviEnquiryCart.has(row.id);
                }
            } catch (e) {}

            return (
                '<article class="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">' +
                    '<a href="/product?id=' + encodeURIComponent(row.id) + '" class="block">' +
                        '<div class="h-40 bg-gray-50 flex items-center justify-center p-5">' +
                            '<img src="' + escapeHtml(encodeAsset((productImages(p)[0]) || p.image || 'logo.png')) + '" alt="' + escapeHtml(p.name) + '" class="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300" onerror="this.src=\'logo.png\'">' +
                        '</div>' +
                    '</a>' +
                    '<div class="p-4 border-t border-gray-100">' +
                        '<h3 class="text-sm font-bold text-gray-900 mb-1 line-clamp-2 min-h-[2.5rem]">' +
                            '<a href="/product?id=' + encodeURIComponent(row.id) + '" class="hover:text-blue-700">' + escapeHtml(p.name) + '</a>' +
                        '</h3>' +
                        metaHtml +
                        '<div class="grid grid-cols-2 gap-2">' +
                            '<a href="/product?id=' + encodeURIComponent(row.id) + '" class="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-gray-900 hover:bg-blue-600 text-white text-xs font-semibold transition-colors">' +
                                'View <i class="ri-arrow-right-line"></i>' +
                            '</a>' +
                            '<button type="button" class="eq-add-btn related-add-btn ' + (inCart ? 'in-cart' : '') + '" data-eq-add="' + escapeHtml(row.id) + '" data-name="' + escapeHtml(p.name) + '" data-category="' + escapeHtml(p.category || '') + '" data-image="' + escapeHtml((productImages(p)[0]) || p.image || '') + '">' +
                                (inCart
                                    ? '<i class="ri-checkbox-circle-fill"></i><span>Added to cart</span>'
                                    : '<i class="ri-shopping-cart-2-line"></i><span>Add</span>') +
                            '</button>' +
                        '</div>' +
                    '</div>' +
                '</article>'
            );
        }).join('');

        section.classList.remove('hidden');
        wireRelatedAddButtons();
    }

    function wireRelatedAddButtons() {
        document.querySelectorAll('#relatedProductsGrid [data-eq-add]').forEach(function (btn) {
            if (btn.dataset.wired === '1') return;
            btn.dataset.wired = '1';
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                var id = btn.getAttribute('data-eq-add');
                var item = {
                    id: id,
                    name: btn.getAttribute('data-name') || id,
                    category: btn.getAttribute('data-category') || '',
                    image: btn.getAttribute('data-image') || '',
                    qty: 1
                };

                if (window.PreseviEnquiryCart) {
                    if (window.PreseviEnquiryCart.has(id)) {
                        window.PreseviEnquiryCart.open();
                        return;
                    }
                    window.PreseviEnquiryCart.add(item);
                    btn.classList.add('in-cart');
                    btn.innerHTML = '<i class="ri-checkbox-circle-fill"></i><span>Added to cart</span>';
                    return;
                }

                try {
                    var key = 'presevi_enquiry_cart_v1';
                    var list = JSON.parse(localStorage.getItem(key) || '[]');
                    if (!Array.isArray(list)) list = [];
                    if (!list.some(function (x) { return x.id === id; })) {
                        list.push(item);
                        localStorage.setItem(key, JSON.stringify(list));
                    }
                    btn.classList.add('in-cart');
                    btn.innerHTML = '<i class="ri-checkbox-circle-fill"></i><span>Added to cart</span>';
                } catch (err) {}
            });
        });
    }

    function buildProductList(currentName, currentId) {
        var cart = getCartItems();
        var lines = [];
        var seen = {};

        if (currentName) {
            lines.push('1. ' + currentName + ' × 1');
            seen[currentId || currentName] = true;
        }

        cart.forEach(function (item) {
            var key = item.id || item.name;
            if (seen[key] || (currentId && item.id === currentId)) return;
            seen[key] = true;
            lines.push((lines.length + 1) + '. ' + item.name + ' (' + (item.category || 'Product') + ') × ' + (item.qty || 1));
        });

        return lines.join('\n');
    }

    function wireForm() {
        var form = document.getElementById('productDetailForm');
        if (!form) return;
        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            var btn = document.getElementById('detailSubmitText');
            var icon = document.getElementById('detailSubmitIcon');
            var msg = document.getElementById('detailFormMsg');
            var currentId = qs('id');
            var currentName = document.getElementById('detailProductField').value;
            var productsText = buildProductList(currentName, currentId);
            var cart = getCartItems();
            var totalCount = 1 + cart.filter(function (item) { return item.id !== currentId; }).length;

            btn.textContent = 'Sending...';
            icon.className = 'ri-loader-4-line animate-spin';
            try {
                var field = function (n) { return form.querySelector('[name=' + n + ']').value; };
                var extraItems = cart.filter(function (item) { return item.id !== currentId; });
                var sent = await window.PreseviSubmitEnquiry({
                    email: {
                        _subject: totalCount > 1
                            ? ('Multi-product enquiry (' + totalCount + ' items) - ' + currentName)
                            : ('Product Enquiry - ' + currentName),
                        Products: productsText,
                        ProductCount: String(totalCount),
                        Name: field('name'),
                        Phone: field('phone'),
                        Email: field('email'),
                        ModelNo: field('model'),
                        Company: field('company'),
                        Message: field('message')
                    },
                    record: {
                        type: totalCount > 1 ? 'cart' : 'product',
                        name: field('name'),
                        phone: field('phone'),
                        email: field('email'),
                        model: field('model'),
                        company: field('company'),
                        message: field('message'),
                        productId: currentId || '',
                        productName: totalCount > 1 ? '' : currentName,
                        products: totalCount > 1
                            ? [{ id: currentId, name: currentName, qty: 1 }].concat(extraItems.map(function (item) {
                                return { id: item.id, name: item.name, category: item.category, qty: item.qty || 1 };
                            }))
                            : []
                    }
                });
                if (sent) {
                    msg.className = 'text-sm p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700';
                    msg.textContent = totalCount > 1
                        ? ('Enquiry sent for ' + totalCount + ' products! We will get back to you shortly.')
                        : 'Enquiry sent! We will get back to you shortly.';
                    msg.classList.remove('hidden');
                    form.reset();
                    document.getElementById('detailProductField').value = currentName;
                    if (window.PreseviEnquiryCart && totalCount > 1) {
                        window.PreseviEnquiryCart.clear();
                    }
                } else {
                    throw new Error('fail');
                }
            } catch (err) {
                msg.className = 'text-sm p-3 rounded-lg bg-red-50 border border-red-200 text-red-700';
                msg.textContent = 'Failed to send. Please try again or email marketing@presevi.in';
                msg.classList.remove('hidden');
            } finally {
                btn.textContent = 'Send Enquiry';
                icon.className = 'ri-send-plane-line';
            }
        });
    }

    function refreshRelatedCartState() {
        document.querySelectorAll('#relatedProductsGrid [data-eq-add]').forEach(function (btn) {
            var id = btn.getAttribute('data-eq-add');
            var inCart = window.PreseviEnquiryCart && window.PreseviEnquiryCart.has
                ? window.PreseviEnquiryCart.has(id)
                : false;
            btn.classList.toggle('in-cart', !!inCart);
            btn.innerHTML = inCart
                ? '<i class="ri-checkbox-circle-fill"></i><span>Added to cart</span>'
                : '<i class="ri-shopping-cart-2-line"></i><span>Add</span>';
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            render();
            wireForm();
            window.addEventListener('presevi-cart-updated', refreshRelatedCartState);
        });
    } else {
        render();
        wireForm();
        window.addEventListener('presevi-cart-updated', refreshRelatedCartState);
    }
})();
