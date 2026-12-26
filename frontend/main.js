
document.addEventListener('DOMContentLoaded', function () {

(function markActiveNav() {
    function currentFile() {
        var path = (window.location.pathname || '').replace(/\\/g, '/');

        path = path.replace(/\/+$/, '');
        var page = path.split('/').pop() || '';
        if (!page || page === 'index' || page === 'home') page = 'home';
        page = page.replace(/\.html$/i, '');
        return page.split('?')[0].split('#')[0].toLowerCase();
    }

    function hrefFile(href) {
        href = String(href || '').split('?')[0].split('#')[0];
        var file = href.split('/').pop() || '';
        if (!file || file === 'index' || file === 'home') file = 'home';
        return file.replace(/\.html$/i, '').toLowerCase();
    }

    function isCurrentLink(link) {
        var file = hrefFile(link.getAttribute('href'));
        var page = currentFile();
        if (!file) return false;
        if (file === page) return true;
        if ((page === 'home' || page === 'index') && (file === 'home' || file === 'index')) return true;
        if (page === 'product' && file === 'products-services') return true;

        if (file === 'products-services' && /^(catalogue|sector|hvac-system|telecommunication|hospitality|energy|agriculture|general)$/.test(page)) return true;
        return false;
    }

    function apply() {
        document.querySelectorAll('.main-navbar .nav-link, header .nav-link').forEach(function (link) {
            link.classList.remove('nav-current');

            link.classList.remove('active');
            if (isCurrentLink(link)) {
                link.classList.add('nav-current');
                link.classList.add('active');
            }
        });

        var page = currentFile();
        var contactPages = {
            contact: true,
            sales: true,
            service: true,
            design: true,
            adminstrative: true,
            feedback: true
        };
        document.querySelectorAll('.main-navbar a[href="/contact"], .main-navbar a[href="/contact"]').forEach(function (cta) {
            if (contactPages[page]) cta.classList.add('contact-current');
            else cta.classList.remove('contact-current');
        });
    }

    apply();

    document.querySelectorAll('.main-navbar .nav-link, header .nav-link').forEach(function (link) {
        link.addEventListener('click', function () {
            document.querySelectorAll('.main-navbar .nav-link, header .nav-link').forEach(function (el) {
                el.classList.remove('nav-current');
                el.classList.remove('active');
            });
            link.classList.add('nav-current');
            link.classList.add('active');
        });
    });
})();

const header = document.querySelector('header');
const mobileMenuBtn = header
    ? (header.querySelector('.mobile-menu-btn') || header.querySelector('button.xl\\:hidden') || header.querySelector('button.lg\\:hidden') || header.querySelector('.navbar-mobile-actions button:last-child'))
    : null;

window.addEventListener('scroll', () => {
    const mainNav = document.getElementById('mainNavbar');
    const topBar = document.querySelector('.header-top-bar');
    if (window.scrollY > 10) {
        if (mainNav) mainNav.classList.add('scrolled');
        if (topBar) topBar.classList.add('hidden-bar');
    } else {
        if (mainNav) mainNav.classList.remove('scrolled');
        if (topBar) topBar.classList.remove('hidden-bar');
    }
});

const solutionsBtn = document.querySelector('nav .relative button');
if (solutionsBtn && solutionsBtn.parentElement && !solutionsBtn.parentElement.querySelector('[data-cat-link]')) {
    const solutionsDropdown = document.createElement('div');
    solutionsDropdown.className = 'absolute top-full left-0 mt-2 w-72 bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-100 opacity-0 invisible transition-all duration-200';
    solutionsDropdown.innerHTML = `
        <a href="#products-services" data-cat-link="hvac" class="block px-5 py-3.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50">HVAC & Climate Control</a>
        <a href="#products-services" data-cat-link="energy" class="block px-5 py-3.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50">Energy Management</a>
        <a href="#products-services" data-cat-link="hospitality" class="block px-5 py-3.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50">Hospitality Automation</a>
        <a href="#products-services" data-cat-link="telecom" class="block px-5 py-3.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50">Telecom Solutions</a>
        <a href="#products-services" data-cat-link="agriculture" class="block px-5 py-3.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors border-b border-gray-50">Agriculture Tech</a>
        <a href="#products-services" data-cat-link="general" class="block px-5 py-3.5 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors">General</a>
    `;
    solutionsBtn.parentElement.appendChild(solutionsDropdown);

    solutionsBtn.parentElement.addEventListener('mouseenter', () => {
        solutionsDropdown.classList.remove('opacity-0', 'invisible');
        solutionsDropdown.classList.add('opacity-100', 'visible');
        const icon = solutionsBtn.querySelector('i');
        if (icon) icon.classList.add('rotate-180');
    });

    solutionsBtn.parentElement.addEventListener('mouseleave', () => {
        solutionsDropdown.classList.add('opacity-0', 'invisible');
        solutionsDropdown.classList.remove('opacity-100', 'visible');
        const icon = solutionsBtn.querySelector('i');
        if (icon) icon.classList.remove('rotate-180');
    });
}

const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
const mobileMenuNav = document.getElementById('mobileMenuNav');
const mobileMenuClose = document.getElementById('mobileMenuClose');
let isMobileMenuOpen = false;
function closeMobileAccordions() {
    document.querySelectorAll('[data-mobile-accordion]').forEach(function (box) {
        const btn = box.querySelector('.mobile-accordion-btn');
        const panel = box.querySelector('.mobile-accordion-panel');
        const icon = btn ? btn.querySelector('i') : null;
        if (panel) panel.classList.add('hidden');
        if (btn) btn.setAttribute('aria-expanded', 'false');
        if (icon) icon.style.transform = '';
    });
}

function setMobileMenuIcon(open) {
    if (!mobileMenuBtn) return;
    const menuIcon = mobileMenuBtn.querySelector('i');
    if (!menuIcon) return;
    menuIcon.classList.toggle('ri-menu-line', !open);
    menuIcon.classList.toggle('ri-close-line', open);
    mobileMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

function openMobileMenu() {
    if (!mobileMenuOverlay || !mobileMenuNav) return;
    isMobileMenuOpen = true;
    mobileMenuOverlay.classList.remove('opacity-0', 'invisible');
    mobileMenuNav.classList.remove('translate-x-full');
    document.body.classList.add('mobile-menu-open');
    setMobileMenuIcon(true);
    wireMobileAccordions();
}

function closeMobileMenu() {
    if (!mobileMenuOverlay || !mobileMenuNav) return;
    isMobileMenuOpen = false;
    mobileMenuOverlay.classList.add('opacity-0', 'invisible');
    mobileMenuNav.classList.add('translate-x-full');
    document.body.classList.remove('mobile-menu-open');
    setMobileMenuIcon(false);
    closeMobileAccordions();
}

function wireMobileAccordions() {
    document.querySelectorAll('[data-mobile-accordion]').forEach(function (box) {
        const btn = box.querySelector('.mobile-accordion-btn');
        const panel = box.querySelector('.mobile-accordion-panel');
        if (!btn || !panel || btn.dataset.wired === '1') return;
        btn.dataset.wired = '1';
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            const willOpen = panel.classList.contains('hidden');

            document.querySelectorAll('[data-mobile-accordion]').forEach(function (other) {
                if (other === box) return;
                const ob = other.querySelector('.mobile-accordion-btn');
                const op = other.querySelector('.mobile-accordion-panel');
                const oi = ob ? ob.querySelector('i') : null;
                if (op) op.classList.add('hidden');
                if (ob) ob.setAttribute('aria-expanded', 'false');
                if (oi) oi.style.transform = '';
            });
            panel.classList.toggle('hidden', !willOpen);
            btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            const icon = btn.querySelector('i');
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

if (mobileMenuBtn && mobileMenuOverlay && mobileMenuNav) {
mobileMenuBtn.addEventListener('click', () => {
    if (isMobileMenuOpen) closeMobileMenu();
    else openMobileMenu();
});

if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        closeMobileMenu();
    });
}

const mobileBackdrop = mobileMenuOverlay.querySelector('.absolute.inset-0');
if (mobileBackdrop) {
    mobileBackdrop.addEventListener('click', () => closeMobileMenu());
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isMobileMenuOpen) closeMobileMenu();
});

wireMobileAccordions();
}

(function ensureFloatingContact() {

    document.querySelectorAll('#contactToggle').forEach(function (toggle) {
        var parent = toggle.parentElement;
        if (parent && parent.querySelector && parent.querySelector('#contactMenu') && parent !== document.body) {
            parent.remove();
        } else {
            toggle.remove();
        }
    });
    document.querySelectorAll('#contactMenu, #preseviContactFab').forEach(function (el) {
        el.remove();
    });

    var fab = document.createElement('div');
    fab.id = 'preseviContactFab';
    fab.setAttribute('aria-live', 'polite');
    fab.innerHTML =
        '<div id="contactMenu" class="opacity-0 translate-y-4 pointer-events-none" aria-hidden="true">' +
            '<a href="https://wa.me/919445092563" target="_blank" rel="noopener noreferrer" class="group" aria-label="WhatsApp">' +
                '<span class="contact-fab-label">WhatsApp</span>' +
                '<div class="contact-fab-btn contact-fab-wa"><i class="ri-whatsapp-line" aria-hidden="true"></i></div>' +
            '</a>' +
            '<a href="tel:+919445092563" class="group" aria-label="Call Us">' +
                '<span class="contact-fab-label">Call Us</span>' +
                '<div class="contact-fab-btn contact-fab-call"><i class="ri-phone-line" aria-hidden="true"></i></div>' +
            '</a>' +
            '<a href="mailto:info@presevi.in,marketing@presevi.in" class="group" aria-label="Email Us">' +
                '<span class="contact-fab-label">Email Us</span>' +
                '<div class="contact-fab-btn contact-fab-mail"><i class="ri-mail-line" aria-hidden="true"></i></div>' +
            '</a>' +
        '</div>' +
        '<button id="contactToggle" type="button" aria-label="Open contact options" aria-expanded="false">' +
            '<span class="contact-toggle-ring" aria-hidden="true"></span>' +
            '<i class="ri-customer-service-2-line" aria-hidden="true"></i>' +
        '</button>';

    document.body.appendChild(fab);

    var contactToggle = document.getElementById('contactToggle');
    var contactMenu = document.getElementById('contactMenu');
    var isContactOpen = false;

    if (!contactToggle || !contactMenu) return;

    contactToggle.addEventListener('click', function () {
        isContactOpen = !isContactOpen;
        var icon = contactToggle.querySelector('i');
        var ring = contactToggle.querySelector('.contact-toggle-ring');
        if (isContactOpen) {
            contactMenu.classList.remove('opacity-0', 'translate-y-4', 'pointer-events-none');
            contactMenu.classList.add('opacity-100', 'translate-y-0', 'pointer-events-auto');
            contactMenu.setAttribute('aria-hidden', 'false');
            contactToggle.setAttribute('aria-expanded', 'true');
            if (icon) icon.className = 'ri-close-line';
            contactToggle.classList.add('open');
            if (ring) ring.style.display = 'none';
        } else {
            contactMenu.classList.add('opacity-0', 'translate-y-4', 'pointer-events-none');
            contactMenu.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto');
            contactMenu.setAttribute('aria-hidden', 'true');
            contactToggle.setAttribute('aria-expanded', 'false');
            if (icon) icon.className = 'ri-customer-service-2-line';
            contactToggle.classList.remove('open');
            if (ring) ring.style.display = '';
        }
    });
})();

const heroSlides = document.querySelectorAll('.hero-slide');
const mobileIndicators = document.querySelectorAll('#mobileSliderControls .hero-indicator[data-slide]');
const desktopIndicators = document.querySelectorAll('#desktopSliderControls .hero-indicator[data-slide]');
const heroPrev = document.getElementById('heroPrev');
const heroNext = document.getElementById('heroNext');
const heroNextMobile = document.getElementById('heroNextMobile');
const heroPrevMobile = document.getElementById('heroPrevMobile');
let currentHeroSlide = 0;
let heroInterval;

if (heroSlides.length) {
    function showHeroSlide(index) {
        heroSlides.forEach((slide, i) => {
            slide.style.opacity = i === index ? '1' : '0';
        });
        mobileIndicators.forEach((dot) => {
            if (parseInt(dot.dataset.slide, 10) === index) {
                dot.classList.remove('bg-white/30', 'w-3');
                dot.classList.add('bg-blue-400', 'w-6');
            } else {
                dot.classList.remove('bg-blue-400', 'w-6');
                dot.classList.add('bg-white/30', 'w-3');
            }
        });
        desktopIndicators.forEach((indicator, i) => {
            const span = indicator.querySelector('span');
            const bar = indicator.querySelector('div > div');
            if (!span || !bar) return;
            if (i === index) {
                span.classList.remove('text-white/40');
                span.classList.add('text-white');
                bar.classList.remove('w-0');
                bar.classList.add('w-full');
            } else {
                span.classList.add('text-white/40');
                span.classList.remove('text-white');
                bar.classList.add('w-0');
                bar.classList.remove('w-full');
            }
        });
    }

    function nextHeroSlide() {
        currentHeroSlide = (currentHeroSlide + 1) % heroSlides.length;
        showHeroSlide(currentHeroSlide);
    }

    function prevHeroSlide() {
        currentHeroSlide = (currentHeroSlide - 1 + heroSlides.length) % heroSlides.length;
        showHeroSlide(currentHeroSlide);
    }

    function startHeroSlider() {
        if (heroInterval) clearInterval(heroInterval);
        heroInterval = setInterval(nextHeroSlide, 5000);
    }

    mobileIndicators.forEach((dot) => {
        dot.addEventListener('click', () => {
            currentHeroSlide = parseInt(dot.dataset.slide, 10);
            showHeroSlide(currentHeroSlide);
            startHeroSlider();
        });
    });

    desktopIndicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => {
            currentHeroSlide = index;
            showHeroSlide(currentHeroSlide);
            startHeroSlider();
        });
    });

    if (heroNext) heroNext.addEventListener('click', () => { nextHeroSlide(); startHeroSlider(); });
    if (heroPrev) heroPrev.addEventListener('click', () => { prevHeroSlide(); startHeroSlider(); });
    if (heroNextMobile) heroNextMobile.addEventListener('click', () => { nextHeroSlide(); startHeroSlider(); });
    if (heroPrevMobile) heroPrevMobile.addEventListener('click', () => { prevHeroSlide(); startHeroSlider(); });

    showHeroSlide(currentHeroSlide);
    startHeroSlider();
}

