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

// The same directed records drive the list, highlighted edges and cited paths.
// This projection is local to the open tree. It never writes to the reader profile.
function greatGraph(nodes, index) {
  const edges = new Map();
  function add(from, to, kind, role, proof = []) {
    if (from === to || !nodes.has(from) || !nodes.has(to)) return;
    const a = nodes.get(from), b = nodes.get(to);
    const key = [from, to].sort().join('/') + '/' + kind;
    if (!edges.has(key)) edges.set(key, { key, a, b, kind });
    let row = a.links.find(l => l.key === key && l.role === role);
    if (!row) {
      row = { from, to, key, kind, role, proof: [] };
      a.links.push(row);
    }
    for (const [c, p] of proof)
      if (!row.proof.some(([chapter, paragraph]) => chapter === c && paragraph === p))
        row.proof.push([c, p]);
  }
  for (const [id, rows] of index.records)
    for (const [role, to, proof] of rows) {
      const kind = /^(Родитель|Ребёнок)$/.test(role) ? 'parent'
        : /^(Супруги|Пара)$/.test(role) ? 'pair' : role === 'Побратим' ? 'story' : 'kin';
      add(id, to, kind, role, proof);
    }
  for (const [kind, a, b, forward, reverse, ...refs] of documented) {
    const proof = refs.filter(([c]) => inBook(chap[c]));
    if (!proof.length) continue;
    add(a, b, kind, forward, proof);
    add(b, a, kind, reverse, proof);
  }
  for (const book of ['g', 's'])
    for (const [id, [place, chapter, paragraph]] of Object.entries(RESIDENTS[book])) {
      if (!inBook(chap[chapter])) continue;
      const proof = [[chapter, paragraph]];
      add(id, place, 'places', 'Живёт или служит здесь', proof);
      add(place, id, 'places', 'Житель или страж', proof);
    }
  for (const event of eventCatalog)
    for (const { chapter, paragraphs, roles } of event.versions) {
      if (!inBook(chap[chapter])) continue;
      const cast = Object.keys(roles).filter(id => nodes.has(id));
      for (const a of cast)
        for (const b of cast) add(a, b, 'events', event.title, paragraphs.map(p => [chapter, p]));
    }
  // Text-only stories have no plate. Keep the chapter constraint from R6,
  // but use the confirmed tree's roster, independent of reading progress.
  for (const [chapter, items] of storiesByChapter) {
    if (!inBook(chap[chapter])) continue;
    for (const { entry } of items) {
      const cast = Object.keys({ ...entry.roles, ...storyRoles[entry.id] })
        .filter(id => nodes.has(id) && REFS[id]?.some(([c]) => c === chapter));
      const title = eventsById.get(entry.id)?.title || entry.title;
      if (!title || cast.length < 2) continue;
      const proof = entry.beats.flatMap(([, , refs]) => refs[chapter]
        ? storyParagraphs(refs[chapter]).map(p => [chapter, p]) : []);
      for (const a of cast)
        for (const b of cast) add(a, b, 'events', title, proof);
    }
  }
  // Editorial associations can be explored but cannot prove a comparison.
  for (const [id, node] of nodes)
    if (!node.extra) for (const [role, to] of relations(id, true, index, e => nodes.has(e.id) && !nodes.get(e.id).extra, true)) {
      if (node.links.some(l => l.to === to && l.role === role)) continue;
      const kind = /противник|враг|соперник/i.test(role) ? 'foes'
        : /союзник|помощник/i.test(role) ? 'allies' : 'story';
      add(id, to, kind, role);
    }
  return edges;
}

function greatPath(nodes, from, to, active) {
  if (!nodes.has(from) || !nodes.has(to) || from === to) return null;
  const previous = new Map([[from, null]]);
  for (const id of previous.keys()) {
    for (const step of nodes.get(id).links) {
      if (!active.has(step.kind) || !step.proof.length || previous.has(step.to)) continue;
      previous.set(step.to, step);
      if (step.to === to) {
        const path = [];
        for (let link = step; link; link = previous.get(link.from)) path.unshift(link);
        return path;
      }
    }
  }
  return null;
}

