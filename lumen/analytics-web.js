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
        return p.indexOf('/blog/') !== -1 ? 'blog_web' : 'landing_web';
    }

    function getArticleSlug() {
        var el = document.getElementById('lumen-blog-feedback');
        if (el && el.getAttribute('data-article')) {
            return el.getAttribute('data-article');
        }
        var p = (window.location && window.location.pathname) ? window.location.pathname : '';
        var parts = p.split('/').filter(Boolean);
        var bIdx = parts.indexOf('blog');
        if (bIdx !== -1 && parts[bIdx + 1]) return parts[bIdx + 1];
        return bIdx !== -1 ? 'blog_home' : 'landing';
    }

    function readConsent() {
        try {
            return localStorage.getItem(CONSENT_KEY);
        } catch (err) {
            return null;
        }
    }

    function saveConsent(val) {
        try {
            localStorage.setItem(CONSENT_KEY, val);
        } catch (err) {}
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
            Object.keys(params).forEach(function (k) {
                payload[k] = params[k];
            });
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
            var toolBtn = e.target.closest('[data-mode], [data-rate], [data-comp-rate], [data-uvt-year], [data-btype], [data-rule], #gmf-copy, #bud-copy, #gmf-clear, #ref-copy, #ref-clear, #ref-opt-aux, #ref-opt-ffmm');
            if (toolBtn) {
                var action = toolBtn.id ||
                    (toolBtn.hasAttribute('data-mode') ? 'mode_' + toolBtn.getAttribute('data-mode') :
                    toolBtn.hasAttribute('data-rate') ? 'rate_' + toolBtn.getAttribute('data-rate') :
                    toolBtn.hasAttribute('data-comp-rate') ? 'comp_rate_' + toolBtn.getAttribute('data-comp-rate') :
                    toolBtn.hasAttribute('data-uvt-year') ? 'uvt_' + toolBtn.getAttribute('data-uvt-year') :
                    toolBtn.hasAttribute('data-btype') ? 'btype_' + toolBtn.getAttribute('data-btype') :
                    toolBtn.hasAttribute('data-rule') ? 'rule_' + toolBtn.getAttribute('data-rule') : 'tool_click');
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

    document.addEventListener('toggle', function (e) {
        if (consentState !== 'granted') return;
        var details = e.target;
        if (!details || !details.classList || !details.classList.contains('faq-item') || !details.open) return;
        var allFaqs = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
        var idx = allFaqs.indexOf(details) + 1;
        sendSafeEvent('lumen_blog_faq', {
            faq_index: 'faq_' + idx,
            article_slug: getArticleSlug()
        });
    }, true);

    document.addEventListener('DOMContentLoaded', function () {
        var banner = document.getElementById('cookie-banner');
        var btnAccept = document.getElementById('cookie-accept');
        var btnReject = document.getElementById('cookie-reject');
        var btnOpenPrefs = document.getElementById('open-cookie-prefs');

        function showBanner() {
            if (banner) banner.classList.add('is-visible');
        }

        function hideBanner() {
            if (banner) banner.classList.remove('is-visible');
        }

        if (consentState !== 'granted' && consentState !== 'denied') {
            showBanner();
        }

        if (btnAccept) {
            btnAccept.addEventListener('click', function () {
                applyConsent('granted');
                hideBanner();
            });
        }

        if (btnReject) {
            btnReject.addEventListener('click', function () {
                applyConsent('denied');
                hideBanner();
            });
        }

        if (btnOpenPrefs) {
            btnOpenPrefs.addEventListener('click', function () {
                showBanner();
            });
        }
    });
})();