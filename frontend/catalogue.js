(function () {
    var state = { cat: 'all', q: '', sort: 'default' };

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function productEntries() {
        var data = window.PRESEVI_PRODUCTS || {};
        return Object.keys(data).filter(function (id) {

            return !data[id] || !data[id].suggestOnly;
        }).map(function (id) {
            return { id: id, product: data[id] };
        });
    }

    function categoriesOf(product) {
        if (typeof window.getProductCategories === 'function') {
            return window.getProductCategories(product);
        }
        if (Array.isArray(product.categories)) return product.categories.map(String);
        return product.category ? [String(product.category).toLowerCase()] : [];
    }

    function renderCards() {
        var grid = document.getElementById('catalogueGrid');
        if (!grid) return;

        var entries = productEntries();
        if (!entries.length) return;

        grid.innerHTML = entries.map(function (row) {
            var p = row.product;
            var cats = categoriesOf(p);
            var primary = (p.category || cats[0] || 'general').toLowerCase();
            var img = (typeof window.getProductImages === 'function'
                ? window.getProductImages(p)[0]
                : null) || p.image || 'logo.png';
            var name = p.name || row.id;
            var models = (typeof window.getProductModels === 'function'
                ? window.getProductModels(p)
                : (p.models || [])).slice();
            var modelsSearch = models.join(' ').toLowerCase();
            var detailUrl = '/product?id=' + encodeURIComponent(row.id);
            var inCart = !!(window.PreseviEnquiryCart && window.PreseviEnquiryCart.has && window.PreseviEnquiryCart.has(row.id));
            return (
                '<div class="catalogue-card bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group border border-gray-100 cursor-pointer" ' +
                    'data-category="' + escapeHtml(primary) + '" ' +
                    'data-categories="' + escapeHtml(cats.join(' ')) + '" ' +
                    'data-name="' + escapeHtml(String(name).toLowerCase()) + '" ' +
                    'data-models="' + escapeHtml(modelsSearch) + '" ' +
                    'data-product-url="' + escapeHtml(detailUrl) + '">' +
                    '<a href="' + detailUrl + '" class="h-52 bg-gray-50 flex items-center justify-center p-6 overflow-hidden block" aria-label="' + escapeHtml(name) + '">' +
                        '<img src="' + escapeHtml(img) + '" alt="' + escapeHtml(name) + '" ' +
                            'class="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500" ' +
                            'onerror="this.src=\'logo.png\'">' +
                    '</a>' +
                    '<div class="p-5 border-t border-gray-100">' +
                        '<h3 class="text-gray-900 font-bold text-base mb-3">' +
                            '<a href="' + detailUrl + '" class="hover:text-blue-700 transition-colors">' + escapeHtml(name) + '</a>' +
                        '</h3>' +
                        '<div class="eq-card-actions">' +
                            '<a href="' + detailUrl + '" ' +
                                'class="learn-more-btn w-full bg-gray-900 hover:bg-blue-600 text-white py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center justify-center gap-2">' +
                                '<span>Learn More</span><i class="ri-arrow-right-line"></i>' +
                            '</a>' +
                            '<button type="button" class="eq-add-btn' + (inCart ? ' in-cart' : '') + '" data-eq-add="' + escapeHtml(row.id) + '" ' +
                                'data-name="' + escapeHtml(name) + '" ' +
                                'data-category="' + escapeHtml(p.category || '') + '" ' +
                                'data-image="' + escapeHtml(img) + '">' +
                                (inCart
                                    ? '<i class="ri-checkbox-circle-fill"></i><span>Added to cart</span>'
                                    : '<i class="ri-shopping-cart-2-line"></i><span>Add to Enquiry</span>') +
                            '</button>' +
                        '</div>' +
                    '</div>' +
                '</div>'
            );
        }).join('');
        if (window.PreseviEnquiryCart && typeof window.PreseviEnquiryCart.refresh === 'function') {
            window.PreseviEnquiryCart.refresh();
        }
    }

    function cards() {
        return Array.prototype.slice.call(document.querySelectorAll('.catalogue-card'));
    }

    function cardMatchesCategory(card, cat) {
        if (!cat || cat === 'all') return true;
        var multi = (card.getAttribute('data-categories') || '').toLowerCase().split(/\s+/).filter(Boolean);
        if (multi.length) return multi.indexOf(cat) !== -1;
        return (card.getAttribute('data-category') || '') === cat;
    }

    function updateCounts() {
        var all = cards();
        var counts = { all: all.length };
        all.forEach(function (card) {
            var multi = (card.getAttribute('data-categories') || '').toLowerCase().split(/\s+/).filter(Boolean);
            if (!multi.length) {
                var c = card.getAttribute('data-category') || '';
                if (c) multi = [c];
            }
            multi.forEach(function (c) {
                counts[c] = (counts[c] || 0) + 1;
            });
        });
        document.querySelectorAll('.cat-btn').forEach(function (btn) {
            var key = btn.getAttribute('data-cat');
            var el = btn.querySelector('.cat-count');
            if (el) el.textContent = String(counts[key] || 0);
        });
    }

    function apply() {
        var list = cards();
        var q = state.q.trim().toLowerCase();
        var visible = [];

        list.forEach(function (card) {
            var name = card.getAttribute('data-name') || '';
            var models = card.getAttribute('data-models') || '';
            var okCat = cardMatchesCategory(card, state.cat);
            var okSearch = !q || name.indexOf(q) !== -1 || models.indexOf(q) !== -1;
            var show = okCat && okSearch;
            if (show) {
                card.classList.remove('hidden-card');
                visible.push(card);
            } else {
                card.classList.add('hidden-card');
            }
        });

        if (state.sort === 'az' || state.sort === 'za') {
            var grid = document.getElementById('catalogueGrid');
            visible.sort(function (a, b) {
                var an = a.getAttribute('data-name') || '';
                var bn = b.getAttribute('data-name') || '';
                if (an < bn) return state.sort === 'az' ? -1 : 1;
                if (an > bn) return state.sort === 'az' ? 1 : -1;
                return 0;
            });
            visible.forEach(function (card) { grid.appendChild(card); });
        }

        var result = document.getElementById('catalogueResultText');
        var empty = document.getElementById('catalogueEmpty');
        var label = state.cat === 'all' ? 'all categories' : state.cat;
        if (result) {
            result.textContent = visible.length
                ? ('Showing ' + visible.length + ' product' + (visible.length === 1 ? '' : 's') + (q ? ' for "' + state.q.trim() + '"' : '') + (state.cat !== 'all' ? ' in ' + label : ''))
                : 'No products match your filters';
        }
        if (empty) {
            if (visible.length) empty.classList.add('hidden');
            else empty.classList.remove('hidden');
        }
    }

    function setCategory(cat) {
        state.cat = cat || 'all';
        document.querySelectorAll('.cat-btn').forEach(function (btn) {
            if (btn.getAttribute('data-cat') === state.cat) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        apply();
    }

    function init() {
        if (!document.getElementById('catalogueGrid')) return;
        renderCards();
        updateCounts();

        var grid = document.getElementById('catalogueGrid');
        if (grid && !grid.dataset.productNavBound) {
            grid.dataset.productNavBound = '1';
            grid.addEventListener('click', function (e) {
                if (e.target.closest('a, button, [data-eq-add], input, select, textarea, label')) return;
                var card = e.target.closest('.catalogue-card');
                if (!card) return;
                var url = card.getAttribute('data-product-url');
                if (url) window.location.href = url;
            });
        }

        document.querySelectorAll('.cat-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                setCategory(btn.getAttribute('data-cat'));
            });
        });

        var search = document.getElementById('catalogueSearch');
        var searchRight = document.getElementById('catalogueSearchRight');

        function syncSearch(value, source) {
            state.q = value || '';
            if (search && source !== search) search.value = state.q;
            if (searchRight && source !== searchRight) searchRight.value = state.q;
            apply();
        }

        if (search) {
            search.addEventListener('input', function () {
                syncSearch(search.value, search);
            });
        }
        if (searchRight) {
            searchRight.addEventListener('input', function () {
                syncSearch(searchRight.value, searchRight);
            });
        }

        var sort = document.getElementById('catalogueSort');
        if (sort) {
            sort.addEventListener('change', function () {
                state.sort = sort.value || 'default';
                apply();
            });
        }

        var clearBtn = document.getElementById('catalogueClear');
        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                state.q = '';
                state.sort = 'default';
                if (search) search.value = '';
                if (searchRight) searchRight.value = '';
                if (sort) sort.value = 'default';
                setCategory('all');
            });
        }

        var hash = (location.hash || '').replace('#', '').toLowerCase();
        var params = new URLSearchParams(window.location.search);
        var qParam = params.get('q');
        var catParam = (params.get('cat') || '').toLowerCase();

        if (catParam && document.querySelector('.cat-btn[data-cat="' + catParam + '"]')) {
            setCategory(catParam);
        } else if (hash && document.querySelector('.cat-btn[data-cat="' + hash + '"]')) {
            setCategory(hash);
        } else {
            apply();
        }

        if (qParam) {
            syncSearch(qParam, null);
        }

        document.querySelectorAll('[data-cat-link]').forEach(function (link) {
            link.addEventListener('click', function (e) {
                var cat = link.getAttribute('data-cat-link') || 'all';
                var href = link.getAttribute('href') || '';
                var onPsPage = /products-services(?:\.html)?$/i.test(location.pathname.split('/').pop() || '');
                if (onPsPage && /products-services(?:\.html)?/i.test(href)) {
                    e.preventDefault();
                    setCategory(cat);
                    try {
                        var url = new URL(location.href);
                        if (cat && cat !== 'all') url.searchParams.set('cat', cat);
                        else url.searchParams.delete('cat');
                        history.replaceState(null, '', url.pathname + url.search + url.hash);
                    } catch (err) {}
                } else {
                    setCategory(cat);
                }
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
