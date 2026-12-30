'use strict';

// Columns are stable across editions. Children grow upwards from the roots.
// Each cluster starts at a column in a row, ordered from crown to roots.
const greatRows = [
  {
    6: 'nordri sudri vestri austri',
    10: 'sinfjotli',
    12: 'brynhild sigurd gudrun gunnar hogni guttorm atli',
  },
  {
    3: 'brokk eitri ivaldi fjalar galar lit alvis',
    10: 'signy',
    12: 'sigmund hjordis alf',
    16: 'gjuki krimhild glaumvor kostbera vingi',
  },
  {
    2: 'thjalfi roskva ullr magni modi thrud',
    8: 'forseti',
    10: 'siggeir volsung ljod gilimi hjalprek',
    16: 'fafnir regin otr andvari agnar hjalmgunnar',
  },
  {
    1: 'egil jarnsaxa sif thor tyr heimdall baldr nanna hodr hermod bragi idunn rerir grimir',
    15: 'borghild roar svinta lingi hreidmar mime bredi skadiman',
  },
  {
    0: 'tanngrisnir tanngnjostr gullfaxi hrungnir mokkurkalfi vidar vali',
    8: 'hlin fulla',
    12: 'sigi',
    14: 'grani',
    16: 'volund slagfid egilarcher bodvild amiliag',
  },
  {
    1: 'thrym geirrod hymir grid rind jord frigg',
    11: 'odin',
    13: 'valiloki narvi sleipnir fenrir jormungandr hel',
    20: 'vadi nidud',
  },
  {
    2: 'hugi logi elli utgardloki',
    7: 'huginn muninn',
    13: 'sigyn loki svadilfari angrboda',
    18: 'garm modgud skoll hati',
  },
  {
    3: 'fjolnir skirnir gullinbursti',
    7: 'geri freki vili ve',
    14: 'farbauti laufey',
    17: 'gunnlod thokk hyrrokkin',
  },
  {
    1: 'freya freyr gerd beli skadi',
    8: 'bor bestla',
    12: 'hoenir kvasir',
    15: 'baugi suttung',
    18: 'sol mani glen',
  },
  {
    0: 'eir lofn var vor sjofn syn saga gna gefjon',
    10: 'thrudgelmir',
    13: 'bergelmir mimir',
    16: 'mundilfari har jafnhar thridi gylfi vala',
  },
  {
    0: 'njord gymir aurboda thjazi aegir ran fimafeng eldir buri bolthorn ymir audhumla',
    13: 'urd verdandi skuld gilling',
    18: 'ask embla lif lifthrasir',
  },
  { 3: 'surtr hrym', 5: 'groa aurvandil', 10: 'nidhogg ratatosk heidrun saehrimnir' },
];

