(function () {
    'use strict';

    // Pega aqui la URL terminada en /exec que copiaste de Google Apps Script
    var SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyMzOIn-D3m9UTY8Ir6WRzmX6dWnVqS-EaX0zPnaeywMMETrBv4bGJAWCNDeyQcbIqy/exec';

    var mount = document.getElementById('lumen-blog-feedback');
    if (!mount) return;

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

    function persistState() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(saved));
        } catch (err) {}
    }

    function injectStyles() {
        if (document.getElementById('lumen-blog-fb-styles')) return;
        var st = document.createElement('style');
        st.id = 'lumen-blog-fb-styles';
        st.textContent = [
            '.lbf-card{margin:36px 0 0 0;padding:24px 26px;border-radius:20px;background:var(--surface,#F6F8FB);border:1px solid var(--line-strong,rgba(15,23,42,0.14));}',
            '.lbf-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;}',
            '.lbf-title{margin:0;font-size:0.98rem;font-weight:800;letter-spacing:-0.02em;color:var(--ink,#0B0F19);}',
            '.lbf-sub{margin:3px 0 0 0;font-size:0.80rem;color:var(--ink-2,#475569);}',
            '.lbf-votes{display:flex;flex-wrap:wrap;align-items:center;gap:8px;}',
            '.lbf-vote-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:9px 15px;border-radius:12px;border:1.5px solid var(--line-strong,rgba(15,23,42,0.16));background:var(--white,#FFFFFF);color:var(--ink,#0B0F19);font-size:0.81rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:border-color 0.16s ease,background-color 0.16s ease,color 0.16s ease;}',
            '.lbf-vote-btn:not(:disabled):hover{border-color:var(--ink,#0B0F19);}',
            '.lbf-vote-btn.is-up{border-color:#00C49F;background:#F0FAF7;color:#047857;}',
            '.lbf-vote-btn.is-down{border-color:#0033AA;background:#F2F6FC;color:#0033AA;}',
            '.lbf-vote-btn:disabled{cursor:default;opacity:0.42;}',
            '.lbf-vote-btn.is-up:disabled,.lbf-vote-btn.is-down:disabled{opacity:1;}',
            '.lbf-vote-btn svg{width:16px;height:16px;flex-shrink:0;}',
            '.lbf-form{margin-top:16px;padding-top:16px;border-top:1px solid var(--line,rgba(15,23,42,0.09));display:none;flex-direction:column;gap:10px;}',
            '.lbf-form.is-open{display:flex;}',
            '.lbf-label{font-size:0.80rem;font-weight:700;color:var(--ink,#0B0F19);}',
            '.lbf-textarea{width:100%;min-height:84px;max-height:220px;resize:vertical;padding:12px 14px;border-radius:13px;border:1.5px solid var(--line-strong,rgba(15,23,42,0.16));background:var(--white,#FFFFFF);color:var(--ink,#0B0F19);font-family:inherit;font-size:0.86rem;line-height:1.5;outline:none;}',
            '.lbf-textarea:focus{border-color:#0033AA;}',
            '.lbf-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;}',
            '.lbf-hint{font-size:0.73rem;color:var(--ink-3,#64748B);}',
            '.lbf-submit{padding:10px 18px;border-radius:12px;border:0;background:var(--ink,#0B0F19);color:var(--white,#FFFFFF);font-size:0.80rem;font-weight:800;cursor:pointer;transition:opacity 0.16s ease;}',
            '.lbf-submit:disabled{opacity:0.55;cursor:not-allowed;}',
            '.lbf-status{margin:12px 0 0 0;font-size:0.81rem;font-weight:700;color:#047857;display:none;}',
            '.lbf-status.is-visible{display:block;}',
            '.lbf-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;}',
            '@media (max-width:640px){.lbf-card{padding:18px 16px;border-radius:18px;}.lbf-top{flex-direction:column;align-items:stretch;}.lbf-votes{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);}.lbf-submit{width:100%;}}',
            '@media (max-width:375px){.lbf-vote-btn{font-size:0.75rem;padding:9px 8px;gap:5px;}}'
        ].join('');
        document.head.appendChild(st);
    }

    function sendToSheets(commentText) {
        if (!SHEETS_WEBHOOK_URL || SHEETS_WEBHOOK_URL.indexOf('https://script.google.com/') !== 0) {
            return Promise.resolve({ skipped: true });
        }
        var hpEl = document.getElementById('lbf-hp-input');
        var payload = {
            entry_id: saved.entryId,
            article: articleSlug,
            vote: saved.vote || 'none',
            comment: commentText || '',
            device: window.innerWidth <= 768 ? 'Movil (' + window.innerWidth + 'px)' : 'Escritorio (' + window.innerWidth + 'px)',
            page: window.location.pathname,
            website: hpEl ? hpEl.value : ''
        };
        return fetch(SHEETS_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload)
        });
    }

    function trackGa(voteAction) {
        if (typeof window.lumenTrackBlogEvent === 'function') {
            window.lumenTrackBlogEvent('lumen_blog_feedback', {
                feedback_vote: voteAction,
                article_slug: articleSlug
            });
        }
    }

    injectStyles();

    mount.innerHTML = [
        '<div class="lbf-card">',
        '  <div class="lbf-top">',
        '    <div>',
        '      <h3 class="lbf-title">¿Te fue útil esta guía y calculadora?</h3>',
        '      <p class="lbf-sub">Tu respuesta es anónima y nos ayuda a mejorar las herramientas del blog.</p>',
        '    </div>',
        '    <div class="lbf-votes" role="group" aria-label="Valorar utilidad del artículo">',
        '      <button type="button" class="lbf-vote-btn" data-lbf-vote="up" aria-pressed="false">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/></svg>',
        '        <span>Sí, me sirvió</span>',
        '      </button>',
        '      <button type="button" class="lbf-vote-btn" data-lbf-vote="down" aria-pressed="false">',
        '        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 14V2"/><path d="M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z"/></svg>',
        '        <span>Falta algo</span>',
        '      </button>',
        '    </div>',
        '  </div>',
        '  <form class="lbf-form" id="lbf-form" novalidate>',
        '    <label for="lbf-comment" class="lbf-label" id="lbf-prompt">¿Qué le sumarías o qué otra calculadora te gustaría ver? (opcional)</label>',
        '    <input type="text" id="lbf-hp-input" class="lbf-hp" tabindex="-1" autocomplete="off" aria-hidden="true">',
        '    <textarea id="lbf-comment" class="lbf-textarea" maxlength="800" placeholder="Escribe aquí tu opinión o sugerencia (sin incluir claves ni datos bancarios)..."></textarea>',
        '    <div class="lbf-foot">',
        '      <span class="lbf-hint">No pedimos correo ni datos personales.</span>',
        '      <button type="submit" class="lbf-submit" id="lbf-submit">Enviar opinión</button>',
        '    </div>',
        '  </form>',
        '  <p class="lbf-status" id="lbf-status" role="status" aria-live="polite"></p>',
        '</div>'
    ].join('\n');

    var btnUp = mount.querySelector('[data-lbf-vote="up"]');
    var btnDown = mount.querySelector('[data-lbf-vote="down"]');
    var formEl = document.getElementById('lbf-form');
    var promptEl = document.getElementById('lbf-prompt');
    var commentEl = document.getElementById('lbf-comment');
    var submitEl = document.getElementById('lbf-submit');
    var statusEl = document.getElementById('lbf-status');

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

    [btnUp, btnDown].forEach(function (btn) {
        btn.addEventListener('click', function () {
            if (saved.vote) return;
            var v = btn.getAttribute('data-lbf-vote');
            saved.vote = v;
            persistState();
            renderVoteUI();
            trackGa(v);
            sendToSheets('').catch(function () {});
        });
    });

    formEl.addEventListener('submit', function (e) {
        e.preventDefault();
        var text = String(commentEl.value || '').trim();
        if (!text) {
            commentEl.focus();
            return;
        }
        submitEl.disabled = true;
        submitEl.textContent = 'Enviando...';

        sendToSheets(text)
            .catch(function () {})
            .finally(function () {
                saved.commented = true;
                persistState();
                trackGa('comment_sent');
                commentEl.value = '';
                submitEl.disabled = false;
                submitEl.textContent = 'Enviar opinión';
                renderVoteUI();
            });
    });

    renderVoteUI();
})();