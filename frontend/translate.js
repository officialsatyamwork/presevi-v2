/* Shared Google Translate helpers — fast switch, no page reload */
window.PRESEVI_LANGS = 'en,hi,te,ta,ml,kn,bn,mr,gu,pa,or,ur,fr,de,ar,es,zh-CN,ja,pt,ru,nl,it,ko,tr,id,sv,pl,th,vi,el,iw,uk,ms';
window.PRESEVI_LANG_KEY = 'presevi_lang';

function clearGoogTransCookie() {
    try {
        var host = location.hostname;
        document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=' + host + ';';
        if (host.indexOf('.') !== -1) {
            document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.' + host + ';';
        }
    } catch (e) { /* ignore */ }
}

function getSavedLang() {
    try {
        return sessionStorage.getItem(window.PRESEVI_LANG_KEY) || 'en';
    } catch (e) {
        return 'en';
    }
}

function saveLang(lang) {
    try {
        sessionStorage.setItem(window.PRESEVI_LANG_KEY, lang || 'en');
    } catch (e) { /* ignore */ }
}

/* Every new visit/session starts in English (clears old Google translate cookie) */
(function ensureDefaultEnglish() {
    var saved = null;
    try {
        saved = sessionStorage.getItem(window.PRESEVI_LANG_KEY);
    } catch (e) { saved = null; }

    if (!saved) {
        clearGoogTransCookie();
        saveLang('en');
        window.__preseviForceEnglish = true;
    } else if (saved === 'en') {
        clearGoogTransCookie();
        window.__preseviForceEnglish = true;
    } else {
        window.__preseviForceEnglish = false;
        window.__preseviPendingLang = saved;
    }
})();

function googleTranslateElementInit() {
    if (!window.google || !google.translate) return;
    new google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: window.PRESEVI_LANGS,
        autoDisplay: false,
        multilanguagePage: true
    }, 'google_translate_element');

    // Only re-apply a NON-English session language.
    // Calling translate to English triggers Google's "Show original" popup — avoid that.
    setTimeout(function () {
        if (window.__preseviForceEnglish) {
            clearGoogTransCookie();
            updateLangUI('en');
        } else if (window.__preseviPendingLang && window.__preseviPendingLang !== 'en') {
            doGTranslate(window.__preseviPendingLang);
            updateLangUI(window.__preseviPendingLang);
        } else {
            updateLangUI('en');
        }
    }, 400);
}

