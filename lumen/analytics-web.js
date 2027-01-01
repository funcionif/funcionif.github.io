(function () {
    'use strict';

    var GA_ID = 'G-B2QMCM70LY';
    var CONSENT_KEY = 'lumen_web_cookie_consent';
    var gaLoaded = false;
    var consentState = null;

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;

    function getAssetEnv() {
        var p = (window.location && window.location.pathname) ? window.location.pathname : '';
        if (p.indexOf('/blog/') !== -1) return 'blog_web';
        if (p.indexOf('/guia/') !== -1) return 'guia_web';
        if (p.indexOf('/quienes-somos/') !== -1) return 'about_web';
        if (p.indexOf('privacidad.html') !== -1 || p.indexOf('terminos.html') !== -1) return 'legal_web';
        return 'landing_web';
    }

    function getArticleSlug() {
        var el = document.getElementById('lumen-blog-feedback');
        if (el && el.getAttribute('data-article')) {
            return el.getAttribute('data-article');
        }
        var p = (window.location && window.location.pathname) ? window.location.pathname : '';
        var parts = p.split('/').filter(Boolean);
        var bIdx = parts.indexOf('blog');
        if (bIdx !== -1) return parts[bIdx + 1] ? parts[bIdx + 1] : 'blog_home';
        var gIdx = parts.indexOf('guia');
        if (gIdx !== -1) return parts[gIdx + 1] ? ('guia_' + parts[gIdx + 1]) : 'guia_home';
        if (parts.indexOf('quienes-somos') !== -1) return 'quienes-somos';
        if (p.indexOf('privacidad.html') !== -1) return 'privacidad';
        if (p.indexOf('terminos.html') !== -1) return 'terminos';
        return 'landing';
    }

    function readConsent() {
        try { return localStorage.getItem(CONSENT_KEY); } catch (err) { return null; }
    }

    function saveConsent(val) {
        try { localStorage.setItem(CONSENT_KEY, val); } catch (err) {}
    }

    function clearGaCookies() {
        var names = ['_ga', '_gid', '_gat', '_ga_' + GA_ID.replace('G-', '')];
        var host = window.location.hostname || '';
        var domains = ['', host, '.' + host.replace(/^www\./i, '')];
        names.forEach(function (name) {
            domains.forEach(function (dom) {
                var domPart = dom ? '; domain=' + dom : '';
                document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + domPart + '; SameSite=Lax';
            });
        });
    }

    function loadGoogleAnalytics() {
        if (gaLoaded) return;
        gaLoaded = true;
        window['ga-disable-' + GA_ID] = false;

        gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'granted'
        });

        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
        document.head.appendChild(s);

        gtag('js', new Date());
        gtag('config', GA_ID, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false,
            anonymize_ip: true
        });
    }

    function sendSafeEvent(eventName, params) {
        if (consentState !== 'granted') return;
        var payload = { asset_env: getAssetEnv() };
        if (params && typeof params === 'object') {
            Object.keys(params).forEach(function (k) { payload[k] = params[k]; });
        }
        gtag('event', eventName, payload);
    }

    window.lumenTrackBlogEvent = function (eventName, params) {
        sendSafeEvent(eventName, params);
    };

    function applyConsent(choice) {
        consentState = choice;
        saveConsent(choice);

        if (choice === 'granted') {
            if (gaLoaded) {
                window['ga-disable-' + GA_ID] = false;
                gtag('consent', 'update', { analytics_storage: 'granted' });
            } else {
                loadGoogleAnalytics();
            }
            sendSafeEvent('lumen_cookie_consent', { consent_action: 'accept' });
        } else {
            window['ga-disable-' + GA_ID] = true;
            if (gaLoaded) {
                gtag('consent', 'update', { analytics_storage: 'denied' });
            }
            clearGaCookies();
        }
    }

    function ensureBlogCookieBanner() {
        if (document.getElementById('cookie-banner')) return;
        if (!document.getElementById('lumen-auto-cookie-css')) {
            var st = document.createElement('style');
            st.id = 'lumen-auto-cookie-css';
            st.textContent = [
                '#cookie-banner.lumen-auto-cb { position: fixed; left: 16px; right: 16px; bottom: 16px; z-index: 9998; max-width: 560px; margin: 0 auto; padding: 14px 16px; border-radius: 14px; background: #0B0F19; color: #F8FAFC; border: 1px solid rgba(255,255,255,0.14); box-shadow: 0 18px 40px rgba(11,15,25,0.28); display: none; align-items: center; justify-content: space-between; gap: 14px; font-family: Montserrat, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 0.78rem; line-height: 1.45; }',
                '#cookie-banner.lumen-auto-cb.is-visible { display: flex; }',
                '#cookie-banner.lumen-auto-cb p { margin: 0; color: rgba(248,250,252,0.88); }',
                '#cookie-banner.lumen-auto-cb a { color: #00E5B8; font-weight: 700; text-decoration: underline; }',
                '#cookie-banner.lumen-auto-cb .lcb-actions { display: flex; gap: 8px; flex-shrink: 0; }',
                '#cookie-banner.lumen-auto-cb button { padding: 8px 13px; border-radius: 9px; font-family: inherit; font-size: 0.75rem; font-weight: 800; cursor: pointer; white-space: nowrap; }',
                '#cookie-banner.lumen-auto-cb #cookie-reject { border: 1px solid rgba(255,255,255,0.24); background: transparent; color: #F8FAFC; }',
                '#cookie-banner.lumen-auto-cb #cookie-accept { border: 0; background: #00C49F; color: #0B0F19; }',
                "@media (max-width: 560px) { #cookie-banner.lumen-auto-cb { flex-direction: column; align-items: stretch; } #cookie-banner.lumen-auto-cb .lcb-actions { justify-content: flex-end; } }"
            ].join('\n');
            document.head.appendChild(st);
        }
        var box = document.createElement('div');
        box.id = 'cookie-banner';
        box.className = 'lumen-auto-cb';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-label', 'Preferencias de estadísticas');
        box.innerHTML =
            '<p>Usamos estadísticas anónimas para mejorar nuestras guías y calculadoras (sin anuncios ni rastreo bancario). <a href="https://www.funcionif.co/lumen-demo/privacidad.html">Privacidad</a></p>' +
            '<div class="lcb-actions">' +
                '<button type="button" id="cookie-reject">Solo necesarias</button>' +
                '<button type="button" id="cookie-accept">Aceptar</button>' +
            '</div>';
        document.body.appendChild(box);
    }

    consentState = readConsent();
    if (consentState === 'granted') {
        loadGoogleAnalytics();
    } else if (consentState === 'denied') {
        window['ga-disable-' + GA_ID] = true;
    }

    document.addEventListener('click', function (e) {
        if (consentState !== 'granted') return;
        var slug = getArticleSlug();

        var tracked = e.target.closest('[data-track]');
        if (tracked) {
            sendSafeEvent('lumen_web_cta', {
                cta_id: tracked.getAttribute('data-track'),
                article_slug: slug
            });
            return;
        }

        if (getAssetEnv() === 'blog_web') {
            var toolBtn = e.target.closest(
                '[data-mode], [data-rate], [data-comp-rate], [data-uvt-year], [data-btype], [data-rule], ' +
                '[data-months], [data-rhythm], #gmf-copy, #bud-copy, #gmf-clear, ' +
                '#sav-copy, #sav-clear, #chk-reset, #ref-copy, #ref-clear, #ref-opt-aux, #ref-opt-ffmm, [data-ces-year], [data-ces-days], #ces-copy, #ces-clear, #ces-opt-aux'
            );
            if (toolBtn) {
                var action = toolBtn.id ||
                    (toolBtn.hasAttribute('data-mode') ? 'mode_' + toolBtn.getAttribute('data-mode') :
                    toolBtn.hasAttribute('data-rate') ? 'rate_' + toolBtn.getAttribute('data-rate') :
                    toolBtn.hasAttribute('data-comp-rate') ? 'comp_rate_' + toolBtn.getAttribute('data-comp-rate') :
                    toolBtn.hasAttribute('data-uvt-year') ? 'uvt_' + toolBtn.getAttribute('data-uvt-year') :
                    toolBtn.hasAttribute('data-btype') ? 'btype_' + toolBtn.getAttribute('data-btype') :
                    toolBtn.hasAttribute('data-rule') ? 'rule_' + toolBtn.getAttribute('data-rule') :
                    toolBtn.hasAttribute('data-months') ? 'months_' + toolBtn.getAttribute('data-months') :
                    toolBtn.hasAttribute('data-rhythm') ? 'rhythm_' + toolBtn.getAttribute('data-rhythm') : toolBtn.hasAttribute('data-ces-year') ? 'ces_year_' + toolBtn.getAttribute('data-ces-year') : toolBtn.hasAttribute('data-ces-days') ? 'ces_days_' + toolBtn.getAttribute('data-ces-days') : toolBtn.hasAttribute('data-cp-scheme') ? 'scheme_' + toolBtn.getAttribute('data-cp-scheme') : toolBtn.hasAttribute('data-cr-mode') ? 'crmode_' + toolBtn.getAttribute('data-cr-mode') : toolBtn.hasAttribute('data-cr-unit') ? 'crunit_' + toolBtn.getAttribute('data-cr-unit') : toolBtn.hasAttribute('data-cr-term') ? 'crterm_' + toolBtn.getAttribute('data-cr-term') : toolBtn.hasAttribute('data-dp-strat') ? 'dpstrat_' + toolBtn.getAttribute('data-dp-strat') : toolBtn.hasAttribute('data-dp-comp') ? 'dpcomp_' + toolBtn.getAttribute('data-dp-comp') : toolBtn.hasAttribute('data-dp-extra') ? 'dpextra_' + toolBtn.getAttribute('data-dp-extra') : 'tool_click');
                sendSafeEvent('lumen_blog_tool', {
                    tool_action: action,
                    article_slug: slug
                });
                return;
            }
        }

        var link = e.target.closest('a[href]');
        if (!link) return;
        var href = link.getAttribute('href') || '';
        if (href.indexOf('play.google.com') !== -1) {
            sendSafeEvent('lumen_web_cta', { cta_id: 'outbound_play_store', article_slug: slug });
        } else if (href.indexOf('lumen-demo') !== -1) {
            sendSafeEvent('lumen_web_cta', { cta_id: 'outbound_probar_demo', article_slug: slug });
        }
    });

    document.addEventListener('change', function (e) {
        if (consentState !== 'granted' || getAssetEnv() !== 'blog_web') return;
        var chkWrap = e.target && e.target.closest ? e.target.closest('.chk-item[data-chk]') : null;
        if (chkWrap && e.target.type === 'checkbox') {
            sendSafeEvent('lumen_blog_tool', {
                tool_action: 'chk_' + chkWrap.getAttribute('data-chk') + '_' + (e.target.checked ? 'on' : 'off'),
                article_slug: getArticleSlug()
            });
        }
    });

    document.addEventListener('toggle', function (e) {
        if (consentState !== 'granted') return;
        var details = e.target;
        if (!details || !details.classList || (!details.classList.contains('faq-item') && !details.classList.contains('doc-acc')) || !details.open) return;
        var allFaqs = Array.prototype.slice.call(document.querySelectorAll('.faq-item, .doc-acc'));
        var idx = allFaqs.indexOf(details) + 1;
        sendSafeEvent('lumen_blog_faq', {
            faq_index: 'faq_' + idx,
            article_slug: getArticleSlug()
        });
    }, true);

    document.addEventListener('DOMContentLoaded', function () {
        if (consentState !== 'granted' && consentState !== 'denied' && !document.getElementById('cookie-banner')) {
            ensureBlogCookieBanner();
        }
        var banner = document.getElementById('cookie-banner');
        var btnAccept = document.getElementById('cookie-accept');
        var btnReject = document.getElementById('cookie-reject');
        var btnOpenPrefs = document.getElementById('open-cookie-prefs');

        function showBanner() { if (banner) banner.classList.add('is-visible'); }
        function hideBanner() { if (banner) banner.classList.remove('is-visible'); }

        if (consentState !== 'granted' && consentState !== 'denied') {
            showBanner();
        }
        if (btnAccept) {
            btnAccept.addEventListener('click', function () { applyConsent('granted'); hideBanner(); });
        }
        if (btnReject) {
            btnReject.addEventListener('click', function () { applyConsent('denied'); hideBanner(); });
        }
        if (btnOpenPrefs) {
            btnOpenPrefs.addEventListener('click', showBanner);
        }
    });
})();