const contactForm = document.getElementById('contact-form');
const messageField = document.getElementById('messageField');
const charCount = document.getElementById('charCount');
const formMessage = document.getElementById('formMessage');
const submitBtn = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitIcon = document.getElementById('submitIcon');

if (messageField && charCount) {
    messageField.addEventListener('input', function () {
        const count = this.value.length;
        charCount.textContent = `${count}/500 characters`;
        if (count > 450) {
            charCount.classList.add('text-yellow-500');
            charCount.classList.remove('text-gray-500');
        } else {
            charCount.classList.remove('text-yellow-500');
            charCount.classList.add('text-gray-500');
        }
    });
}

if (contactForm && !contactForm.hasAttribute('data-own-handler')) {
    contactForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (submitBtn) submitBtn.disabled = true;
        if (submitText) submitText.textContent = 'Sending...';
        if (submitIcon) submitIcon.className = 'ri-loader-4-line animate-spin';
        try {
            const fields = Object.fromEntries(new FormData(contactForm));
            const get = (k) => String(fields[k] || '').trim();
            const sent = await window.PreseviSubmitEnquiry({
                email: Object.assign({ _subject: 'New enquiry from Presevi website' }, fields),
                record: {
                    type: 'contact',
                    name: get('name'),
                    email: get('email'),
                    phone: get('phone'),
                    company: get('company'),
                    message: (get('industry') ? 'Industry: ' + get('industry') + '\n' : '') + get('message')
                }
            });
            if (sent) {
                if (formMessage) {
                    formMessage.className = 'p-4 rounded-lg text-sm bg-blue-500/20 border border-blue-500/50 text-blue-300';
                    formMessage.textContent = '\u2713 Thank you! Your message has been sent successfully. We\'ll get back to you soon.';
                    formMessage.classList.remove('hidden');
                    setTimeout(() => { formMessage.classList.add('hidden'); }, 5000);
                } else {
                    alert('Thank you! Your message has been sent successfully.');
                }
                contactForm.reset();
                if (charCount) charCount.textContent = '0/500 characters';
            } else { throw new Error(); }
        } catch (error) {
            if (formMessage) {
                formMessage.className = 'p-4 rounded-lg text-sm bg-red-500/20 border border-red-500/50 text-red-300';
                formMessage.textContent = '\u2717 Oops! Something went wrong. Please try again or email marketing@presevi.in';
                formMessage.classList.remove('hidden');
            } else {
                alert('Something went wrong. Please email marketing@presevi.in');
            }
        } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (submitText) submitText.textContent = 'Send Message';
            if (submitIcon) submitIcon.className = 'ri-send-plane-line';
        }
    });
}

