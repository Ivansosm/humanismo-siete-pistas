/* Cámara espacial y exploración local. No depende de servicios externos. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const scenes = $$('.scene');
  const camera = $('#camera');
  const stage = $('#stage');
  const overview = $('#overview');
  const mapToggle = $('#map-toggle');
  const readerToggle = $('#reading-toggle');
  const progress = $('.progress-track');
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hashId = () => location.hash.replace(/^#\/?/, '');
  let current = Math.max(0, scenes.findIndex(scene => scene.id === hashId()));
  let mapOpen = false;
  let reading = false;
  let reduced = prefersReduced.matches;
  let announcementTimer;

  const cases = {
    rio: {
      heading: 'Recoger, clasificar y convertir los hallazgos en información.',
      text: 'La asociación KRAKE y sus colaboradores recogen residuos del Rin y los clasifican. La información permite discutir qué se encuentra en el río y en qué condiciones.',
      caution: 'El recolector intercepta una parte de la corriente. La prevención y las decisiones sobre las fuentes de contaminación siguen siendo necesarias.',
      pistas: 'Relación con las pistas: educación, cooperación y cuidado ambiental.',
      drawing: '<path d="M20 120Q65 88 110 120T200 120T280 120M20 170Q65 138 110 170T200 170T280 170M20 220Q65 188 110 220T200 220T280 220" fill="none" stroke="#62babb" stroke-width="8"/><path d="M110 65V150Q150 185 190 150V65" fill="#d3e8df" stroke="#194a59" stroke-width="5"/><path d="M112 90h76m-76 25h76m-65-50v95m24-95v106m24-106v95" stroke="#4e8c85" stroke-width="2"/><rect x="52" y="101" width="16" height="31" rx="4" fill="#b5cc67" transform="rotate(24 60 115)"/><circle cx="226" cy="161" r="10" fill="#13555e"/>'
    },
    redes: {
      heading: 'Evaluar el material y sus efectos.',
      text: 'En el cultivo de mejillones se prueban redes de bioplástico como alternativa al polipropileno. La experiencia une el conocimiento del productor con la evaluación científica.',
      caution: 'El documental advierte sobre la duración de las redes, el uso de cultivos para fabricar materiales y la degradación en el agua, que todavía se investiga.',
      pistas: 'Relación con las pistas: oportunidades, producción y decisiones éticas.',
      drawing: '<path d="M75 35h150l-12 176q-63 65-126 0Z" fill="#dce9c5" stroke="#1b5f62" stroke-width="5"/><g stroke="#75a697" stroke-width="2"><path d="M77 65h146M79 98h142M82 131h136M84 164h132M87 197h126M108 37l8 195M150 37v218M192 37l-8 195"/></g><g fill="#1b505b" stroke="#f4f9f1" stroke-width="3"><ellipse cx="115" cy="112" rx="15" ry="26" transform="rotate(24 115 112)"/><ellipse cx="168" cy="149" rx="15" ry="26" transform="rotate(-20 168 149)"/><ellipse cx="124" cy="194" rx="15" ry="26" transform="rotate(16 124 194)"/></g>'
    },
    surf: {
      heading: 'Recuperar materiales abre posibilidades que deben comprobarse.',
      text: 'Nomads Surfing explora productos elaborados con materiales reciclados y recupera residuos de equipos de surf. El caso relaciona emprendimiento, adaptación técnica y cuidado del mar.',
      caution: 'Persisten dificultades de durabilidad y de reciclaje. También debe examinarse si los nuevos accesorios liberan micropartículas al usarse.',
      pistas: 'Relación con las pistas: producción, equilibrio ambiental y modernidad ética.',
      drawing: '<path d="M140 25Q55 110 105 252Q155 230 175 160Q195 85 140 25Z" fill="#a8d6c1" stroke="#164d5b" stroke-width="5"/><path d="M140 30Q122 132 108 245" fill="none" stroke="#d8f3d0" stroke-width="6"/><path d="M46 189Q77 163 103 185M177 214Q222 186 264 212M28 242Q64 216 91 237" fill="none" stroke="#459ba4" stroke-width="6"/><path d="M181 57Q231 74 231 120" fill="none" stroke="#1e6e6d" stroke-width="4"/><path d="m217 109 15 13 8-18" fill="none" stroke="#1e6e6d" stroke-width="4"/><circle cx="234" cy="155" r="18" fill="#d9e99b"/>'
    }
  };
  const territories = {
    digital: {
      title: 'La conversación necesita fuentes y reglas de respeto.',
      text: 'Las redes permiten difundir una causa y vincular personas. Ante la polarización, propongo contrastar mensajes y moderar encuentros donde se puedan expresar desacuerdos sin deshumanizar a nadie.',
      check: 'Qué observaría: comprensión del mensaje, diversidad de voces y compromisos acordados.',
      channels: ['Redes sociales', 'Diálogo moderado', 'Encuentro local'],
      center: ['DIGNIDAD', 'Y DIÁLOGO']
    },
    rural: {
      title: 'El territorio define cómo debe circular la información.',
      text: 'Propongo combinar radio comunitaria, encuentros locales y materiales impresos comprensibles. El teléfono y los mensajes de texto pueden complementar el trabajo donde exista cobertura.',
      check: 'Qué observaría: participación de personas sin internet y capacidad de influir en las acciones.',
      channels: ['Radio comunitaria', 'Encuentro local', 'Material impreso'],
      center: ['VOZ EN EL', 'TERRITORIO']
    },
    accesible: {
      title: 'La accesibilidad se construye con quienes la necesitan.',
      text: 'Propongo subtítulos, alternativas de audio, contraste y lenguaje claro. El diseño debe revisarse con las personas involucradas e incluir apoyos presenciales cuando hagan falta.',
      check: 'Qué observaría: comprensión, autonomía y barreras que aún impiden participar.',
      channels: ['Texto y subtítulos', 'Audio y claridad', 'Apoyo presencial'],
      center: ['OPORTUNIDAD', 'DE PARTICIPAR']
    }
  };
  const organization = {
    mision: '<h3>Acercar el humanismo a decisiones cotidianas.</h3><p>Divulgar y construir con las comunidades conocimientos sobre dignidad, justicia social y cuidado de la vida, mediante canales accesibles y acciones con seguimiento.</p><p class="measures">El mensaje se adapta al contexto de las personas a quienes busca llegar.</p>',
    vision: '<h3>Comunidades con voz y posibilidades de actuar.</h3><p>Aspirar a una red de colaboración que conecte la difusión global con procesos locales, de modo que las personas comprendan sus derechos y participen en decisiones sobre su entorno.</p><p class="measures">Es un horizonte propuesto, no un resultado ya alcanzado.</p>',
    objetivos: '<h3>Objetivos que puedan revisarse.</h3><ul><li>Divulgar información clara y verificable.</li><li>Facilitar participación con canales accesibles.</li><li>Revisar y comunicar los compromisos cumplidos.</li></ul><p class="measures">Indicadores: comprensión, participación y compromisos cumplidos. Metas por acordar con la comunidad.</p>'
  };

  function renderCase(key) {
    const item = cases[key] || cases.rio;
    $('#case-panel').innerHTML = `<div class="case-art" role="img" aria-label="Ilustración conceptual del caso seleccionado"><svg viewBox="0 0 300 275" aria-hidden="true">${item.drawing}</svg></div><div><h3>${item.heading}</h3><p>${item.text}</p><p class="case-caution">${item.caution}</p><p class="case-pistas">${item.pistas}</p></div>`;
    $('#case-panel').setAttribute('aria-labelledby', `tab-${key}`);
  }
  function renderTerritory(key) {
    const item = territories[key] || territories.digital;
    $('#territory-detail').innerHTML = `<h3>${item.title}</h3><p>${item.text}</p><p class="channel-check">${item.check}</p>`;
    const positions = [[90, 55], [388, 55], [240, 215]];
    const nodes = positions.map(([x, y], i) => `<g><circle cx="${x}" cy="${y}" r="24"/><text x="${x}" y="${y + (i === 2 ? 47 : -35)}">${item.channels[i]}</text></g>`).join('');
    $('#channel-map').innerHTML = `<svg viewBox="0 0 480 275" aria-hidden="true"><path d="M240 125L90 55M240 125L388 55M240 125L240 215"/>${nodes}<g class="channel-center"><circle cx="240" cy="125" r="58"/><text x="240" y="120">${item.center[0]}</text><text x="240" y="141">${item.center[1]}</text></g></svg>`;
    $('#channel-map').setAttribute('aria-label', `Canales propuestos: ${item.channels.join(', ')}.`);
  }
  function wireTabs(attribute, render, initial) {
    const buttons = $$(`[${attribute}]`);
    const activate = button => {
      buttons.forEach(tab => {
        const selected = tab === button;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
      });
      render(button.getAttribute(attribute));
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => activate(button));
      button.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft') next = (index + buttons.length - 1) % buttons.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = buttons.length - 1;
        if (next !== undefined) {
          event.preventDefault(); event.stopPropagation();
          activate(buttons[next]); buttons[next].focus();
        }
      });
    });
    render(initial);
  }
  function fitCamera(wide = false) {
    if (reading || innerWidth < 800) { camera.style.transform = 'none'; return; }
    const bounds = stage.getBoundingClientRect();
    const zoom = wide
      ? Math.min((bounds.width - 60) / 9900, (bounds.height - 45) / 6500)
      : Math.min((bounds.width - 70) / 1200, (bounds.height - 38) / 700, 1.3);
    const scene = scenes[current];
    const x = wide ? 4850 : Number(scene.dataset.x);
    const y = wide ? 3250 : Number(scene.dataset.y);
    camera.style.transform = `translate(${bounds.width / 2 - x * zoom}px, ${bounds.height / 2 - y * zoom}px) scale(${zoom})`;
    document.documentElement.style.setProperty('--zoom', String(zoom));
  }
  function updateSceneAccessibility() {
    scenes.forEach((scene, index) => {
      scene.classList.toggle('active', index === current);
      scene.inert = !reading && (index !== current || mapOpen);
      if (reading || (index === current && !mapOpen)) scene.removeAttribute('aria-hidden');
      else scene.setAttribute('aria-hidden', 'true');
    });
  }
  function updateNavigation() {
    const scene = scenes[current];
    $('#counter').textContent = `${current + 1} / ${scenes.length}`;
    $('#scene-title').textContent = scene.dataset.title;
    $('#chapter-label').textContent = scene.dataset.chapter;
    $('#previous').disabled = current === 0;
    $('#next').disabled = current === scenes.length - 1;
    progress.setAttribute('aria-valuemax', String(scenes.length));
    progress.setAttribute('aria-valuenow', String(current + 1));
    progress.setAttribute('aria-valuetext', `Escena ${current + 1} de ${scenes.length}: ${scene.dataset.title}`);
    $('#progress-fill').style.width = `${(current + 1) / scenes.length * 100}%`;
    $$('[data-map-index]').forEach(button => button.classList.toggle('current', Number(button.dataset.mapIndex) === current));
  }
  function announce() {
    clearTimeout(announcementTimer);
    announcementTimer = setTimeout(() => { $('#announcement').textContent = `Escena ${current + 1} de ${scenes.length}. ${scenes[current].dataset.title}.`; }, reduced ? 10 : 250);
  }
  function goTo(index, focus = false) {
    if (!Number.isInteger(index) || index < 0 || index >= scenes.length) return;
    const oldScene = scenes[current]; current = index;
    if (mapOpen) closeMap(false);
    if (document.activeElement && oldScene.contains(document.activeElement) && oldScene !== scenes[current]) stage.focus({preventScroll: true});
    updateSceneAccessibility(); updateNavigation();
    if (reading) scenes[current].scrollIntoView({behavior: reduced ? 'instant' : 'smooth', block: 'start'});
    else { scenes[current].scrollTop = 0; stage.scrollTo(0, 0); fitCamera(); }
    try { history.replaceState(null, '', `#/${scenes[current].id}`); } catch (_) { /* Archivo local. */ }
    announce();
    if (focus && !reading) stage.focus({preventScroll: true});
    if (!reading) requestAnimationFrame(() => stage.scrollTo(0, 0));
  }
  function openMap() {
    if (reading) toggleReading(false);
    mapOpen = true; overview.hidden = false;
    mapToggle.setAttribute('aria-expanded', 'true');
    updateSceneAccessibility(); fitCamera(true);
    const target = $(`#overview-list [data-map-index="${current}"]`);
    if (target) target.focus({preventScroll: true});
  }
  function closeMap(restoreFocus = true) {
    mapOpen = false; overview.hidden = true;
    mapToggle.setAttribute('aria-expanded', 'false');
    updateSceneAccessibility(); fitCamera();
    if (restoreFocus) mapToggle.focus({preventScroll: true});
  }
  function toggleReading(force) {
    reading = typeof force === 'boolean' ? force : !reading;
    if (mapOpen) closeMap(false);
    document.body.classList.toggle('reading', reading);
    readerToggle.setAttribute('aria-pressed', String(reading));
    readerToggle.textContent = reading ? 'Presentar' : 'Leer';
    updateSceneAccessibility(); fitCamera();
    if (reading) scenes[current].scrollIntoView({block: 'start', behavior: 'instant'});
    else window.scrollTo({top: 0, behavior: 'instant'});
  }
  function updateMotion() {
    document.body.classList.toggle('reduce-motion', reduced);
    $('#motion-toggle').setAttribute('aria-pressed', String(reduced));
    $('#motion-toggle').textContent = reduced ? 'Animación reducida' : 'Movimiento';
  }
  function buildOverview() {
    $('#overview-list').innerHTML = scenes.map((scene, index) => `<button type="button" data-map-index="${index}"><span>${scene.dataset.chapter}</span>${scene.dataset.title}</button>`).join('');
    const nodes = scenes.map((scene, index) => `<g role="button" tabindex="0" data-map-index="${index}" aria-label="${scene.dataset.title}" transform="translate(${Number(scene.dataset.x) / 10} ${Number(scene.dataset.y) / 10})"><title>${scene.dataset.title}</title><circle r="20"/><text class="num" y="5">${index + 1}</text></g>`).join('');
    const path = scenes.map((scene, i) => `${i ? 'L' : 'M'}${Number(scene.dataset.x) / 10} ${Number(scene.dataset.y) / 10}`).join(' ');
    $('#overview-map').innerHTML = `<svg viewBox="0 0 990 650" aria-hidden="false" role="group" aria-label="Recorrido espacial de las escenas"><path d="${path}"/>${nodes}<text x="485" y="625">UNA MIRADA GLOBAL · DECISIONES SITUADAS</text></svg>`;
    $$('[data-map-index]').forEach(button => {
      const handler = () => goTo(Number(button.dataset.mapIndex), true);
      button.addEventListener('click', handler);
      if (button.tagName.toLowerCase() === 'g') button.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handler(); }
      });
    });
  }

  scenes.forEach(scene => { scene.style.left = `${scene.dataset.x}px`; scene.style.top = `${scene.dataset.y}px`; });
  wireTabs('data-case', renderCase, 'rio');
  wireTabs('data-org', key => { $('#org-panel').innerHTML = organization[key]; $('#org-panel').setAttribute('aria-labelledby', `org-tab-${key}`); }, 'mision');
  renderTerritory('digital');
  $('#territory').addEventListener('change', event => renderTerritory(event.target.value));
  buildOverview();
  $$('[data-go]').forEach(button => button.addEventListener('click', () => goTo(scenes.findIndex(scene => scene.id === button.dataset.go), true)));
  $('#next').addEventListener('click', () => goTo(current + 1));
  $('#previous').addEventListener('click', () => goTo(current - 1));
  mapToggle.addEventListener('click', () => mapOpen ? closeMap() : openMap());
  $('#overview-close').addEventListener('click', () => closeMap());
  readerToggle.addEventListener('click', () => toggleReading());
  $('#motion-toggle').addEventListener('click', () => { reduced = !reduced; updateMotion(); });
  $('#fullscreen-toggle').addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else $('#announcement').textContent = 'El navegador no ofrece pantalla completa. Puedes ampliar la ventana.';
    } catch (_) { $('#announcement').textContent = 'La pantalla completa no está disponible en este contexto.'; }
  });
  document.addEventListener('fullscreenchange', () => {
    $('#fullscreen-toggle').setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
    $('#fullscreen-toggle').textContent = document.fullscreenElement ? 'Salir de pantalla completa' : 'Pantalla completa';
    fitCamera(mapOpen);
  });
  document.addEventListener('keydown', event => {
    const target = event.target;
    if (event.key === 'Escape' && mapOpen) { event.preventDefault(); closeMap(); return; }
    if (target.closest('select,input,textarea,[role="tablist"],.reference-scroll') || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key.toLowerCase() === 'm') { event.preventDefault(); mapOpen ? closeMap() : openMap(); return; }
    if (reading || mapOpen) return;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') { event.preventDefault(); goTo(current + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') { event.preventDefault(); goTo(current - 1); }
    if (event.key === 'Home') { event.preventDefault(); goTo(0); }
    if (event.key === 'End') { event.preventDefault(); goTo(scenes.length - 1); }
  });
  window.addEventListener('hashchange', () => {
    const index = scenes.findIndex(scene => scene.id === hashId());
    if (index >= 0) goTo(index);
  });
  window.addEventListener('resize', () => fitCamera(mapOpen));
  stage.addEventListener('scroll', () => {
    if (!reading && (stage.scrollLeft || stage.scrollTop)) stage.scrollTo(0, 0);
  });
  if (prefersReduced.addEventListener) prefersReduced.addEventListener('change', event => { reduced = event.matches; updateMotion(); });
  updateMotion(); updateSceneAccessibility(); updateNavigation();
  camera.style.transition = 'none'; fitCamera();
  requestAnimationFrame(() => requestAnimationFrame(() => { stage.scrollTo(0, 0); camera.style.transition = ''; document.body.dataset.ready = 'true'; }));
})();
