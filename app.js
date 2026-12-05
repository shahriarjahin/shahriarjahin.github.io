document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');

    const applyTheme = (theme) => {
        root.setAttribute('data-theme', theme);
        localStorage.setItem('smjahin-theme', theme);
        if (themeIcon) {
            themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
        if (themeToggle) {
            themeToggle.setAttribute(
                'aria-label',
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            );
        }
    };

    const savedTheme = localStorage.getItem('smjahin-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

    themeToggle?.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
    });

    // Mobile Navigation
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileNav = document.getElementById('mobileNav');
    const mobileIcon = mobileToggle?.querySelector('i');

    const closeMobileNav = () => {
        mobileNav?.classList.remove('open');
        mobileToggle?.setAttribute('aria-expanded', 'false');
        if (mobileIcon) mobileIcon.className = 'fas fa-bars';
    };

    mobileToggle?.addEventListener('click', () => {
        const isOpen = mobileNav.classList.toggle('open');
        mobileToggle.setAttribute('aria-expanded', String(isOpen));
        if (mobileIcon) mobileIcon.className = isOpen ? 'fas fa-xmark' : 'fas fa-bars';
    });

    mobileNav?.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMobileNav);
    });

    // Active Nav Highlight on Scroll
    const navLinks = [...document.querySelectorAll('.nav-desktop a, .mobile-nav a')];
    const sections = [...document.querySelectorAll('main section[id]')];
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
                });
            });
        },
        { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((section) => sectionObserver.observe(section));

    // Scroll Reveal
    const revealEls = document.querySelectorAll('.reveal');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08 }
        );
        revealEls.forEach((el) => revealObserver.observe(el));
    }

    // Timeline Tabs (Experience / Training / Education / Leadership)
    const tabButtons = [...document.querySelectorAll('.tab-btn')];
    const tabPanels = [...document.querySelectorAll('.timeline-list[data-panel]')];

    const activateTab = (btn) => {
        const target = btn.dataset.tab;
        tabButtons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', String(active));
        });
        tabPanels.forEach((panel) => {
            panel.hidden = panel.dataset.panel !== target;
        });
    };

    tabButtons.forEach((btn, idx) => {
        btn.addEventListener('click', () => activateTab(btn));
        btn.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            e.preventDefault();
            const nextIdx =
                e.key === 'ArrowRight'
                    ? (idx + 1) % tabButtons.length
                    : (idx - 1 + tabButtons.length) % tabButtons.length;
            activateTab(tabButtons[nextIdx]);
            tabButtons[nextIdx].focus();
        });
    });

    // Lightbox for Research Infographic & Field Work Gallery
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxTriggers = [...document.querySelectorAll('[data-lightbox]')];
    let currentLightboxIdx = -1;
    let lastFocusedEl = null;

    const showLightboxAt = (index) => {
        if (!lightbox || !lightboxImg || lightboxTriggers.length === 0) return;
        currentLightboxIdx = (index + lightboxTriggers.length) % lightboxTriggers.length;
        const trigger = lightboxTriggers[currentLightboxIdx];
        const img = trigger.querySelector('img');
        if (!img) return;
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt || trigger.dataset.caption || '';
        if (lightboxCaption) lightboxCaption.textContent = trigger.dataset.caption || img.alt || '';
    };

    const openLightbox = (index) => {
        lastFocusedEl = document.activeElement;
        showLightboxAt(index);
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        lightboxClose?.focus();
    };

    const closeLightbox = () => {
        if (!lightbox || !lightbox.classList.contains('open')) return;
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        lastFocusedEl?.focus();
    };

    lightboxTriggers.forEach((trigger, idx) => {
        trigger.addEventListener('click', () => openLightbox(idx));
    });

    lightboxPrev?.addEventListener('click', () => showLightboxAt(currentLightboxIdx - 1));
    lightboxNext?.addEventListener('click', () => showLightboxAt(currentLightboxIdx + 1));
    lightboxClose?.addEventListener('click', closeLightbox);
    lightbox?.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeLightbox();
            closeMobileNav();
        } else if (lightbox?.classList.contains('open') && e.key === 'ArrowLeft') {
            showLightboxAt(currentLightboxIdx - 1);
        } else if (lightbox?.classList.contains('open') && e.key === 'ArrowRight') {
            showLightboxAt(currentLightboxIdx + 1);
        }
    });

    // Copy Email Buttons
    document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy;
            if (!value) return;
            try {
                await navigator.clipboard.writeText(value);
                const original = btn.textContent;
                btn.textContent = 'Copied';
                setTimeout(() => {
                    btn.textContent = original;
                }, 1600);
            } catch {
                btn.textContent = 'Select manually';
            }
        });
    });

    // EmailJS Contact Form
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    if (window.emailjs) {
        window.emailjs.init('gqHGwKyo9GI8quIwO');
    }

    contactForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!formStatus) return;

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        formStatus.className = 'form-status';
        formStatus.textContent = 'Sending message...';
        if (submitBtn) submitBtn.disabled = true;

        try {
            if (!window.emailjs) throw new Error('Email service unavailable');
            await window.emailjs.sendForm('default_service', 'template_default', contactForm);
            formStatus.className = 'form-status success';
            formStatus.textContent = 'Thank you! Your message has been sent.';
            contactForm.reset();
        } catch {
            formStatus.className = 'form-status error';
            formStatus.textContent =
                'Could not send via form right now — please email shahriar5855@stu.gau.edu.bd directly.';
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
});