function preseviField(form, name) {
    var el = form.elements[name];
    return el ? String(el.value || '').trim() : '';
}

function preseviShowFormMsg(el, ok, text) {
    if (!el) {
        alert(text);
        return;
    }
    el.style.display = 'block';
    el.style.marginTop = '16px';
    el.style.padding = '12px 14px';
    el.style.borderRadius = '10px';
    el.style.fontSize = '0.9rem';
    el.style.fontWeight = '600';
    el.style.background = ok ? '#eff6ff' : '#fef2f2';
    el.style.border = ok ? '1px solid #bfdbfe' : '1px solid #fecaca';
    el.style.color = ok ? '#1d4ed8' : '#b91c1c';
    el.textContent = text;
}

var deptForm = document.getElementById('dept-form');
if (deptForm) {
    deptForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var btn = deptForm.querySelector('[type="submit"]');
        var msg = document.getElementById('deptFormMsg');
        var type = deptForm.getAttribute('data-enquiry-type') || 'general';
        var first = preseviField(deptForm, 'first_name');
        var last = preseviField(deptForm, 'last_name');
        var name = (first + ' ' + last).trim();
        var phone = [preseviField(deptForm, 'country_code'), preseviField(deptForm, 'phone')].filter(Boolean).join(' ');
        if (btn) btn.disabled = true;
        try {
            var sent = await window.PreseviSubmitEnquiry({
                email: {
                    _subject: 'New ' + type + ' enquiry from Presevi website',
                    Name: name,
                    Email: preseviField(deptForm, 'email'),
                    Phone: phone,
                    Company: preseviField(deptForm, 'company') || '-',
                    Message: preseviField(deptForm, 'message'),
                    Department: type
                },
                record: {
                    type: type,
                    name: name,
                    email: preseviField(deptForm, 'email'),
                    phone: phone,
                    company: preseviField(deptForm, 'company'),
                    message: preseviField(deptForm, 'message')
                }
            });
            if (!sent) throw new Error('fail');
            preseviShowFormMsg(msg, true, 'Thank you! Your message has been sent to marketing@presevi.in.');
            deptForm.reset();
        } catch (err) {
            preseviShowFormMsg(msg, false, 'Could not send. Please email marketing@presevi.in or try again.');
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

var feedbackForm = document.getElementById('feedback-form');
if (feedbackForm) {
    feedbackForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var btn = feedbackForm.querySelector('[type="submit"]');
        var msg = document.getElementById('feedbackFormMsg');
        var first = preseviField(feedbackForm, 'first_name');
        var last = preseviField(feedbackForm, 'last_name');
        var name = (first + ' ' + last).trim();
        var rating = preseviField(feedbackForm, 'rating');
        var details = [
            'Product / service: ' + (preseviField(feedbackForm, 'product') || '-'),
            'Overall experience: ' + (preseviField(feedbackForm, 'experience') || '-'),
            'Rating: ' + (rating || '-'),
            '',
            preseviField(feedbackForm, 'message') || '-'
        ].join('\n');
        if (btn) btn.disabled = true;
        try {
            var sent = await window.PreseviSubmitEnquiry({
                email: {
                    _subject: 'Customer feedback from Presevi website',
                    Name: name,
                    Email: preseviField(feedbackForm, 'email'),
                    Phone: preseviField(feedbackForm, 'phone'),
                    Product: preseviField(feedbackForm, 'product') || '-',
                    Experience: preseviField(feedbackForm, 'experience') || '-',
                    Rating: rating || '-',
                    Message: preseviField(feedbackForm, 'message') || '-'
                },
                record: {
                    type: 'feedback',
                    name: name,
                    email: preseviField(feedbackForm, 'email'),
                    phone: preseviField(feedbackForm, 'phone'),
                    message: details
                }
            });
            if (!sent) throw new Error('fail');
            preseviShowFormMsg(msg, true, 'Thank you! Your feedback has been sent to marketing@presevi.in.');
            feedbackForm.reset();
            if (typeof setRating === 'function') setRating(0);
        } catch (err) {
            preseviShowFormMsg(msg, false, 'Could not send. Please email marketing@presevi.in or try again.');
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

function preseviResumeLabel() {
    return document.querySelector('label[for="resume-upload"] span');
}

function preseviSetResumeLabel(text) {
    var resumeLabel = preseviResumeLabel();
    if (resumeLabel) resumeLabel.textContent = text;
}

function preseviResumeAllowed(file) {
    return !!(file && /\.(pdf|doc|docx)$/i.test(file.name || ''));
}

var careerForm = document.getElementById('career-form');
if (careerForm) {
    var resumeInputEl = document.getElementById('resume-upload');
    if (resumeInputEl) {
        resumeInputEl.addEventListener('change', function () {
            var file = resumeInputEl.files && resumeInputEl.files[0];
            var msg = document.getElementById('careerFormMsg');
            if (!file) {
                preseviSetResumeLabel('Click to upload your resume');
                return;
            }
            if (!preseviResumeAllowed(file)) {
                resumeInputEl.value = '';
                preseviSetResumeLabel('Click to upload your resume');
                preseviShowFormMsg(msg, false, 'Please upload a PDF, DOC, or DOCX resume.');
                return;
            }
            if (file.size > 10 * 1024 * 1024) {
                resumeInputEl.value = '';
                preseviSetResumeLabel('Click to upload your resume');
                preseviShowFormMsg(msg, false, 'Resume must be 10 MB or smaller.');
                return;
            }
            preseviSetResumeLabel(file.name);
        });
    }

    careerForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var btn = careerForm.querySelector('[type="submit"]');
        var msg = document.getElementById('careerFormMsg');
        var resumeInput = document.getElementById('resume-upload');
        var resume = resumeInput && resumeInput.files && resumeInput.files[0];
        if (!resume) {
            preseviShowFormMsg(msg, false, 'Please upload your resume.');
            if (window.PreseviShowSubmitPopup) {
                window.PreseviShowSubmitPopup({
                    ok: false,
                    title: 'Resume required',
                    message: 'Please upload your resume before submitting the application.'
                });
            }
            return;
        }
        if (!preseviResumeAllowed(resume)) {
            preseviShowFormMsg(msg, false, 'Please upload a PDF, DOC, or DOCX resume.');
            return;
        }
        if (resume.size > 10 * 1024 * 1024) {
            preseviShowFormMsg(msg, false, 'Resume must be 10 MB or smaller.');
            if (window.PreseviShowSubmitPopup) {
                window.PreseviShowSubmitPopup({
                    ok: false,
                    title: 'Resume too large',
                    message: 'Please upload a resume that is 10 MB or smaller.'
                });
            }
            return;
        }
        var position = preseviField(careerForm, 'position');
        if (position === 'Others') position = preseviField(careerForm, 'other_position') || 'Others';
        var phone = [preseviField(careerForm, 'countryCode'), preseviField(careerForm, 'phone')].filter(Boolean).join(' ');
        var details = [
            'Address: ' + preseviField(careerForm, 'address'),
            'Position: ' + position,
            'Branch: ' + (preseviField(careerForm, 'preferred_branch') || '-'),
            'Resume: ' + resume.name,
            '',
            preseviField(careerForm, 'message') || '-'
        ].join('\n');
        var formData = new FormData();
        formData.append('_subject', 'Career application - Presevi website');
        formData.append('_replyto', preseviField(careerForm, 'email'));
        formData.append('Name', preseviField(careerForm, 'name'));
        formData.append('Email', preseviField(careerForm, 'email'));
        formData.append('Phone', phone);
        formData.append('Address', preseviField(careerForm, 'address'));
        formData.append('Position', position);
        formData.append('Branch', preseviField(careerForm, 'preferred_branch') || '-');
        formData.append('Message', preseviField(careerForm, 'message') || '-');
        formData.append('attachment', resume, resume.name);
        var backendFormData = new FormData();
        backendFormData.append('type', 'career');
        backendFormData.append('name', preseviField(careerForm, 'name'));
        backendFormData.append('email', preseviField(careerForm, 'email'));
        backendFormData.append('phone', phone);
        backendFormData.append('message', details);
        backendFormData.append('source', location.pathname || 'career');
        backendFormData.append('resume', resume, resume.name);
        if (btn) btn.disabled = true;
        try {
            var sent = await window.PreseviSubmitEnquiry({
                formData: formData,
                backendFormData: backendFormData,
                requireBackend: true,
                requireEmail: true,
                record: {
                    type: 'career',
                    name: preseviField(careerForm, 'name'),
                    email: preseviField(careerForm, 'email'),
                    phone: phone,
                    message: details
                }
            });
            if (!sent) throw new Error('fail');
            preseviShowFormMsg(msg, true, 'Thank you! Your application and resume have been received.');
            careerForm.reset();
            preseviSetResumeLabel('Click to upload your resume');
        } catch (err) {
            preseviShowFormMsg(msg, false, 'Could not send. Please email marketing@presevi.in or try again.');
        } finally {
            if (btn) btn.disabled = false;
        }
    });
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.length > 1) {
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                if (isMobileMenuOpen) {
                    closeMobileMenu();
                }
            }
        }
    });
});

});

