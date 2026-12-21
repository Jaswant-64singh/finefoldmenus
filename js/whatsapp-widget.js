(() => {
    'use strict';

    if (window.__WHATSAPP_WIDGET_INITIALIZED__ || document.getElementById('stickyWhatsappBtn')) return;
    window.__WHATSAPP_WIDGET_INITIALIZED__ = true;

    const WHATSAPP_NUMBER = '919871005123';
    const WHATSAPP_LABEL = 'Chat on WhatsApp';

    function injectStyles() {
        if (document.getElementById('sticky-whatsapp-styles')) return;
        const style = document.createElement('style');
        style.id = 'sticky-whatsapp-styles';
        style.textContent = `
            .sticky-whatsapp-btn {
                position: fixed;
                left: max(16px, env(safe-area-inset-left));
                bottom: calc(max(18px, env(safe-area-inset-bottom)) + 69px);
                z-index: 970;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 54px;
                height: 54px;
                border-radius: 50%;
                background: radial-gradient(circle at 30% 25%, #34e878 0%, #25d366 48%, #128c7e 100%);
                border: 1.5px solid rgba(236, 206, 145, 0.85);
                box-shadow:
                    0 8px 22px rgba(0, 0, 0, 0.48),
                    0 0 18px rgba(37, 211, 102, 0.32),
                    inset 0 1.5px 2px rgba(255, 255, 255, 0.38);
                color: #ffffff;
                text-decoration: none;
                cursor: pointer;
                isolation: isolate;
                transition: transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.25s ease, border-color 0.25s ease;
                -webkit-tap-highlight-color: transparent;
                touch-action: manipulation;
                animation: wa-float 3.6s ease-in-out infinite;
            }
            /* Dual continuous rounded sonar waves */
            .sticky-whatsapp-btn::before,
            .sticky-whatsapp-btn::after {
                content: "";
                position: absolute;
                inset: -3px;
                border-radius: 50%;
                border: 2px solid rgba(37, 211, 102, 0.65);
                box-shadow: 0 0 10px rgba(37, 211, 102, 0.35);
                pointer-events: none;
                z-index: -1;
                animation: wa-pulse-ring 2.6s cubic-bezier(0.22, 0.61, 0.36, 1) infinite;
            }
            .sticky-whatsapp-btn::after {
                border-color: rgba(214, 183, 119, 0.65);
                box-shadow: 0 0 8px rgba(214, 183, 119, 0.3);
                animation-delay: 1.3s;
            }
            /* Rotating rounded gold halo orbit */
            .sticky-whatsapp-orbit {
                position: absolute;
                inset: -5px;
                border-radius: 50%;
                padding: 2px;
                background: conic-gradient(
                    from 0deg,
                    transparent 0deg 220deg,
                    rgba(239, 210, 148, 0.95) 285deg,
                    rgba(52, 232, 120, 0.95) 335deg,
                    transparent 360deg
                );
                -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
                -webkit-mask-composite: xor;
                mask-composite: exclude;
                pointer-events: none;
                animation: wa-orbit-spin 3.8s linear infinite;
            }
            .sticky-whatsapp-btn:hover {
                transform: translateY(-3px) scale(1.07);
                border-color: #fff3d6;
                box-shadow:
                    0 12px 28px rgba(0, 0, 0, 0.55),
                    0 0 26px rgba(37, 211, 102, 0.52);
                color: #ffffff;
            }
            .sticky-whatsapp-btn:focus-visible {
                outline: 2px solid #d6b777;
                outline-offset: 4px;
            }
            .sticky-whatsapp-btn svg {
                width: 28px;
                height: 28px;
                display: block;
                fill: currentColor;
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.28));
                animation: wa-icon-nudge 4s ease-in-out infinite;
            }
            .sticky-whatsapp-tooltip {
                position: absolute;
                left: calc(100% + 14px);
                top: 50%;
                transform: translateY(-50%) translateX(-4px);
                padding: 7px 13px;
                border-radius: 20px;
                background: linear-gradient(135deg, #18362c, #10251f);
                border: 1px solid rgba(214, 183, 119, 0.72);
                color: #fff3d8;
                font: 500 13px/1.2 "DM Sans", Arial, sans-serif;
                white-space: nowrap;
                box-shadow: 0 8px 20px rgba(0, 0, 0, 0.42);
                opacity: 0;
                visibility: hidden;
                pointer-events: none;
                transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s ease;
            }
            @keyframes wa-pulse-ring {
                0% {
                    transform: scale(0.95);
                    opacity: 0.85;
                }
                70% {
                    transform: scale(1.48);
                    opacity: 0;
                }
                100% {
                    transform: scale(1.48);
                    opacity: 0;
                }
            }
            @keyframes wa-orbit-spin {
                to { transform: rotate(360deg); }
            }
            @keyframes wa-float {
                0%, 100% { transform: translateY(0); }
                50% { transform: translateY(-3px); }
            }
            @keyframes wa-icon-nudge {
                0%, 72%, 100% { transform: rotate(0deg) scale(1); }
                78% { transform: rotate(-10deg) scale(1.08); }
                84% { transform: rotate(9deg) scale(1.08); }
                90% { transform: rotate(-5deg) scale(1.04); }
                95% { transform: rotate(3deg) scale(1.02); }
            }
            @media (hover: hover) {
                .sticky-whatsapp-btn:hover .sticky-whatsapp-tooltip,
                .sticky-whatsapp-btn:focus-visible .sticky-whatsapp-tooltip {
                    opacity: 1;
                    visibility: visible;
                    transform: translateY(-50%) translateX(0);
                }
            }
            @media (max-width: 600px) {
                .sticky-whatsapp-btn {
                    left: max(10px, env(safe-area-inset-left));
                    bottom: calc(max(12px, env(safe-area-inset-bottom)) + 64px);
                    width: 54px;
                    height: 54px;
                }
                .sticky-whatsapp-btn svg {
                    width: 28px;
                    height: 28px;
                }
                .sticky-whatsapp-tooltip {
                    display: none;
                }
            }
            @media (max-height: 500px) {
                .sticky-whatsapp-btn {
                    bottom: calc(max(10px, env(safe-area-inset-bottom)) + 60px);
                    width: 44px;
                    height: 44px;
                }
                .sticky-whatsapp-btn svg {
                    width: 23px;
                    height: 23px;
                }
            }
            @media (prefers-reduced-motion: reduce) {
                .sticky-whatsapp-btn,
                .sticky-whatsapp-btn::before,
                .sticky-whatsapp-btn::after,
                .sticky-whatsapp-orbit,
                .sticky-whatsapp-btn svg {
                    animation: none;
                }
                .sticky-whatsapp-btn::before,
                .sticky-whatsapp-btn::after {
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    function init() {
        injectStyles();
        const link = document.createElement('a');
        link.id = 'stickyWhatsappBtn';
        link.className = 'sticky-whatsapp-btn';
        link.href = 'https://wa.me/' + WHATSAPP_NUMBER;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', 'Chat on WhatsApp (+91 98710 05123)');
        link.innerHTML =
            '<span class="sticky-whatsapp-orbit" aria-hidden="true"></span>' +
            '<svg viewBox="0 0 32 32" aria-hidden="true">' +
            '<path d="M16 3C8.82 3 3 8.82 3 16c0 2.3.6 4.55 1.74 6.53L3 29l6.65-1.74A12.93 12.93 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm0 23.62c-2.02 0-4-.54-5.73-1.57l-.41-.24-3.95 1.03 1.06-3.85-.27-.4A10.6 10.6 0 0 1 5.38 16C5.38 10.14 10.14 5.38 16 5.38c2.83 0 5.5 1.1 7.5 3.1a10.55 10.55 0 0 1 3.12 7.52c0 5.86-4.76 10.62-10.62 10.62zm5.82-7.95c-.32-.16-1.89-.93-2.18-1.04-.3-.11-.51-.16-.72.16-.21.32-.83 1.04-1.02 1.25-.19.22-.38.24-.7.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.22.05-.4-.03-.56-.08-.16-.72-1.74-.99-2.38-.26-.63-.53-.54-.72-.55h-.62c-.22 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.68s1.16 3.11 1.32 3.33c.16.21 2.28 3.48 5.53 4.88.77.33 1.38.53 1.85.68.78.25 1.48.21 2.04.13.62-.09 1.89-.77 2.16-1.52.27-.75.27-1.39.19-1.52-.08-.13-.3-.21-.62-.37z"/>' +
            '</svg>' +
            '<span class="sticky-whatsapp-tooltip">' + WHATSAPP_LABEL + '</span>';
        document.body.appendChild(link);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