/* Hide Google Translate chrome: top bar, "Show original", side tips, tooltips */
(function hideGoogleTranslateBar() {
    if (document.getElementById('presevi-hide-gt-bar')) return;

    var css = document.createElement('style');
    css.id = 'presevi-hide-gt-bar';
    css.textContent = [
        'iframe.goog-te-banner-frame,',
        '.goog-te-banner-frame,',
        '.goog-te-balloon-frame,',
        '#goog-gt-tt,',
        '.goog-te-spinner-pos,',
        '.VIpgJd-ZVi9od-ORHb-OEPmef,',
        '.VIpgJd-ZVi9od-ORHb,',
        '.VIpgJd-ZVi9od-l4eHX-hSRGPd,',
        '.VIpgJd-yAWNEb-L7lbkb,',
        '.VIpgJd-yAWNEb-VIpgJd-fmcmS-sn54Q,',
        'div.skiptranslate[id^="goog-gt-"],',
        'body > .skiptranslate:not(#google_translate_element) {',
        '  display: none !important;',
        '  visibility: hidden !important;',
        '  opacity: 0 !important;',
        '  pointer-events: none !important;',
        '  height: 0 !important;',
        '  max-height: 0 !important;',
        '  width: 0 !important;',
        '  border: none !important;',
        '}',
        'body { top: 0 !important; }',
        'html.translated-ltr, html.translated-rtl { margin-top: 0 !important; }',
        '.goog-text-highlight, font font {',
        '  background: none !important;',
        '  box-shadow: none !important;',
        '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(css);

    function killGoogleChrome() {
        document.querySelectorAll([
            'iframe.goog-te-banner-frame',
            '.goog-te-banner-frame',
            '.goog-te-balloon-frame',
            '#goog-gt-tt',
            '.VIpgJd-ZVi9od-ORHb',
            '.VIpgJd-ZVi9od-ORHb-OEPmef',
            '.VIpgJd-yAWNEb-L7lbkb',
            'body > .skiptranslate'
        ].join(',')).forEach(function (el) {
            if (el.id === 'google_translate_element') return;
            if (el.closest && el.closest('#google_translate_element')) return;
            if (el.querySelector && el.querySelector('.goog-te-combo')) return;
            el.style.setProperty('display', 'none', 'important');
            el.style.setProperty('visibility', 'hidden', 'important');
            el.style.setProperty('opacity', '0', 'important');
            el.style.setProperty('pointer-events', 'none', 'important');
            el.style.setProperty('height', '0', 'important');
        });
        if (document.body) {
            document.body.style.setProperty('top', '0px', 'important');
        }
    }

    setInterval(killGoogleChrome, 400);
    document.addEventListener('DOMContentLoaded', killGoogleChrome);
})();

function updateLangUI(langCode) {
    var codeMap = {
        'en': ['English', 'gb'], 'hi': ['Hindi', 'in'], 'te': ['Telugu', 'in'], 'ta': ['Tamil', 'in'],
        'ml': ['Malayalam', 'in'], 'kn': ['Kannada', 'in'], 'bn': ['Bengali', 'in'], 'mr': ['Marathi', 'in'],
        'gu': ['Gujarati', 'in'], 'pa': ['Punjabi', 'in'], 'or': ['Odia', 'in'], 'ur': ['Urdu', 'in'],
        'fr': ['French', 'fr'], 'de': ['German', 'de'], 'ar': ['Arabic', 'sa'],
        'es': ['Spanish', 'es'], 'zh-CN': ['Chinese', 'cn'], 'ja': ['Japanese', 'jp'],
        'pt': ['Portuguese', 'pt'], 'ru': ['Russian', 'ru'],
        'nl': ['Dutch', 'nl'], 'it': ['Italian', 'it'], 'ko': ['Korean', 'kr'],
        'tr': ['Turkish', 'tr'], 'id': ['Indonesian', 'id'],
        'sv': ['Swedish', 'se'], 'pl': ['Polish', 'pl'], 'th': ['Thai', 'th'],
        'vi': ['Vietnamese', 'vn'], 'el': ['Greek', 'gr'], 'iw': ['Hebrew', 'il'],
        'uk': ['Ukrainian', 'ua'], 'ms': ['Malay', 'my']
    };
    var pair = codeMap[langCode] || ['English', 'gb'];
    var labelEl = document.getElementById('activeLangLabel');
    var flagEl = document.getElementById('activeLangFlag');
    if (labelEl) labelEl.textContent = pair[0];
    if (flagEl) flagEl.className = 'flag-icon flag-icon-' + pair[1] + ' rounded-sm shadow-sm';

    var short = null;
    Object.keys(window.langCodeMap || {}).forEach(function (k) {
        if (window.langCodeMap[k] === langCode) short = k;
    });
    document.querySelectorAll('.lang-dropdown a[data-lang]').forEach(function (a) {
        var oc = a.getAttribute('onclick') || '';
        if (short && oc.indexOf("'" + short + "'") !== -1) a.classList.add('active');
        else a.classList.remove('active');
    });
}

function doGTranslate(lang) {
    lang = lang || 'en';
    saveLang(lang);
    clearGoogTransCookie();

    function fireChange(el) {
        var evt;
        try {
            evt = new Event('change', { bubbles: true });
        } catch (err) {
            evt = document.createEvent('HTMLEvents');
            evt.initEvent('change', true, true);
        }
        el.dispatchEvent(evt);
    }

    // English = restore ORIGINAL page.
    // Google combo reset alone is unreliable after French/etc — clear + reload.
    if (lang === 'en') {
        saveLang('en');
        clearGoogTransCookie();
        updateLangUI('en');

        // Best-effort instant reset (may work if GT is still idle)
        var select = document.querySelector('#google_translate_element .goog-te-combo, .goog-te-combo');
        if (select) {
            try {
                select.selectedIndex = 0;
                select.value = '';
                fireChange(select);
            } catch (e) { /* ignore */ }
        }

        // Always reload so original English content is fully restored
        setTimeout(function () {
            window.location.reload();
        }, 50);
        return;
    }

    try {
        document.cookie = 'googtrans=/en/' + lang + '; path=/;';
    } catch (e) { /* ignore */ }

    function apply() {
        var select = document.querySelector('#google_translate_element .goog-te-combo, .goog-te-combo');
        if (!select || !select.options || select.options.length < 2) return false;

        var found = false;
        for (var i = 0; i < select.options.length; i++) {
            if (select.options[i].value === lang) {
                found = true;
                break;
            }
        }
        if (!found) return false;

        if (select.value === lang) {
            select.value = '';
            fireChange(select);
        }
        select.value = lang;
        fireChange(select);
        return true;
    }

    if (apply()) return;

    var tries = 0;
    var timer2 = setInterval(function () {
        tries += 1;
        if (apply() || tries > 50) clearInterval(timer2);
    }, 80);
}

/* =========================================================
   Language dropdown UI (loaded on every page via translate.js)
   ========================================================= */
window.langCodeMap = {
    'EN': 'en', 'HI': 'hi', 'TE': 'te', 'TA': 'ta', 'ML': 'ml', 'KN': 'kn',
    'BN': 'bn', 'MR': 'mr', 'GU': 'gu', 'PA': 'pa', 'OR': 'or', 'UR': 'ur',
    'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'ES': 'es', 'ZH': 'zh-CN', 'JA': 'ja', 'PT': 'pt', 'RU': 'ru',
    'NL': 'nl', 'IT': 'it', 'KO': 'ko', 'TR': 'tr', 'ID': 'id',
    'SV': 'sv', 'PL': 'pl', 'TH': 'th', 'VI': 'vi', 'EL': 'el', 'IW': 'iw', 'UK': 'uk', 'MS': 'ms'
};

function getOthersLangGroup() {
    return document.getElementById('othersLangGroup') || document.getElementById('indiaLangGroup');
}

function closeLangSubmenus() {
    var others = getOthersLangGroup();
    var india = document.getElementById('indiaLangGroup');
    var extra = document.getElementById('extraLangGroup');
    if (others) others.classList.remove('open');
    if (india) india.classList.remove('open');
    if (extra) extra.classList.remove('open');
    var othersBtn = document.getElementById('othersLangToggle');
    var indiaBtn = document.getElementById('indiaLangToggle');
    var extraBtn = document.getElementById('extraLangToggle');
    if (othersBtn) othersBtn.setAttribute('aria-expanded', 'false');
    if (indiaBtn) indiaBtn.setAttribute('aria-expanded', 'false');
    if (extraBtn) extraBtn.setAttribute('aria-expanded', 'false');
    var mobileExtra = document.getElementById('mobileExtraLangPanel');
    var mobileExtraBtn = document.getElementById('mobileExtraLangToggle');
    var mobileExtraCaret = document.getElementById('mobileExtraLangCaret');
    if (mobileExtra) mobileExtra.classList.add('hidden');
    if (mobileExtraBtn) mobileExtraBtn.setAttribute('aria-expanded', 'false');
    if (mobileExtraCaret) mobileExtraCaret.style.transform = '';
}

window.toggleLangDropdown = function toggleLangDropdown() {
    var dd = document.getElementById('langDropdown');
    if (!dd) return;
    var arrow = document.getElementById('langArrow');
    var opening = !dd.classList.contains('open');
    if (opening) dd.classList.add('open');
    else dd.classList.remove('open');
    if (arrow) arrow.style.transform = opening ? 'rotate(180deg)' : '';
    closeLangSubmenus();
};

window.toggleOthersLangs = function toggleOthersLangs(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    var group = getOthersLangGroup();
    if (!group) return;
    var willOpen = !group.classList.contains('open');
    if (willOpen) group.classList.add('open');
    else group.classList.remove('open');
    var india = document.getElementById('indiaLangGroup');
    if (india && !willOpen) india.classList.remove('open');
    var btn = document.getElementById('othersLangToggle');
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    var indiaBtn = document.getElementById('indiaLangToggle');
    if (indiaBtn && !willOpen) indiaBtn.setAttribute('aria-expanded', 'false');
};

window.toggleIndiaLangs = function toggleIndiaLangs(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    var group = document.getElementById('indiaLangGroup');
    if (!group) return;
    var willOpen = !group.classList.contains('open');
    if (willOpen) group.classList.add('open');
    else group.classList.remove('open');
    var btn = document.getElementById('indiaLangToggle');
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
};

window.toggleExtraLangs = function toggleExtraLangs(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    var group = document.getElementById('extraLangGroup');
    if (!group) return;
    var willOpen = !group.classList.contains('open');
    if (willOpen) group.classList.add('open');
    else group.classList.remove('open');
    var btn = document.getElementById('extraLangToggle');
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
};

window.toggleMobileExtraLangs = function toggleMobileExtraLangs(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    var panel = document.getElementById('mobileExtraLangPanel');
    var btn = document.getElementById('mobileExtraLangToggle');
    var caret = document.getElementById('mobileExtraLangCaret');
    if (!panel) return;
    var willOpen = panel.classList.contains('hidden');
    if (willOpen) panel.classList.remove('hidden');
    else panel.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    if (caret) caret.style.transform = willOpen ? 'rotate(180deg)' : '';
};

window.setLang = function setLang(e, code, flagCode) {
    if (e) e.preventDefault();
    var fullNames = {
        'EN': 'English', 'HI': 'Hindi', 'TE': 'Telugu', 'TA': 'Tamil', 'ML': 'Malayalam', 'KN': 'Kannada',
        'BN': 'Bengali', 'MR': 'Marathi', 'GU': 'Gujarati', 'PA': 'Punjabi', 'OR': 'Odia', 'UR': 'Urdu',
        'FR': 'French', 'DE': 'German', 'AR': 'Arabic', 'ES': 'Spanish', 'ZH': 'Chinese', 'JA': 'Japanese',
        'PT': 'Portuguese', 'RU': 'Russian',
        'NL': 'Dutch', 'IT': 'Italian', 'KO': 'Korean', 'TR': 'Turkish', 'ID': 'Indonesian',
        'SV': 'Swedish', 'PL': 'Polish', 'TH': 'Thai', 'VI': 'Vietnamese', 'EL': 'Greek',
        'IW': 'Hebrew', 'UK': 'Ukrainian', 'MS': 'Malay'
    };
    var labelEl = document.getElementById('activeLangLabel');
    var flagEl = document.getElementById('activeLangFlag');
    var mobileLabelEl = document.getElementById('mobileActiveLangLabel');
    var langName = fullNames[code] || code;
    if (labelEl) labelEl.textContent = langName;
    if (mobileLabelEl) mobileLabelEl.textContent = langName;
    if (flagEl) flagEl.className = 'flag-icon flag-icon-' + flagCode + ' rounded-sm shadow-sm';
    document.querySelectorAll('.lang-dropdown a[data-lang], #mobileMenuNav a[data-lang]').forEach(function (a) {
        a.classList.remove('active');
    });
    if (e && e.target) {
        var link = e.target.closest ? e.target.closest('a') : null;
        if (link) link.classList.add('active');
    }
    var dd = document.getElementById('langDropdown');
    var arrow = document.getElementById('langArrow');
    if (dd) dd.classList.remove('open');
    if (arrow) arrow.style.transform = '';
    closeLangSubmenus();
    var lang = window.langCodeMap[code] || 'en';
    saveLang(lang);
    doGTranslate(lang);
};

window.filterLangs = function filterLangs(query) {
    var q = (query || '').trim().toLowerCase();
    var list = document.getElementById('langList');
    var othersGroup = getOthersLangGroup();
    if (!list) return;

    var othersMatchWord = q !== '' && ('others'.indexOf(q) !== -1 || 'more'.indexOf(q) !== -1);
    var anyOthersVisible = othersMatchWord;

    list.querySelectorAll('a[data-lang]').forEach(function (a) {
        var name = (a.getAttribute('data-lang') || a.textContent || '').toLowerCase().trim();
        var inOthers = !!(a.closest && (
            a.closest('#othersLangPanel') ||
            a.closest('#indiaLangPanel') ||
            a.closest('#extraLangPanel')
        ));
        var match = q === '' || name.indexOf(q) !== -1 || (inOthers && othersMatchWord);
        if (match) a.classList.remove('lang-hidden');
        else a.classList.add('lang-hidden');
        if (match && inOthers) anyOthersVisible = true;
    });

    list.querySelectorAll('.lang-divider').forEach(function (d) {
        d.style.display = q ? 'none' : '';
    });

    var extraGroup = document.getElementById('extraLangGroup');
    var anyExtraVisible = false;
    if (extraGroup) {
        extraGroup.querySelectorAll('a[data-lang]').forEach(function (a) {
            if (!a.classList.contains('lang-hidden')) anyExtraVisible = true;
        });
    }

    if (othersGroup) {
        if (q !== '' && !anyOthersVisible) othersGroup.classList.add('lang-hidden');
        else othersGroup.classList.remove('lang-hidden');
        if (q && anyOthersVisible) othersGroup.classList.add('open');
        else if (!q) othersGroup.classList.remove('open');
    }

    if (extraGroup) {
        if (q && anyExtraVisible) extraGroup.classList.add('open');
        else if (!q) extraGroup.classList.remove('open');
    }
};

document.addEventListener('click', function (e) {
    var switcher = document.querySelector('.lang-switcher');
    if (!switcher) return;
    if (!switcher.contains(e.target)) {
        var dd = document.getElementById('langDropdown');
        var arrow = document.getElementById('langArrow');
        if (dd) dd.classList.remove('open');
        if (arrow) arrow.style.transform = '';
        closeLangSubmenus();
    }
});

(function restoreLangLabel() {
    function apply() {
        updateLangUI(getSavedLang() || 'en');
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
    else apply();
})();