window.langCodeMap = {
    'EN': 'en', 'HI': 'hi', 'TE': 'te', 'TA': 'ta', 'ML': 'ml', 'KN': 'kn',
    'BN': 'bn', 'MR': 'mr', 'GU': 'gu', 'PA': 'pa', 'OR': 'or', 'UR': 'ur',
    'FR': 'fr', 'DE': 'de', 'AR': 'ar', 'ES': 'es', 'ZH': 'zh-CN', 'JA': 'ja', 'PT': 'pt', 'RU': 'ru',
    'NL': 'nl', 'IT': 'it', 'KO': 'ko', 'TR': 'tr', 'ID': 'id',
    'SV': 'sv', 'PL': 'pl', 'TH': 'th', 'VI': 'vi', 'EL': 'el', 'IW': 'iw', 'UK': 'uk', 'MS': 'ms'
};

window.toggleLangDropdown = function toggleLangDropdown() {
    const dd = document.getElementById('langDropdown');
    if (!dd) return;
    const arrow = document.getElementById('langArrow');
    const opening = !dd.classList.contains('open');
    dd.classList.toggle('open', opening);
    if (arrow) arrow.style.transform = opening ? 'rotate(180deg)' : '';
    if (opening) {
        const india = document.getElementById('indiaLangGroup');
        if (india) india.classList.remove('open');
        const search = document.getElementById('langSearch');
        if (search) {
            search.value = '';
            window.filterLangs('');
            setTimeout(function () { search.focus(); }, 50);
        }
    } else {
        const india = document.getElementById('indiaLangGroup');
        if (india) india.classList.remove('open');
    }
};