// A person may appear on both sides of a pedigree. Show each at the nearest
// generation once, even if merging accounts introduces a cycle.
function greatGenerations(nodes, id, role) {
  if (!nodes.has(id)) return [];
  const levels = [[id]], seen = new Set([id]);
  for (const level of levels) {
    const next = [];
    for (const who of level)
      for (const link of nodes.get(who).links) {
        if (link.role !== role || seen.has(link.to)) continue;
        seen.add(link.to);
        next.push(link.to);
      }
    if (next.length) levels.push(next);
  }
  return levels;
}

function greatFamilies(nodes) {
  const titles = { volsung: 'Вольсунги', gjuki: 'Гьюкинги' };
  const families = [];
  for (const [id, { links, e }] of nodes) {
    if (!links.some(l => l.role === 'Ребёнок')) continue;
    const levels = greatGenerations(nodes, id, 'Ребёнок');
    const title = titles[id] || nameOf(e);
    const terms = [title, nameOf(e), ...levels.flat().map(i => nameOf(nodes.get(i).e))];
    if (id === 'volsung') terms.push('Вольсунгов', 'Вёльсунги', 'Вёльсунгов');
    if (id === 'gjuki') terms.push('Гьюкингов');
    families.push({ id, title, levels, terms: terms.map(norm) });
  }
  return families.sort((a, b) => b.levels.length - a.levels.length || a.title.localeCompare(b.title, 'ru'));
}

// Select lines first. Their endpoints determine both emphasis and fitting bounds.
function greatFocus(nodes, edges, active, selected, target, branch, depth) {
  const node = nodes.get(selected);
  const path = target && greatPath(nodes, selected, target, active);
  const steps = new Set(path ? path.map(link => link.key) : []);
  const generations = branch?.levels || greatGenerations(nodes, selected, 'Ребёнок');
  const ancestors = branch ? [] : greatGenerations(nodes, selected, 'Родитель');
  const revealed = new Set([...generations.slice(0, depth + 1), ...ancestors.slice(0, depth + 1)].flat());
  const connected = new Set(node ? [node] : []);
  if (target) connected.add(nodes.get(target));
  const visible = new Set();
  for (const {key, a, b, kind} of edges.values()) {
    if (!active.has(kind)) continue;
    const lineage = kind === 'parent' && revealed.has(a.e.id) && revealed.has(b.e.id);
    if (target ? !steps.has(key) : branch ? !lineage : node && a !== node && b !== node && !lineage) continue;
    visible.add(key);
    if (node) {
      connected.add(a);
      connected.add(b);
    }
  }
  return { node, path, connected, visible, generations, ancestors };
}

function greatRole(e) {
  if (S.scope === 's' && /Гейман/.test(e.role) || S.scope === 'g' && /Светланов/.test(e.role)) return e.kind;
  return e.role;
}
function greatMatches(people, families, value, comparing) {
  const term = norm(value);
  const familyTerm = norm(value.trim().replace(/^род(?:ы|а)?(?:\s+|$)/i, ''));
  const portraits = people.filter(e => [e.name, e.s, ...(e.alt || [])]
    .some(s => s && norm(s).includes(term)));
  portraits.sort((a,b) => Number(norm(nameOf(b)) === term) - Number(norm(nameOf(a)) === term));
  const branches = comparing ? [] : families.filter(f => f.terms.some(t => t.includes(familyTerm)));
  branches.sort((a,b) => Number(norm(b.title).includes(familyTerm)) - Number(norm(a.title).includes(familyTerm)));
  const list = (title, items) => items.length ? '<h3>' + title + '</h3>' + items.join('') : '';
  const clans = list('Роды', branches.map(f =>
    '<button data-branch="' + f.id + '">' + esc(f.title) + '<small>Поколений · ' + f.levels.length + '</small></button>'));
  const heroes = list('Персонажи', portraits.map(e =>
    '<button data-who="' + e.id + '">' + esc(nameOf(e)) + '<small>' + esc(greatRole(e)) + '</small></button>'));
  return ((!term && !comparing || /^род/i.test(value.trim())) ? clans + heroes : heroes + clans)
    || '<p>По выбранным книгам ничего не найдено.</p>';
}

