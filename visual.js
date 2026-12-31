'use strict';
window.visuals = (() => {
  const html = document.documentElement;
  const viewer = document.getElementById('viewer');
  const focus = document.getElementById('focusMode');
  function picture(e, withStar = true) {
    const attrs = `class="scene" data-scene="${eventCatalog.indexOf(eventsById.get(e.id))}" data-image="${e.image}"`;
    const image = `<button ${attrs} data-event="${e.id}" aria-label="Увеличить · ${esc(e.title)}">${painting(e)}</button>`;
    return image + (withStar ? star('sceneStars',e.starId,'Избранное · картина ' + e.title) : '');
  }
  function scene(c, withStar = true) {
    return scenesForChapter(c).map(e => picture(e,withStar)).join('');
  }
  function figure(e) {
    return '<figure class="feature">' + picture(e) +
      '<figcaption>' + eventAnchor(e) + '</figcaption></figure>';
  }
  function feature() {
    const choices = atlasItems('events');
    if (!choices.length) return '<div class="forest" aria-hidden="true"></div>';
    const e = choices[Math.floor(Date.now() / 86400000) % choices.length];
    return `<a class="feature" href="#events/${e.id}"><span class="scene">${painting(e)}</span>
      <small>Картина дня</small><b>${esc(e.title)}</b></a>`;
  }
  function painting({ image }) {
    if (separateScenes.has(image))
      return '<span class="painting" style="background:url(' + plateFile(image) + ') center/cover"></span>';
    if (image === 'baldr') return '<span class="painting farewell"></span>';
    if (!image.startsWith('sagas-'))
      return `<span class="painting" style="background:url(assets/scene-${image}.webp) center/cover"></span>`;
    const n = Number(image.slice(-1));
    return `<span class="painting" style="background-position:${(n % 2) * 100}% ${Math.floor(n / 2) * 50}%"></span>`;
  }

  const options = {
    theme: ['Тема', { auto: 'Системная', light: 'Пергамент', dark: 'Северная ночь' }],
    type: ['Шрифт чтения', { literata: 'Literata', golos: 'Golos Text', classic: 'Georgia' }],
    size: ['Размер текста', { normal: 'Обычный', large: 'Крупный', extra: 'Очень крупный' }],
    lines: ['Межстрочный интервал', { standard: 'Обычный', airy: 'Увеличенный', tight: 'Компактный' }],
    width: ['Ширина текста', { standard: 'Средняя', narrow: 'Узкая', wide: 'Широкая' }],
    contrast: ['Контраст', { normal: 'Обычный', high: 'Высокий' }],
    decor: ['Оформление', { full: 'С орнаментом', plain: 'Минимальное' }],
    motion: ['Движение', { full: 'Эффекты и переходы', calm: 'Только переходы', off: 'Выключено' }],
  };
  function preference(key) {
    const value = key === 'theme' ? S.theme : S.appearance?.[key];
    const choices = options[key][1];
    return Object.hasOwn(choices, value) ? value : Object.keys(choices)[0];
  }
  function apply() {
    for (const key of Object.keys(options)) html.dataset[key] = preference(key);
    paint();
  }
  let install, installed = false;
  window.addEventListener('appinstalled', () => {
    installed = true;
    install = null;
    installation();
  });
  function installation() {
    const action = document.getElementById('installAtlas');
    if (!action) return;
    if (installed || matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
      action.textContent = 'Приложение установлено';
    } else if (install) {
      action.innerHTML = '<button class="btn">Установить атлас</button>';
      action.firstChild.onclick = async () => {
        action.firstChild.disabled = true;
        const request = install;
        install = null;
        try {
          await request.prompt();
          installation();
        } catch {
          action.textContent = 'Не удалось открыть установку. Попробуйте через меню браузера.';
        }
      };
    } else
      action.textContent =
        'Для установки выберите «На экран Домой» или «Установить приложение» в меню браузера, если доступно.';
  }
  function settings() {
    const box = $('#appearance');
    const choices = keys => '<div class="preferences">' + keys.map(key => {
      const [label, values] = options[key];
      return `<label>${label}<select name="${key}">` +
        Object.entries(values).map(([k, v]) =>
          `<option value="${k}" ${preference(key) === k ? 'selected' : ''}>${v}</option>`).join('') +
        '</select></label>';
    }).join('') + '</div>';
    box.innerHTML = '<h2>Оформление</h2>' + choices(['theme', 'type', 'size']) +
      '<p class="lead sample">Ветви Иггдрасиля простираются над девятью мирами.</p>' +
      '<details><summary>Дополнительные параметры</summary>' +
      choices(['contrast', 'decor', 'motion', 'width', 'lines']) + '</details>';
    box.onchange = ({ target }) => {
      const key = target.name;
      if (key === 'theme') S.theme = target.value;
      else (S.appearance ||= {})[key] = target.value;
      save();
      apply();
    };

  }
  function immersive(on) {
    html.classList.toggle('immersive', on);
    focus.innerHTML = on ? '✕ Выйти' : icon('expand');
    focus.title = on ? 'Выйти из режима погружения' : 'Режим погружения';
    focus.setAttribute('aria-label', on ? 'Выйти из режима погружения' : 'Режим погружения');
    focus.setAttribute('aria-pressed', on);
  }
  function screen(page, id, extra) {
    html.dataset.world =
      page === 'tree' && id === 'worlds' && $('.worldMap .current')
        ? extra
        : page === 'person' && db[id]?.world === id && $('.profile')
          ? id
          : '';
    focus.hidden = !(page === 'gallery' || page === 'tree' && !!$('.worldMap, .gtMap') || (page === 'events' || page === 'books') && id);
    immersive(!focus.hidden && !!history.state.immersive);
    html.dataset.page = page;
    const map = $('.worldMap');
    if (map) mapControls(map);
  }
  function init() {
    if (!S.appearance || typeof S.appearance !== 'object' || Array.isArray(S.appearance)) S.appearance = {};
    apply();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      install = e;
      installation();
    });
    focus.onclick = atlasNav.immerse;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]') && html.classList.contains('immersive')) atlasNav.back();
    });
    root.addEventListener('click', openPicture);
    atlasNav.layer('picture', drawPicture);
  }
  function openPicture(e) {
    const target = e.target.closest(
      '[data-plate], [data-picture], button[data-scene]',
    );
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (target.dataset.plate) {
      const items = target.closest('.articleImage') ? [db[target.dataset.plate]] : atlasItems(target.dataset.category);
      const index = items.findIndex(e => e.id === target.dataset.plate);
      if (index >= 0) show(items,index,null,true,target);
    } else if (target.dataset.image) {
      const entry = eventsById.get(target.dataset.event);
      const event = availableEvent(entry);
      if (event && target.closest('.eventDetail')) {
        const items = availableStories().find(e => e.id === (event.storyId || event.id))?.scenes || [];
        show(items,items.findIndex(e => e.id === event.id),event,items.length > 1,target);
      } else if (event && target.closest('.atlasGrid')) {
        const items = atlasItems('events');
        show(items,items.findIndex(e => e.id === event.id),event,true,target);
      } else if (event) show([event], 0, event, false, target);
    } else if (target.dataset.picture) {
      show([db[target.dataset.picture]], 0, null, false, target);
    }
  }
  // Pinch and drag share a single pointer set. A pinch must never trigger a swipe.
  function gestures(el, { zoom, pan, swipe }) {
    const points = new Map();
    let start, distance, tap;
    const span = () => {
      const [a, b] = [...points.values()];
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };
    el.onpointerdown = (e) => {
      if (e.button !== 0) return;
      points.set(e.pointerId, e);
      start = points.size === 1 ? e : null;
      if (points.size === 2) distance = span();
    };
    el.onpointermove = (e) => {
      const prev = points.get(e.pointerId);
      if (!prev) return;
      points.set(e.pointerId, e);
      if (points.size === 2) {
        const d = span();
        if (distance) zoom(d / distance);
        distance = d;
      } else if (points.size === 1) {
        pan(e.clientX - prev.clientX, e.clientY - prev.clientY);
      }
      if (!start || Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 8)
        el.setPointerCapture(e.pointerId);
    };
    el.onpointerup = (e) => {
      if (points.delete(e.pointerId) && start) {
        const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
        if (Math.hypot(dx,dy) < 8 && !e.target.closest('button')) {
          if (tap && e.timeStamp - tap.timeStamp < 320 && Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY) < 30) {
            zoom(null);
            tap = null;
          } else tap = e;
        } else swipe?.(dx,dy);
      }
      start = null;
    };
    el.onpointercancel = (e) => {
      points.delete(e.pointerId);
      start = null;
    };
  }
  function mapControls(map) {
    const panel = document.createElement('div');
    panel.className = 'mapFrame';
    panel.setAttribute('role','region');
    panel.setAttribute('aria-label','Карта миров');
    map.before(panel);
    panel.append(map);
    panel.insertAdjacentHTML('beforebegin',
      '<div class="mapControls"><button aria-label="Уменьшить карту">−</button><button>Вся карта</button><button aria-label="Увеличить карту">+</button></div>');
    const selected = map.querySelector('.current');
    let scale = selected ? 2 : 1, x = 50, y = 50;
    function center(point) {
      x = parseFloat(point.style.left);
      y = parseFloat(point.style.top);
      draw();
    }
    function draw() {
      const bound = n => Math.max(50 / scale,Math.min(100 - 50 / scale,n));
      x = bound(x);
      y = bound(y);
      map.style.transform = 'translate(' + (50-x*scale) + '%, ' + (50-y*scale) + '%) scale(' + scale + ')';
      panel.dataset.scale = scale;
      if (scale > 1 && !map.dataset.requested) {
        map.dataset.requested = 'true';
        upgrade(map,'tree');
      }
    }
    if (selected) center(selected);
    if (history.state?.map && history.state.filter === treeFilter()) {
      ({scale,x=50,y=50} = history.state.map);
    }
    draw();
    panel.snapshot = () => ({scale,x,y});
    const [minus,reset,plus] = panel.previousElementSibling.children;
    minus.onclick = () => { scale = Math.max(1,scale/1.4); draw(); };
    reset.onclick = () => { scale = 1; x = y = 50; draw(); };
    plus.onclick = () => { scale = Math.min(3,scale*1.4); draw(); };
    function move(dx, dy, factor, px, py) {
      const next = Math.max(1, Math.min(3, scale * factor));
      x += 100 * (dx / scale + px * (1 / scale - 1 / next)) / panel.clientWidth;
      y += 100 * (dy / scale + py * (1 / scale - 1 / next)) / panel.clientHeight;
      scale = next;
      draw();
    }
    mapGestures(panel, move, (px, py) => scale > 1 ? reset.click() : move(0, 0, 2, px, py));
    panel.tabIndex = 0;
    panel.onkeydown = e => {
      const pan = { ArrowRight:[52,0], ArrowLeft:[-52,0], ArrowDown:[0,52], ArrowUp:[0,-52] };
      if (Object.hasOwn(pan, e.key)) move(...pan[e.key], 1, 0, 0);
      else if (e.key === 'Home') reset.click();
      else if (e.key === '+' || e.key === '=') plus.click();
      else if (e.key === '-') minus.click();
      else return;
      e.preventDefault();
    };
    map.onfocusin = ev => { if (ev.target.matches(':focus-visible')) center(ev.target); };
    map.ondragstart = () => false;
  }
  function upgrade(stage,id) {
    const target = stage.firstChild;
    const original = new Image();
    original.onload = () => {
      if (stage.firstChild !== target) return;
      if (target.tagName === 'IMG') target.src = original.src;
      else target.style.backgroundImage = 'url(' + original.src + ')';
    };
    const fallback = () => {
      if (viewer.contains(stage) && stage.firstChild === target && stage.matches('.stage')) {
        viewer.querySelector('#counter').textContent = 'Миниатюра';
      }
    };
    original.onerror = fallback;
    original.src = plateFile(id,true) + (navigator.onLine ? '' : '?saved');
  }
  function show(items, index, event, atlas, opener) {
    if (!items[index]) return;
    return atlasNav.open('picture', {
      ids:items.map(item => item.id), current:items[index].id, scene:!!event, atlas,
    }, opener);
  }
  function drawPicture(saved) {
    const {scene, atlas, ids, current} = saved;
    const available = scene ? new Map(availableEvents().map(e => [e.id,e])) : null;
    const items = ids.map(id => scene ? available.get(id) : db[id]).filter(e =>
      e && (scene || eligible(e) && (!atlas || imageKnown(e))));
    let index = items.findIndex(e => e.id === current);
    if (index < 0) return;
    let event = scene && items[index];
    const isScene = !!event;
    viewer.innerHTML = `<div class="viewerTop"><span id="counter" aria-live="polite"></span>
      <button aria-label="Уменьшить" data-minus>−</button><button data-reset>100%</button>
      <button aria-label="Увеличить" data-plus>+</button><button aria-label="Закрыть" data-close autofocus>✕</button></div>
      <div class="stage"></div>
      <div class="caption"><h2 id="pictureTitle"></h2><p></p></div>
      <div class="viewerActions"><button aria-label="Предыдущая картина" data-prev>←</button>
      <a class="btn" id="openEntry">К карточке</a><span id="favorite"></span>
      <button aria-label="Следующая картина" data-next>→</button></div>`;
    const el = (s) => viewer.querySelector(s);
    const stage = el('.stage');
    let scale, x, y;
    function transform() {
      const img = stage.firstChild;
      const limitX = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2);
      const limitY = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2);
      x = Math.max(-limitX, Math.min(limitX, x));
      y = Math.max(-limitY, Math.min(limitY, y));
      img.style.setProperty("--inverse", 1 / scale);
      img.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
      el('[data-reset]').textContent = Math.round(scale * 100) + '%';
    }
    function zoom(factor) {
      if (factor === null) factor = scale === 1 ? 2 : 0;
      scale = Math.max(1, Math.min(5, scale * factor));
      transform();
    }
    function sceneControls() {
      const actions = el('.viewerActions');
      const detail = !!root.querySelector('.eventDetail');
      const points = [...event.marks,...event.details];
      actions.innerHTML = (points.length ?
        '<button class="btn" aria-pressed="false" data-identify>Изучить картину</button>' : '') +
        (detail ? '' : eventAnchor(event,'К событию →'));
      actions.hidden = !actions.children.length;
      if (atlas) {
        actions.insertAdjacentHTML('afterbegin','<button aria-label="Предыдущая картина" data-prev>←</button>');
        actions.insertAdjacentHTML('beforeend','<button aria-label="Следующая картина" data-next>→</button>');
        for (const dir of ['prev','next']) {
          const btn = el('[data-' + dir + ']');
          btn.disabled = items.length < 2;
          btn.onclick = () => { draw(dir === 'prev' ? -1 : 1); el('[data-' + dir + ']').focus(); };
        }
      }
      actions.hidden = false;
      actions.insertAdjacentHTML('beforeend', star('sceneStars',event.starId,'Избранное · картина ' + event.title));
      const button = el('[data-identify]');
      if (!button) return;
      const list = el('.caption p');
      function identify(i) {
        const {id,label,kind,notes} = points[i];
        const roles = notes.map(([chapter,p,text]) =>
          '<span>' + (p ? citation([chapter,p]) : source(chap[chapter])) + ' · ' + esc(text) + '</span>').join('');
        for (const b of viewer.querySelectorAll('[data-point]'))
          b.setAttribute('aria-pressed', Number(b.dataset.point) === i);
        el('.roleInfo').innerHTML = kind + ' · ' + (id ? link(id) : esc(label)) + roles;
        el('.roleInfo').scrollIntoView({block:'nearest'});
      }
      button.onclick = () => {
        const on = button.getAttribute('aria-pressed') !== 'true';
        button.setAttribute('aria-pressed', on);
        stage.firstChild.replaceChildren();
        list.replaceChildren();
        if (!on) return;
        points.forEach(({id,label:local,kind,point:[x,y]},i) => {
          const label = esc(local || nameOf(db[id]));
          const attrs = `data-point="${i}" aria-pressed="false"`;
          stage.firstChild.insertAdjacentHTML('beforeend',
            `<button class="mark" ${attrs} style="left:${x}%;top:${y}%" aria-label="${label}">${i+1}</button>`);
          list.insertAdjacentHTML('beforeend', `<button class="chip" ${attrs}>${i+1} · ${kind} · ${label}</button>`);
          stage.firstChild.lastChild.onclick = list.lastChild.onclick = () => identify(i);
        });
        list.insertAdjacentHTML('beforeend','<span class="roleInfo" aria-live="polite"></span>');
      };
    }
    function draw(delta = 0) {
      if (isScene && !atlas && delta) return;
      scale = 1;
      x = y = 0;
      if (isScene) {
        if (atlas) {
          index = (index + delta + items.length) % items.length;
          event = items[index];
          el('.caption p').replaceChildren();
        }
        stage.innerHTML = painting(event);
        if (separateScenes.has(event.image)) upgrade(stage,event.image);
        el('#pictureTitle').textContent = event.title;
        el('#counter').textContent = 'Сюжет';
        sceneControls();
      } else {
        index = (index + delta + items.length) % items.length;
        const entry = items[index];
        if (atlas && hasPlate(entry)) {
          stage.innerHTML = '<img alt="" class="fullPlate" src="' + plateFile(entry.id) + '">';
          upgrade(stage,entry.id);
        } else stage.innerHTML = art(entry);
        el('#counter').textContent = items.length > 1 ? index + 1 + ' / ' + items.length : '';
        el('#pictureTitle').textContent = nameOf(entry);
        el('.caption p').textContent = roleOf(entry);
        el('#openEntry').href = '#person/' + entry.id;
        el('#openEntry').hidden = location.hash.split('/').slice(0,2).join('/') === '#person/' + entry.id;
        el('#favorite').innerHTML = star('stars', entry.id);
        for (const b of viewer.querySelectorAll('[data-prev],[data-next]')) b.hidden = items.length < 2;
      }
      transform();
    }
    el('[data-close]').onclick = atlasNav.back;
    viewer.oncancel = e => { e.preventDefault(); atlasNav.back(); };
    el('[data-prev]').onclick = () => draw(-1);
    el('[data-next]').onclick = () => draw(1);
    el('[data-plus]').onclick = () => zoom(1.4);
    el('[data-minus]').onclick = () => zoom(1 / 1.4);
    el('[data-reset]').onclick = () => zoom(0);
    viewer.onkeydown = (e) => {
      if (e.key === 'ArrowRight') draw(1);
      if (e.key === 'ArrowLeft') draw(-1);
      if (e.key === '+') zoom(1.4);
      if (e.key === '-') zoom(1 / 1.4);
      if (['ArrowRight','ArrowLeft','+','-'].includes(e.key)) atlasNav.updateLayer(viewer.snapshot());
    };
    gestures(stage, {
      zoom,
      pan(dx, dy) {
        if (scale === 1) return;
        x += dx;
        y += dy;
        transform();
      },
      swipe(dx, dy) {
        if (scale > 1) return;
        if (dy > 75 && dy > Math.abs(dx)) atlasNav.back();
        else if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)) draw(dx < 0 ? 1 : -1);
      },
    });
    viewer.snapshot = () => ({
      current:items[index].id, scale, x, y,
      identify:el('[data-identify]')?.getAttribute('aria-pressed') === 'true',
      point:el('[data-point][aria-pressed=true]')?.dataset.point,
    });
    viewer.showModal();
    draw();
    if (saved.identify) {
      el('[data-identify]')?.click();
      if (saved.point != null) el('[data-point="' + saved.point + '"]')?.click();
    }
    if (saved.scale) {
      ({scale,x,y} = saved);
      transform();
    }
    // Keep Forward useful even when there was no outgoing link to capture the view.
    viewer.onclick = viewer.onpointerup = () => {
      if (viewer.open && stage.isConnected) atlasNav.updateLayer(viewer.snapshot());
    };
    if (isScene) {
      const observer = new ResizeObserver(() => {
        if (stage.isConnected && viewer.open) transform();
        else observer.disconnect();
      });
      observer.observe(stage);
      viewer.addEventListener('close', () => observer.disconnect(), { once: true });
    }
  }
  return { installation, painting, figure, init, immersive, show, settings, screen, scene, picture, feature };
})();
