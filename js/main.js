/* --------------------------------------------------
   Biocell Morocco - site interactions
   Safe, modular behavior shared by every page.
   -------------------------------------------------- */

'use strict';

(() => {
    const $ = (selector, scope = document) => scope?.querySelector(selector) ?? null;
    const $$ = (selector, scope = document) => Array.from(scope?.querySelectorAll(selector) ?? []);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const NAV_OFFSET = 88;
    const WHATSAPP_NUMBER = '212673734843';

    const state = {
        scrollTicking: false,
        navTicking: false,
    };

    const setBodyLocked = (locked) => {
        document.body.style.overflow = locked ? 'hidden' : '';
    };

    const initMobileMenu = () => {
        const menuButton = $('#mobileMenuBtn');
        const navLinks = $('#navLinks');
        const icon = $('i', menuButton);

        if (!menuButton || !navLinks) return { close: () => {} };

        const open = () => {
            navLinks.classList.add('active');
            icon?.classList.replace('fa-bars', 'fa-times');
            menuButton.setAttribute('aria-expanded', 'true');
            setBodyLocked(true);
        };

        const close = () => {
            navLinks.classList.remove('active');
            icon?.classList.replace('fa-times', 'fa-bars');
            menuButton.setAttribute('aria-expanded', 'false');
            setBodyLocked(false);
        };

        menuButton.addEventListener('click', () => {
            navLinks.classList.contains('active') ? close() : open();
        });

        $$('a', navLinks).forEach((link) => link.addEventListener('click', close));

        document.addEventListener('click', (event) => {
            if (
                navLinks.classList.contains('active') &&
                !navLinks.contains(event.target) &&
                !menuButton.contains(event.target)
            ) {
                close();
            }
        });

        return { close };
    };

    const initContactModal = () => {
        const modal = $('#contactModal');
        const closeButton = $('#contactModalClose');
        const triggers = $$('.contact-popup-trigger');

        if (!modal) return { open: () => {}, close: () => {} };

        const open = () => {
            modal.classList.add('active');
            setBodyLocked(true);
            $('input, button, textarea, a', modal)?.focus();
        };

        const close = () => {
            modal.classList.remove('active');
            setBodyLocked(false);
        };

        triggers.forEach((trigger) => {
            trigger.addEventListener('click', (event) => {
                event.preventDefault();
                open();
            });
        });

        closeButton?.addEventListener('click', close);
        modal.addEventListener('click', (event) => {
            if (event.target === modal) close();
        });

        return { open, close };
    };

    const initSmoothScroll = () => {
        $$('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener('click', (event) => {
                const href = anchor.getAttribute('href');
                if (!href || href === '#') return;

                const target = $(href);
                if (!target) return;

                event.preventDefault();
                const top = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
                window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            });
        });
    };

    const initFadeIns = () => {
        const elements = $$('.fade-in');
        if (!elements.length) return;

        if (!('IntersectionObserver' in window)) {
            elements.forEach((element) => element.classList.add('visible'));
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                requestAnimationFrame(() => {
                    entry.target.classList.add('visible');
                });
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -40px 0px',
        });

        elements.forEach((element) => observer.observe(element));
    };

    const animateCounter = (element) => {
        const raw = element.textContent.trim();
        const match = raw.match(/([\d,]+)(\+|%|k)?/i);
        if (!match) return;

        const end = Number.parseInt(match[1].replace(/,/g, ''), 10);
        if (!Number.isFinite(end)) return;

        const suffix = match[2] ?? '';
        const duration = prefersReducedMotion ? 1 : 1800;
        const startTime = performance.now();
        const ease = (t) => 1 - (1 - t) * (1 - t) * (1 - t) * (1 - t);

        const tick = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            element.textContent = Math.round(ease(progress) * end).toLocaleString() + suffix;
            if (progress < 1) requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
    };

    const initCounters = () => {
        const counters = $$('.stat-number, .about-stat h3, .big-num');
        if (!counters.length) return;

        if (!('IntersectionObserver' in window)) {
            counters.forEach(animateCounter);
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.45 });

        counters.forEach((counter) => observer.observe(counter));
    };

    const initContactForms = (modalApi) => {
        const forms = $$('.contact-form, .contact-popup-form');
        if (!forms.length) return;

        const buildWhatsAppURL = ({ firstName, lastName, email, phone, message }) => {
            const text = [
                'Bonjour Biocell,',
                '',
                `Je m'appelle ${firstName} ${lastName}.`,
                `Email: ${email}`,
                `Telephone: ${phone}`,
                '',
                message,
            ].join('\n');

            return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
        };

        forms.forEach((form) => {
            form.addEventListener('submit', (event) => {
                event.preventDefault();

                const get = (name) => form.querySelector(`[name="${name}"]`)?.value.trim() ?? '';
                const payload = {
                    firstName: get('firstName'),
                    lastName: get('lastName'),
                    email: get('email'),
                    phone: get('phone'),
                    message: get('message'),
                };

                window.open(buildWhatsAppURL(payload), '_blank', 'noopener,noreferrer');

                const button = $('.submit-btn', form);
                const original = button?.innerHTML;

                if (button) {
                    button.innerHTML = '<i class="fas fa-check"></i> Opening WhatsApp...';
                    button.disabled = true;
                }

                window.setTimeout(() => {
                    if (button) {
                        button.innerHTML = original;
                        button.disabled = false;
                    }
                    form.reset();
                    modalApi.close();
                }, 1400);
            });
        });
    };

    const initRipples = () => {
        $$('.btn, .submit-btn').forEach((button) => {
            button.addEventListener('pointerdown', (event) => {
                if (prefersReducedMotion) return;

                const rect = button.getBoundingClientRect();
                const ripple = document.createElement('span');

                Object.assign(ripple.style, {
                    position: 'absolute',
                    left: `${event.clientX - rect.left}px`,
                    top: `${event.clientY - rect.top}px`,
                    width: '0',
                    height: '0',
                    background: 'rgba(255,255,255,0.2)',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -50%)',
                    pointerEvents: 'none',
                    animation: 'ripple-expand 0.6s ease-out forwards',
                });

                button.appendChild(ripple);
                ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
            });
        });
    };

    const initProjectTilt = () => {
        if (prefersReducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        $$('.project-card').forEach((card) => {
            card.addEventListener('mousemove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width - 0.5) * 6;
                const y = ((event.clientY - rect.top) / rect.height - 0.5) * 6;
                card.style.transform = `perspective(800px) rotateX(${-y}deg) rotateY(${x}deg) scale(1.02)`;
                card.style.transition = 'transform 0.08s linear';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transition = 'transform 0.35s var(--ease-out-expo)';
                card.style.transform = '';
            });
        });
    };

    const initScrollEffects = () => {
        const navbar = $('#navbar');
        const heroPattern = $('.hero-pattern');
        const heroOrbs = $$('.hero-orb');
        const progressBar = $('#progressBar');
        const backToTop = $('#backToTop');
        const sections = $$('section[id]');
        const navItems = $$('.nav-links a[href*="#"]');

        const updateScrollUI = () => {
            const scrollY = window.scrollY;

            navbar?.classList.toggle('scrolled', scrollY > 50);
            backToTop?.classList.toggle('visible', scrollY > 500);

            if (heroPattern && !prefersReducedMotion) {
                heroPattern.style.transform = `translate3d(0, ${scrollY * 0.2}px, 0)`;
            }

            if (!prefersReducedMotion) {
                heroOrbs.forEach((orb, i) => {
                    const speed = i === 0 ? 0.15 : 0.1;
                    orb.style.transform = `translate3d(0, ${scrollY * speed}px, 0)`;
                });
            }

            if (progressBar) {
                const maxScroll = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                progressBar.style.width = maxScroll > 0 ? `${(scrollY / maxScroll) * 100}%` : '0%';
            }

            state.scrollTicking = false;
        };

        const updateActiveNav = () => {
            if (!sections.length || !navItems.length) {
                state.navTicking = false;
                return;
            }

            const scrollMid = window.scrollY + window.innerHeight / 2;

            sections.forEach((section) => {
                const top = section.offsetTop;
                const bottom = top + section.offsetHeight;
                if (scrollMid < top || scrollMid >= bottom) return;

                navItems.forEach((item) => item.classList.remove('active-link'));
                $(`.nav-links a[href*="#${section.id}"]`)?.classList.add('active-link');
            });

            state.navTicking = false;
        };

        window.addEventListener('scroll', () => {
            if (!state.scrollTicking) {
                requestAnimationFrame(updateScrollUI);
                state.scrollTicking = true;
            }

            if (!state.navTicking) {
                requestAnimationFrame(updateActiveNav);
                state.navTicking = true;
            }
        }, { passive: true });

        updateScrollUI();
        updateActiveNav();
    };

    const initMediaPerformance = () => {
        $$('img').forEach((img, index) => {
            img.decoding = img.decoding || 'async';
            if (!img.hasAttribute('loading') && index > 1) img.loading = 'lazy';
        });

        $$('video[autoplay]').forEach((video) => {
            video.muted = true;
            video.playsInline = true;
            video.addEventListener('contextmenu', (event) => event.preventDefault());
        });
    };

    const mobileMenuApi = initMobileMenu();
    const modalApi = initContactModal();

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            mobileMenuApi.close();
            modalApi.close();
        }
    });

    initSmoothScroll();
    initFadeIns();
    initCounters();
    initContactForms(modalApi);
    initRipples();
    initProjectTilt();
    initScrollEffects();
    initMediaPerformance();
})();