function greatProof(proof) {
  const byChapter = new Map();
  for (const [c, p] of proof) {
    if (!byChapter.has(c)) byChapter.set(c, []);
    byChapter.get(c).push(p);
  }
  return '<details><summary>Источники</summary>' + [...byChapter].map(([c, paragraphs]) => {
    const title = esc(source(chap[c]) + ' · ' + chap[c].title);
    return '<div>' + title + ' · ' + paragraphs.map(p => visible(chap[c])
      ? '<a href="#books/' + c + '/' + p + '">§ ' + p + '</a>' : '§ ' + p).join(', ') + '</div>';
  }).join('') + '</details>';
}

function greatPanel({ node, index, target, picking, branch, generations, ancestors, depth, active, colors, path }) {
  const { e, links } = node;
  const name = id => esc(nameOf(db[id]));
  const who = (id, info = '', kind = '') =>
    '<button data-who="' + id + '">' +
    (kind ? '<i style="background:' + colors[kind] + '"></i>' : '') + name(id) +
    (info ? '<small>' + esc(info) + '</small>' : '') + '</button>';
  const close = '<button aria-label="Снять выделение" class="gtClose">×</button>';
  const expand = depth + 1 < Math.max(generations.length, ancestors.length)
    ? '<button class="chip" data-expand>Ещё поколение</button>' : '';
  const list = generations.slice(0, depth + 1).map((ids, level) =>
    '<h3>Поколение ' + (level + 1) + '</h3>' + ids.map(id => who(id)).join('')).join('');
  if (branch) return close + '<h2>' + esc(branch.title) + '</h2><small>Род по поколениям</small>' +
    expand + list;
  const intro = close + portraitArt(e) + '<h2>' + name(e.id) + '</h2><small>' + esc(greatRole(e)) + '</small>';
  const card = eligible(e) ? '<a class="chip" href="#person/' + e.id + '">Полная карточка ↗</a>'
    : '<small>Карточка откроется после чтения соответствующей главы.</small>';
  if (target) {
    const steps = path ? '<ol class="gtPath">' + path.map(({ from, to, kind, role, proof }) =>
      '<li>' + name(from) + ' → ' + who(to, role, kind) + greatProof(proof) + '</li>').join('') + '</ol>'
      : '<p role="status">В выбранных книгах и слоях нет подтверждённого пути. Попробуйте включить другие связи.</p>';
    const kin = id => new Set((index.records.get(id) || [])
      .filter(([role]) => role !== 'Побратим').map(([, other]) => other).filter(i => i !== e.id && i !== target));
    const a = kin(e.id), b = kin(target);
    const group = (title, ids) => ids.length ? '<h3>' + title + '</h3>' + ids.map(id => who(id)).join('') : '';
    const relatives = group('Общие родственники', [...a].filter(i => b.has(i)))
      + group('Только у героя · ' + name(e.id), [...a].filter(i => !b.has(i)))
      + group('Только у героя · ' + name(target), [...b].filter(i => !a.has(i)));
    const scenes = availableStories().filter(story =>
      story.versions.some(v => v.roles[e.id] && v.roles[target]))
      .map(story => '<p><a href="#events/' + story.id + '">' + esc(story.title) + '</a></p>').join('');
    return close + '<h2>' + name(e.id) + ' → ' + name(target) + '</h2>' + steps +
      (relatives ? '<details><summary>Сравнить родство</summary>' + relatives + '</details>' : '') +
      (scenes ? '<details><summary>Общие истории</summary>' + scenes + '</details>' : '') +
      '<button class="chip" data-compare>Выбрать другого</button>' + who(e.id, 'К связям');
  }
  if (picking) return intro + '<p>Выберите второго героя на карте или в поиске.</p>' + who(e.id, 'Отмена');
  const current = links.filter(l => active.has(l.kind));
  return intro + '<div class="chips">' + card +
    (node.extra ? '' : '<button class="chip" data-compare>Как связан с…</button>') +
    (active.has('parent') ? expand : '') + '</div>' +
    (depth > 1 && active.has('parent') ? [ancestors, generations].map((levels, i) =>
      levels.slice(2, depth + 1).map((ids, n) =>
        '<h3>' + (i ? 'Потомки' : 'Предки') + ' · ' + (n + 2) + '</h3>' + ids.map(id => who(id)).join('')).join('')).join('') : '') +
    '<h3>Прямые связи · ' + current.length + '</h3>' +
    (current.map(({ role, to, kind }) => who(to, role, kind)).join('') ||
      '<p>По выбранным слоям связей нет. Измените набор в легенде.</p>');
}

