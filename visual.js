'use strict';
window.visuals = (() => {
  const html = document.documentElement;
  const viewer = document.getElementById('viewer');
  const focus = document.getElementById('focusMode');
  const scenes = [
    ['g6 s3', 'Сотворение мира'],
    ['g11', 'Один у источника Мимира'],
    ['g12 s9', 'Создание Мьёльнира'],
    ['g19 s14', 'Путешествие в Утгард'],
    ['g16 s8', 'Связывание Фенрира'],
    ['g44 s22', 'Рагнарёк'],
    ['g33 s19', 'Прощание с Бальдром'],
    ['g10', 'Иггдрасиль и девять миров', 'ash'],
    ['g15 s11', 'Возведение стены Асгарда', 'wall'],
    ['g18 s10', 'Один уносит мёд поэзии', 'mead'],
    ['g23 s12', 'Яблоки Идунн', 'apples'],
    ['g29', 'Фрейр отдаёт меч Скирниру', 'sword'],
    ['g32 s17', 'Тор и Мировой змей', 'fishing'],
    ['g40 s21', 'Локи ускользает из сети', 'net'],
    ['s4', 'Суль и Мани', 'lights'],
    ['s6', 'Норны у источника Урд', 'norns'],
    ['s15', 'Поединок Тора и Грунгнира', 'duel'],
  ];
  function scene(c) {
    const n = scenes.findIndex(([ids]) => ids.split(' ').includes(c.id));
    if (n < 0 || !visible(c)) return '';
    return `<button class="scene" data-scene="${n}" aria-label="Увеличить · ${scenes[n][1]}">${painting(n)}</button>`;
  }
  function painting(n) {
    const file = scenes[n][2];
    if (file) return `<span class="painting" style="background:url(assets/scene-${file}.webp) center/cover"></span>`;
    if (n === 6) return '<span class="painting farewell"></span>';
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
  let install;
  async function offline(box) {
    const status = box.querySelector('[role=status]');
    status.textContent = 'Проверяем доступность офлайн…';
    try {
      if (!navigator.serviceWorker) throw Error();
      const ready = () => {
        status.textContent = navigator.serviceWorker.controller
          ? 'Атлас готов к работе офлайн'
          : 'Загружаем атлас для работы офлайн…';
      };
      ready();
      if (!navigator.serviceWorker.controller)
        navigator.serviceWorker.addEventListener('controllerchange', ready, { once: true });
      const storage = await navigator.storage?.estimate?.();
      if (storage)
        box.querySelector('small').textContent =
          'Данные сайта в браузере · ' + (storage.usage / 1048576).toFixed(1) + ' МБ';
    } catch {
      status.textContent = 'Не удалось проверить офлайн-режим';
    }
  }
  function installation() {
    const action = document.getElementById('installAtlas');
    if (!action) return;
    if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
      action.textContent = 'Приложение установлено';
    } else if (install) {
      action.innerHTML = '<button class="btn">Установить атлас</button>';
      action.firstChild.onclick = async () => {
        await install.prompt();
        install = null;
        installation();
      };
    } else
      action.textContent =
        'Для установки выберите «На экран Домой» или «Установить приложение» в меню браузера, если доступно.';
  }
  function settings() {
    const box = $('#appearance');
    box.innerHTML =
      '<h2>Оформление и чтение</h2><div class="preferences">' +
      Object.entries(options)
        .map(
          ([key, [label, values]]) =>
            `<label>${label}<select name="${key}">` +
            Object.entries(values)
              .map(
                ([k, v]) => `<option value="${k}" ${preference(key) === k ? 'selected' : ''}>${v}</option>`,
              )
              .join('') +
            '</select></label>',
        )
        .join('') +
      '</div><p class="lead sample">Ветви Иггдрасиля простираются над девятью мирами.</p>' +
      '<h2>Приложение</h2><p role="status"></p><small></small><p id="installAtlas"></p>';
    box.onchange = ({ target }) => {
      const key = target.name;
      if (key === 'theme') S.theme = target.value;
      else (S.appearance ||= {})[key] = target.value;
      save();
      apply();
    };
    installation();
    offline(box);
  }
  const modes = { gallery: 'Галерея', cards: 'Карточки', list: 'Список' };
  function views() {
    return (
      '<div class="viewModes" role="group" aria-label="Вид справочника">' +
      Object.entries(modes)
        .map(([k, v]) => `<button data-view="${k}">${v}</button>`)
        .join('') +
      '</div>'
    );
  }
  function directory() {
    const display = (mode) => {
      $('#results').dataset.layout = mode;
      document
        .querySelectorAll('[data-view]')
        .forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === mode));
    };
    display(Object.hasOwn(modes, S.layout) ? S.layout : 'cards');
    $('.viewModes').onclick = ({ target }) => {
      if (!target.dataset.view) return;
      display((S.layout = target.dataset.view));
      save();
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
    if (viewer.open) viewer.close();
    html.dataset.world =
      page === 'tree' && id === 'worlds' && $('.worldMap .current')
        ? extra
        : page === 'person' && db[id]?.world === id && $('.profile')
          ? id
          : '';
    focus.hidden = !['person', 'tree', 'books', 'study'].includes(page);
    if (html.dataset.page !== page || focus.hidden) immersive(false);
    html.dataset.page = page;
    const map = $('.worldMap');
    if (map) mapControls(map);
    if (page === 'person' && $('.portraitZoom')) {
      const picture = $('.portraitZoom');
      if (['h.', 'b.'].every((prefix) => S.study.cards?.[prefix + id]?.stage >= 3)) {
        picture.classList.add('learned');
        picture.insertAdjacentHTML('beforebegin', '<p class="masteryLabel">✓ Узнавание освоено</p>');
      }
      const items = matches('', '');
      const at = items.indexOf(db[id]);
      if (items.length < 2) return;
      function turn(step) {
        go('person', items[(at + step + items.length) % items.length].id);
      }
      picture.insertAdjacentHTML(
        'afterend',
        '<div class="turn"><button aria-label="Предыдущая карточка">' +
          icon('back') +
          '</button><span>' +
          (at + 1) +
          ' / ' +
          items.length +
          '</span><button aria-label="Следующая карточка">' +
          icon('right') +
          '</button></div>',
      );
      $('.turn button').onclick = () => turn(-1);
      $('.turn button:last-child').onclick = () => turn(1);
      let start;
      picture.ontouchstart = (e) => {
        start = e.touches.length === 1 ? e.touches[0] : null;
      };
      picture.ontouchend = (e) => {
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - start.clientY)) {
          e.preventDefault();
          turn(dx < 0 ? 1 : -1);
        }
      };
    }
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
    focus.onclick = () => immersive(!html.classList.contains('immersive'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !viewer.open && html.classList.contains('immersive')) immersive(false);
    });
    root.addEventListener('click', openPicture);
    let hold;
    root.addEventListener('pointerdown', (e) => {
      const link = e.target.closest('.entry, .portraits a');
      if (link && e.pointerType === 'touch') hold = setTimeout(() => gallery(link), 560);
    });
    for (const event of ['pointermove', 'pointerup', 'pointercancel', 'scroll']) {
      document.addEventListener(event, () => clearTimeout(hold), { capture: true, passive: true });
    }
  }
  function gallery(link) {
    if (!link.isConnected || viewer.open) return;
    const list = [...link.parentElement.querySelectorAll('a[href^="#person/"]')];
    show(
      list.map((a) => db[a.hash.split('/')[1]]),
      list.indexOf(link),
    );
  }
  function openPicture(e) {
    const target = e.target.closest(
      '[data-picture], [data-scene], [data-layout=gallery] .entry, .portraits a',
    );
    if (!target || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (target.matches('.portraits a') && !e.target.closest('.print')) return;
    e.preventDefault();
    if (target.dataset.scene) show([], 0, Number(target.dataset.scene));
    else if (target.dataset.picture) {
      const entries = matches('', '');
      show(entries, entries.indexOf(db[target.dataset.picture]));
    } else gallery(target);
  }
  // Pinch and drag share a single pointer set. A pinch must never trigger a swipe.
  function gestures(el, { zoom, pan, swipe }) {
    const points = new Map();
    let start, distance;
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
      if (points.delete(e.pointerId) && start) swipe?.(e.clientX - start.clientX, e.clientY - start.clientY);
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
    panel.tabIndex = 0;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Карта миров');
    map.before(panel);
    panel.append(map);
    panel.insertAdjacentHTML(
      'beforebegin',
      '<div class="mapControls"><button aria-label="Уменьшить карту">−</button><button>Вся карта</button><button aria-label="Увеличить карту">+</button></div>',
    );
    let scale = 1;
    function zoom(factor) {
      const next = Math.min(3, Math.max(1, scale * factor));
      const x = (panel.scrollLeft + panel.clientWidth / 2) / scale;
      const y = (panel.scrollTop + panel.clientHeight / 2) / scale;
      map.style.zoom = next;
      panel.style.touchAction = next > 1 ? 'none' : 'pan-y';
      scale = next;
      panel.scrollTo(x * scale - panel.clientWidth / 2, y * scale - panel.clientHeight / 2);
    }
    function fit() {
      zoom(0);
      panel.style.height = '';
      map.style.width = '';
      map.style.width = panel.clientWidth + 'px';
      panel.style.height = map.offsetHeight + 'px';
    }
    fit();
    const [minus, reset, plus] = panel.previousElementSibling.children;
    minus.onclick = () => zoom(0.8);
    reset.onclick = fit;
    plus.onclick = () => zoom(1.25);
    gestures(panel, { zoom, pan: (x, y) => panel.scrollBy(-x, -y) });
    map.ondragstart = () => false;
    const observer = new ResizeObserver(() => {
      if (!panel.isConnected) observer.disconnect();
      else if (map.offsetWidth !== panel.clientWidth) fit();
    });
    observer.observe(panel);
  }

  function show(items, index, sceneIndex) {
    const isScene = sceneIndex !== undefined;
    viewer.innerHTML = `<div class="viewerTop"><span id="counter"></span>
      <button aria-label="Уменьшить" data-minus>−</button><button data-reset>100%</button>
      <button aria-label="Увеличить" data-plus>+</button><button aria-label="Закрыть" data-close autofocus>✕</button></div>
      <div class="stage"></div>
      <div class="caption"><h2 id="pictureTitle"></h2><p></p></div>
      <div class="viewerActions"><button aria-label="Предыдущая карточка" data-prev>←</button>
      <a class="btn" id="openEntry">К карточке</a><span id="favorite"></span>
      <button aria-label="Следующая карточка" data-next>→</button></div>`;
    const el = (s) => viewer.querySelector(s);
    const stage = el('.stage');
    let scale, x, y;
    function transform() {
      const img = stage.firstChild;
      const limitX = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2);
      const limitY = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2);
      x = Math.max(-limitX, Math.min(limitX, x));
      y = Math.max(-limitY, Math.min(limitY, y));
      img.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
      el('[data-reset]').textContent = Math.round(scale * 100) + '%';
    }
    function zoom(factor) {
      scale = Math.max(1, Math.min(5, scale * factor));
      transform();
    }
    function draw(delta = 0) {
      scale = 1;
      x = y = 0;
      if (isScene) {
        stage.innerHTML = painting(sceneIndex);
        el('#pictureTitle').textContent = scenes[sceneIndex][1];
        el('#counter').textContent = 'Сюжет';
        el('.viewerActions').hidden = true;
      } else {
        index = (index + delta + items.length) % items.length;
        const entry = items[index];
        stage.innerHTML = art(entry);
        el('#counter').textContent = index + 1 + ' / ' + items.length;
        el('#pictureTitle').textContent = nameOf(entry);
        el('.caption p').textContent = S.safe === 2 ? entry.kind : entry.role;
        el('#openEntry').href = '#person/' + entry.id;
        el('#favorite').innerHTML = star('stars', entry.id);
        for (const b of viewer.querySelectorAll('[data-prev],[data-next]')) b.disabled = items.length < 2;
      }
      transform();
    }
    el('[data-close]').onclick = el('#openEntry').onclick = () => viewer.close();
    el('[data-prev]').onclick = () => draw(-1);
    el('[data-next]').onclick = () => draw(1);
    el('[data-plus]').onclick = () => zoom(1.4);
    el('[data-minus]').onclick = () => zoom(1 / 1.4);
    el('[data-reset]').onclick = () => zoom(0);
    el('#favorite').onclick = () => {
      const id = items[index].id;
      toggle(S.stars, id);
      for (const b of document.querySelectorAll('[data-list="stars"]')) {
        if (b.dataset.id === id) {
          b.classList.toggle('on', S.stars.includes(id));
          b.setAttribute('aria-pressed', S.stars.includes(id));
        }
      }
    };
    viewer.onkeydown = (e) => {
      if (e.key === 'ArrowRight') draw(1);
      if (e.key === 'ArrowLeft') draw(-1);
      if (e.key === '+') zoom(1.4);
      if (e.key === '-') zoom(1 / 1.4);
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
        if (dy > 75 && dy > Math.abs(dx)) viewer.close();
        else if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy)) draw(dx < 0 ? 1 : -1);
      },
    });
    viewer.showModal();
    draw();
  }
  return { init, settings, views, directory, screen, scene };
})();
