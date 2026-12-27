(function () {
    'use strict';

    var GA_ID = 'G-B2QMCM70LY';
    var CONSENT_KEY = 'lumen_web_cookie_consent';
    var gaLoaded = false;
    var consentState = null;

    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;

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
            gtag('event', 'lumen_cookie_consent', {
                consent_action: 'accept',
                asset_env: 'landing_web'
            });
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

        var tracked = e.target.closest('[data-track]');
        if (tracked) {
            gtag('event', 'lumen_web_cta', {
                cta_id: tracked.getAttribute('data-track'),
                asset_env: 'landing_web'
            });
            return;
        }

        var link = e.target.closest('a[href]');
        if (!link) return;
        var href = link.getAttribute('href') || '';
        if (href.indexOf('play.google.com') !== -1) {
            gtag('event', 'lumen_web_cta', { cta_id: 'outbound_play_store', asset_env: 'landing_web' });
        } else if (href.indexOf('lumen-demo') !== -1) {
            gtag('event', 'lumen_web_cta', { cta_id: 'outbound_probar_demo', asset_env: 'landing_web' });
        }
    });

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