// Both maps report pointer coordinates relative to the centre of their viewport.
function mapGestures(port, move, toggle, clear) {
  const pointers = new Map();
  let dragged = false, start, tap;
  function point(e) {
    const rect = port.getBoundingClientRect();
    return { x: e.clientX - rect.left - rect.width / 2, y: e.clientY - rect.top - rect.height / 2 };
  }
  function gesture() {
    const [a, b = a] = pointers.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  }
  port.onpointerdown = e => {
    if (e.button !== 0) return;
    start = point(e);
    pointers.set(e.pointerId, start);
    dragged = pointers.size > 1;
    e.target.setPointerCapture(e.pointerId);
  };
  port.onpointermove = e => {
    if (!pointers.has(e.pointerId)) return;
    const p = point(e);
    if (!dragged && Math.hypot(p.x - start.x, p.y - start.y) < 5) return;
    dragged = true;
    tap = null;
    port.classList.add('moving');
    const before = gesture();
    pointers.set(e.pointerId, p);
    const after = gesture();
    move(before.x - after.x, before.y - after.y, before.d ? after.d / before.d : 1, after.x, after.y);
  };
  port.onpointerup = port.onpointercancel = e => {
    pointers.delete(e.pointerId);
    if (!pointers.size) port.classList.remove('moving');
  };
  port.addEventListener('click', e => {
    if (dragged && e.detail) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (e.target.closest('button, a')) return;
    const p = point(e);
    if (tap && e.timeStamp - tap.time < 320 && Math.hypot(p.x - tap.x, p.y - tap.y) < 22) {
      tap = null;
      toggle(p.x, p.y);
    } else {
      tap = { ...p, time: e.timeStamp };
      clear?.();
    }
  }, true);
}

