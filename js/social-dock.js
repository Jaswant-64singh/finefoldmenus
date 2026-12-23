(() => {
    'use strict';

    if (window.__SOCIAL_DOCK_INITIALIZED__ || document.getElementById('stickySocialDock')) return;
    window.__SOCIAL_DOCK_INITIALIZED__ = true;

    const LINKS = [
        {
            name: 'Instagram',
            href: 'https://www.instagram.com/finefoldmenus/',
            svg: '<rect x="3" y="3" width="18" height="18" rx="5" ry="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/>'
        },
        {
            name: 'Facebook',
            href: 'https://www.facebook.com/finefoldmenus/',
            svg: '<path fill="currentColor" d="M12 2a10 10 0 0 0-1.56 19.88v-6.99H7.9v-2.89h2.54V9.8c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 12 2z"/>'
        },
        {
            name: 'Pinterest',
            href: 'https://in.pinterest.com/finefoldmenus/',
            svg: '<path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.03-2.83.18-.77 1.18-5.01 1.18-5.01s-.3-.6-.3-1.49c0-1.4.81-2.44 1.82-2.44.86 0 1.27.64 1.27 1.42 0 .86-.55 2.15-.83 3.35-.24 1 .5 1.82 1.49 1.82 1.78 0 3.16-1.88 3.16-4.59 0-2.4-1.72-4.08-4.18-4.08-2.85 0-4.52 2.14-4.52 4.35 0 .86.33 1.78.75 2.28.08.1.09.19.07.29-.08.31-.25 1-.28 1.14-.04.18-.15.22-.34.13-1.25-.58-2.03-2.41-2.03-3.88 0-3.16 2.3-6.06 6.62-6.06 3.48 0 6.18 2.48 6.18 5.79 0 3.45-2.18 6.23-5.2 6.23-1.01 0-1.97-.53-2.3-1.15l-.62 2.38c-.23.87-.84 1.97-1.25 2.64.94.29 1.94.45 2.98.45 5.52 0 10-4.48 10-10S17.52 2 12 2z"/>'
        },
        {
            name: 'LinkedIn',
            href: 'https://www.linkedin.com/in/fine-fold-menus-powered-by-shreeji-softech-57b615405/',
            svg: '<path fill="currentColor" d="M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zM8.34 18.34H5.67V9.75h2.67v8.59zM7 8.57a1.55 1.55 0 1 1 0-3.1 1.55 1.55 0 0 1 0 3.1zm11.34 9.77h-2.67v-4.18c0-1-.02-2.28-1.39-2.28-1.39 0-1.6 1.09-1.6 2.21v4.25H10V9.75h2.56v1.17h.04c.36-.68 1.23-1.39 2.53-1.39 2.71 0 3.21 1.78 3.21 4.1v4.71z"/>'
        },
        {
            name: 'YouTube',
            href: 'https://www.youtube.com/@finefoldmenus',
            svg: '<path fill="currentColor" d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77C2 8.77 2 12 2 12s0 3.23.42 4.81a2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77C22 15.23 22 12 22 12s0-3.23-.42-4.81zM10 15V9l5.2 3-5.2 3z"/>'
        }
    ];

    function injectStyles() {
        if (document.getElementById('sticky-social-dock-styles')) return;
        const style = document.createElement('style');
        style.id = 'sticky-social-dock-styles';
        style.textContent = `
            .sticky-social-dock {
                position: fixed;
                right: 0;
                top: 50%;
                transform: translateY(-50%);
                z-index: 975;
                display: flex;
                align-items: center;
                transition: transform 0.34s cubic-bezier(0.22, 0.78, 0.22, 1);
                -webkit-tap-highlight-color: transparent;
            }
            .sticky-social-tab {
                position: absolute;
                right: 100%;
                top: 50%;
                transform: translateY(-50%);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 15px 7px;
                border: 1px solid rgba(228, 197, 144, 0.44);
                border-right: 0;
                border-radius: 10px 0 0 10px;
                background: linear-gradient(170deg, rgba(24, 19, 15, 0.96), rgba(13, 10, 8, 0.98));
                color: #e4c590;
                cursor: pointer;
                box-shadow: -4px 4px 18px rgba(0, 0, 0, 0.5), 0 0 12px rgba(228, 197, 144, 0.14);
                animation: sd-soft-frame 6s ease-in-out infinite;
                transition: color 0.25s ease, border-color 0.25s ease, background 0.25s ease;
            }
            .sticky-social-tab span {
                display: block;
                writing-mode: vertical-rl;
                transform: rotate(180deg);
                font: 600 10px/1 "DM Sans", Arial, sans-serif;
                letter-spacing: 0.24em;
                text-transform: uppercase;
                white-space: nowrap;
                text-shadow: 0 0 8px rgba(228, 197, 144, 0.32);
            }
            .sticky-social-tab:hover,
            .sticky-social-tab:focus-visible {
                color: #fff3d6;
                border-color: rgba(244, 217, 165, 0.85);
            }
            .sticky-social-tab:focus-visible {
                outline: 2px solid #e4c590;
                outline-offset: 2px;
            }
            .sticky-social-panel {
                position: relative;
                display: flex;
                flex-direction: column;
                gap: 6px;
                padding: 10px 7px;
                border: 1px solid rgba(228, 197, 144, 0.44);
                border-right: 0;
                border-radius: 14px 0 0 14px;
                background: linear-gradient(165deg, rgba(24, 19, 15, 0.94), rgba(11, 9, 8, 0.97));
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                box-shadow:
                    -6px 10px 28px rgba(0, 0, 0, 0.56),
                    0 0 18px rgba(228, 197, 144, 0.16),
                    inset 0 1px 0 rgba(255, 236, 196, 0.1);
                animation: sd-soft-frame 6s ease-in-out infinite;
            }
            .sticky-social-link {
                position: relative;
                z-index: 1;
                display: grid;
                place-items: center;
                width: 38px;
                height: 38px;
                border-radius: 10px;
                border: 1px solid transparent;
                color: #d9b87a;
                text-decoration: none;
                transition: transform 0.28s cubic-bezier(0.2, 0.85, 0.25, 1), color 0.25s ease, background 0.25s ease, border-color 0.25s ease, box-shadow 0.28s ease;
                animation: sd-icon-slow-glow 5.5s ease-in-out infinite;
            }
            .sticky-social-link svg {
                width: 21px;
                height: 21px;
                display: block;
                transition: transform 0.28s cubic-bezier(0.2, 0.85, 0.25, 1), filter 0.25s ease;
            }
            .sticky-social-link:hover,
            .sticky-social-link:focus-visible {
                color: #fff6df;
                border-color: rgba(240, 212, 155, 0.78);
                background: radial-gradient(circle, rgba(228, 197, 144, 0.26) 0%, rgba(228, 197, 144, 0.06) 100%);
                box-shadow: 0 0 18px rgba(228, 197, 144, 0.5), inset 0 0 8px rgba(255, 240, 204, 0.2);
                transform: translateX(-3px) scale(1.1);
                animation: none;
            }
            .sticky-social-link:hover svg,
            .sticky-social-link:focus-visible svg {
                transform: scale(1.08);
                filter: drop-shadow(0 0 10px rgba(245, 219, 169, 0.85));
            }
            .sticky-social-link:focus-visible {
                outline: 2px solid #e4c590;
                outline-offset: 2px;
            }
            .sticky-social-tip {
                position: absolute;
                right: calc(100% + 42px);
                top: 50%;
                transform: translateY(-50%) translateX(6px);
                padding: 6px 12px;
                border-radius: 20px;
                background: linear-gradient(135deg, #1b1612, #100d0b);
                border: 1px solid rgba(228, 197, 144, 0.68);
                color: #fff4da;
                font: 500 12px/1.2 "DM Sans", Arial, sans-serif;
                letter-spacing: 0.04em;
                white-space: nowrap;
                box-shadow: 0 8px 20px rgba(0, 0, 0, 0.5), 0 0 12px rgba(228, 197, 144, 0.22);
                opacity: 0;
                visibility: hidden;
                pointer-events: none;
                transition: opacity 0.22s ease, transform 0.22s ease, visibility 0.22s ease;
            }
            @media (hover: hover) {
                .sticky-social-link:hover .sticky-social-tip,
                .sticky-social-link:focus-visible .sticky-social-tip {
                    opacity: 1;
                    visibility: visible;
                    transform: translateY(-50%) translateX(0);
                }
            }
            @keyframes sd-soft-frame {
                0%, 100% {
                    border-color: rgba(228, 197, 144, 0.36);
                    box-shadow: -5px 8px 24px rgba(0, 0, 0, 0.54), 0 0 12px rgba(228, 197, 144, 0.1);
                }
                50% {
                    border-color: rgba(240, 212, 155, 0.66);
                    box-shadow: -5px 8px 28px rgba(0, 0, 0, 0.6), 0 0 24px rgba(228, 197, 144, 0.26);
                }
            }
            @keyframes sd-icon-slow-glow {
                0%, 100% {
                    color: #cfb074;
                    background: rgba(228, 197, 144, 0);
                    filter: drop-shadow(0 0 3px rgba(228, 197, 144, 0.22));
                }
                50% {
                    color: #fae3b4;
                    background: radial-gradient(circle, rgba(228, 197, 144, 0.14) 0%, transparent 72%);
                    filter: drop-shadow(0 0 10px rgba(245, 219, 169, 0.68));
                }
            }
            @media (min-width: 769px) {
                .sticky-social-tab {
                    cursor: default;
                }
            }
            @media (max-width: 768px) {
                .sticky-social-dock {
                    transform: translate(100%, -50%);
                }
                .sticky-social-dock.is-open {
                    transform: translate(0, -50%);
                }
                .sticky-social-tab {
                    padding: 13px 6px;
                }
                .sticky-social-tab span {
                    font-size: 9.5px;
                    letter-spacing: 0.2em;
                }
                .sticky-social-panel {
                    padding: 8px 6px;
                    gap: 4px;
                }
                .sticky-social-link {
                    width: 36px;
                    height: 36px;
                }
                .sticky-social-link svg {
                    width: 19px;
                    height: 19px;
                }
                .sticky-social-tip {
                    display: none;
                }
            }
            @media (max-height: 520px) {
                .sticky-social-panel {
                    padding: 6px 5px;
                    gap: 3px;
                }
                .sticky-social-link {
                    width: 31px;
                    height: 31px;
                }
                .sticky-social-link svg {
                    width: 17px;
                    height: 17px;
                }
                .sticky-social-tab {
                    padding: 10px 5px;
                }
                .sticky-social-tab span {
                    font-size: 8.5px;
                }
            }
            @media (prefers-reduced-motion: reduce) {
                .sticky-social-tab,
                .sticky-social-panel,
                .sticky-social-panel::before,
                .sticky-social-link {
                    animation: none;
                }
                .sticky-social-dock,
                .sticky-social-link,
                .sticky-social-link svg,
                .sticky-social-tip {
                    transition: none;
                }
            }
        `;
        document.head.appendChild(style);
    }

    function init() {
        injectStyles();

        const dock = document.createElement('aside');
        dock.id = 'stickySocialDock';
        dock.className = 'sticky-social-dock';
        dock.setAttribute('aria-label', 'Social media channels');

        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'sticky-social-tab';
        tab.setAttribute('aria-label', 'Toggle Follow Us social links');
        tab.setAttribute('aria-expanded', window.innerWidth > 768 ? 'true' : 'false');
        tab.innerHTML = '<span>FOLLOW US</span>';

        const panel = document.createElement('nav');
        panel.className = 'sticky-social-panel';
        panel.setAttribute('aria-label', 'Follow Fine Fold Menus');

        LINKS.forEach(item => {
            const a = document.createElement('a');
            a.className = 'sticky-social-link';
            a.href = item.href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.setAttribute('aria-label', 'Follow us on ' + item.name);
            a.innerHTML =
                '<svg viewBox="0 0 24 24" aria-hidden="true">' + item.svg + '</svg>' +
                '<span class="sticky-social-tip">' + item.name + '</span>';
            panel.appendChild(a);
        });

        dock.append(tab, panel);
        document.body.appendChild(dock);

        const isMobileView = () => window.matchMedia('(max-width: 768px)').matches;

        tab.addEventListener('click', () => {
            if (!isMobileView()) return;
            const open = dock.classList.toggle('is-open');
            tab.setAttribute('aria-expanded', String(open));
        });

        document.addEventListener('click', event => {
            if (!isMobileView() || !dock.classList.contains('is-open')) return;
            if (!dock.contains(event.target)) {
                dock.classList.remove('is-open');
                tab.setAttribute('aria-expanded', 'false');
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && dock.classList.contains('is-open')) {
                dock.classList.remove('is-open');
                tab.setAttribute('aria-expanded', 'false');
                tab.focus({ preventScroll: true });
            }
        });

        window.addEventListener('resize', () => {
            if (!isMobileView()) {
                dock.classList.remove('is-open');
                tab.setAttribute('aria-expanded', 'true');
            } else {
                tab.setAttribute('aria-expanded', String(dock.classList.contains('is-open')));
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
