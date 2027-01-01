(function () {
  'use strict';

  var PAGES = [
    {
      id: 'inicio',
      group: 'Empieza aquí',
      num: '1',
      title: 'Primeros pasos, Modos y Perfil',
      rel: '',
      badge: '',
      topics: [
        { hash: '#bienvenida-60s', t: 'Configuración en 60 segundos y Primeros pasos (0/4)', d: 'Origen, primera cuenta con Definir saldo, presupuesto automático al peso y tarjeta de bienvenida.' },
        { hash: '#mapa-navegacion', t: 'Mapa completo de la interfaz (Barra, Menú 3 islas y Cabecera)', d: 'Disponible Total, moneda secundaria, ojo de privacidad, campana de avisos y acceso a cada módulo.' },
        { hash: '#modos-progresivos', t: 'Matriz completa de Modos: Esencial, Intermedio y Experto', d: 'Qué widgets, gráficas, formularios y asesores se activan en cada nivel sin perder un solo dato.' },
        { hash: '#ajustes-perfil', t: 'Todas las subvistas de Mi Perfil interruptor por interruptor', d: 'Estudio Armónico WCAG AA, Barra Liquid Glass, Cuentas y Presupuesto, Opciones de Cálculo, Moneda y Alertas.' },
        { hash: '#checklist-dia1', t: 'Lista interactiva: Configuración ideal de Día 1', d: 'Los 6 pasos verificables para dejar tu bóveda y tus cuentas listas desde el primer día.' }
      ]
    },
    {
      id: 'tablero',
      group: 'Empieza aquí',
      num: '2',
      title: 'Resumen, Libre Seguro y Widgets',
      rel: 'tablero-y-widgets/',
      badge: '',
      topics: [
        { hash: '#anatomia-resumen', t: 'Anatomía visual del Resumen (7 piezas sobre pantalla real)', d: 'Disponible Total, Libre Seguro Hoy, tarjeta Ingresos/Gastos/A Favor, Pulso del Día, Sobrante y Gastos Lun-Dom.' },
        { hash: '#formula-libre-seguro', t: 'Fórmula exacta de Libre Seguro Hoy y Margen hasta Quincena', d: 'Cómo resta fijos pendientes, ahorro y consumos para darte tu presupuesto diario real.' },
        { hash: '#catalogo-21-widgets', t: 'Los 21 Widgets Bento internos (6 Esencial, 13 Intermedio, 21 Experto)', d: 'Qué muestra cada bloque, pago en 1 toque desde Próximos 7 días y cómo reordenarlos.' },
        { hash: '#widgets-android', t: 'Los 4 Widgets para la pantalla de inicio de tu teléfono', d: 'Acceso Rápido 4x1, Botones 2x2, Próximos Vencimientos y Pulso Financiero 4x2 con ojo discreto.' }
      ]
    },
    {
      id: 'registro',
      group: 'Operación diaria',
      num: '3',
      title: 'Botón (+), Captura rápida y Reglas',
      rel: 'registro-captura-y-reglas/',
      badge: 'Nuevo',
      topics: [
        { hash: '#anatomia-omnimodal', t: 'Las 7 capas del botón (+): Gasto, Ingreso y Transferencia', d: 'Plantillas, ráfaga + Otro, programados, calculadora +10% y 000, comercio, duplicados y Tips en Vivo de Lumi.' },
        { hash: '#ocr-splits-reembolsos', t: 'Fotos AES-256 con Leer datos offline, Splits, CxC y Sueldo Diferible', d: 'Escaneo sin internet en tu teléfono, dividir compra en categorías o cuentas, reembolsos, vueltos y divisas congeladas.' },
        { hash: '#captura-keystore', t: 'Captura local de alertas con Android Keystore y Compartir', d: 'Lector local opcional (20 alertas / 48 h), menú Compartir, lotes SMS, filtro antipublicidad y ajustes por marca.' },
        { hash: '#motor-reglas', t: 'Motor de Reglas de clasificación y Bandeja Capturas por confirmar', d: 'Condiciones por comercio o texto, prioridad, alias de tarjetas, probador en vivo y motivo transparente.' }
      ]
    },
    {
      id: 'cuentas',
      group: 'Operación diaria',
      num: '4',
      title: 'Movimientos, Cuentas y 4×1000',
      rel: 'movimientos-cuentas-y-4x1000/',
      badge: '',
      topics: [
        { hash: '#cinco-vistas-movimientos', t: 'Movimientos en 5 vistas, Arrastre, Rango $ y TC Consumo vs. Caja', d: 'Diario, Calendario, Semanal, Mensual y Total, filtro por monto y buscador en historial y años archivados.' },
        { hash: '#conciliacion-papelera', t: 'Conciliación Tap-to-Clear, Compara con tu extracto, #Etiquetas y Papelera', d: 'Punteo de extractos, sello Cuadra hoy, renombrar o fusionar etiquetas, lotes y reversión en cascada.' },
        { hash: '#cuentas-pro-remuneradas', t: 'Cuentas Pro: Agrupar por banco, Remuneradas (% E.A.) y USD / EUR', d: 'Anidación de bolsillos y CDTs, capitalización con retención editable, cuentas aisladas y divisas nativas.' },
        { hash: '#regla-4x1000-uvt', t: 'Control exacto del 4×1000 (350 UVT, 65 UVT, Intra-banco y Giro Inverso)', d: 'Exención única bancaria, topes en billeteras, alerta al 80%, botón Máx. y Checklist semanal de 2 minutos.' }
      ]
    },
    {
      id: 'presupuesto',
      group: 'Planeación y Pareja',
      num: '5',
      title: 'Presupuesto, Calendario y Viajes',
      rel: 'presupuesto-calendario-y-viajes/',
      badge: '',
      topics: [
        { hash: '#presupuesto-escalas-aguja', t: 'Presupuesto en $ o %, 4 Escalas de Tiempo y Aguja Hoy', d: 'Modo Rápido global, escala Diaria/Semanal/Mensual/Anual, Rollover, sobregiros, Calibrador y migración de subcategorías.' },
        { hash: '#cinco-reglas-presupuesto', t: 'Las 5 reglas guiadas (incluye Piso y Capas para independientes)', d: '50/30/20, Base Cero, Págate Primero, Quincenas y Piso y Capas con ejemplos reales en pesos.' },
        { hash: '#gastos-recurrentes-calendario', t: 'Gastos del Mes (Categoría / Comercio / Pago), Recurrentes y Calendario 60d', d: 'Recurrentes en doble vía con Auto-Pago, pagos divididos/tardíos, Mapa de Calor, Proyección 15/30/60d y Notificaciones 2.0.' },
        { hash: '#modo-viaje-multidestino', t: 'Modo Viaje multi-tramo en 35 divisas y reparto en grupo', d: 'Aislamiento visual del presupuesto, tasas congeladas por destino, anticipos, cruce 50/50 y liquidación del sobrante.' }
      ]
    },
    {
      id: 'pareja',
      group: 'Planeación y Pareja',
      num: '6',
      title: 'Espacio Hogar y Pareja',
      rel: 'espacio-hogar-pareja/',
      badge: 'Nuevo',
      topics: [
        { hash: '#arquitectura-hogar', t: 'Cómo separa Lumen los gastos de la casa de tus cuentas y de tu Radar DIAN local', d: 'Bolsa contable aislada para los pagos de tu pareja y asistente de configuración en 4 pasos.' },
        { hash: '#cinco-esquemas-reparto', t: 'Los 5 esquemas de reparto con ejemplos numéricos en COP', d: 'Proporcional al salario neto real de Nómina CO, 50/50, porcentaje a medida, fondo fijo y solo visibilidad.' },
        { hash: '#dos-celulares-sorpresa', t: 'Uso en 1 o 2 teléfonos (.lumen-pack), Sorpresa y Saldar mes', d: 'Intercambio cifrado AES-256 sin duplicados, ocultamiento de regalos y reembolso sin distorsionar tu Radar DIAN local.' }
      ]
    },
    {
      id: 'credito',
      group: 'Crédito y Patrimonio',
      num: '7',
      title: 'Tarjetas, Préstamos, BNPL y A Favor',
      rel: 'tarjetas-prestamos-y-a-favor/',
      badge: '',
      topics: [
        { hash: '#tarjetas-corte-compras', t: 'Tarjetas: Corte vs. Pago, Barra Bicolor y Gestión por Compra Individual', d: 'Hasta 45 días a 0%, alemán vs. francés, extractos a 6M, liquidar/abonar/rediferir una sola compra, manejo y sobrecupo.' },
        { hash: '#prestamos-bnpl-fianza', t: 'Préstamos Fijos, Libranzas y Cupos Rotativos / BNPL con Fianza + IVA 19%', d: 'Tasas a 4 decimales, seguros fijos, intereses pagados a hoy y fianza financiada o descontada al desembolso.' },
        { hash: '#a-favor-completo', t: 'A Favor (Me deben y Le debo 0%): Préstamos, Ventas y Tarjeta Prestada', d: 'Diferencia tributaria de ventas por cobrar, cobro Solo Capital en cupos prestados, Estado PDF y Abono Extra.' }
      ]
    },
    {
      id: 'asesores',
      group: 'Crédito y Patrimonio',
      num: '8',
      title: '10 Asesores, Salud, CDT y Reportes',
      rel: 'asesores-patrimonio-y-reportes/',
      badge: '',
      topics: [
        { hash: '#suite-10-asesores', t: 'Ficha completa de los 10 Asesores Inteligentes y TIBC / Usura SFC', d: 'Mejor tarjeta hoy, Compra en horas, Crédito, Banco A vs. B, Refinanciación Ley 1555, Compra de Cartera, Puntaje 150-950 y Avalancha.' },
        { hash: '#salud-fuga-simulador', t: 'Salud Financiera (0 a 100), Percepción vs. Realidad, Fuga y Qué pasaría si', d: 'Pilares progresivos 2/3/4, Capacidad de Endeudamiento, Siguiente Mejor Acción y simulador ejecutable en RAM.' },
        { hash: '#bolsillos-cdt-activos', t: 'Bolsillos (Escalera 1-3-6M), CDT/CDAT y Activos Fijos (SOAT y Predial)', d: 'Libranza de ahorro, CDT 360/365 con liquidación guiada, ROI real, venta de bienes y agenda anual de pronto pago.' },
        { hash: '#balance-graficas-pdf', t: 'Hoja de Balance (Máquina del Tiempo), 7 Gráficas SVG, Matriz 12M y PDF A4', d: 'Reconstrucción patrimonial en cualquier fecha pasada, Resumen del Mes (Recap) y Checklist mensual.' }
      ]
    },
    {
      id: 'nomina',
      group: 'Impuestos, IA Local y Seguridad',
      num: '9',
      title: 'Nómina Colombia (26/27) y DIAN',
      rel: 'nomina-colombia-y-dian/',
      badge: 'Nuevo',
      topics: [
        { hash: '#perfiles-ley1393-calendario', t: 'Ordinario, Salario Integral, Contratista (5 clases ARL) y Fuerza Pública', d: 'Ley 1393 (tope 40%), FSP progresivo, anticipos, libranzas y calendario hábil offline (Ley Emiliani y Pascua).' },
        { hash: '#retefuente-vacaciones-liquidacion', t: 'Retefuente Art. 383 (Proc. 1 y 2), Vacaciones, Ley 52/1975 y Simuladores', d: 'Alivios UVT, vacaciones disfrutadas vs. compensadas, retiros parciales de cesantías, bonos y negociación salarial.' },
        { hash: '#transicion-2027-radar-dian', t: 'Motor Bitemporal 2026 / 2027 (Ley 2646), Radar DIAN, Dividendos y Contador', d: 'Recorrido de 4 pasos sin alterar 2026, 5 topes UVT, Factura Electrónica, Dividendos 0%/10% y sobre .lumen-csv.' }
      ]
    },
    {
      id: 'lumi',
      group: 'Impuestos, IA Local y Seguridad',
      num: '10',
      title: 'Lumi 2.0 (Catálogo), PC, Bóveda y Glosario',
      rel: 'lumi-pc-seguridad-y-glosario/',
      badge: '',
      topics: [
        { hash: '#directorio-lumi-69', t: 'Directorio completo de Lumi 2.0: qué preguntarle en sus 69+ habilidades', d: 'Foco e Hilo, Causa Raíz, 5 Arbitrajes A vs. B, escenarios encadenados, borradores por voz, quincena y Buscador Forense.' },
        { hash: '#lumen-en-pc-android', t: 'Lumen en PC conectado a tu teléfono (Wi-Fi o Hotspot) y Teclas Rápidas', d: 'QR + 6 dígitos, túnel X25519 en RAM, Dock derecho acoplado, Ctrl+K, Drag & Drop y sincronización de widgets.' },
        { hash: '#boveda-respaldos-cierre', t: 'Bóveda AES-256-GCM, IF-XXXX-XX, 4 Respaldos, Cierre de Año y Memoria', d: 'PBKDF2 210.000 iteraciones, FLAG_SECURE, .lumen con Restauración Selectiva, IndexedDB y diagnóstico sin saldos.' },
        { hash: '#glosario-completo', t: 'Glosario Financiero, Bancario y Tributario de Colombia (30 términos)', d: 'Definiciones claras de cada sigla, ley y fórmula empleada en Lumen.' }
      ]
    }
  ];

  function norm(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  var rootAttr = document.body.getAttribute('data-guia-root') || './';
  var currentPageId = document.body.getAttribute('data-guia-page') || 'inicio';

  function pageUrl(pageObj) {
    return rootAttr + pageObj.rel;
  }

  var sideHost = document.getElementById('guia-sidebar-nav');
  if (sideHost) {
    var groups = [];
    var byGroup = {};
    PAGES.forEach(function (p) {
      if (!byGroup[p.group]) {
        byGroup[p.group] = [];
        groups.push(p.group);
      }
      byGroup[p.group].push(p);
    });
    var htmlSide = '';
    groups.forEach(function (gName) {
      htmlSide += '<div class="side-group"><span class="side-title">' + gName + '</span><ul class="side-nav">';
      byGroup[gName].forEach(function (p) {
        var cls = p.id === currentPageId ? ' class="is-current"' : '';
        var badge = p.badge ? '<span class="badge-new">' + p.badge + '</span>' : '';
        htmlSide += '<li><a href="' + pageUrl(p) + '"' + cls + '><span>' + p.num + '. ' + p.title + '</span>' + badge + '</a></li>';
      });
      htmlSide += '</ul></div>';
    });
    sideHost.innerHTML = htmlSide;
  }

  var mobSel = document.getElementById('guia-mob-select');
  if (mobSel) {
    mobSel.innerHTML = PAGES.map(function (p) {
      var sel = p.id === currentPageId ? ' selected' : '';
      return '<option value="' + pageUrl(p) + '"' + sel + '>Guía ' + p.num + ': ' + p.title + '</option>';
    }).join('');
    mobSel.addEventListener('change', function () {
      if (mobSel.value) window.location.href = mobSel.value;
    });
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll('.doc-section[id]'));
  var tocList = document.getElementById('guia-toc-list');
  if (tocList && sections.length > 0) {
    tocList.innerHTML = sections.map(function (sec, idx) {
      var h2 = sec.querySelector('h2');
      var label = sec.getAttribute('data-toc-title') || (h2 ? h2.textContent : sec.id);
      var cls = idx === 0 ? ' class="is-active"' : '';
      return '<li><a href="#' + sec.id + '" data-toc-link' + cls + '>' + label + '</a></li>';
    }).join('');
  }

  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('[data-toc-link]'));
  if ('IntersectionObserver' in window && sections.length > 0) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var targetHash = '#' + entry.target.id;
          tocLinks.forEach(function (a) {
            a.classList.toggle('is-active', a.getAttribute('href') === targetHash);
          });
        }
      });
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0.05 });
    sections.forEach(function (s) { io.observe(s); });
  }

  var pagerHost = document.getElementById('guia-pager');
  if (pagerHost) {
    var curIdx = -1;
    PAGES.forEach(function (p, i) { if (p.id === currentPageId) curIdx = i; });
    if (curIdx !== -1) {
      var prevP = curIdx > 0 ? PAGES[curIdx - 1] : null;
      var nextP = curIdx < PAGES.length - 1 ? PAGES[curIdx + 1] : null;
      var pHtml = '';
      if (prevP) {
        pHtml += '<a class="pager-card is-prev" href="' + pageUrl(prevP) + '"><span class="pager-dir">Guía anterior</span><span class="pager-title">' + prevP.num + '. ' + prevP.title + '</span></a>';
      } else {
        pHtml += '<div></div>';
      }
      if (nextP) {
        pHtml += '<a class="pager-card is-next" href="' + pageUrl(nextP) + '"><span class="pager-dir">Siguiente guía</span><span class="pager-title">' + nextP.num + '. ' + nextP.title + '</span></a>';
      }
      pagerHost.innerHTML = pHtml;
    }
  }

  var searchInput = document.getElementById('docs-search');
  var clearBtn = document.getElementById('docs-search-clear');
  var dropdown = document.getElementById('docs-search-dropdown');
  var topTrigger = document.getElementById('btn-top-search');

  var flatIndex = [];
  PAGES.forEach(function (p) {
    p.topics.forEach(function (tp) {
      flatIndex.push({
        pageId: p.id,
        pageTitle: 'Guía ' + p.num + ': ' + p.title,
        url: pageUrl(p) + tp.hash,
        title: tp.t,
        desc: tp.d,
        hay: norm(p.title + ' ' + tp.t + ' ' + tp.d)
      });
    });
  });

  Array.prototype.slice.call(document.querySelectorAll('details.doc-acc')).forEach(function (det, i) {
    var sum = det.querySelector('summary');
    var parentSec = det.closest('.doc-section[id]');
    if (!sum || !parentSec) return;
    if (!det.id) det.id = 'caso-local-' + (i + 1);
    flatIndex.push({
      pageId: currentPageId,
      pageTitle: 'Caso práctico en esta página',
      url: '#' + det.id,
      isLocalAcc: det.id,
      title: sum.textContent.trim(),
      desc: (det.querySelector('.doc-acc-body') ? det.querySelector('.doc-acc-body').textContent.trim().slice(0, 145) + '...' : ''),
      hay: norm(det.textContent)
    });
  });

  function runGlobalSearch() {
    if (!searchInput || !dropdown) return;
    var q = norm(searchInput.value).trim();
    if (clearBtn) clearBtn.style.display = q ? 'inline-block' : 'none';
    if (!q) {
      dropdown.classList.remove('is-open');
      dropdown.innerHTML = '';
      return;
    }
    var terms = q.split(/\s+/);
    var matches = flatIndex.filter(function (item) {
      return terms.every(function (t) { return item.hay.indexOf(t) !== -1; });
    }).slice(0, 12);

    if (matches.length === 0) {
      dropdown.innerHTML = '<div class="search-no-hits">Sin resultados exactos. Prueba con <strong>keystore</strong>, <strong>4x1000</strong>, <strong>pareja</strong>, <strong>aguja</strong>, <strong>fianza</strong>, <strong>vacaciones</strong>, <strong>DIAN</strong> o <strong>Lumi</strong>.</div>';
    } else {
      dropdown.innerHTML = matches.map(function (m) {
        var extraAttr = m.isLocalAcc ? ' data-open-acc="' + m.isLocalAcc + '"' : '';
        return '<a class="search-hit" href="' + m.url + '"' + extraAttr + '>' +
          '<span class="search-hit-cat">' + m.pageTitle + '</span>' +
          '<span class="search-hit-title">' + m.title + '</span>' +
          '<span class="search-hit-desc">' + m.desc + '</span>' +
          '</a>';
      }).join('');
    }
    dropdown.classList.add('is-open');
  }

  if (searchInput) {
    searchInput.addEventListener('input', runGlobalSearch);
    searchInput.addEventListener('focus', function () {
      if (searchInput.value.trim()) runGlobalSearch();
    });
  }
  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      searchInput.value = '';
      runGlobalSearch();
      searchInput.focus();
    });
  }
  if (topTrigger && searchInput) {
    topTrigger.addEventListener('click', function () {
      searchInput.focus();
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
  document.addEventListener('keydown', function (ev) {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      if (searchInput) {
        ev.preventDefault();
        searchInput.focus();
      }
    } else if (ev.key === 'Escape') {
      if (dropdown) dropdown.classList.remove('is-open');
      closeLightbox();
    }
  });
  document.addEventListener('click', function (ev) {
    var accLink = ev.target.closest ? ev.target.closest('[data-open-acc]') : null;
    if (accLink) {
      var accId = accLink.getAttribute('data-open-acc');
      var detEl = document.getElementById(accId);
      if (detEl) detEl.setAttribute('open', '');
      if (dropdown) dropdown.classList.remove('is-open');
      return;
    }
    if (dropdown && !ev.target.closest('.search-wrap')) {
      dropdown.classList.remove('is-open');
    }
  });

  Array.prototype.slice.call(document.querySelectorAll('[data-checklist-id]')).forEach(function (box) {
    var cid = box.getAttribute('data-checklist-id');
    var storageKey = 'lumen_web_guia_chk_' + cid;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_e) { saved = {}; }

    var rows = Array.prototype.slice.call(box.querySelectorAll('.check-row'));
    var countEl = box.querySelector('[data-checklist-count]');
    var resetBtn = box.querySelector('[data-checklist-reset]');

    function syncBox() {
      var done = 0;
      rows.forEach(function (r, idx) {
        var inp = r.querySelector('input[type="checkbox"]');
        if (!inp) return;
        var k = String(idx);
        var isChecked = Boolean(inp.checked);
        r.classList.toggle('is-done', isChecked);
        if (isChecked) done++;
        saved[k] = isChecked;
      });
      if (countEl) countEl.textContent = done + ' de ' + rows.length + ' completados';
      try { localStorage.setItem(storageKey, JSON.stringify(saved)); } catch (_e) {}
    }

    rows.forEach(function (r, idx) {
      var inp = r.querySelector('input[type="checkbox"]');
      if (!inp) return;
      if (saved[String(idx)]) {
        inp.checked = true;
        r.classList.add('is-done');
      }
      inp.addEventListener('change', syncBox);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        rows.forEach(function (r) {
          var inp = r.querySelector('input[type="checkbox"]');
          if (inp) inp.checked = false;
        });
        syncBox();
      });
    }
    syncBox();
  });

  var lb = document.createElement('div');
  lb.className = 'guia-lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.setAttribute('aria-label', 'Captura ampliada de Lumen');
  lb.innerHTML = '<div class="guia-lb-inner"><button type="button" class="guia-lb-close" aria-label="Cerrar">&#10005;</button><img id="guia-lb-img" src="" alt=""><div class="guia-lb-cap" id="guia-lb-cap"></div></div>';
  document.body.appendChild(lb);

  var lbImg = lb.querySelector('#guia-lb-img');
  var lbCap = lb.querySelector('#guia-lb-cap');
  var lbClose = lb.querySelector('.guia-lb-close');

  function closeLightbox() { lb.classList.remove('is-open'); }
  lbClose.addEventListener('click', closeLightbox);
  lb.addEventListener('click', function (ev) { if (ev.target === lb) closeLightbox(); });

  Array.prototype.slice.call(document.querySelectorAll('[data-zoom-src]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      lbImg.src = btn.getAttribute('data-zoom-src') || '';
      lbImg.alt = btn.getAttribute('data-zoom-caption') || 'Pantalla de Lumen';
      lbCap.textContent = btn.getAttribute('data-zoom-caption') || '';
      lb.classList.add('is-open');
    });
  });
  /* === LUMEN_GUIA_MOBILE_ENHANCEMENTS_START === */
  if (searchInput) {
    searchInput.setAttribute('placeholder', 'Buscar tema: 4x1000, pareja, DIAN, Lumi...');
  }

  Array.prototype.slice.call(document.querySelectorAll('.doc-table')).forEach(function (tbl) {
    var headers = Array.prototype.slice.call(tbl.querySelectorAll('thead th')).map(function (th) {
      return th.textContent.trim();
    });
    if (!headers.length) return;
    Array.prototype.slice.call(tbl.querySelectorAll('tbody tr')).forEach(function (tr) {
      Array.prototype.slice.call(tr.querySelectorAll('td')).forEach(function (td, idx) {
        if (headers[idx] && !td.hasAttribute('data-col-label')) {
          td.setAttribute('data-col-label', headers[idx]);
        }
      });
    });
  });

  var topActions = document.querySelector('.top-actions');
  if (topActions && searchInput && !document.getElementById('btn-mob-search')) {
    var mobSearchBtn = document.createElement('button');
    mobSearchBtn.type = 'button';
    mobSearchBtn.id = 'btn-mob-search';
    mobSearchBtn.className = 'btn-mob-search-icon';
    mobSearchBtn.setAttribute('aria-label', 'Buscar en el manual');
    mobSearchBtn.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
    topActions.insertBefore(mobSearchBtn, topActions.firstChild);
    mobSearchBtn.addEventListener('click', function () {
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { searchInput.focus(); }, 220);
    });
  }

  var mobJumpWrap = document.querySelector('.mob-jump-bar .wrap');
  if (mobJumpWrap && mobSel && !document.getElementById('btn-mob-guides')) {
    var curPageObj = PAGES[0];
    PAGES.forEach(function (p) { if (p.id === currentPageId) curPageObj = p; });

    var rowDiv = document.createElement('div');
    rowDiv.className = 'mob-bar-inner';
    mobJumpWrap.insertBefore(rowDiv, mobSel);
    rowDiv.appendChild(mobSel);

    var guideBtn = document.createElement('button');
    guideBtn.type = 'button';
    guideBtn.id = 'btn-mob-guides';
    guideBtn.className = 'mob-guide-btn';
    guideBtn.setAttribute('aria-label', 'Cambiar entre las 10 guías del manual');
    guideBtn.innerHTML = '<span class="mob-guide-btn-label">Guía ' + curPageObj.num + '/10: ' + curPageObj.title + '</span>' +
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
    rowDiv.appendChild(guideBtn);

    var tocBtn = document.createElement('button');
    tocBtn.type = 'button';
    tocBtn.id = 'btn-mob-toc';
    tocBtn.className = 'mob-toc-btn';
    tocBtn.setAttribute('aria-label', 'Ver secciones de esta guía');
    tocBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg><span>Secciones (' + sections.length + ')</span>';
    rowDiv.appendChild(tocBtn);

    var mBackdrop = document.createElement('div');
    mBackdrop.className = 'mob-sheet-backdrop';

    var gSheet = document.createElement('div');
    gSheet.className = 'mob-sheet';
    gSheet.setAttribute('role', 'dialog');
    gSheet.setAttribute('aria-modal', 'true');
    gSheet.setAttribute('aria-label', 'Índice de las 10 guías');

    var gGroups = [];
    var gByGroup = {};
    PAGES.forEach(function (p) {
      if (!gByGroup[p.group]) { gByGroup[p.group] = []; gGroups.push(p.group); }
      gByGroup[p.group].push(p);
    });
    var gHtml = '';
    gGroups.forEach(function (gName) {
      gHtml += '<span class="mob-sheet-group-title">' + gName + '</span><ul class="mob-sheet-list">';
      gByGroup[gName].forEach(function (p) {
        var cls = p.id === currentPageId ? ' class="is-active"' : '';
        var bdg = p.badge ? '<span class="badge-new">' + p.badge + '</span>' : '';
        gHtml += '<li><a href="' + pageUrl(p) + '"' + cls + '><span>' + p.num + '. ' + p.title + '</span>' + bdg + '</a></li>';
      });
      gHtml += '</ul>';
    });
    gSheet.innerHTML = '<div class="mob-sheet-handle"></div><div class="mob-sheet-head"><strong>Las 10 guías del manual</strong><button type="button" class="mob-sheet-close" data-close-mob-sheets>Cerrar</button></div>' + gHtml;

    var sSheet = document.createElement('div');
    sSheet.className = 'mob-sheet';
    sSheet.setAttribute('role', 'dialog');
    sSheet.setAttribute('aria-modal', 'true');
    sSheet.setAttribute('aria-label', 'Secciones de esta guía');

    var mItemsHtml = sections.map(function (sec, idx) {
      var h2 = sec.querySelector('h2');
      var label = sec.getAttribute('data-toc-title') || (h2 ? h2.textContent : sec.id);
      var cls = idx === 0 ? ' class="is-active"' : '';
      return '<li><a href="#' + sec.id + '" data-mob-toc-link' + cls + '><span>' + label + '</span></a></li>';
    }).join('');
    sSheet.innerHTML = '<div class="mob-sheet-handle"></div><div class="mob-sheet-head"><strong>En esta guía</strong><button type="button" class="mob-sheet-close" data-close-mob-sheets>Cerrar</button></div><ul class="mob-sheet-list">' + mItemsHtml + '</ul>';

    document.body.appendChild(mBackdrop);
    document.body.appendChild(gSheet);
    document.body.appendChild(sSheet);

    var mobLinks = Array.prototype.slice.call(sSheet.querySelectorAll('[data-mob-toc-link]'));
    function closeAllMobSheets() {
      mBackdrop.classList.remove('is-open');
      gSheet.classList.remove('is-open');
      sSheet.classList.remove('is-open');
    }

    guideBtn.addEventListener('click', function () {
      sSheet.classList.remove('is-open');
      mBackdrop.classList.add('is-open');
      gSheet.classList.add('is-open');
    });
    tocBtn.addEventListener('click', function () {
      gSheet.classList.remove('is-open');
      mBackdrop.classList.add('is-open');
      sSheet.classList.add('is-open');
    });
    mBackdrop.addEventListener('click', closeAllMobSheets);
    Array.prototype.slice.call(document.querySelectorAll('[data-close-mob-sheets]')).forEach(function (btn) {
      btn.addEventListener('click', closeAllMobSheets);
    });
    mobLinks.forEach(function (a) { a.addEventListener('click', closeAllMobSheets); });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeAllMobSheets();
    });

    if ('IntersectionObserver' in window && sections.length > 0) {
      var ioMob = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var h = '#' + entry.target.id;
            mobLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === h); });
          }
        });
      }, { rootMargin: '-18% 0px -68% 0px', threshold: 0.05 });
      sections.forEach(function (s) { ioMob.observe(s); });
    }
  }
  /* === LUMEN_GUIA_MOBILE_ENHANCEMENTS_END === */
})();