window.toggleIndiaLangs = function toggleIndiaLangs(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    const group = document.getElementById('indiaLangGroup');
    if (!group) return;
    const willOpen = !group.classList.contains('open');
    if (willOpen) group.classList.add('open');
    else group.classList.remove('open');
    const btn = document.getElementById('indiaLangToggle');
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
};

window.setLang = function setLang(e, code, flagCode) {
    if (e) e.preventDefault();
    const fullNames = {
        'EN': 'English', 'HI': 'Hindi', 'TE': 'Telugu', 'TA': 'Tamil', 'ML': 'Malayalam', 'KN': 'Kannada',
        'BN': 'Bengali', 'MR': 'Marathi', 'GU': 'Gujarati', 'PA': 'Punjabi', 'OR': 'Odia', 'UR': 'Urdu',
        'FR': 'French', 'DE': 'German', 'AR': 'Arabic', 'ES': 'Spanish', 'ZH': 'Chinese', 'JA': 'Japanese',
        'PT': 'Portuguese', 'RU': 'Russian',
        'NL': 'Dutch', 'IT': 'Italian', 'KO': 'Korean', 'TR': 'Turkish', 'ID': 'Indonesian',
        'SV': 'Swedish', 'PL': 'Polish', 'TH': 'Thai', 'VI': 'Vietnamese', 'EL': 'Greek',
        'IW': 'Hebrew', 'UK': 'Ukrainian', 'MS': 'Malay'
    };
    const labelEl = document.getElementById('activeLangLabel');
    const flagEl = document.getElementById('activeLangFlag');
    const mobileLabelEl = document.getElementById('mobileActiveLangLabel');
    const langName = fullNames[code] || code;
    if (labelEl) labelEl.textContent = langName;
    if (mobileLabelEl) mobileLabelEl.textContent = langName;
    if (flagEl) flagEl.className = 'flag-icon flag-icon-' + flagCode + ' rounded-sm shadow-sm';
    document.querySelectorAll('.lang-dropdown a[data-lang], #mobileMenuNav a[data-lang]').forEach(function (a) {
        a.classList.remove('active');
    });
    if (e && e.target) {
        const link = e.target.closest('a');
        if (link) link.classList.add('active');
    }
    const dd = document.getElementById('langDropdown');
    const arrow = document.getElementById('langArrow');
    const india = document.getElementById('indiaLangGroup');
    if (dd) dd.classList.remove('open');
    if (arrow) arrow.style.transform = '';
    if (india) india.classList.remove('open');
    if (typeof doGTranslate === 'function') {
        doGTranslate(window.langCodeMap[code] || 'en');
    }
};