function greatTree(host, initial, mode) {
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
  const extras = new Map(documented.filter(([kind]) => ['objects','places'].includes(kind))
    .map(([kind,,id]) => [id,kind]));
  for (const book of ['g','s'])
    for (const [id] of Object.values(RESIDENTS[book])) extras.set(id, 'places');
  for (const e of [...people, ...DATA.filter(e => extras.has(e.id) && available(e))]) {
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
    nodes.set(e.id, { ...pos, e, extra: extras.get(e.id), links: [] });
  }
  if (!nodes.size) return (host.innerHTML = empty('Пока нет доступных персонажей.'));
  const colors = {
    parent: '#f4cd78',
    pair: '#ff998a',
    kin: '#9cd8ff',
    allies: '#8beda7',
    foes: '#ff654b',
    story: '#cfacff',
    events: '#c4e76e',
    objects: '#7de7e8',
    places: '#eea866',
  };
  const labels = {
    parent: 'Родители и дети',
    pair: 'Пары',
    kin: 'Другие родные',
    allies: 'Союзники',
    foes: 'Противники',
    story: 'Сюжет',
    events: 'Общие события',
    objects: 'Предметы',
    places: 'Места',
  };
  const edges = greatGraph(nodes, index);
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
      <div class="gtFind"><input data-global-search type="search" placeholder="Имя или род…" aria-label="Поиск по Великому древу"><div hidden></div></div>
      <details class="gtLayers"><summary aria-label="Связи и легенда">Связи</summary>
      <div class="gtLegend" role="group" aria-label="Легенда связей">

      <label class="gtAll"><input type="checkbox">Все связи</label>
      ${Object.entries(labels)
        .map(
          ([k, t]) =>
            `<label><input type="checkbox" value="${k}" ${active.has(k) ? 'checked' : ''}>${sample(k)}${t}</label>`,
        )
        .join('')}
      </div></details>
    </div>
    <p class="gtNotice" role="status"></p>
    <section class="gtMap" aria-label="Великое древо">
      <div class="gtTitle" aria-hidden="true" hidden>Великое древо</div>
      <div class="gtPort" tabindex="0" aria-label="Стрелки для перемещения, плюс и минус для масштаба">
        <div class="gtWorld" style="width:${W}px;height:${H}px">
          <canvas width="${W}" height="${H}"></canvas>
          <svg width="${W}" height="${H}" aria-hidden="true"></svg>
          ${[...nodes].map(([id, { x, y, e }]) => `<button data-who="${id}" class="gtNode ${landmarks.includes(id) ? 'major' : ''}" style="left:${x}px;top:${y}px" aria-label="${esc(nameOf(e))}">${portraitArt(e)}<b>${esc(nameOf(e))}</b><small>${esc(greatRole(e))}</small></button>`).join('')}
        </div>
      </div>
      <div class="gtZoom"><button aria-label="Уменьшить">−</button><button>Целиком</button><button aria-label="Увеличить">+</button></div>
      <div class="gtFocus" hidden><button title="Открыть сведения о персонаже"></button><button aria-label="Снять выделение">×</button></div>
      <button class="gtMini" aria-label="Переместиться по мини-карте"><canvas width="210" height="143"></canvas><i></i></button>
      <aside hidden aria-label="Связи на древе"></aside>
    </section>
    <p class="muted">Выберите портрет и нажмите «Вписать связи», чтобы увидеть всех связанных с ним персонажей. Нажмите на пустое место или ×, чтобы вернуться к остальным. Дети расположены выше родителей.</p>`;
  const q = (s) => host.querySelector(s),
    port = q('.gtPort'),
    world = q('.gtWorld'),
    panel = q('aside'),
    mini = q('.gtMini');
  // Reuse the drawing when moving between heroes. It contains no reader data.
  const cachedAsh = greatTree.ash?.deref();
  if (cachedAsh) q('canvas').replaceWith(cachedAsh);
  else {
    if (typeof WeakRef !== 'undefined') greatTree.ash = new WeakRef(q('canvas'));
    drawAsh(q('canvas'));
  }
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
    timer;
  const fit = () => Math.min(port.clientWidth / W, port.clientHeight / H);
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const maxZoom = Math.max(1, fit());
  const title = q('.gtTitle');
  const [minus, home, plus] = host.querySelectorAll('.gtZoom button');
  const focusBar = q('.gtFocus');
  const families = greatFamilies(nodes);
  const requested = saved?.selected ?? initial;
  const selected = nodes.has(requested) ? requested : '';
  const target = selected && nodes.has(saved?.target) ? saved.target : '';
  const picking = !!saved?.picking || (!saved && mode === 'path');
  const branch = (saved?.branch ?? (mode === 'branches' || mode === 'graph'))
    && families.find(f => f.id === selected);
  const search = q('.gtFind input'), results = q('.gtFind div');
  let depth = saved?.depth || 1;
  let compact = saved?.compact ?? false;
  let fittingLinks = saved?.fittingLinks ?? false;
  let connected;
  function showDetails() {
    panel.hidden = !selected || compact;
    focusBar.hidden = !selected || !compact;
  }
  function snapshot() {
    return { cx, cy, z, selected, target, picking, branch: !!branch, depth, compact, fittingLinks,
      layers: [...active], query: search.value, searching: !results.hidden, resultsTop: results.scrollTop,
      panelTop: panel.scrollTop };
  }
  function remember() {
    if (host.isConnected && !history.state?.layer && location.hash === root.dataset.route) saveTree({ great: snapshot() });
  }
  host.remember = remember;
  function visit(id, options = {}) {
    const great = { selected: id, layers: [...active], origin: { cx, cy, z }, ...options };
    const mode = great.picking || great.target ? 'path' : 'great';
    const route = id ? '#tree/' + mode + '/' + id : '#tree';
    atlasNav.visit(route, { tree: { filter: treeFilter(), confirmed: treeState()?.confirmed, great },
      immersive: history.state?.immersive, scroll: 0 });
  }
  function highlight() {
    const view = greatFocus(nodes, edges, active, selected, target, branch, depth);
    connected = view.connected;
    for (const { key, path } of edges.values()) path.style.display = view.visible.has(key) ? '' : 'none';
    world.classList.toggle('picked', !!selected);
    for (const n of nodes.values()) {
      n.btn.hidden = !!n.extra && !active.has(n.extra) && n !== view.node;
      n.btn.classList.toggle('dim', !!selected && !connected.has(n));
      n.btn.classList.toggle('chosen', n === view.node);
      n.btn.setAttribute('aria-pressed', String(n === view.node));
    }
    home.textContent = selected ? 'Вписать связи' : 'Целиком';
    showDetails();
    if (!selected) return;
    focusBar.firstElementChild.textContent = nameOf(view.node.e);
    panel.innerHTML = greatPanel({ ...view, index, target, picking, branch, depth, active, colors });
    panel.scrollTop = 0;
  }
  function center() {
    compact = fittingLinks = false;
    showDetails();
    const n = nodes.get(selected);
    z = Math.max(z, 0.92);
    const bottom = panel.offsetWidth > port.clientWidth * 0.8;
    cx = n.x + (bottom ? 0 : panel.offsetWidth / 2 / z);
    cy = n.y + (bottom ? (panel.offsetHeight - 60) / 2 / z : 0);
    paint();
  }
  function fitGroup(collapse) {
    compact = collapse;
    fittingLinks = true;
    showDetails();
    const xs = [...connected].map(n => n.x), ys = [...connected].map(n => n.y);
    const left = Math.min(...xs), right = Math.max(...xs);
    const top = Math.min(...ys), bottom = Math.max(...ys);
    const below = panel.offsetWidth > port.clientWidth * 0.8;
    const dx = below ? 0 : panel.offsetWidth;
    const dy = below ? panel.offsetHeight - 60 : 0;
    z = clamp(Math.min((port.clientWidth - dx - 24) / (right - left + 240),
      (port.clientHeight - dy - 140) / (bottom - top + 320)), fit(), maxZoom);
    cx = (left + right) / 2 + dx / (2 * z);
    cy = (top + bottom) / 2 + dy / (2 * z);
    paint();
  }
  function reset() {
    world.classList.remove('flying');
    if (selected) return fitGroup(true);
    cx = W / 2;
    cy = H / 2;
    z = fit();
    paint();
  }
  function clearSelection() {
    if (selected || picking) visit('');
  }
  function find() {
    results.hidden = false;
    const entries = picking
      ? [...nodes.values()].filter(n => n.e.id !== selected && (!n.extra || active.has(n.extra))).map(n => n.e)
      : people;
    results.innerHTML = greatMatches(entries,
      families, search.value, picking);
  }
  search.oninput = search.onfocus = find;
  search.onkeydown = e => {
    if (e.key === 'Enter' && norm(search.value) && !e.isComposing && !results.hidden) results.querySelector('button')?.click();
    if (e.key === 'Escape') {
      results.hidden = true;
      e.stopPropagation();
    }
  };
  host.addEventListener('focusout', e => {
    if (!q('.gtFind').contains(e.relatedTarget) && e.relatedTarget) results.hidden = true;
  });
  host.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (btn?.dataset.branch) return visit(btn.dataset.branch, { branch: true,
      layers: [...new Set([...active, 'parent'])] });
    if (btn?.dataset.who) {
      const id = btn.dataset.who;
      if (picking && id !== selected)
        return selected ? visit(selected, { target: id }) : visit(id, { picking: true });
      return visit(id);
    }
    if (e.target !== search) results.hidden = true;
    if (btn?.matches('.gtClose')) clearSelection();
    if (btn?.matches('[data-compare]')) visit(selected, { picking: true });
    if (btn?.matches('[data-expand]')) {
      depth++;
      highlight();
      fitGroup(false);
      remember();
    }
  });
  function initialise() {
    if (!saved?.z && saved?.origin) {
      ({ cx, cy, z } = saved.origin);
      paint();
      animate();
    }
    highlight();
    if (saved?.z) paint();
    else if (target || branch) fitGroup(false);
    else if (selected) center();
    else reset();
    if (requested && !selected) q('.gtNotice').textContent = 'Героя нет в выбранных книгах. Измените источник в настройках.';
    if (picking) {
      search.placeholder = selected ? 'Найти второго героя' : 'Сравнение · первый герой';
      q('.gtNotice').textContent = selected ? 'Выберите второго героя для сравнения.' : 'Как связаны герои? Выберите первого.';
    }
    panel.scrollTop = saved?.panelTop || 0;
    search.value = saved?.query || '';
    if (saved?.searching || !saved && !selected && ['branches','graph'].includes(mode)) {
      find();
      results.scrollTop = saved?.resultsTop || 0;
    }
    if (picking && selected && !saved?.z) search.focus({ preventScroll: true });
    else if (selected && !saved?.z) port.focus({ preventScroll: true });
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
    mini.hidden = z <= fit() + 0.001;
    q('.gtMini i').style.cssText =
      `left:${((cx - w / 2 / z) / W) * 100}%;top:${((cy - h / 2 / z) / H) * 100}%;width:${(w / z / W) * 100}%;height:${(h / z / H) * 100}%`;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (host.isConnected) remember();
    }, 180);
  }
  function animate() {
    if (document.documentElement.dataset.motion === 'off' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    world.getBoundingClientRect();
    world.classList.add('flying');
    world.ontransitionend = () => world.classList.remove('flying');
  }
  function zoom(scale, x = 0, y = 0, smooth = false) {
    fittingLinks = false;
    world.classList.remove('flying');
    if (smooth) animate();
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
  minus.onclick = () => zoom(z / 1.5, 0, 0, true);
  home.onclick = reset;
  focusBar.firstElementChild.onclick = () => target || branch ? fitGroup(false) : center();
  focusBar.lastElementChild.onclick = clearSelection;
  plus.onclick = () => zoom(z * 1.5, 0, 0, true);
  mini.onclick = (e) => {
    if (!e.detail) return selected ? center() : reset();
    animate();
    fittingLinks = false;
    const rect = mini.getBoundingClientRect();
    cx = ((e.clientX - rect.left) / rect.width) * W;
    cy = ((e.clientY - rect.top) / rect.height) * H;
    paint();
  };
  if (branch) q('.gtLegend [value="parent"]').disabled = true;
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
      if (e.target === allLayers && !box.disabled) box.checked = allLayers.checked;
      if (box.checked) active.add(box.value);
    }
    syncAllLayers();
    highlight();
    if (fittingLinks) fitGroup(compact);
    if (!results.hidden) find();
    remember();
  };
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
        clearSelection();
        break;
      default:
        return;
    }
    e.preventDefault();
    paint();
  };
  let restoringFocus = !!history.state?.focus;
  requestAnimationFrame(() => { restoringFocus = false; });
  world.onfocusin = (e) => {
    const n = nodes.get(e.target.dataset.who);
    if (n && e.target.matches(':focus-visible') && !restoringFocus) {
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
  mapGestures(port, (dx, dy, factor, x, y) => {
    cx += dx / z;
    cy += dy / z;
    zoom(z * factor, x, y);
  }, (x, y) => z > fit() * 1.5 ? reset() : zoom(0.94, x, y), clearSelection);
  initialise();
  let min = fit();
  const observer = new ResizeObserver(() => {
    if (!port.isConnected) return observer.disconnect();
    if (z === min) z = fit();
    min = fit();
    if (fittingLinks) fitGroup(compact);
    else paint();
  });
  observer.observe(port);
}
