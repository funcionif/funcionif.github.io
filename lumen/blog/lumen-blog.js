(function () {
    'use strict';

    var SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyMzOIn-D3m9UTY8Ir6WRzmX6dWnVqS-EaX0zPnaeywMMETrBv4bGJAWCNDeyQcbIqy/exec';

    var SHOW_DISLIKE_COUNT = false;
    var MIN_VOTES_TO_SHOW = 1;
    var SHOW_ZERO_HINT_ON_INDEX = true;
    var COUNTS_CACHE_KEY = 'lumen_blog_counts_cache_v2';

    var mount = document.getElementById('lumen-blog-feedback');
    var indexCards = document.querySelectorAll('.featured-card[href]');
    if (!mount && !indexCards.length) return;

    function injectSharedStyles() {
        if (document.getElementById('lumen-blog-fb-styles')) return;
        var st = document.createElement('style');
        st.id = 'lumen-blog-fb-styles';
        st.textContent = [
            '.lbf-box{margin:34px 0 0 0;padding:20px 22px;border-radius:20px;background:var(--surface,#F6F8FB);border:1px solid var(--line-strong,rgba(15,23,42,0.14));}',
            '.lbf-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;}',
            '.lbf-copy strong{display:block;font-size:0.95rem;font-weight:800;color:var(--ink,#0B0F19);margin-bottom:2px;}',
            '.lbf-copy span{display:block;font-size:0.79rem;color:var(--ink-2,#475569);}',
            '.lbf-votes{display:flex;flex-wrap:wrap;gap:8px;}',
            '.lbf-vote-btn{display:inline-flex;align-items:center;gap:7px;padding:9px 15px;border-radius:999px;border:1.5px solid var(--line-strong,rgba(15,23,42,0.16));background:#FFFFFF;color:var(--ink,#0B0F19);font-family:inherit;font-size:0.80rem;font-weight:700;cursor:pointer;transition:border-color .16s ease,background-color .16s ease,color .16s ease,opacity .16s ease;}',
            '.lbf-vote-btn:not(:disabled):hover{border-color:var(--ink,#0B0F19);}',
            '.lbf-vote-btn.is-up{border-color:#00C49F;background:#F0FAF7;color:#047857;}',
            '.lbf-vote-btn.is-down{border-color:#0033AA;background:#F2F6FC;color:#0033AA;}',
            '.lbf-vote-btn:disabled{cursor:default;opacity:0.45;}',
            '.lbf-vote-btn.is-up:disabled,.lbf-vote-btn.is-down:disabled{opacity:1;}',
            '.lbf-count-num{font-variant-numeric:tabular-nums;font-weight:800;padding-left:6px;margin-left:1px;border-left:1px solid rgba(15,23,42,0.15);font-size:0.76rem;color:inherit;}',
            '.lbf-count-num:empty{display:none;}',
            '.lbf-form{display:none;margin-top:14px;padding-top:14px;border-top:1px solid var(--line,rgba(15,23,42,0.09));}',
            '.lbf-form.is-open{display:block;}',
            '.lbf-label{display:block;font-size:0.79rem;font-weight:700;color:var(--ink,#0B0F19);margin-bottom:8px;}',
            '.lbf-textarea{width:100%;min-height:76px;resize:vertical;padding:11px 13px;border-radius:13px;border:1px solid var(--line-strong,rgba(15,23,42,0.18));background:#FFFFFF;color:var(--ink,#0B0F19);font-family:inherit;font-size:0.84rem;line-height:1.5;outline:none;}',
            '.lbf-textarea:focus{border-color:#00C49F;}',
            '.lbf-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;}',
            '.lbf-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;}',
            '.lbf-actions small{font-size:0.73rem;color:var(--ink-3,#64748B);}',
            '.lbf-send-btn{padding:9px 18px;border-radius:999px;border:0;background:var(--ink,#0B0F19);color:#FFFFFF;font-family:inherit;font-size:0.79rem;font-weight:800;cursor:pointer;}',
            '.lbf-send-btn:disabled{opacity:0.55;cursor:default;}',
            '.lbf-status{display:none;margin-top:10px;font-size:0.80rem;font-weight:700;color:#047857;}',
            '.lbf-status.is-visible{display:block;}',
            '.lbf-preview-col{display:flex;flex-direction:column;gap:9px;min-width:0;align-self:center;width:100%;}',
            '.lbf-card-stats{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 4px;font-size:0.74rem;font-weight:600;color:var(--ink-3,#64748B);font-variant-numeric:tabular-nums;min-height:18px;}',
            '.lbf-card-stats.is-hidden{display:none;}',
            '.lbf-stat-main{display:inline-flex;align-items:center;gap:6px;color:var(--ink-2,#475569);font-weight:700;}',
            '.lbf-stat-main svg{color:#009B7D;flex-shrink:0;}',
            '.lbf-stat-main.is-neutral{color:var(--ink-3,#64748B);font-weight:600;}',
            '.lbf-stat-main.is-neutral svg{color:var(--ink-3,#64748B);}',
            '.lbf-stat-extra{display:inline-flex;align-items:center;gap:5px;color:var(--ink-3,#64748B);font-weight:700;font-size:0.72rem;white-space:nowrap;}',
            '@media(max-width:600px){.lbf-box{padding:16px;}.lbf-votes{width:100%;}.lbf-vote-btn{flex:1 1 calc(50% - 4px);justify-content:center;}}'
        ].join('');
        document.head.appendChild(st);
    }

    function readCountsCache() {
        try {
            var raw = localStorage.getItem(COUNTS_CACHE_KEY);
            if (!raw) return null;
            var parsed = JSON.parse(raw);
            if (!parsed || typeof parsed.counts !== 'object') return null;
            return parsed;
        } catch (err) {
            return null;
        }
    }

    function writeCountsCache(countsMap) {
        try {
            localStorage.setItem(COUNTS_CACHE_KEY, JSON.stringify({
                at: Date.now(),
                counts: countsMap || {}
            }));
        } catch (err) {}
    }

    function bumpCachedCount(slug, voteDir) {
        var cached = readCountsCache();
        var map = (cached && cached.counts) ? cached.counts : {};
        if (!map[slug]) map[slug] = { up: 0, down: 0 };
        if (voteDir === 'up') map[slug].up = (Number(map[slug].up) || 0) + 1;
        if (voteDir === 'down') map[slug].down = (Number(map[slug].down) || 0) + 1;
        writeCountsCache(map);
        return map;
    }

    function fetchCountsViaJsonp(onDone) {
        if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.indexOf('https://script.google.com/') !== 0) return;
        var cbName = '__lumenBlogCb_' + Date.now() + Math.floor(Math.random() * 1000);
        var scriptEl = document.createElement('script');
        var timer = setTimeout(cleanup, 8000);

        function cleanup() {
            clearTimeout(timer);
            try { delete window[cbName]; } catch (_) { window[cbName] = undefined; }
            if (scriptEl && scriptEl.parentNode) scriptEl.parentNode.removeChild(scriptEl);
        }

        window[cbName] = function (res) {
            cleanup();
            if (res && res.ok && res.counts && typeof res.counts === 'object') {
                writeCountsCache(res.counts);
                onDone(res.counts, false);
            }
        };

        var sep = SHEETS_WEBHOOK_URL.indexOf('?') === -1 ? '?' : '&';
        scriptEl.src = SHEETS_WEBHOOK_URL + sep + 'action=counts&callback=' + cbName + '&_t=' + Date.now();
        scriptEl.async = true;
        scriptEl.onerror = cleanup;
        document.head.appendChild(scriptEl);
    }

    function fetchLiveCounts(onDone) {
        var cached = readCountsCache();
        if (cached && cached.counts) {
            onDone(cached.counts, true);
        }
        if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.indexOf('https://script.google.com/') !== 0) {
            return;
        }
        var sep = SHEETS_WEBHOOK_URL.indexOf('?') === -1 ? '?' : '&';
        var url = SHEETS_WEBHOOK_URL + sep + 'action=counts&_t=' + Date.now();
        fetch(url, { method: 'GET', cache: 'no-store' })
            .then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            })
            .then(function (res) {
                if (res && res.ok && res.counts && typeof res.counts === 'object') {
                    writeCountsCache(res.counts);
                    onDone(res.counts, false);
                }
            })
            .catch(function () {
                fetchCountsViaJsonp(onDone);
            });
    }

    function extractSlugFromHref(href) {
        var clean = String(href || '').split('#')[0].split('?')[0].replace(/index\.html$/i, '').replace(/\/+$/, '');
        var parts = clean.split('/').filter(Boolean);
        for (var i = parts.length - 1; i >= 0; i--) {
            if (parts[i] !== '.' && parts[i] !== '..' && parts[i] !== 'blog' && parts[i] !== 'lumen') {
                return parts[i];
            }
        }
        return '';
    }

    function formatReadersUseful(upCount) {
        if (upCount === 1) return 'A 1 lector le sirvió esta guía';
        return 'A ' + upCount.toLocaleString('es-CO') + ' lectores les sirvió';
    }

    function initIndexCards() {
        if (!indexCards.length) return [];
        var cardRegistry = [];
        var thumbUpSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>';
        var thumbDownSvg = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>';

        indexCards.forEach(function (card) {
            var slug = card.getAttribute('data-article') || extractSlugFromHref(card.getAttribute('href'));
            var preview = card.querySelector('.featured-preview');
            if (!slug || !preview) return;

            var col = preview.parentElement;
            if (!col || !col.classList.contains('lbf-preview-col')) {
                col = document.createElement('div');
                col.className = 'lbf-preview-col';
                preview.parentNode.insertBefore(col, preview);
                col.appendChild(preview);
            }

            var statsEl = col.querySelector('.lbf-card-stats');
            if (!statsEl) {
                statsEl = document.createElement('div');
                statsEl.className = 'lbf-card-stats' + (SHOW_ZERO_HINT_ON_INDEX ? '' : ' is-hidden');
                if (SHOW_ZERO_HINT_ON_INDEX) {
                    statsEl.innerHTML = '<span class="lbf-stat-main is-neutral">' + thumbUpSvg + '<span>Califica esta guía al final del artículo</span></span><span class="lbf-stat-extra"></span>';
                }
                col.appendChild(statsEl);
            }

            cardRegistry.push({ slug: slug, el: statsEl, upSvg: thumbUpSvg, downSvg: thumbDownSvg });
        });

        return cardRegistry;
    }

    function renderIndexCardsCounts(cardRegistry, countsMap) {
        if (!cardRegistry.length || !countsMap) return;
        cardRegistry.forEach(function (item) {
            var c = countsMap[item.slug] || { up: 0, down: 0 };
            var up = Math.max(0, Number(c.up) || 0);
            var down = Math.max(0, Number(c.down) || 0);
            var total = up + down;

            if (up >= MIN_VOTES_TO_SHOW) {
                var extraHtml = '';
                if (SHOW_DISLIKE_COUNT && down > 0) {
                    extraHtml = item.downSvg + '<span>' + down.toLocaleString('es-CO') + '</span>';
                } else if (total >= 5) {
                    var pct = Math.round((up / total) * 100);
                    extraHtml = pct + '% útil';
                }
                item.el.classList.remove('is-hidden');
                item.el.innerHTML =
                    '<span class="lbf-stat-main">' + item.upSvg + '<span>' + formatReadersUseful(up) + '</span></span>' +
                    '<span class="lbf-stat-extra">' + extraHtml + '</span>';
            } else if (SHOW_DISLIKE_COUNT && down >= MIN_VOTES_TO_SHOW) {
                item.el.classList.remove('is-hidden');
                item.el.innerHTML =
                    '<span class="lbf-stat-main is-neutral">' + item.upSvg + '<span>0 votos útiles aún</span></span>' +
                    '<span class="lbf-stat-extra">' + item.downSvg + '<span>' + down.toLocaleString('es-CO') + '</span></span>';
            } else if (SHOW_ZERO_HINT_ON_INDEX) {
                item.el.classList.remove('is-hidden');
                item.el.innerHTML =
                    '<span class="lbf-stat-main is-neutral">' + item.upSvg + '<span>Califica esta guía al final del artículo</span></span>' +
                    '<span class="lbf-stat-extra"></span>';
            } else {
                item.el.classList.add('is-hidden');
            }
        });
    }

    injectSharedStyles();
    var registeredCards = initIndexCards();

    window.addEventListener('storage', function (ev) {
        if (ev && ev.key === COUNTS_CACHE_KEY && ev.newValue) {
            try {
                var parsed = JSON.parse(ev.newValue);
                if (parsed && parsed.counts) {
                    renderIndexCardsCounts(registeredCards, parsed.counts);
                }
            } catch (_) {}
        }
    });

    if (!mount) {
        fetchLiveCounts(function (countsMap) {
            renderIndexCardsCounts(registeredCards, countsMap);
        });
        return;
    }

    var articleSlug = mount.getAttribute('data-article') || 'articulo-blog';
    var storageKey = 'lumen_blog_fb_' + articleSlug;
    var entryId = 'fb_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);

    var saved = { vote: '', commented: false, entryId: entryId };
    try {
        var raw = localStorage.getItem(storageKey);
        if (raw) {
            var parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                saved.vote = parsed.vote || '';
                saved.commented = Boolean(parsed.commented);
                saved.entryId = parsed.entryId || entryId;
            }
        }
    } catch (err) {}

    var liveArticleCounts = { up: 0, down: 0 };

    function persistState() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(saved));
        } catch (err) {}
    }

    mount.innerHTML =
        '<section class="lbf-box" aria-label="Utilidad del artículo">' +
            '<div class="lbf-row">' +
                '<div class="lbf-copy">' +
                    '<strong>¿Te fue útil esta guía y calculadora?</strong>' +
                    '<span id="lbf-subcopy">Tu respuesta es anónima y nos ayuda a mejorar las herramientas del blog.</span>' +
                '</div>' +
                '<div class="lbf-votes">' +
                    '<button type="button" class="lbf-vote-btn" data-lbf-vote="up" aria-pressed="false">' +
                        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>' +
                        '<span>Sí, me sirvió</span>' +
                        '<span class="lbf-count-num" id="lbf-up-count"></span>' +
                    '</button>' +
                    '<button type="button" class="lbf-vote-btn" data-lbf-vote="down" aria-pressed="false">' +
                        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>' +
                        '<span>Falta algo</span>' +
                        '<span class="lbf-count-num" id="lbf-down-count"></span>' +
                    '</button>' +
                '</div>' +
            '</div>' +
            '<form class="lbf-form" id="lbf-form" novalidate>' +
                '<label class="lbf-label" for="lbf-comment" id="lbf-prompt">Déjanos una sugerencia opcional:</label>' +
                '<input type="text" name="website" id="lbf-hp" class="lbf-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
                '<textarea class="lbf-textarea" id="lbf-comment" maxlength="600" placeholder="Escribe aquí tu comentario o qué cálculo te gustaría que agregáramos..."></textarea>' +
                '<div class="lbf-actions">' +
                    '<small>No pedimos correo ni datos personales.</small>' +
                    '<button type="submit" class="lbf-send-btn" id="lbf-submit">Enviar opinión</button>' +
                '</div>' +
            '</form>' +
            '<p class="lbf-status" id="lbf-status" role="status" aria-live="polite"></p>' +
        '</section>';

    var btnUp = mount.querySelector('[data-lbf-vote="up"]');
    var btnDown = mount.querySelector('[data-lbf-vote="down"]');
    var upCountEl = document.getElementById('lbf-up-count');
    var downCountEl = document.getElementById('lbf-down-count');
    var subcopyEl = document.getElementById('lbf-subcopy');
    var formEl = document.getElementById('lbf-form');
    var promptEl = document.getElementById('lbf-prompt');
    var commentEl = document.getElementById('lbf-comment');
    var hpEl = document.getElementById('lbf-hp');
    var submitEl = document.getElementById('lbf-submit');
    var statusEl = document.getElementById('lbf-status');

    function renderCountsUI() {
        var up = Math.max(0, Number(liveArticleCounts.up) || 0);
        var down = Math.max(0, Number(liveArticleCounts.down) || 0);

        upCountEl.textContent = up >= MIN_VOTES_TO_SHOW ? up.toLocaleString('es-CO') : '';
        downCountEl.textContent = (SHOW_DISLIKE_COUNT && down >= MIN_VOTES_TO_SHOW) ? down.toLocaleString('es-CO') : '';

        if (up >= MIN_VOTES_TO_SHOW) {
            subcopyEl.textContent = formatReadersUseful(up) + ' · Respuesta anónima.';
        } else {
            subcopyEl.textContent = 'Tu respuesta es anónima y nos ayuda a mejorar las herramientas del blog.';
        }
    }

    function renderVoteUI() {
        var isUp = saved.vote === 'up';
        var isDown = saved.vote === 'down';
        var hasVoted = Boolean(saved.vote);

        btnUp.classList.toggle('is-up', isUp);
        btnUp.setAttribute('aria-pressed', isUp ? 'true' : 'false');
        btnUp.disabled = hasVoted;

        btnDown.classList.toggle('is-down', isDown);
        btnDown.setAttribute('aria-pressed', isDown ? 'true' : 'false');
        btnDown.disabled = hasVoted;

        if (saved.commented) {
            formEl.classList.remove('is-open');
            statusEl.textContent = 'Gracias por tu opinión. La leemos directamente para mejorar el blog.';
            statusEl.classList.add('is-visible');
        } else if (hasVoted) {
            promptEl.textContent = isDown
                ? '¿Qué faltó o qué podríamos explicar mejor? (opcional)'
                : '¡Gracias! Si quieres, déjanos una sugerencia o qué otra calculadora te serviría (opcional):';
            formEl.classList.add('is-open');
        }
    }

    function trackGa(actionLabel) {
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'lumen_blog_feedback', {
                article_slug: articleSlug,
                feedback_vote: actionLabel,
                asset_env: 'blog_web'
            });
        }
    }

    function detectDeviceLabel() {
        var w = window.innerWidth || 0;
        var kind = w <= 680 ? 'Movil' : (w <= 1024 ? 'Tablet' : 'Escritorio');
        return kind + ' (' + w + 'px)';
    }

    function sendToSheets(commentText) {
        if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.indexOf('https://script.google.com/') !== 0) {
            return Promise.resolve();
        }
        var payload = {
            article: articleSlug,
            vote: saved.vote,
            comment: String(commentText || '').trim(),
            device: detectDeviceLabel(),
            page: window.location.pathname || '',
            entryId: saved.entryId,
            website: hpEl ? hpEl.value : ''
        };
        return fetch(SHEETS_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload)
        });
    }

    [btnUp, btnDown].forEach(function (btn) {
        btn.addEventListener('click', function () {
            if (saved.vote) return;
            var v = btn.getAttribute('data-lbf-vote');
            saved.vote = v;
            persistState();

            if (v === 'up') liveArticleCounts.up = (Number(liveArticleCounts.up) || 0) + 1;
            if (v === 'down') liveArticleCounts.down = (Number(liveArticleCounts.down) || 0) + 1;
            var updatedMap = bumpCachedCount(articleSlug, v);

            renderCountsUI();
            renderVoteUI();
            renderIndexCardsCounts(registeredCards, updatedMap);
            trackGa(v);
            sendToSheets('').catch(function () {});
        });
    });

    formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        if (saved.commented) return;
        var txt = String(commentEl.value || '').trim();
        if (!txt) {
            commentEl.focus();
            return;
        }
        submitEl.disabled = true;
        submitEl.textContent = 'Enviando...';
        sendToSheets(txt)
            .catch(function () {})
            .finally(function () {
                saved.commented = true;
                persistState();
                trackGa('comment_sent');
                submitEl.disabled = false;
                submitEl.textContent = 'Enviar opinión';
                renderVoteUI();
            });
    });

    renderVoteUI();
    renderCountsUI();

    fetchLiveCounts(function (countsMap) {
        if (countsMap && countsMap[articleSlug]) {
            var remote = countsMap[articleSlug];
            liveArticleCounts.up = Math.max(Number(liveArticleCounts.up) || 0, Number(remote.up) || 0);
            liveArticleCounts.down = Math.max(Number(liveArticleCounts.down) || 0, Number(remote.down) || 0);
            renderCountsUI();
        }
        renderIndexCardsCounts(registeredCards, countsMap);
    });
})();