window.filterLangs = function filterLangs(query) {
    const q = (query || '').trim().toLowerCase();
    const list = document.getElementById('langList');
    const indiaGroup = document.getElementById('indiaLangGroup');
    if (!list) return;

    const indiaMatchWord = q !== '' && 'india'.indexOf(q) !== -1;
    let anyIndiaVisible = indiaMatchWord;

    list.querySelectorAll('a[data-lang]').forEach(function (a) {
        const name = (a.getAttribute('data-lang') || a.textContent || '').toLowerCase().trim();
        const inIndia = !!a.closest('#indiaLangPanel');
        const match = q === '' || name.indexOf(q) !== -1 || (inIndia && indiaMatchWord);
        if (match) a.classList.remove('lang-hidden');
        else a.classList.add('lang-hidden');
        if (match && inIndia) anyIndiaVisible = true;
    });

    list.querySelectorAll('.lang-divider').forEach(function (d) {
        d.style.display = q ? 'none' : '';
    });

    if (indiaGroup) {
        if (q !== '' && !anyIndiaVisible) indiaGroup.classList.add('lang-hidden');
        else indiaGroup.classList.remove('lang-hidden');

        if (q && anyIndiaVisible) indiaGroup.classList.add('open');
        else if (!q) indiaGroup.classList.remove('open');
    }
};