function drawAsh(canvas) {
  const ctx = canvas.getContext('2d');
  let seed = 41;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.translate(2100, 0);
  const sky = ctx.createRadialGradient(0, 1250, 50, 0, 1250, 2150);
  sky.addColorStop(0, '#386658');
  sky.addColorStop(0.65, '#102e2e');
  sky.addColorStop(1, '#061516');
  ctx.fillStyle = sky;
  ctx.fillRect(-2100, 0, 4200, 2860);
  ctx.strokeStyle = '#edd08755';
  for (const radius of [1080, 1100, 1180]) {
    ctx.beginPath();
    ctx.arc(0, 1330, radius, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  for (let i = 0; i < 120; i++) {
    ctx.save();
    ctx.translate(0, 1330);
    ctx.rotate((i * Math.PI) / 60);
    ctx.fillStyle = '#edcd8780';
    ctx.fillRect(-2, 1110, 4, i % 5 ? 18 : 60);
    ctx.restore();
  }
  // Each fork shares the parent's end section and tangent between its two children.
  function limb(x, y, u, v, w, depth, root = false, fork = null) {
    const angle = Math.atan2(v - y, u - x);
    const length = Math.hypot(u - x, v - y);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const bend = (rand() - 0.5) * length * 0.48;
    const turn = fork ? fork.tangent - angle : 0;
    const cos = Math.cos(turn), sin = Math.sin(turn);
    const tip = depth ? w * 0.26 : 0.4;
    const slope = bend / (length * 0.3);
    const tangent = angle + Math.atan(slope);
    // Keep the cross-section perpendicular to the outgoing curve.
    const tipY = tip / Math.hypot(1, slope);
    function strand(t) {
      const offset = fork ? (fork.side + t) * fork.tip / 2 : t * w * 0.52;
      const sx = -sin * offset, sy = cos * offset;
      const reach = length * 0.25;
      const end = t * tipY;
      return [
        sx, sy,
        fork ? sx + cos * reach : length * 0.42,
        fork ? sy + sin * reach : bend + t * w * 0.45,
        length * 0.7 - slope * end, -bend + end,
        length - slope * end, end,
      ];
    }
    const upper = strand(-1), lower = strand(1);
    ctx.beginPath();
    ctx.moveTo(upper[0], upper[1]);
    ctx.bezierCurveTo(...upper.slice(2));
    ctx.lineTo(lower[6], lower[7]);
    ctx.bezierCurveTo(lower[4], lower[5], lower[2], lower[3], lower[0], lower[1]);
    const wood = ctx.createLinearGradient(0, 0, length, 0);
    wood.addColorStop(0, depth >= 3 ? '#413f2c' : '#756341');
    wood.addColorStop(1, depth > 3 ? '#413f2c' : '#756341');
    ctx.fillStyle = wood;
    ctx.fill();
    function trace(points, color, width) {
      ctx.beginPath();
      ctx.moveTo(points[0], points[1]);
      ctx.bezierCurveTo(...points.slice(2));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    const rim = Math.max(1, w * 0.028);
    trace(upper, '#d5b57199', rim);
    trace(lower, '#d5b57199', rim);
    ctx.lineCap = 'round';
    for (let i = 0; i < w / 9; i++) {
      trace(strand((rand() - 0.5) * 1.8), i % 2 ? '#e1ba7259' : '#161e1c91', rim * 0.85);
    }
    ctx.restore();
    if (depth) {
      for (const side of [-1, 1]) {
        const childAngle = angle + side * (0.28 + rand() * 0.65);
        const size = Math.min(300, length * 0.78);
        limb(
          u, v, u + size * Math.cos(childAngle), v + size * Math.sin(childAngle),
          w * 0.56, depth - 1, root, { tangent, tip, side },
        );
      }
    } else if (!root) {
      for (let i = 0; i < 28; i++) {
        ctx.fillStyle = ['#30655799', '#51805a88', '#9f995466', '#e7c56e88'][i % 4];
        ctx.beginPath();
        ctx.ellipse(u + rand() * 200 - 100, v + rand() * 160 - 80, 6 + rand() * 20, 6, rand() * 3, 0, 7);
        ctx.fill();
      }
    }
    return { x, y, angle, length, bend };
  }
  const roots = [], crown = [];
  const trunkX = [-80, -87, -46, 16, 52, 48];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const base = limb(0, 2210, s * (240 + i * 260), 2460 + rand() * 110, 133 - i * 13, 4, true);
      if (i === 0) roots.push(base);
    }
    for (let i = 0; i < 6; i++) {
      const base = limb(trunkX[i], 1650 - i * 120, s * (1340 - i * 235), 1300 - i * 157, 135 - i * 12, 5);
      if (i === 5) crown.push(base);
    }
  }
  // Continuous grain from individual roots into the crown.
  // Meet the middle of a bough along its tangent, inside the bark.
  function join(base, offset) {
    const { x, y, angle, length, bend } = base;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const along = length * 0.545;
    const dx = length * 0.18, dy = -bend * 0.3;
    const px = x + along * cos - offset * sin;
    const py = y + along * sin + offset * cos;
    return [px, py, px - dx * cos + dy * sin, py - dx * sin - dy * cos];
  }
  ctx.lineCap = 'round';
  for (let i = 0; i < 190; i++) {
    const t = rand() * 2 - 1;
    const side = t < 0 ? 0 : 1;
    const across = t - (side ? 0.5 : -0.5);
    const [rx, ry, rcx, rcy] = join(roots[side], -across * 62 + (rand() - 0.5) * 6);
    const [bx, by, bcx, bcy] = join(crown[side], across * 34 + (rand() - 0.5) * 4);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.bezierCurveTo(rcx, rcy, 30 + t * 132, 2240, 50 + t * 125, 2140);
    ctx.bezierCurveTo(70 + t * 118, 2040, 20 + t * 106, 1870, -45 + t * 106, 1740);
    ctx.bezierCurveTo(-210 + t * 105, 1410, 140 + t * 62, 1340, 35 + t * 38, 1000);
    ctx.bezierCurveTo(10 + t * 56, 915, bcx, bcy, bx, by);
    ctx.lineWidth = i < 95 ? 20 : 2 + rand() * 5;
    const color = i < 95 ? '#433d2a' : ['#aa8954', '#292d22', '#675134', '#b09867'][i % 4];
    const grain = ctx.createLinearGradient(0, by, 0, ry);
    grain.addColorStop(0, color + '00');
    grain.addColorStop(0.13, color);
    grain.addColorStop(0.92, color);
    grain.addColorStop(1, color + '00');
    ctx.strokeStyle = grain;
    ctx.stroke();
  }
  for (let i = 0; i < 2900; i++) {
    ctx.fillStyle = i % 4 ? '#ffe9a75c' : '#fff0b1';
    ctx.beginPath();
    ctx.arc(rand() * 4200 - 2100, rand() * 2860, rand() * 3, 0, 7);
    ctx.fill();
  }
}

function greatTree(host, initial) {
  const W = 4200,
    H = 2860,
    index = kinship(false),
    nodes = new Map();
  const positions = new Map();
  greatRows.forEach((row, r) => {
    for (const [column, group] of Object.entries(row))
      group
        .split(' ')
        .forEach((id, j) => positions.set(id, { x: 2100 + (+column + j - 11) * 176, y: 200 + r * 225 }));
  });
  const available = (e) => S.scope === 'all' || refs(e).some((r) => chap[r.id] && inBook(chap[r.id]));
  const people = DATA.filter(
    (e) => ['Боги', 'Великаны', 'Существа', 'Герои'].includes(e.kind) && available(e),
  );
  const taken = new Set([...positions.values()].map((p) => p.x + ',' + p.y));
  for (const e of people) {
    let pos = positions.get(e.id);
    // New entries can occupy unused cells until assigned to a branch.
    if (!pos)
      for (let j = 0; !pos; j++) {
        const x = 2100 + ((j % 23) - 11) * 176,
          y = 200 + Math.floor(j / 23) * 225;
        if (!taken.has(x + ',' + y)) {
          pos = { x, y };
          taken.add(x + ',' + y);
        }
      }
    nodes.set(e.id, { ...pos, e, links: [] });
  }
  if (!nodes.size) return (host.innerHTML = empty('Пока нет доступных персонажей.'));
  const colors = {
    parent: '#f4cd78',
    pair: '#ff998a',
    kin: '#9cd8ff',
    allies: '#8beda7',
    foes: '#ff654b',
    story: '#cfacff',
  };
  const labels = {
    parent: 'Родители и дети',
    pair: 'Пары',
    kin: 'Другие родные',
    allies: 'Союзники',
    foes: 'Противники',
    story: 'Сюжет',
  };
  const edges = new Map();
  for (const [id, n] of nodes) {
    const rows = relations(id, true, index, (e) => nodes.has(e.id), true);
    for (const [key, a, b, f, r, ...proof] of documented) {
      if (!['allies', 'foes'].includes(key) || !proof.some(([c]) => inBook(chap[c]))) continue;
      if (a === id && nodes.has(b)) rows.push([f, b]);
      if (b === id && nodes.has(a)) rows.push([r, a]);
    }
    for (const [role, to] of rows) {
      const other = nodes.get(to);
      const kind = /^Родитель$|^Ребёнок$/.test(role)
        ? 'parent'
        : /^(Супруги|Пара)$/.test(role)
          ? 'pair'
          : /противник|враг|соперник/i.test(role)
            ? 'foes'
            : /союзник|помощник/i.test(role)
              ? 'allies'
              : role !== 'Побратим' && index.records.get(id)?.some(([k, i]) => i === to && role === k)
                ? 'kin'
                : 'story';
      const key = [id, to].sort().join('/') + '/' + kind;
      if (!edges.has(key)) edges.set(key, { a: n, b: other, kind });
      if (!n.links.some((l) => l.to === to && l.role === role)) n.links.push({ role, to, kind });
    }
  }
  const landmarks = [
    'odin',
    'thor',
    'loki',
    'sigurd',
    'volsung',
    'freya',
    'ymir',
    'gilling',
    'volund',
    'brokk',
  ];
  const saved = treeState()?.great;
  const active = new Set(saved?.layers || ['parent', 'pair', 'kin']);
  const dash = (kind) => kind === 'parent' ? 'none' : '12 7';
  const sample = (kind) =>
    `<svg class="gtSample" viewBox="0 0 56 16" aria-hidden="true"><path d="M3 8H53" stroke="${colors[kind]}" stroke-width="4" stroke-dasharray="${dash(kind)}"/></svg>`;
  host.innerHTML = `
    <div class="gtTools">
      <div class="gtFind"><input type="search" placeholder="Найти персонажа…" aria-label="Поиск по Великому древу"><div hidden></div></div>
      <small>${nodes.size} персонажей · Без защиты от спойлеров</small>
    </div>
    <div class="gtLegend" role="group" aria-label="Легенда связей">
      <strong>Легенда</strong>
      <label class="gtAll"><input type="checkbox">Все связи</label>
      ${Object.entries(labels)
        .map(
          ([k, t]) =>
            `<label><input type="checkbox" value="${k}" ${active.has(k) ? 'checked' : ''}>${sample(k)}${t}</label>`,
        )
        .join('')}
    </div>
    <section class="gtMap" aria-label="Великое древо">
      <div class="gtTitle" aria-hidden="true" hidden>Великое древо</div>
      <div class="gtPort" tabindex="0" aria-label="Стрелки для перемещения, плюс и минус для масштаба">
        <div class="gtWorld" style="width:${W}px;height:${H}px">
          <canvas width="${W}" height="${H}"></canvas>
          <svg width="${W}" height="${H}" aria-hidden="true"></svg>
          ${[...nodes].map(([id, { x, y, e }]) => `<button data-who="${id}" class="gtNode ${landmarks.includes(id) ? 'major' : ''}" style="left:${x}px;top:${y}px" aria-label="${esc(nameOf(e))}">${art(e)}<b>${esc(nameOf(e))}</b><small>${esc(e.role)}</small></button>`).join('')}
        </div>
      </div>
      <div class="gtZoom"><button aria-label="Уменьшить">−</button><button>Целиком</button><button aria-label="Увеличить">+</button></div>
      <div class="gtFocus" hidden><button title="Открыть сведения о персонаже"></button><button aria-label="Снять выделение">×</button></div>
      <button class="gtMini" aria-label="Переместиться по мини-карте"><canvas width="210" height="143"></canvas><i></i></button>
      <aside hidden></aside>
    </section>
    <p class="muted">Выберите портрет и нажмите «Вписать связи», чтобы увидеть всех связанных с ним персонажей. Нажмите на пустое место или ×, чтобы вернуться к остальным. Дети расположены выше родителей.</p>`;
  const q = (s) => host.querySelector(s),
    port = q('.gtPort'),
    world = q('.gtWorld'),
    panel = q('aside'),
    mini = q('.gtMini');
  if (history.state?.scroll == null)
    requestAnimationFrame(() => {
      if (host.isConnected) q('.gtTools').scrollIntoView({ block: 'start' });
    });
  drawAsh(q('canvas'));
  mini.querySelector('canvas').getContext('2d').drawImage(q('canvas'), 0, 0, 210, 143);
  for (const btn of world.querySelectorAll('button')) nodes.get(btn.dataset.who).btn = btn;
  const svg = q('.gtWorld svg');
  for (const edge of edges.values()) {
    const { a, b, kind } = edge,
      mid = (a.y + b.y) / 2;
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute(
      'd',
      a.y === b.y
        ? `M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${a.y - 175} ${b.x} ${b.y}`
        : `M${a.x} ${a.y} C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`,
    );
    path.setAttribute('stroke', colors[kind]);
    path.setAttribute('stroke-dasharray', dash(kind));
    svg.append(path);
    edge.path = path;
  }

  let cx = saved?.cx ?? W / 2,
    cy = saved?.cy ?? H / 2,
    z = saved?.z || 0,
    selected = '',
    timer;
  const fit = () => Math.min(port.clientWidth / W, port.clientHeight / H);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const maxZoom = 1;
  const title = q('.gtTitle');
  const [minus, home, plus] = host.querySelectorAll('.gtZoom button');
  const focusBar = q('.gtFocus');
  const connected = new Set();
  let compact = saved?.compact ?? false;
  let fittingLinks = saved?.fittingLinks ?? false;
  function showDetails() {
    panel.hidden = !selected || compact;
    focusBar.hidden = !selected || !compact;
  }
  function paint() {
    const w = port.clientWidth,
      h = port.clientHeight;
    if (!w || !h) return;
    z = clamp(z, fit(), maxZoom);
    minus.disabled = z <= fit();
    plus.disabled = z >= maxZoom;
    cx = !fittingLinks && W * z <= w + 0.01 ? W / 2 : clamp(cx, 0, W);
    cy = !fittingLinks && H * z <= h + 0.01 ? H / 2 : clamp(cy, 0, H);
    const gap = (h - H * z) / 2;
    title.hidden = !!selected || gap < 64;
    title.style.height = gap >= 64 ? gap + 'px' : '0px';
    world.style.transform = `translate(${w / 2 - cx * z}px,${h / 2 - cy * z}px) scale(${z})`;
    world.classList.toggle('far', z < (selected ? 0.27 : 0.32));
    world.classList.toggle('tiny', z < 0.145);

    world.classList.toggle('near', z >= 0.86);
    world.style.setProperty('--boost', clamp(0.53 / z, 1, 3.8));
    world.style.setProperty('--portrait-scale', clamp(0.4 / z, 1, 1.48));
    world.style.setProperty('--link-width', Math.max(6, 1.8 / z));
    mini.hidden = z <= fit() + 0.001 || (!!selected && compact);
    q('.gtMini i').style.cssText =
      `left:${((cx - w / 2 / z) / W) * 100}%;top:${((cy - h / 2 / z) / H) * 100}%;width:${(w / z / W) * 100}%;height:${(h / z / H) * 100}%`;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (host.isConnected) remember();
    }, 180);
  }
  function remember() {
    saveTree({ great: { cx, cy, z, selected, compact, fittingLinks, layers: [...active] } });
  }
  function zoom(scale, x = 0, y = 0) {
    fittingLinks = false;
    world.classList.remove('flying');
    const next = clamp(scale, fit(), maxZoom);
    if (selected && !compact && next < z) {
      compact = true;
      showDetails();
    }
    cx += x * (1 / z - 1 / next);
    cy += y * (1 / z - 1 / next);
    z = next;
    paint();
  }
  function highlight() {
    const focus = nodes.get(selected);
    connected.clear();
    if (focus) connected.add(focus);
    for (const { a, b, kind, path } of edges.values()) {
      const on = active.has(kind) && (!focus || a === focus || b === focus);
      path.style.display = on ? '' : 'none';
      if (on && focus) {
        connected.add(a);
        connected.add(b);
      }
    }
    world.classList.toggle('picked', !!focus);
    for (const n of nodes.values()) {
      n.btn.hidden = !!focus && !connected.has(n);
      n.btn.classList.toggle('chosen', n === focus);
      n.btn.setAttribute('aria-pressed', String(n === focus));
    }
    home.textContent = focus ? 'Вписать связи' : 'Целиком';
    showDetails();
    if (!focus) return;
    const { e, links } = focus;
    focusBar.firstElementChild.textContent = nameOf(e);
    panel.innerHTML = `<button aria-label="Закрыть" class="gtClose">×</button>${art(e)}<h2>${esc(nameOf(e))}</h2><small>${esc(e.role)}</small>
      <p>${esc(e.desc)}</p>
      ${eligible(e) ? `<a href="#person/${e.id}">Полная карточка ↗</a>` : ''}
      <h3>Связи · ${links.length}</h3>
      ${links.map(({ role, to, kind }) => `<button data-who="${to}"><i style="background:${colors[kind]}"></i>${esc(nameOf(db[to]))}<small>${esc(role)}</small></button>`).join('') || 'Нет известных связей с другими персонажами.'}`;
    panel.scrollTop = 0;
    q('.gtClose').onclick = () => select('');
    panel.querySelector('a')?.addEventListener('click', remember);
  }
  function select(id, move = true) {
    if (id && move && host.isConnected && world.style.transform) {
      world.classList.add('flying');
      world.ontransitionend = () => world.classList.remove('flying');
    }
    selected = nodes.has(id) ? id : '';
    if (move || !selected) compact = fittingLinks = false;
    highlight();
    if (selected && move) {
      const n = nodes.get(id);
      z = Math.max(z, 0.92);
      const bottom = panel.offsetWidth > port.clientWidth * 0.8;
      cx = n.x + (bottom ? 0 : panel.offsetWidth / 2 / z);
      cy = n.y + (bottom ? panel.offsetHeight / 2 / z : 0);
    }
    if (fittingLinks) reset();
    else paint();
  }
  function reset() {
    world.classList.remove('flying');
    if (selected) {
      compact = fittingLinks = true;
      showDetails();
      const xs = [...connected].map(n => n.x);
      const ys = [...connected].map(n => n.y);
      const left = Math.min(...xs), right = Math.max(...xs);
      const top = Math.min(...ys), bottom = Math.max(...ys);
      cx = (left + right) / 2;
      cy = (top + bottom) / 2;
      z = Math.min(maxZoom, (port.clientWidth - 24) / (right - left + 240),
        (port.clientHeight - 140) / (bottom - top + 320));
      paint();
      return;
    }
    cx = W / 2;
    cy = H / 2;
    z = fit();
    select('');
  }
  minus.onclick = () => zoom(z / 1.5);
  home.onclick = reset;
  focusBar.firstElementChild.onclick = () => select(selected);
  focusBar.lastElementChild.onclick = () => select('');
  plus.onclick = () => zoom(z * 1.5);
  mini.onclick = (e) => {
    const rect = mini.getBoundingClientRect();
    cx = ((e.clientX - rect.left) / rect.width) * W;
    cy = ((e.clientY - rect.top) / rect.height) * H;
    paint();
  };
  const allLayers = q('.gtAll input');
  const layerBoxes = host.querySelectorAll('.gtLegend input[value]');
  function syncAllLayers() {
    allLayers.checked = active.size === layerBoxes.length;
    allLayers.indeterminate = active.size > 0 && !allLayers.checked;
  }
  syncAllLayers();
  q('.gtLegend').onchange = (e) => {
    active.clear();
    for (const box of layerBoxes) {
      if (e.target === allLayers) box.checked = allLayers.checked;
      if (box.checked) active.add(box.value);
    }
    syncAllLayers();
    highlight();
    if (fittingLinks) reset();
    remember();
  };
  const search = q('.gtFind input'),
    results = q('.gtFind div');
  search.oninput = () => {
    const term = norm(search.value);
    results.hidden = !term;
    if (!term) return results.replaceChildren();
    const matches = people.filter((e) =>
      [e.name, e.s, ...(e.alt || [])].some((s) => s && norm(s).includes(term)),
    );
    matches.sort((a, b) => Number(norm(nameOf(b)) === term) - Number(norm(nameOf(a)) === term));
    results.innerHTML =
      matches
        .map((e) => `<button data-who="${e.id}">${esc(nameOf(e))}<small>${esc(e.role)}</small></button>`)
        .join('') || '<p>Ничего не найдено</p>';
  };
  search.onfocus = search.oninput;
  search.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing && !results.hidden) results.querySelector('button')?.click();
    if (e.key === 'Escape') results.hidden = true;
  };
  host.addEventListener('click', (e) => {
    if (e.target !== search) results.hidden = true;
    const btn = e.target.closest('[data-who]');
    if (!btn) return;
    if (results.contains(btn)) {
      search.value = '';
      q('.gtTools').scrollIntoView({ block: 'start' });
    }
    select(btn.dataset.who);
    port.focus({ preventScroll: true });
  });
  port.onkeydown = (e) => {
    const step = 100 / z;
    if (e.key.startsWith('Arrow')) fittingLinks = false;
    switch (e.key) {
      case 'ArrowRight':
        cx += step;
        break;
      case 'ArrowLeft':
        cx -= step;
        break;
      case 'ArrowUp':
        cy -= step;
        break;
      case 'ArrowDown':
        cy += step;
        break;
      case '+':
      case '=':
        zoom(z * 1.5);
        break;
      case '-':
        zoom(z / 1.5);
        break;
      case 'Home':
        reset();
        break;
      case 'Escape':
        select('');
        break;
      default:
        return;
    }
    e.preventDefault();
    paint();
  };
  world.onfocusin = (e) => {
    const n = nodes.get(e.target.dataset.who);
    if (n && e.target.matches(':focus-visible')) {
      fittingLinks = false;
      cx = n.x;
      cy = n.y;
      z = Math.max(z, 0.7);
      paint();
    }
  };
  port.onscroll = () => {
    port.scrollTop = port.scrollLeft = 0;
  };
  function point(e) {
    const r = port.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  }
  port.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const p = point(e);
      zoom(z * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 16 : 1), -300, 300) * 0.0025), p.x, p.y);
    },
    { passive: false },
  );
  const pointers = new Map();
  function gesture() {
    const [a, b = a] = pointers.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  }
  let dragged = false,
    start;
  port.onpointerdown = (e) => {
    if (e.button !== 0) return;
    start = point(e);
    pointers.set(e.pointerId, start);
    dragged = pointers.size > 1;
    e.target.setPointerCapture(e.pointerId);
  };
  port.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const p = point(e);
    if (!dragged && Math.hypot(p.x - start.x, p.y - start.y) < 5) return;
    dragged = true;
    const prev = gesture();
    pointers.set(e.pointerId, p);
    const next = gesture();
    cx += (prev.x - next.x) / z;
    cy += (prev.y - next.y) / z;
    zoom(prev.d ? (z * next.d) / prev.d : z, next.x, next.y);
  };
  port.onpointerup = port.onpointercancel = (e) => pointers.delete(e.pointerId);
  port.onclick = (e) => {
    if (dragged && e.detail) e.stopPropagation();
    else if (!e.target.closest('button')) select('');
  };
  select(initial || saved?.selected, !!initial && !saved);
  let min = fit();
  const observer = new ResizeObserver(() => {
    if (!port.isConnected) return observer.disconnect();
    if (z === min) z = fit();
    min = fit();
    if (fittingLinks) reset();
    else paint();
  });
  observer.observe(port);
}
