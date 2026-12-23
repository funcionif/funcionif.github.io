window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }

gtag('js', new Date());
gtag('config', 'G-B2QMCM70LY', {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
});

document.addEventListener('click', function (e) {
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