(function restoreLangLabel() {
    const codeMap = {
        'en': ['English', 'gb'], 'hi': ['Hindi', 'in'], 'te': ['Telugu', 'in'], 'ta': ['Tamil', 'in'],
        'ml': ['Malayalam', 'in'], 'kn': ['Kannada', 'in'], 'bn': ['Bengali', 'in'], 'mr': ['Marathi', 'in'],
        'gu': ['Gujarati', 'in'], 'pa': ['Punjabi', 'in'], 'or': ['Odia', 'in'], 'ur': ['Urdu', 'in'],
        'fr': ['French', 'fr'], 'de': ['German', 'de'], 'ar': ['Arabic', 'sa'],
        'es': ['Spanish', 'es'], 'zh-CN': ['Chinese', 'cn'], 'ja': ['Japanese', 'jp'], 'pt': ['Portuguese', 'pt'], 'ru': ['Russian', 'ru'],
        'nl': ['Dutch', 'nl'], 'it': ['Italian', 'it'], 'ko': ['Korean', 'kr'],
        'tr': ['Turkish', 'tr'], 'id': ['Indonesian', 'id'],
        'sv': ['Swedish', 'se'], 'pl': ['Polish', 'pl'], 'th': ['Thai', 'th'],
        'vi': ['Vietnamese', 'vn'], 'el': ['Greek', 'gr'], 'iw': ['Hebrew', 'il'],
        'uk': ['Ukrainian', 'ua'], 'ms': ['Malay', 'my']
    };
    function apply() {
        const match = document.cookie.match(/googtrans=\/en\/([^;]+)/);
        const langCode = match ? decodeURIComponent(match[1]) : 'en';
        const pair = codeMap[langCode] || ['English', 'gb'];
        const labelEl = document.getElementById('activeLangLabel');
        const flagEl = document.getElementById('activeLangFlag');
        const mobileLabelEl = document.getElementById('mobileActiveLangLabel');
        if (labelEl) labelEl.textContent = pair[0];
        if (mobileLabelEl) mobileLabelEl.textContent = pair[0];
        if (flagEl) flagEl.className = 'flag-icon flag-icon-' + pair[1] + ' rounded-sm shadow-sm';
        if (!labelEl && !mobileLabelEl) return;
        let short = null;
        Object.keys(window.langCodeMap).forEach(function (k) {
            if (window.langCodeMap[k] === langCode) short = k;
        });
        document.querySelectorAll('.lang-dropdown a[onclick], #mobileMenuNav a[onclick]').forEach(function (a) {
            const oc = a.getAttribute('onclick') || '';
            if (short && oc.indexOf("'" + short + "'") !== -1) a.classList.add('active');
            else a.classList.remove('active');
        });
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', apply);
    } else {
        apply();
    }
})();

document.addEventListener('click', function (e) {
    const switcher = document.querySelector('.lang-switcher');
    if (switcher && !switcher.contains(e.target)) {
        const dd = document.getElementById('langDropdown');
        const arrow = document.getElementById('langArrow');
        const india = document.getElementById('indiaLangGroup');
        if (dd) dd.classList.remove('open');
        if (arrow) arrow.style.transform = '';
        if (india) india.classList.remove('open');
    }
});

document.addEventListener('DOMContentLoaded', function () {

(function () {
    const map = [
        { sel: '#products-services .text-center', anim: 'up', delay: '' },
        { sel: '#products-services #catalogueSidebar', anim: 'left', delay: '1' },
        { sel: '#products-services #catalogueGrid', anim: 'right', delay: '2' },
        { sel: '#about .relative.rounded-3xl', anim: 'left', delay: '' },
        { sel: '#about > div > div > div:nth-child(2)', anim: 'right', delay: '' },
        { sel: '#about .grid.grid-cols-2 > div:nth-child(1)', anim: 'up', delay: '1' },
        { sel: '#about .grid.grid-cols-2 > div:nth-child(2)', anim: 'up', delay: '2' },
        { sel: '#about .grid.grid-cols-2 > div:nth-child(3)', anim: 'up', delay: '3' },
        { sel: '#about .grid.grid-cols-2 > div:nth-child(4)', anim: 'up', delay: '4' },
        { sel: '#Presentation > div > div > div:nth-child(1)', anim: 'left', delay: '' },
        { sel: '#Presentation > div > div > div:nth-child(2)', anim: 'right', delay: '' },
        { sel: '#contact .grid > div:nth-child(1)', anim: 'left', delay: '' },
        { sel: '#contact .grid > div:nth-child(2)', anim: 'right', delay: '' },
    ];
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });
    map.forEach(({ sel, anim, delay }) => {
        const el = document.querySelector(sel);
        if (!el) return;
        el.classList.add('reveal');
        el.dataset.anim = anim;
        if (delay) el.dataset.delay = delay;
        observer.observe(el);
    });
})();

