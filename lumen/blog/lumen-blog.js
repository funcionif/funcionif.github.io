(function () {
    'use strict';

    var SHEETS_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyMzOIn-D3m9UTY8Ir6WRzmX6dWnVqS-EaX0zPnaeywMMETrBv4bGJAWCNDeyQcbIqy/exec';

    var SHOW_DISLIKE_COUNT = false;
    var MIN_VOTES_TO_SHOW = 1;
    var SHOW_ZERO_HINT_ON_INDEX = true;
    var COUNTS_CACHE_KEY = 'lumen_blog_counts_cache_v3';

    var mount = document.getElementById('lumen-blog-feedback');
    var proseEl = document.querySelector('article.prose');
    var indexCards = document.querySelectorAll('.featured-card');
    var segGroups = document.querySelectorAll('.seg-group, .segmented-control');

    if (!mount && !proseEl && !indexCards.length && !segGroups.length) return;

    function injectSharedStyles() {
        if (document.getElementById('lumen-blog-fb-styles')) return;
        var st = document.createElement('style');
        st.id = 'lumen-blog-fb-styles';
        st.textContent = [
            'article.prose h2[id]{scroll-margin-top:84px;}',

            /* === ANIMACION NATIVA LUMEN: GLIDER ELASTICO + MORPH DIRECCIONAL === */
            '.seg-group.has-lumen-glider,.segmented-control.has-lumen-glider{position:relative!important;isolation:isolate;}',
            '.seg-group.has-lumen-glider>.seg-btn,.segmented-control.has-lumen-glider>.segmented-btn{position:relative;z-index:2;background:transparent!important;background-color:transparent!important;border-color:transparent!important;box-shadow:none!important;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:700!important;transform:none!important;transition:color 180ms ease!important;}',
            '.seg-group.has-lumen-glider>.seg-btn.is-active,.segmented-control.has-lumen-glider>.segmented-btn.active{color:var(--ink,#0B0F19);font-weight:700!important;}',
            '.lumen-seg-glider{position:absolute;top:0;left:0;z-index:1;border-radius:11px;background-color:#FFFFFF;border:1.5px solid var(--mint,#00C49F);box-shadow:0 2px 8px rgba(15,23,42,0.07);pointer-events:none;will-change:transform,width;transition:transform 230ms cubic-bezier(0.22,1,0.36,1),width 230ms cubic-bezier(0.22,1,0.36,1);}',
            '.lumen-seg-glider.no-trans{transition:none!important;}',
            '@media(prefers-reduced-motion:reduce){.lumen-seg-glider{transition:none!important;}}',

            /* === BARRA COMPARTIR (ESTETICA BENTO MATE LUMEN) === */
            '.lbs-share{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;padding:12px 16px;margin:0 0 16px 0;border-radius:16px;background:#FFFFFF;border:1px solid var(--line,rgba(15,23,42,0.09));}',
            '.lbs-share.is-bottom{margin:30px 0 0 0;background:var(--surface,#F6F8FB);border-color:var(--line-strong,rgba(15,23,42,0.14));}',
            '.lbs-share-head{display:inline-flex;align-items:center;gap:8px;color:var(--ink-2,#475569);font-size:0.72rem;font-weight:800;letter-spacing:0.07em;text-transform:uppercase;}',
            '.lbs-share-head svg{color:#009B7D;flex-shrink:0;}',
            '.lbs-share-list{display:flex;flex-wrap:wrap;align-items:center;gap:7px;}',
            '.lbs-btn{width:36px;height:36px;border-radius:11px;border:1px solid var(--line-strong,rgba(15,23,42,0.13));background:var(--surface,#F6F8FB);color:var(--ink,#0B0F19);display:inline-flex;align-items:center;justify-content:center;text-decoration:none;cursor:pointer;padding:0;flex-shrink:0;transition:transform .16s ease,border-color .16s ease,background-color .16s ease,color .16s ease;}',
            '.lbs-share.is-bottom .lbs-btn{background:#FFFFFF;}',
            '.lbs-btn:hover{transform:translateY(-1px);border-color:var(--sapphire,#0033AA);background:#F2F6FC;color:var(--sapphire,#0033AA);}',
            '.lbs-btn.is-wa:hover{border-color:#00C49F;background:#F0FAF7;color:#047857;}',
            '.lbs-copy-link{height:36px;padding:0 13px;border-radius:11px;border:1px solid var(--line-strong,rgba(15,23,42,0.15));background:var(--ink,#0B0F19);color:#FFFFFF;display:inline-flex;align-items:center;gap:7px;font-family:inherit;font-size:0.76rem;font-weight:700;cursor:pointer;white-space:nowrap;transition:background-color .16s ease,border-color .16s ease,color .16s ease,transform .16s ease;}',
            '.lbs-copy-link:hover{background:var(--sapphire,#0033AA);border-color:var(--sapphire,#0033AA);transform:translateY(-1px);}',
            '.lbs-copy-link.is-copied{background:#F0FAF7;border-color:#00C49F;color:#047857;}',

            /* === MAPA DE CONTENIDO BENTO EDITORIAL LUMEN === */
            '.lbtoc-card{margin:0 0 34px 0;padding:16px 18px 18px 18px;border-radius:22px;background:var(--surface,#F6F8FB);border:1px solid var(--line-strong,rgba(15,23,42,0.12));}',
            '.lbtoc-card.is-collapsed{padding-bottom:16px;}',
            '.lbtoc-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;}',
            '.lbtoc-title-group{display:inline-flex;align-items:center;gap:9px;min-width:0;flex-wrap:wrap;}',
            '.lbtoc-mark{width:28px;height:28px;border-radius:9px;background:#FFFFFF;border:1px solid rgba(15,23,42,0.09);color:var(--sapphire,#0033AA);display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;}',
            '.lbtoc-eyebrow{font-size:0.73rem;font-weight:800;letter-spacing:0.07em;text-transform:uppercase;color:var(--ink,#0B0F19);}',
            '.lbtoc-count{padding:3px 9px;border-radius:999px;background:#FFFFFF;border:1px solid rgba(15,23,42,0.08);font-size:0.69rem;font-weight:700;color:var(--ink-3,#64748B);font-variant-numeric:tabular-nums;}',
            '.lbtoc-toggle{border:1px solid rgba(15,23,42,0.10);background:#FFFFFF;color:var(--ink-2,#475569);border-radius:999px;padding:5px 11px;font-family:inherit;font-size:0.72rem;font-weight:700;display:inline-flex;align-items:center;gap:5px;cursor:pointer;flex-shrink:0;transition:border-color .15s ease,color .15s ease;}',
            '.lbtoc-toggle:hover{border-color:var(--ink,#0B0F19);color:var(--ink,#0B0F19);}',
            '.lbtoc-toggle-ico{transition:transform .2s ease;}',
            '.lbtoc-card.is-collapsed .lbtoc-toggle-ico{transform:rotate(-90deg);}',
            '.lbtoc-body{margin-top:14px;}',
            '.lbtoc-card.is-collapsed .lbtoc-body{display:none;}',
            '.lbtoc-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;}',
            '.lbtoc-item{margin:0;padding:0;min-width:0;}',
            '.lbtoc-link{height:100%;display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:11px;padding:11px 13px;border-radius:14px;background:#FFFFFF;border:1px solid rgba(15,23,42,0.08);text-decoration:none;transition:border-color .16s ease,transform .16s ease;}',
            '.lbtoc-num{min-width:30px;height:25px;padding:0 6px;border-radius:8px;background:#F0FAF7;border:1px solid rgba(0,196,159,0.25);color:#047857;font-size:0.71rem;font-weight:800;font-variant-numeric:tabular-nums;display:inline-flex;align-items:center;justify-content:center;transition:background-color .16s ease,border-color .16s ease,color .16s ease;}',
            '.lbtoc-text{font-size:0.83rem;font-weight:700;color:var(--ink,#0B0F19);line-height:1.34;min-width:0;}',
            '.lbtoc-arrow{color:#94A3B8;flex-shrink:0;transition:transform .16s ease,color .16s ease;}',
            '.lbtoc-link:hover{border-color:rgba(0,51,170,0.30);transform:translateY(-1px);}',
            '.lbtoc-link:hover .lbtoc-num{background:var(--sapphire,#0033AA);border-color:var(--sapphire,#0033AA);color:#FFFFFF;}',
            '.lbtoc-link:hover .lbtoc-arrow{color:var(--sapphire,#0033AA);transform:translate(2px,2px);}',

            /* === CAJA DE UTILIDAD Y CONTEO EN PORTADA === */
            '.lbf-box{margin:16px 0 0 0;padding:20px 22px;border-radius:20px;background:var(--surface,#F6F8FB);border:1px solid var(--line-strong,rgba(15,23,42,0.14));}',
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
            '.lbf-preview-col{display:flex;flex-direction:column;gap:10px;min-width:0;align-self:center;width:100%;}',
            '.lbf-card-stats{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 6px 0 6px;font-size:0.75rem;font-weight:600;color:var(--ink-3,#64748B);font-variant-numeric:tabular-nums;min-height:18px;}',
            '.lbf-card-stats.is-hidden{display:none;}',
            '.lbf-stat-main{display:inline-flex;align-items:center;gap:6px;color:var(--ink-2,#475569);font-weight:700;}',
            '.lbf-stat-main svg{color:#009B7D;flex-shrink:0;}',
            '.lbf-stat-main.is-neutral{color:var(--ink-3,#64748B);font-weight:600;}',
            '.lbf-stat-main.is-neutral svg{color:var(--ink-3,#64748B);}',
            '.lbf-stat-extra{display:inline-flex;align-items:center;gap:5px;color:#047857;font-weight:800;font-size:0.73rem;white-space:nowrap;}',

            '@media(max-width:720px){.lbtoc-grid{grid-template-columns:minmax(0,1fr);gap:8px;}}',
            '@media(max-width:600px){',
            '.lbf-box{padding:16px;}',
            '.lbf-votes{width:100%;}',
            '.lbf-vote-btn{flex:1 1 calc(50% - 4px);justify-content:center;}',
            '.lbtoc-card{padding:14px;}',
            '.lbtoc-count{display:none;}',
            '.lbtoc-link{padding:10px 12px;gap:10px;}',
            '.lbtoc-text{font-size:0.82rem;}',
            '.lbs-share{padding:12px 14px;flex-direction:column;align-items:flex-start;gap:9px;}',
            '.lbs-share-list{width:100%;gap:6px;}',
            '.lbs-btn{width:35px;height:35px;}',
            '.lbs-copy-link{height:35px;padding:0 12px;font-size:0.74rem;margin-left:auto;}',
            '}'
        ].join('');
        document.head.appendChild(st);
    }

    function initLumenSegmentedGliders() {
        var groups = Array.prototype.slice.call(document.querySelectorAll('.seg-group, .segmented-control'));
        if (!groups.length) return;

        var syncFns = [];

        groups.forEach(function (group) {
            var btns = Array.prototype.slice.call(group.querySelectorAll('.seg-btn, .segmented-btn'));
            if (btns.length < 2) return;

            group.classList.add('has-lumen-glider');
            var glider = group.querySelector('.lumen-seg-glider');
            if (!glider) {
                glider = document.createElement('span');
                glider.className = 'lumen-seg-glider no-trans';
                glider.setAttribute('aria-hidden', 'true');
                group.insertBefore(glider, group.firstChild);
            }

            var lastGroupWidth = group.offsetWidth;

            function getActiveIndex() {
                for (var i = 0; i < btns.length; i++) {
                    if (btns[i].classList.contains('is-active') || btns[i].classList.contains('active')) {
                        return i;
                    }
                }
                return 0;
            }

            function syncGlider(instant) {
                var idx = getActiveIndex();
                var target = btns[idx];
                if (!target) return;
                var w = target.offsetWidth;
                var h = target.offsetHeight;
                if (!w || !h) return;

                if (instant) {
                    glider.classList.add('no-trans');
                }
                glider.style.width = w + 'px';
                glider.style.height = h + 'px';
                glider.style.transform = 'translate3d(' + target.offsetLeft + 'px,' + target.offsetTop + 'px,0)';
                if (instant) {
                    void glider.offsetWidth;
                    glider.classList.remove('no-trans');
                }
            }

            syncGlider(true);
            syncFns.push(function () {
                lastGroupWidth = group.offsetWidth;
                syncGlider(true);
            });

            group.addEventListener('click', function (ev) {
                var clicked = ev.target.closest('.seg-btn, .segmented-btn');
                if (!clicked || !group.contains(clicked)) return;
                requestAnimationFrame(function () {
                    syncGlider(false);
                });
            });

            if (typeof ResizeObserver === 'function') {
                var ro = new ResizeObserver(function () {
                    var currentW = group.offsetWidth;
                    if (currentW && currentW !== lastGroupWidth) {
                        lastGroupWidth = currentW;
                        syncGlider(true);
                    }
                });
                ro.observe(group);
            }
        });

        window.addEventListener('resize', function () {
            syncFns.forEach(function (fn) { fn(); });
        });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                syncFns.forEach(function (fn) { fn(); });
            }).catch(function () {});
        }
    }

    function slugifyHeading(text) {
        var s = String(text || '').replace(/^\s*\d+[\.\x29]\s*/, '').trim().toLowerCase();
        if (typeof s.normalize === 'function') {
            s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        }
        s = s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        return s || 'seccion';
    }

    function cleanHeadingLabel(text) {
        return String(text || '').replace(/\s+/g, ' ').replace(/^\s*\d+[\.\x29]\s*/, '').trim();
    }

    function padTwo(n) {
        return n < 10 ? ('0' + n) : String(n);
    }

    function getCanonicalShareUrl() {
        var canon = document.querySelector('link[rel="canonical"]');
        var canonHref = canon ? String(canon.getAttribute('href') || '').trim() : '';
        var loc = window.location;
        if (loc && loc.protocol === 'https:' && /funcionif\.co$/i.test(loc.hostname || '')) {
            return loc.origin + loc.pathname;
        }
        if (canonHref && /^https?:\/\//i.test(canonHref)) {
            return canonHref;
        }
        return loc ? String(loc.href || '').split('#')[0] : '';
    }

    function getShareTitle() {
        var h1 = document.querySelector('.article-hero h1, h1');
        if (h1 && h1.textContent) return h1.textContent.replace(/\s+/g, ' ').trim();
        return String(document.title || 'Lumen Blog').replace(/\s*\|\s*Lumen.*$/i, '').trim();
    }

    function copyTextToClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            try {
                var ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
                document.body.appendChild(ta);
                ta.select();
                var ok = document.execCommand('copy');
                document.body.removeChild(ta);
                if (ok) resolve(); else reject(new Error('copy_failed'));
            } catch (err) {
                reject(err);
            }
        });
    }

    function buildShareBarElement(position, slugForGa) {
        var shareUrl = getCanonicalShareUrl();
        var shareTitle = getShareTitle();
        var encUrl = encodeURIComponent(shareUrl);
        var encTitle = encodeURIComponent(shareTitle);
        var encWa = encodeURIComponent(shareTitle + ' - ' + shareUrl);
        var encMailBody = encodeURIComponent(shareTitle + '\n\n' + shareUrl);

        var wrap = document.createElement('div');
        wrap.className = 'lbs-share' + (position === 'bottom' ? ' is-bottom' : ' is-top');
        wrap.setAttribute('role', 'region');
        wrap.setAttribute('aria-label', position === 'bottom' ? 'Compartir al final del artículo' : 'Compartir al inicio del artículo');

        var shareNodeSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>';
        var linkIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
        var checkIconSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

        wrap.innerHTML =
            '<span class="lbs-share-head">' + shareNodeSvg + '<span>Compartir guía</span></span>' +
            '<div class="lbs-share-list">' +
                '<a class="lbs-btn is-wa" data-share-net="whatsapp" href="https://wa.me/?text=' + encWa + '" target="_blank" rel="noopener noreferrer" aria-label="Compartir en WhatsApp" title="WhatsApp">' +
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.52 3.48A11.82 11.82 0 0 0 12.07 0C5.53 0 .21 5.32.21 11.86c0 2.09.55 4.13 1.59 5.93L0 24l6.38-1.67a11.84 11.84 0 0 0 5.68 1.45h.01c6.54 0 11.86-5.32 11.86-11.86 0-3.17-1.23-6.15-3.41-8.44zM12.07 21.78h-.01a9.86 9.86 0 0 1-5.03-1.38l-.36-.21-3.79.99 1.01-3.69-.24-.38a9.85 9.85 0 0 1-1.51-5.25c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.89 6.98c0 5.44-4.43 9.91-9.82 9.91zm5.41-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/></svg>' +
                '</a>' +
                '<a class="lbs-btn is-fb" data-share-net="facebook" href="https://www.facebook.com/sharer/sharer.php?u=' + encUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Compartir en Facebook" title="Facebook">' +
                    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 22v-8.8h2.96l.44-3.44H13.6V7.56c0-.99.28-1.67 1.7-1.67h1.82V2.81A24.4 24.4 0 0 0 14.47 2.67c-2.62 0-4.42 1.6-4.42 4.54v2.55H7.08v3.44h2.97V22h3.55z"/></svg>' +
                '</a>' +
                '<a class="lbs-btn is-in" data-share-net="linkedin" href="https://www.linkedin.com/sharing/share-offsite/?url=' + encUrl + '" target="_blank" rel="noopener noreferrer" aria-label="Compartir en LinkedIn" title="LinkedIn">' +
                    '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.94 8.5H3.56V20h3.38V8.5zM5.25 3.02a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 13.42c0-3.47-1.85-5.08-4.32-5.08-1.99 0-2.88 1.1-3.38 1.87V8.5H9.36c.04 1.05 0 11.5 0 11.5h3.38v-6.42c0-.34.02-.69.13-.93.27-.69.89-1.4 1.93-1.4 1.36 0 1.91 1.04 1.91 2.56V20h3.38v-6.58h.35z"/></svg>' +
                '</a>' +
                '<a class="lbs-btn is-x" data-share-net="x" href="https://x.com/intent/tweet?url=' + encUrl + '&text=' + encTitle + '" target="_blank" rel="noopener noreferrer" aria-label="Compartir en X" title="X">' +
                    '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>' +
                '</a>' +
                '<a class="lbs-btn is-mail" data-share-net="email" href="mailto:?subject=' + encTitle + '&body=' + encMailBody + '" aria-label="Compartir por correo" title="Correo">' +
                    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>' +
                '</a>' +
                '<button type="button" class="lbs-copy-link" data-share-net="copy_link" aria-label="Copiar enlace del artículo">' +
                    '<span class="lbs-copy-ico">' + linkIconSvg + '</span>' +
                    '<span class="lbs-copy-txt">Copiar link</span>' +
                '</button>' +
            '</div>';

        wrap.querySelectorAll('[data-share-net]').forEach(function (el) {
            el.addEventListener('click', function () {
                var net = el.getAttribute('data-share-net') || 'other';
                if (typeof window.gtag === 'function') {
                    window.gtag('event', 'share', {
                        method: net,
                        content_type: 'blog_article',
                        item_id: slugForGa,
                        article_slug: slugForGa,
                        share_position: position,
                        asset_env: 'blog_web'
                    });
                }
                if (net === 'copy_link') {
                    var ico = el.querySelector('.lbs-copy-ico');
                    var txt = el.querySelector('.lbs-copy-txt');
                    copyTextToClipboard(shareUrl).then(function () {
                        el.classList.add('is-copied');
                        if (ico) ico.innerHTML = checkIconSvg;
                        if (txt) txt.textContent = 'Link copiado';
                        setTimeout(function () {
                            el.classList.remove('is-copied');
                            if (ico) ico.innerHTML = linkIconSvg;
                            if (txt) txt.textContent = 'Copiar link';
                        }, 2000);
                    }).catch(function () {});
                }
            });
        });

        return wrap;
    }

    function mountArticleTocAndShares(slugForGa) {
        if (!proseEl) return;

        var rawH2s = Array.prototype.slice.call(proseEl.querySelectorAll('h2'));
        var headings = rawH2s.filter(function (h) {
            return !h.closest('.lumen-cta') && !h.closest('.lbf-box') && !h.closest('.lbtoc-card');
        });

        var usedIds = {};
        headings.forEach(function (h, idx) {
            var existingId = String(h.getAttribute('id') || '').trim();
            if (existingId) {
                usedIds[existingId] = true;
                return;
            }
            var base = slugifyHeading(h.textContent);
            var candidate = base || ('seccion-' + (idx + 1));
            var n = 2;
            while (usedIds[candidate] || document.getElementById(candidate)) {
                candidate = base + '-' + n;
                n += 1;
            }
            h.setAttribute('id', candidate);
            usedIds[candidate] = true;
        });

        var tocCard = proseEl.querySelector('.lbtoc-card');
        if (!tocCard && headings.length >= 2) {
            tocCard = document.createElement('nav');
            tocCard.className = 'lbtoc-card';
            tocCard.setAttribute('aria-label', 'Contenido de la guía');

            var bentoSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="18" height="7" rx="1.5"/></svg>';
            var arrowSvg = '<svg class="lbtoc-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="7" x2="17" y2="17"/><polyline points="17 7 17 17 7 17"/></svg>';
            var chevSvg = '<svg class="lbtoc-toggle-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

            var itemsHtml = headings.map(function (h, idx) {
                var id = h.getAttribute('id');
                var label = cleanHeadingLabel(h.textContent);
                var safeLabel = label
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;');
                return (
                    '<li class="lbtoc-item">' +
                        '<a class="lbtoc-link" href="#' + id + '">' +
                            '<span class="lbtoc-num">' + padTwo(idx + 1) + '</span>' +
                            '<span class="lbtoc-text">' + safeLabel + '</span>' +
                            arrowSvg +
                        '</a>' +
                    '</li>'
                );
            }).join('');

            tocCard.innerHTML =
                '<div class="lbtoc-bar">' +
                    '<div class="lbtoc-title-group">' +
                        '<span class="lbtoc-mark" aria-hidden="true">' + bentoSvg + '</span>' +
                        '<span class="lbtoc-eyebrow">Contenido de la guía</span>' +
                        '<span class="lbtoc-count">' + headings.length + ' secciones</span>' +
                    '</div>' +
                    '<button type="button" class="lbtoc-toggle" aria-expanded="true">' +
                        '<span class="lbtoc-toggle-txt">Ocultar</span>' +
                        chevSvg +
                    '</button>' +
                '</div>' +
                '<div class="lbtoc-body"><ol class="lbtoc-grid">' + itemsHtml + '</ol></div>';

            proseEl.insertBefore(tocCard, proseEl.firstChild);
        }

        if (tocCard) {
            var toggleBtn = tocCard.querySelector('.lbtoc-toggle');
            if (toggleBtn && !toggleBtn.getAttribute('data-bound')) {
                toggleBtn.setAttribute('data-bound', '1');
                toggleBtn.addEventListener('click', function () {
                    var collapsed = tocCard.classList.toggle('is-collapsed');
                    toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
                    var tSpan = toggleBtn.querySelector('.lbtoc-toggle-txt');
                    if (tSpan) tSpan.textContent = collapsed ? 'Ver mapa' : 'Ocultar';
                });
            }
            tocCard.querySelectorAll('a[href^="#"]').forEach(function (link) {
                link.addEventListener('click', function () {
                    var targetId = String(link.getAttribute('href') || '').slice(1);
                    if (typeof window.gtag === 'function') {
                        window.gtag('event', 'lumen_blog_toc', {
                            article_slug: slugForGa,
                            section_id: targetId,
                            asset_env: 'blog_web'
                        });
                    }
                });
            });
        }

        if (!proseEl.querySelector('.lbs-share.is-top')) {
            var topShare = buildShareBarElement('top', slugForGa);
            proseEl.insertBefore(topShare, proseEl.firstChild);
        }

        if (!proseEl.querySelector('.lbs-share.is-bottom')) {
            var bottomShare = buildShareBarElement('bottom', slugForGa);
            var anchorEnd = mount || proseEl.querySelector('.lumen-cta');
            if (anchorEnd && anchorEnd.parentNode === proseEl) {
                proseEl.insertBefore(bottomShare, anchorEnd);
            } else {
                proseEl.appendChild(bottomShare);
            }
        }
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
        var cbName = '__lumenBlogCb_' + String(Date.now()) + String(Math.floor(Math.random() * 900 + 100));
        var scriptEl = document.createElement('script');
        var timer = setTimeout(cleanup, 9000);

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
        if (window.location && window.location.protocol === 'file:') {
            fetchCountsViaJsonp(onDone);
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

    function extractSlugFromCard(card) {
        var explicit = card.getAttribute('data-article');
        if (explicit) return explicit.trim();
        var href = card.getAttribute('href');
        if (!href) {
            var innerLink = card.querySelector('a[href]');
            href = innerLink ? innerLink.getAttribute('href') : '';
        }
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
            var slug = extractSlugFromCard(card);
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
                    extraHtml = Math.round((up / total) * 100) + '% útil';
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
    initLumenSegmentedGliders();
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

    var articleSlug = mount
        ? (mount.getAttribute('data-article') || 'articulo-blog')
        : (extractSlugFromCard({ getAttribute: function () { return ''; }, querySelector: function () { return { getAttribute: function () { return getCanonicalShareUrl(); } }; } }) || 'articulo-blog');

    if (proseEl) {
        mountArticleTocAndShares(articleSlug);
    }

    if (!mount) {
        fetchLiveCounts(function (countsMap) {
            renderIndexCardsCounts(registeredCards, countsMap);
        });
        return;
    }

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
            subcopyEl.textContent = formatReadersUseful(up) + ' (respuesta anónima).';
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

/* === LUMEN_BLOG_HELP_TIPS_START === */
(function () {
  'use strict';

  function injectStyles() {
    if (document.getElementById('lumen-blog-help-css')) return;
    var st = document.createElement('style');
    st.id = 'lumen-blog-help-css';
    st.textContent = [
      '.lbh-inline-wrap { display: inline-flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; }',
      '.lbh-caption-row { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; min-width: 0; width: 100%; }',
      '.lbh-caption-row > small { flex: 1 1 auto; min-width: 0; }',
      '.lbh-btn { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid rgba(15, 23, 42, 0.24); background: #FFFFFF; color: #334155; font-family: inherit; font-size: 0.70rem; font-weight: 800; line-height: 1; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; cursor: pointer; padding: 0; vertical-align: middle; transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease; }',
      '.lbh-btn:hover, .lbh-btn[aria-expanded="true"] { background: #0033AA; border-color: #0033AA; color: #FFFFFF; }',
      '.lbh-pop { display: none; position: absolute; top: 0; left: 0; width: min(320px, calc(100vw - 28px)); padding: 13px 14px; border-radius: 14px; background: #0B0F19; color: #F8FAFC; border: 1px solid rgba(255, 255, 255, 0.14); box-shadow: 0 16px 36px rgba(11, 15, 25, 0.28); z-index: 9999; font-family: Montserrat, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 0.76rem; line-height: 1.5; text-align: left; }',
      '.lbh-pop.is-open { display: block; }',
      '.lbh-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }',
      '.lbh-pop-tag { font-size: 0.66rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #00E5B8; }',
      '.lbh-pop-close { border: 0; background: rgba(255, 255, 255, 0.12); color: #FFFFFF; width: 22px; height: 22px; border-radius: 50%; font-family: inherit; font-size: 0.84rem; font-weight: 700; line-height: 1; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; padding: 0; flex-shrink: 0; }',
      '.lbh-pop-close:hover { background: rgba(255, 255, 255, 0.24); }',
      '.lbh-pop p { margin: 0 0 7px 0; color: rgba(248, 250, 252, 0.90); font-size: 0.76rem; line-height: 1.5; }',
      '.lbh-pop p:last-child { margin-bottom: 0; }',
      '.lbh-pop strong { color: #FFFFFF; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function norm(txt) {
    return String(txt || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getArticleSlug() {
    var fb = document.getElementById('lumen-blog-feedback');
    if (fb && fb.getAttribute('data-article')) {
      return fb.getAttribute('data-article').trim();
    }
    var p = String(window.location.pathname || '').toLowerCase();
    if (p.indexOf('ley-2646') >= 0) return 'ley-2646-reforma-tributaria-2027';
    if (p.indexOf('4x1000') >= 0) return 'calculadora-4x1000';
    if (p.indexOf('presupuesto-personal') >= 0) return 'presupuesto-personal';
    if (p.indexOf('como-ahorrar-dinero') >= 0) return 'como-ahorrar-dinero';
    return '';
  }

  var popEl = null;
  var activeBtn = null;

  function ensurePopover() {
    if (popEl) return popEl;
    popEl = document.createElement('div');
    popEl.id = 'lumen-blog-help-pop';
    popEl.className = 'lbh-pop';
    popEl.setAttribute('role', 'dialog');
    popEl.setAttribute('aria-modal', 'false');
    popEl.innerHTML =
      '<div class="lbh-pop-head">' +
        '<span class="lbh-pop-tag" id="lbh-pop-tag"></span>' +
        '<button type="button" class="lbh-pop-close" aria-label="Cerrar ayuda">&times;</button>' +
      '</div>' +
      '<p><strong>Qué es:</strong> <span id="lbh-pop-what"></span></p>' +
      '<p><strong>De dónde sacarlo:</strong> <span id="lbh-pop-where"></span></p>';
    popEl.addEventListener('click', function (ev) { ev.stopPropagation(); });
    popEl.querySelector('.lbh-pop-close').addEventListener('click', function (ev) {
      ev.stopPropagation();
      closePopover();
    });
    document.body.appendChild(popEl);
    return popEl;
  }

  function closePopover() {
    if (popEl) popEl.classList.remove('is-open');
    if (activeBtn) {
      activeBtn.setAttribute('aria-expanded', 'false');
      activeBtn = null;
    }
  }

  function positionPopover(btn) {
    if (!popEl || !btn) return;
    var rect = btn.getBoundingClientRect();
    var vw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    var scrollX = window.pageXOffset || document.documentElement.scrollLeft || 0;
    var scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;

    popEl.classList.add('is-open');
    var popW = popEl.offsetWidth || 300;
    var popH = popEl.offsetHeight || 140;

    var left = rect.left + scrollX - popW + rect.width;
    if (left < scrollX + 14) left = rect.left + scrollX;
    if (left + popW > scrollX + vw - 14) left = scrollX + vw - popW - 14;
    if (left < scrollX + 14) left = scrollX + 14;

    var spaceBelow = (window.innerHeight || 700) - rect.bottom;
    var top = (spaceBelow >= popH + 14 || rect.top < popH + 14)
      ? (rect.bottom + scrollY + 8)
      : (rect.top + scrollY - popH - 8);

    popEl.style.left = Math.round(left) + 'px';
    popEl.style.top = Math.round(top) + 'px';
  }

  function openPopover(btn, tip) {
    var box = ensurePopover();
    if (activeBtn === btn && box.classList.contains('is-open')) {
      closePopover();
      return;
    }
    closePopover();
    document.querySelectorAll('.help-pop.is-open').forEach(function (el) { el.classList.remove('is-open'); });
    document.querySelectorAll('.help-btn[aria-expanded="true"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });

    document.getElementById('lbh-pop-tag').textContent = tip.tag;
    document.getElementById('lbh-pop-what').textContent = tip.what;
    document.getElementById('lbh-pop-where').textContent = tip.where;
    activeBtn = btn;
    btn.setAttribute('aria-expanded', 'true');
    positionPopover(btn);
  }

  function attachHelp(targetEl, tip, opts) {
    if (!targetEl || !tip || !targetEl.parentNode) return false;
    opts = opts || {};
    if (targetEl.dataset.lbhMounted === '1') return false;
    if (targetEl.parentNode.querySelector('.help-btn')) return false; if (!opts.allowMultipleInHost && targetEl.parentNode.querySelector('.lbh-btn')) return false;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lbh-btn';
    btn.textContent = '?';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'lumen-blog-help-pop');
    btn.setAttribute('aria-label', 'Ayuda sobre ' + tip.tag);
    btn.title = 'Ver qué es y de dónde sacar este dato';

    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      openPopover(btn, tip);
    });

    if (opts.mode === 'captionRow') {
      var row = document.createElement('div');
      row.className = 'lbh-caption-row';
      targetEl.parentNode.insertBefore(row, targetEl);
      row.appendChild(targetEl);
      row.appendChild(btn);
    } else {
      var wrap = document.createElement('span');
      wrap.className = 'lbh-inline-wrap';
      targetEl.parentNode.insertBefore(wrap, targetEl);
      wrap.appendChild(targetEl);
      wrap.appendChild(btn);
    }

    targetEl.dataset.lbhMounted = '1';
    return true;
  }

  function mountForReforma2027() {
    attachHelp(document.getElementById('ref-sal-label'), {
      tag: 'Salario u honorarios brutos',
      what: 'Tu ingreso mensual pactado antes de descuentos de salud, pensión o retención. Si eliges Independiente, escribe el valor total que facturas al mes.',
      where: 'Búscalo como "Salario básico" o "Total devengado" en la primera línea de tu desprendible de nómina, o en la cláusula de valor mensual de tu contrato.'
    }, { allowMultipleInHost: true });

    attachHelp(document.getElementById('ref-mode-caption'), {
      tag: 'Auxilio de transporte y Fuerza Pública',
      what: 'El auxilio de transporte aplica a empleados que ganan hasta 2 SMMLV y no viven en el sitio de trabajo. Fuerza Pública activa la exención del tramo inicial del 9% para FF. MM. y Policía.',
      where: 'Revisa en tu desprendible de nómina si recibes la línea "Auxilio de transporte" o si tu vinculación pertenece al régimen de Fuerza Pública.'
    }, { mode: 'captionRow', allowMultipleInHost: true });

    attachHelp(document.getElementById('ref-ibc-info'), {
      tag: 'IBC, descuentos y topes 2027',
      what: 'El IBC (Ingreso Base de Cotización) es la base sobre la que se liquidan tus aportes a Salud y Pensión: 100% del salario básico en asalariados y 40% del ingreso mensual en independientes (mínimo 1 SMMLV).',
      where: 'Puedes verificarlo en tu desprendible de nómina mensual o en tu planilla PILA de seguridad social.'
    }, { allowMultipleInHost: true });
  }

  function mountFor4x1000() {
    attachHelp(document.querySelector('label[for="gmf-amount"]'), {
      tag: 'Monto a calcular (GMF)',
      what: 'El valor en pesos de la transferencia, pago o retiro desde una cuenta gravada. Si eliges "Ya incluido", escribe tu saldo disponible total para saber el máximo que puedes girar sin rechazo.',
      where: 'Tómalo del valor exacto de la factura o giro que vas a pagar, o del saldo disponible que ves en la app de tu banco o billetera.'
    }, { allowMultipleInHost: true });

    attachHelp(document.getElementById('gmf-caption'), {
      tag: 'Modalidades y exención 350 / 65 UVT',
      what: '"Sumar aparte" suma el 4x1000 sobre tu pago; "Descontar" muestra cuánto queda libre; "Ya incluido" (giro inverso) calcula el tope exacto para vaciar una cuenta gravada.',
      where: 'Para confirmar si tu cuenta está marcada como exenta hasta 350 UVT/mes (o billetera hasta 65 UVT/mes), consulta el certificado bancario o el detalle de tu cuenta en la app de tu entidad.'
    }, { mode: 'captionRow', allowMultipleInHost: true });

    attachHelp(document.querySelector('.toggle-row strong'), {
      tag: 'Redondeo al peso entero',
      what: 'Define si los centavos del impuesto se aproximan al peso entero más cercano (por ejemplo $ 852,80 pasa a $ 853), que es el estándar usado por la mayoría de bancos en Colombia.',
      where: 'Compruébalo en tu último extracto bancario verificando si el cobro de GMF o 4x1000 figura sin centavos.'
    }, { allowMultipleInHost: true });
  }

  function mountForPresupuesto() {
    var calc = document.querySelector('.calc-card');
    if (!calc) return;

    var rules = [
      {
        match: /ingreso|salario|sueldo|ganas|recibes/,
        tip: {
          tag: 'Ingreso mensual neto',
          what: 'El dinero real que entra a tus cuentas cada mes (después de salud, pensión y retención). En modo familiar, suma los ingresos netos de quienes aportan al hogar.',
          where: 'Mira el "Neto a pagar" en tu último desprendible de nómina (por 2 si es quincenal) o el promedio real cobrado en los últimos 3 meses si eres independiente.'
        }
      },
      {
        match: /fijo|esencial|necesidad|obligatorio|arriendo/,
        tip: {
          tag: 'Gastos fijos y esenciales',
          what: 'Los pagos obligatorios que debes cubrir cada mes: vivienda, servicios públicos, mercado básico, transporte, salud y cuotas mínimas de deudas.',
          where: 'Suma tus recibos del último mes y los cobros repetitivos que aparecen en tu extracto bancario o historial de pagos.'
        }
      },
      {
        match: /variable|deseo|personal|gusto|ocio|libre/,
        tip: {
          tag: 'Gastos variables y gustos',
          what: 'Lo que puedes ajustar mes a mes sin afectar lo básico: restaurantes, domicilios, salidas, ropa, entretenimiento y compras opcionales.',
          where: 'Revisa tus consumos cotidianos con tarjeta débito, crédito o transferencias de las últimas 4 semanas.'
        }
      },
      {
        match: /ahorro|deuda|meta|inversion|emergencia/,
        tip: {
          tag: 'Ahorro y abono a deudas',
          what: 'El monto o porcentaje mensual reservado para construir tu fondo de emergencia, metas o abonos extra que reduzcan intereses de deudas.',
          where: 'Suma lo que transfieres a tus bolsillos de ahorro más cualquier abono adicional por encima del pago mínimo.'
        }
      },
      {
        match: /regla|metodo|distribucion|esquema|reparto/,
        tip: {
          tag: 'Regla de distribución mensual',
          what: 'Proporción guía para repartir tu ingreso entre esenciales, variables y ahorro (por ejemplo 50/30/20 estándar, 60/20/20 si tus fijos son altos o 70/20/10 al comenzar).',
          where: 'Elige la regla cuyo porcentaje de esenciales se acerque más al peso real de tu arriendo y recibos sobre tu ingreso.'
        }
      },
      {
        match: /dia|quincena|ciclo|escala|periodo/,
        tip: {
          tag: 'Escala y margen diario',
          what: 'Convierte tu presupuesto mensual en un límite diario, semanal o quincenal para saber cuánto puedes gastar hoy sin descuadrar los pagos de fin de mes.',
          where: 'Usa los días reales que faltan hasta tu próxima fecha de pago (15 si es quincenal o 30 para un mes completo).'
        }
      }
    ];

    var usedTags = {};
    calc.querySelectorAll('label, .field-label').forEach(function (el) {
      if (el.closest('button')) return;
      var txt = norm(el.textContent);
      if (!txt || txt.length < 4) return;
      for (var i = 0; i < rules.length; i++) {
        if (rules[i].match.test(txt) && !usedTags[rules[i].tip.tag]) {
          if (attachHelp(el, rules[i].tip, { allowMultipleInHost: true })) {
            usedTags[rules[i].tip.tag] = true;
          }
          break;
        }
      }
    });
  }

  function mountForAhorro() {
    attachHelp(document.querySelector('label[for="sav-income"]'), {
      tag: 'Ingreso mensual libre',
      what: 'El dinero neto que realmente recibes en tus cuentas al mes (ya descontando salud, pensión y retención). Sirve para calcular qué cuota puedes ahorrar sin ahogar tu gasto diario.',
      where: 'Mira el "Neto a pagar" en tu último desprendible de nómina (por 2 si es quincenal) o el promedio real cobrado en los últimos 3 meses si eres independiente.'
    }, { allowMultipleInHost: true });
  }

  function initBlogHelpTips() {
    var slug = getArticleSlug();
    if (!slug || !document.querySelector('.calc-card')) return;

    injectStyles();

    if (slug === 'ley-2646-reforma-tributaria-2027') {
      mountForReforma2027();
    } else if (slug === 'calculadora-4x1000') {
      mountFor4x1000();
    } else if (slug === 'presupuesto-personal') {
      mountForPresupuesto();
    } else if (slug === 'como-ahorrar-dinero') {
      mountForAhorro();
    }

    document.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest('.help-btn')) closePopover();
    }, true);
    document.addEventListener('click', closePopover);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closePopover();
    });
    window.addEventListener('resize', function () {
      if (activeBtn && popEl && popEl.classList.contains('is-open')) {
        positionPopover(activeBtn);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBlogHelpTips);
  } else {
    initBlogHelpTips();
  }
})();
/* === LUMEN_BLOG_HELP_TIPS_END === */

/* === LUMEN_BLOG_AUTOSORT_START === */
(function () {
  'use strict';

  var MONTHS = {
    ene: 1, feb: 2, mar: 3, abr: 4, may: 5, jun: 6,
    jul: 7, ago: 8, sep: 9, set: 9, oct: 10, nov: 11, dic: 12
  };

  function parseCardDate(card) {
    var iso = card.getAttribute('data-date');
    if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      return parseInt(iso.replace(/-/g, ''), 10);
    }
    var txt = String(card.textContent || '');
    var m = txt.match(/Publicado:\s*(\d{1,2})\s+([a-z\u00e1\u00e9\u00ed\u00f3\u00fa]{3})[a-z]*\s+(\d{4})/i);
    if (m) {
      var dd = parseInt(m[1], 10);
      var monKey = m[2].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      var mm = MONTHS[monKey] || 1;
      var yy = parseInt(m[3], 10);
      return yy * 10000 + mm * 100 + dd;
    }
    return 0;
  }

  function isCardPinned(card) {
    if (card.getAttribute('data-pinned') === 'true') return true;
    if (card.classList.contains('is-pinned')) return true;
    var badges = card.querySelectorAll('span, small, strong');
    for (var i = 0; i < badges.length; i++) {
      if (String(badges[i].textContent || '').trim().toUpperCase() === 'FIJADO') {
        return true;
      }
    }
    return false;
  }

  function isCardVisible(card) {
    if (card.hidden || card.classList.contains('is-hidden')) return false;
    var st = window.getComputedStyle ? window.getComputedStyle(card) : card.style;
    return st.display !== 'none';
  }

  function applyBentoSpans() {
    var grid = document.getElementById('bento-blog-grid');
    if (!grid) return;
    var allCards = Array.prototype.slice.call(grid.querySelectorAll('.featured-card'));
    var visibleRegular = [];

    allCards.forEach(function (card) {
      card.classList.remove('bento-span-12', 'bento-span-7', 'bento-span-5');
      if (!isCardVisible(card)) return;
      if (isCardPinned(card)) {
        card.classList.add('bento-span-12');
      } else {
        visibleRegular.push(card);
      }
    });

    var total = visibleRegular.length;
    for (var i = 0; i < total; i += 2) {
      var rowIdx = Math.floor(i / 2);
      if (i + 1 >= total) {
        visibleRegular[i].classList.add('bento-span-12');
      } else if (rowIdx % 2 === 0) {
        visibleRegular[i].classList.add('bento-span-7');
        visibleRegular[i + 1].classList.add('bento-span-5');
      } else {
        visibleRegular[i].classList.add('bento-span-5');
        visibleRegular[i + 1].classList.add('bento-span-7');
      }
    }
  }

  function sortBlogHubCards() {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.featured-card'));
    if (cards.length < 2) {
      applyBentoSpans();
      return;
    }

    var groups = new Map();
    cards.forEach(function (card, idx) {
      var parent = card.parentNode;
      if (!parent) return;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push({
        el: card,
        pinned: isCardPinned(card) ? 1 : 0,
        date: parseCardDate(card),
        idx: idx
      });
    });

    groups.forEach(function (items, parent) {
      if (items.length < 2) return;
      var marker = document.createComment('lumen-sort-anchor');
      parent.insertBefore(marker, items[0].el);

      items.sort(function (a, b) {
        if (b.pinned !== a.pinned) return b.pinned - a.pinned;
        if (b.date !== a.date) return b.date - a.date;
        return a.idx - b.idx;
      });

      items.forEach(function (item) {
        parent.insertBefore(item.el, marker);
      });
      parent.removeChild(marker);
    });

    applyBentoSpans();
  }

  function initHubBento() {
    sortBlogHubCards();
    document.addEventListener('click', function (ev) {
      if (ev.target && ev.target.closest('.filter-btn, [data-filter], [data-cat-btn]')) {
        setTimeout(applyBentoSpans, 0);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHubBento);
  } else {
    initHubBento();
  }
})();
/* === LUMEN_BLOG_AUTOSORT_END === */