(function () {
    const stats = document.querySelectorAll('.stat-num');
    let animated = false;
    const observer = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && !animated) {
            animated = true;
            stats.forEach(el => {
                const target = parseFloat(el.dataset.target);
                const suffix = el.dataset.suffix || '';
                const isDecimal = target % 1 !== 0;
                const duration = 1800;
                const step = 16;
                const steps = duration / step;
                let current = 0;
                const inc = target / steps;
                const timer = setInterval(() => {
                    current = Math.min(current + inc, target);
                    el.textContent = (isDecimal ? current.toFixed(1) : Math.floor(current)) + suffix;
                    if (current >= target) clearInterval(timer);
                }, step);
            });
        }
    }, { threshold: 0.3 });
    const statsGrid = document.getElementById('statsGrid');
    if (statsGrid) observer.observe(statsGrid);
})();

(function () {
    const deck = document.getElementById('preseviPresentationDeck');
    const img = document.getElementById('preseviPresentationSlide');
    const section = document.getElementById('Presentation');
    if (!deck || !img) return;

    const base = deck.getAttribute('data-slide-base') || 'assests/presentation-slides/slide-';
    const ext = deck.getAttribute('data-slide-ext') || '.jpg';
    const total = Math.max(1, parseInt(deck.getAttribute('data-slide-count') || '31', 10));
    const intervalMs = Math.max(2000, parseInt(deck.getAttribute('data-interval') || '4500', 10));

    const prevBtn = deck.querySelector('.presevi-ppt-prev');
    const nextBtn = deck.querySelector('.presevi-ppt-next');
    const playBtn = deck.querySelector('.presevi-ppt-play');
    const counter = deck.querySelector('.presevi-ppt-counter');
    const dotsWrap = deck.querySelector('.presevi-ppt-dots');

    let index = 1;
    let playing = true;
    let timer = null;
    let visible = false;

    function slideSrc(i) {
        return base + String(i).padStart(2, '0') + ext;
    }

    function renderDots() {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = '';
        for (let i = 1; i <= total; i++) {
            const dot = document.createElement('button');
            dot.type = 'button';
            dot.className = 'presevi-ppt-dot h-1.5 rounded-full transition-all ' + (i === index ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70');
            dot.setAttribute('aria-label', 'Go to slide ' + i);
            dot.addEventListener('click', function () {
                show(i);
                restart();
            });
            dotsWrap.appendChild(dot);
        }
    }

    function updatePlayUi() {
        if (!playBtn) return;
        const icon = playBtn.querySelector('i');
        const label = playBtn.querySelector('span');
        if (playing) {
            if (icon) icon.className = 'ri-pause-fill text-base';
            if (label) label.textContent = 'Pause';
            playBtn.setAttribute('aria-label', 'Pause slideshow');
        } else {
            if (icon) icon.className = 'ri-play-fill text-base';
            if (label) label.textContent = 'Play';
            playBtn.setAttribute('aria-label', 'Play slideshow');
        }
    }

    function show(i) {
        index = ((i - 1 + total) % total) + 1;
        img.src = slideSrc(index);
        if (counter) counter.textContent = index + ' / ' + total;
        if (dotsWrap) {
            Array.prototype.forEach.call(dotsWrap.children, function (dot, di) {
                const on = di + 1 === index;
                dot.className = 'presevi-ppt-dot h-1.5 rounded-full transition-all ' + (on ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70');
            });
        }
    }

    function stop() {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
    }

    function start() {
        stop();
        if (!playing || !visible) return;
        timer = setInterval(function () {
            show(index + 1);
        }, intervalMs);
    }

    function restart() {
        if (playing && visible) start();
        else stop();
    }

    function setPlaying(on) {
        playing = !!on;
        updatePlayUi();
        restart();
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { show(index - 1); restart(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(index + 1); restart(); });
    if (playBtn) playBtn.addEventListener('click', function () { setPlaying(!playing); });

    deck.addEventListener('mouseenter', function () { stop(); });
    deck.addEventListener('mouseleave', function () { restart(); });

    renderDots();
    show(1);
    updatePlayUi();

    if (section && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                visible = entry.isIntersecting;
                restart();
            });
        }, { threshold: 0.35 });
        io.observe(section);
        visible = section.getBoundingClientRect().top < window.innerHeight;
        restart();
    } else {
        visible = true;
        start();
    }

    [2, 3, 4].forEach(function (n) {
        const preload = new Image();
        preload.src = slideSrc(n);
    });
})();

});
