(() => {
  'use strict';
  const nameOf = (e) =>
    window.nameOf(e) +
    (S.safe
      ? ''
      : {
          vali: ' (Один)',
          valiloki: ' (Локи)',
          skadi: ' (великанша)',
          skadiman: ' (хозяин Бреди)',
          egil: ' (отец Тьяльви)',
          egilarcher: ' (лучник)',
        }[e.id] || '');
  const formats = {
    quiz: 'Викторина',
    hint: 'Узнай по подсказкам',
    back: 'Обратная ассоциация',
    match: 'Найди пары',
    odd: 'Кто лишний?',
    order: 'Порядок событий',
    truth: 'Правда или ложь',
    link: 'Пропущенное звено',
    portrait: 'Портрет героя',
    item: 'Узнай предмет',
    world: 'Узнай мир',
    scene: 'Узнай событие',
    find: 'Найди героя на картине',
    family: 'Родословная',
  };
  const routes = [
    [
      'Рождение мира',
      'Как из тела великана возник мир людей? Начните с первых обитателей пустоты.',
      'ymir odin midgard niflheim muspelheim',
      'g6 s3 s4',
    ],
    [
      'Ветви Иггдрасиля',
      'Проследите, как дерево соединяет земли людей, богов и великанов.',
      'yggdrasil asgard midgard jotunheim bifrost heimdall',
      'g10 s2 s6',
    ],
    [
      'Один и мудрость',
      'Что готов отдать Всеотец за возможность видеть больше других?',
      'odin mimir yggdrasil',
      'g11 s7',
    ],
    [
      'Тор и Мьёльнир',
      'Разберитесь, как появился молот и что пришлось сделать, чтобы вернуть пропажу.',
      'thor mjolnir loki sif freya',
      'g12 g17 s9 s13',
    ],
    [
      'Поединки Тора',
      'Отличите состязания в Утгарде от встречи с морским змеем.',
      'thor jormungandr loki',
      'g19 g32 s14 s15 s16 s17 s20',
    ],
    [
      'Обещание строителю',
      'Проследите за сделкой, от которой зависит судьба Фрейи.',
      'loki freya sleipnir asgard',
      'g15 s11',
    ],
    [
      'Дети Локи',
      'Сравните судьбы трёх детей Локи и роль Тюра в укрощении волка.',
      'loki fenrir hel jormungandr tyr',
      'g16 s8',
    ],
    [
      'Дары Идунн',
      'Вспомните, что поддерживает молодость богов и как Локи возвращает утраченное.',
      'idunn loki skadi bragi',
      'g23 s12',
    ],
    [
      'Мёд поэтов',
      'Узнайте, как напиток, дарующий талант, переходит из рук в руки.',
      'odin bragi',
      'g18 s10',
    ],
    [
      'Бальдр и Хёд',
      'Найдите слабое место в защите Бальдра и восстановите ход событий.',
      'baldr hodr loki frigg hel',
      'g33 s19',
    ],
    [
      'Расплата Локи',
      'Сопоставьте хитрости беглеца и уловки его преследователей.',
      'loki thor odin',
      'g40 s21',
    ],
    [
      'Рагнарёк',
      'Запомните противников в последней битве и тех, кто увидит новый мир.',
      'surtr fenrir odin thor vidar heimdall loki',
      'g44 s22',
    ],
    [
      'Род Вольсунгов',
      'Проследите за поколениями героев, от клятвы до мести.',
      'volsung sigmund signy sinfjotli',
      's24 s26 s27 s28 s29 s30 s31 s32',
    ],
    [
      'Сигурд и дракон',
      'Выясните, как герой получает оружие, наставления и сокровище.',
      'sigurd regin fafnir',
      's34 s35 s36 s37',
    ],
    [
      'Клятвы и обман',
      'Восстановите цепочку обещаний Сигурда, Брюнхильд и Гьюкунгов.',
      'sigurd brynhild gudrun gunnar',
      's38 s39 s40 s41 s42 s43',
    ],
    ['Кузнец Велунд', 'Проследите путь мастера от пленения до освобождения.', 'volund weland', 's45 s46 s47'],
  ];
  const unique = (xs) => [...new Set(xs)];
  function randomOrder(seed) {
    return function shuffle(xs) {
      const arr = xs.slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };
  }
  // Calendar days in the local timezone, unaffected by daylight saving changes.
  function today() {
    const d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  }
  function state() {
    const s = (S.study ||= {});
    for (const k of ['cards', 'days', 'confusion', 'routes', 'modes']) s[k] ||= {};
    return s;
  }
  function build(seed) {
    const shuffle = randomOrder(seed);
    const chapters = CHAPTERS.filter(visible);
    const people = entities().map((e) => ({ ...e, role: roleOf(e) }));
    const refsById = Object.fromEntries(people.map((e) => [e.id, visibleRefs(e)]));
    const byId = Object.fromEntries(people.map((e) => [e.id, e]));
    const names = Object.fromEntries(people.map((e) => [nameOf(e).toLowerCase(), e.id]));
    // Wrong answers may name someone who appears only in a later chapter.
    const unavailableNames = new Set();
    if (S.safe) {
      const forms = (e) =>
        [e.name, e.s, ...(e.alt || []), ...(window.FORMS?.[e.id] || [])].filter(Boolean).map(norm);
      for (const e of DATA) if (!byId[e.id]) for (const name of forms(e)) unavailableNames.add(name);
      for (const e of people) for (const name of forms(e)) unavailableNames.delete(name);
    }
    const questions = [];
    function add(q) {
      q.ids ||= [];
      if (q.options) {
        q.options = unique(q.options);
        if (q.options.length < 2) return;
      }
      questions.push(q);
    }
    const label = (id) => nameOf(byId[id]);
    const index = kinship(Boolean(S.safe));
    // The topic/world field is for browsing. It cannot be used to infer residence.
    const related = (e) => (index.records.get(e.id) || []).filter(([k, id]) => byId[id] && k !== 'Пара');
    const excluded = (e) => {
      // Other relatives (including half siblings) must not appear as distractors.
      const ids = new Set([e.id, ...e.parents, ...e.partners, ...e.links.map((r) => r[1])]);
      for (const src of Object.values(KIN))
        for (const table of ['parents', 'partners', 'links']) {
          for (const target of Object.keys(src[table][e.id] || {})) ids.add(target);
        }
      for (const x of people)
        if (
          x.parents.includes(e.id) ||
          x.parents.some((p) => e.parents.includes(p)) ||
          x.links.some((r) => r[1] === e.id)
        )
          ids.add(x.id);
      return ids;
    };
    for (const c of chapters) {
      const timeline = [];
      c.facts.forEach((f, i) => {
        const ids = people
          .filter((e) => refsById[e.id].some((r) => r.id === c.id && r.p === f.p))
          .map((e) => e.id);
        const answerId = names[f.answer.toLowerCase()];
        if (answerId && !ids.includes(answerId)) ids.unshift(answerId);
        const common = { fact: i, ch: c.id, p: f.p, ids, why: f.text };
        const key = c.id + '.' + i;
        const wrong = S.safe ? f.wrong.filter((option) => !unavailableNames.has(norm(option))) : f.wrong;
        if (!timeline.some((t) => t.p === f.p)) timeline.push(f);
        if (!wrong.length) return;
        add({
          ...common,
          key: 'q.' + key,
          mode: 'quiz',
          question: f.q,
          answer: f.answer,
          options: [f.answer, ...wrong],
        });
        add({
          ...common,
          key: 't.' + key,
          mode: 'truth',
          question: f.q,
          answer: f.answer,
          falseAnswer: wrong[0],
        });
      });
      timeline.sort((a, b) => a.p - b.p);
      for (let i = 0; i + 2 < timeline.length; i += 3) {
        const events = timeline.slice(i, i + 3);
        add({
          key: 'o.' + c.id + '.' + i,
          mode: 'order',
          ch: c.id,
          p: events[0].p,
          events,
          question: 'В каком порядке эти сведения приводятся в главе «' + c.title + '»?',
          why: events.map((x) => '§ ' + x.p + ' · ' + x.text).join('\n'),
        });
      }
    }
    for (const book of ['g', 's']) {
      const story = chapters.filter((c) => c.book === book && c.facts.length);
      for (let i = 0; i + 2 < story.length; i += 3) {
        const group = story.slice(i, i + 3);
        const events = group.map((c) => c.facts[0]);
        add({
          proof: group.map((c) => [c.id, c.facts[0].p]),
          key: 'story.' + group.map((c) => c.id).join('.'),
          mode: 'order',
          question:
            'В каком порядке эти эпизоды встречаются в книге ' +
            (book === 'g' ? 'Геймана' : 'Светланова') +
            '?',
          events,
          why: group.map((c, j) => j + 1 + '. ' + c.title + ' — ' + events[j].text).join('\n'),
        });
      }
    }
    const stories = availableStories();
    const scenes = stories.flatMap((story) => story.scenes);
    addScenes(scenes, byId, add, shuffle);
    if (S.safe) return { chapters, people, byId, names, questions, refsById, stories };
    for (const e of people) {
      const others = people.filter((x) => x.id !== e.id && nameOf(x) !== nameOf(e) && x.role !== e.role);
      const near = others.filter((x) => x.kind === e.kind);
      const far = others.filter((x) => x.kind !== e.kind);
      const candidates = [...near, ...far];
      const base = { ids: [e.id], why: nameOf(e) + ' — ' + e.role + '.' };
      addPortrait(e, near, base, add, shuffle);
      // Show a unique clue immediately, even when two siblings share a parent.
      const hints = [e.kind, e.role];
      const firstLink = related(e)[0];
      if (firstLink) hints.push(firstLink[0] + ' · ' + label(firstLink[1]));
      add({
        ...base,
        key: 'h.' + e.id,
        mode: 'hint',
        question: 'О какой карточке речь?',
        hints,
        answer: nameOf(e),
        options: [
          nameOf(e),
          ...shuffle(candidates.slice(0, Math.max(3, near.length)))
            .slice(0, 3)
            .map(nameOf),
        ],
      });
      add({
        ...base,
        key: 'b.' + e.id,
        mode: 'back',
        question: 'Какое описание подходит к карточке «' + nameOf(e) + '»?',
        answer: e.role,
        options: [
          e.role,
          ...shuffle(candidates.slice(0, Math.max(3, near.length)))
            .slice(0, 3)
            .map((x) => x.role),
        ],
      });
      // Deterministic groups keep the same learning objective on each review.
      const idx = people.indexOf(e);
      if (idx % 3 === 0 && people[idx + 2]) {
        const group = people.slice(idx, idx + 3);
        if (unique(group.map((x) => x.role)).length === 3)
          add({
            key: 'm.' + group.map((x) => x.id).join('.'),
            mode: 'match',
            ids: group.map((x) => x.id),
            group,
            question: 'Выберите имя, затем его описание.',
            why: group.map((x) => nameOf(x) + ' — ' + x.role).join('\n'),
          });
      }
      if (near.length >= 2 && far.length) {
        const outsider = far[idx % far.length];
        const same = [e, near[idx % near.length], near[(idx + 1) % near.length]];
        const group = [...same, outsider];
        add({
          key: 'x.' + group.map((x) => x.id).join('.'),
          mode: 'odd',
          ids: group.map((x) => x.id),
          question: 'По рубрикам справочника три карточки из одной категории. Какая из другой?',
          answer: nameOf(outsider),
          options: group.map(nameOf),
          why: 'Общая категория — «' + e.kind + '». ' + nameOf(outsider) + ' — «' + outsider.kind + '».',
        });
      }
      const edges = related(e),
        unavailable = excluded(e);
      for (const [k, id, proof] of edges) {
        const [cid, p] = proof[0];
        const target = byId[id];
        const wrong = others.filter(
          (x) =>
            !unavailable.has(x.id) &&
            nameOf(x) !== label(id) &&
            refsById[x.id].some((r) => r.id[0] === cid[0]) &&
            x.kind !== 'Предметы' &&
            x.kind !== 'Места' &&
            x.kind !== 'События' &&
            x.kind !== 'Народы',
        );
        const pool = wrong.filter((x) => x.kind === target.kind);
        if (wrong.length < 3) continue;
        if (k === 'Родитель') addFamily(e, target, related, wrong, proof, add, shuffle);
        const role =
          { Ребёнок: 'один из детей', Родитель: 'один из родителей', Супруги: 'супруг или супруга' }[k] ||
          k.toLowerCase();
        add({
          key: ['l', e.id, k, id].join('.'),
          mode: 'link',
          ids: [e.id, id],
          ch: cid,
          p,
          proof,
          question: nameOf(e) + ' → ' + role + ' → ?',
          answer: label(id),
          options: [
            label(id),
            ...shuffle(pool.length >= 3 ? pool : wrong)
              .slice(0, 3)
              .map(nameOf),
          ],
          why: nameOf(e) + ' → ' + role + ' → ' + label(id) + '.',
        });
      }
    }
    for (const [a, b, why] of window.PAIRS || [])
      if (byId[a] && byId[b] && pairInScope(a, b)) {
        for (const id of [a, b])
          add({
            key: ['pair', a, b, id].join('.'),
            mode: 'back',
            pair: true,
            ids: [a, b],
            question: 'Какая карточка подходит под описание «' + byId[id].role + '»?',
            answer: label(id),
            options: [label(a), label(b)],
            why,
          });
      }
    return { chapters, people, byId, names, questions, refsById, stories };
  }

  function addPortrait(e, near, base, add, shuffle) {
    const mode = worldPoints[e.id]
      ? 'world'
      : e.kind === 'Предметы'
        ? 'item'
        : ['Боги', 'Герои', 'Великаны'].includes(e.kind)
          ? 'portrait'
          : null;
    if (!mode || !artwork.has(e.id) || !imageKnown(e)) return;
    const others = near.filter((x) => mode !== 'world' || worldPoints[x.id]);
    add({
      ...base,
      key: mode + '.' + e.id,
      mode,
      artId: e.id,
      question: { world: 'Какой мир изображён?', item: 'Что изображено?', portrait: 'Кто на портрете?' }[
        mode
      ],
      alternative:
        e.id === 'volsung'
          ? 'Кто был отцом Сигмунда и Сигни?'
          : 'Выберите карточку по описанию «' + e.role + '».',
      answer: nameOf(e),
      options: [nameOf(e), ...shuffle(others).slice(0, 3).map(nameOf)],
    });
  }

  function addFamily(child, parent, related, wrong, proof, add, shuffle) {
    const edge = related(parent).find(([kind, id]) => kind === 'Родитель' && id !== child.id);
    if (!edge) return;
    const [, grand, refs] = edge;
    const options = shuffle(wrong.filter((x) => x.id !== grand))
      .slice(0, 3)
      .map(nameOf);
    if (!options.length) return;
    const chain = [nameOf(db[grand]), nameOf(parent), nameOf(child)];
    add({
      key: ['family', grand, parent.id, child.id].join('.'),
      mode: 'family',
      ids: [grand, parent.id, child.id],
      ch: proof[0][0],
      p: proof[0][1],
      proof: [...refs, ...proof],
      question: 'Кого не хватает между двумя поколениями?',
      chain,
      answer: chain[1],
      options: [chain[1], ...options],
      why: chain.join(' → ') + '. Стрелка ведёт от родителя к ребёнку.',
    });
  }

  function addScenes(stories, byId, add, shuffle) {
    const scenes = stories.filter((e) => e.image);
    for (const e of scenes) {
      const v = e.versions[0];
      const marks = e.marks.filter((m) => byId[m.id] && m.point);
      const base = {
        scene: e,
        ch: v.chapter,
        p: v.paragraphs[0],
        proof: e.versions.map((a) => [a.chapter, a.paragraphs[0]]),
        ids: unique(e.versions.flatMap((a) => Object.keys(a.roles))).filter((id) => byId[id]),
      };
      add({
        ...base,
        key: 'scene.' + e.id,
        mode: 'scene',
        question: 'Какой эпизод изображён?',
        answer: e.title,
        options: [
          e.title,
          ...shuffle(scenes.filter((x) => x.id !== e.id))
            .slice(0, 3)
            .map((x) => x.title),
        ],
        alternative: 'О каком эпизоде речь? ' + v.story,
        why: v.story,
      });
      if (marks.length < 2) continue;
      for (const m of marks) {
        const role = m.notes[0][2];
        if (marks.some((x) => x !== m && x.notes[0][2] === role)) continue;
        const answer = nameOf(byId[m.id]);
        add({
          ...base,
          key: 'find.' + e.id + '.' + m.id,
          mode: 'find',
          marks,
          target: m.id,
          question: 'Выберите метку героя «' + answer + '».',
          alternative: 'Кто это? ' + role,
          options: marks.map((x) => nameOf(byId[x.id])),
          answer,
          why: answer + ' — ' + role,
        });
      }
    }
  }

  const seed = () => Math.floor(Math.random() * 4294967296);
  const isMode = (key) => Object.hasOwn(formats, key);
  function settings(value = {}) {
    return {
      mode: isMode(value?.mode) ? value.mode : 'auto',
      flash: value?.flash === true,
      marathon: value?.marathon === true,
      size: [5, 10, 20].includes(value?.size) ? value.size : 10,
    };
  }
  // Alternate overdue, missed and unfamiliar material, rotating formats within each queue.
  function plan(pool, cards, limit, shuffle) {
    const day = today();
    const beginner = Object.keys(cards).length < 10;
    const queues = [new Map(), new Map(), new Map(), new Map()];
    const priority = (q) => {
      if (S.read.includes(q.ch)) return 0;
      if (
        beginner &&
        (['odin', 'thor', 'loki', 'freya', 'asgard', 'mjolnir'].includes(q.ids[0]) ||
          ['g6', 's2', 's3'].includes(q.ch))
      )
        return 1;
      return 2;
    };
    for (const q of shuffle(pool).sort((a, b) => priority(a) - priority(b))) {
      const rec = cards[q.key];
      const queue = queues[rec?.miss ? 0 : rec?.due <= day ? 1 : !rec ? 2 : 3];
      if (!queue.has(q.mode)) queue.set(q.mode, []);
      queue.get(q.mode).push(q);
    }
    const result = [],
      used = new Map(),
      facts = new Set(),
      deferred = [];
    const cycle = [0, 1, 2, 1, 2];
    let turn = 0;
    while (result.length < limit) {
      let active = queues[3];
      for (let i = 0; i < cycle.length; i++) {
        const queue = queues[cycle[turn++ % cycle.length]];
        if (queue.size) {
          active = queue;
          break;
        }
      }
      if (!active.size) break;
      const weight = (mode) =>
        (used.get(mode) || 0) * 10 +
        (beginner && ['hint', 'portrait', 'quiz', 'back'].includes(mode) ? 0 : 1);
      const mode = [...active.keys()].sort((a, b) => weight(a) - weight(b))[0];
      const list = active.get(mode);
      const q = list.shift();
      if (!list.length) active.delete(mode);
      const fact = q.ch + '.' + q.fact;
      if (q.fact != null && facts.has(fact)) {
        deferred.push(q.key);
        continue;
      }
      facts.add(fact);
      result.push(q.key);
      used.set(mode, (used.get(mode) || 0) + 1);
    }
    return result.concat(deferred).slice(0, limit);
  }

  function gradeCard(s, q, grade, hint, confused) {
    const rec = (s.cards[q.key] ||= { tries: 0, hits: 0 });
    const day = today(),
      prev = rec.stage || 0;
    const level =
      grade === 0
        ? 0
        : hint || rec.due > day
          ? Math.max(1, prev)
          : grade === 1
            ? Math.max(1, prev - 1)
            : Math.min(7, prev + (grade === 3 ? 2 : 1));
    (rec.history ||= []).push([day, grade, hint]);
    rec.tries++;
    rec.stage = level;
    rec.due = day + [0, 1, 3, 7, 14, 30, 60, 120][level];
    rec.miss = grade === 0;
    if (grade) rec.hits++;
    if (confused.length === 2 && confused.every(Boolean) && confused[0] !== confused[1]) {
      const key = confused.sort().join('|');
      s.confusion[key] = (s.confusion[key] || 0) + 1;
    }
    s.days[day] = (s.days[day] || 0) + 1;
  }

  window.studyStats = () => {
    const cards = Object.values(state().cards);
    return {
      learned: cards.filter((c) => c.stage >= 3).length,
      due: cards.filter((c) => c.due <= today()).length,
    };
  };
  window.trainingCount = () => build(0).questions.length;
  window.renderStudy = function (root, id, extra) {
    const s = state();
    let r = s.round;
    if (
      !r ||
      !Array.isArray(r.keys) ||
      !Array.isArray(r.grades) ||
      !Number.isInteger(r.seed) ||
      !Number.isInteger(r.index) ||
      r.index < 0 ||
      r.index > r.keys.length ||
      !r.keys.every((k) => typeof k === 'string') ||
      new Set(r.keys).size !== r.keys.length ||
      !r.grades.every((g) => [0, 1, 2, 3].includes(g)) ||
      r.grades.length > r.keys.length ||
      ![r.index, r.index + 1].includes(r.grades.length) ||
      typeof r.topic !== 'string'
    )
      r = null;
    const roundSeed = r?.seed ?? seed();
    const { chapters, people, byId, names, questions, refsById, stories } = build(roundSeed);
    const bank = new Map(questions.map((q) => [q.key, q]));
    const chapter = (cid) => chapters.find((c) => c.id === cid);
    const practice = (q) => s.cards[q.key];
    const missed = questions.filter((q) => practice(q)?.miss);
    const opts = settings(s.settings);
    const box = document.createElement('section');
    box.className = 'training';
    root.replaceChildren(box);
    function tag(type, content = '', cls = '') {
      const el = document.createElement(type);
      el.className = cls;
      el.append(content);
      return el;
    }
    const note = (t) => tag('p', t, 'muted');
    function button(t, action, cls = '') {
      const el = tag('button', t, 'btn ' + cls);
      el.type = 'button';
      el.onclick = action;
      return el;
    }
    function linkTo(title, href, cls = '') {
      const el = tag('a', title, cls);
      el.href = href;
      return el;
    }
    function details(title, ...items) {
      const el = tag('details', tag('summary', title));
      el.append(...items);
      return el;
    }
    function page(title) {
      const h = tag('h2', title);
      h.tabIndex = -1;
      box.replaceChildren(h);
      h.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
    function empty() {
      box.append(
        note(
          S.safe
            ? 'Нет доступных заданий. Отметьте прочитанные главы или выберите другую тему.'
            : 'Для этой темы нет доступных заданий. Выберите другую тему или источник.',
        ),
        linkTo('Мои книги', '#books', 'btn'),
        linkTo('Выбрать тему', '#study/topics', 'btn'),
      );
    }

    function belongs(q, e) {
      if (q.scene) return (q.scene.storyId || q.scene.id) === e.id;
      return e.versions.some(
        (v) =>
          (q.ch === v.chapter && (q.fact != null ? v.facts.includes(q.fact) : v.paragraphs.includes(q.p))) ||
          (!q.ch &&
            q.ids.length === 1 &&
            (v.roles[q.ids[0]] || v.objects.includes(q.ids[0]) || v.places.includes(q.ids[0]))),
      );
    }
    function topicName(e) {
      if (!S.safe || !people.some((x) => x.id !== e.id && nameOf(x) === nameOf(e))) return nameOf(e);
      return nameOf(e) + ' · ' + entryRole(e);
    }
    function topic(key) {
      if (!key) return { title: 'Все темы', pool: questions };
      if (key === 'mistakes') return { title: 'Разбор ошибок', pool: missed };
      if (key === 'pairs') return { title: 'Похожие имена и образы', pool: questions.filter((q) => q.pair) };
      if (/^route-\d+$/.test(key)) {
        const route = routes[Number(key.slice(6))];
        if (!route) return;
        const [title, intro, ids, chs] = route;
        const selected = chs.split(' ').map(chapter).filter(Boolean);
        if (!selected.length) return;
        const cast = ids.split(' ');
        return {
          intro: S.safe || S.scope !== 'all' ? '' : intro,
          title: S.safe ? selected.map((c) => c.title).join(' · ') : title,
          pool: questions.filter(
            (q) =>
              selected.some((c) => q.ch === c.id || q.scene?.versions.some((v) => v.chapter === c.id)) ||
              (!q.ch && cast.includes(q.ids[0])),
          ),
        };
      }
      const c = chapter(key);
      if (c)
        return {
          title: c.title,
          pool: questions.filter((q) => q.ch === key || q.scene?.versions.some((v) => v.chapter === key)),
        };
      const story = stories.find((e) => 'event-' + e.id === key);
      if (story) return { title: story.title, pool: questions.filter((q) => belongs(q, story)) };
      const person = byId[key];
      if (person && Object.hasOwn(byId, key))
        return { title: topicName(person), pool: questions.filter((q) => q.ids.includes(key)) };
    }
    function topics() {
      page('Выбрать тему');
      const search = tag('input', '', 'tr-search');
      search.type = 'search';
      search.placeholder = 'Имя героя';
      search.setAttribute('aria-label', 'Найти героя');
      const results = tag('div', '', 'tr-list');
      const normalize = (t) => t.toLowerCase().replaceAll('ё', 'е').trim();
      const entry = (title, key) => linkTo(title, '#study/' + key, 'tr-entry');
      function find() {
        const term = normalize(search.value);
        if (!term) return results.replaceChildren();
        const matches = people.filter(
          (e) =>
            [nameOf(e), e.name, e.s, ...(e.alt || [])].some((t) => t && normalize(t).includes(term)) &&
            questions.some((q) => q.ids.includes(e.id)),
        );
        results.replaceChildren(...matches.map((e) => entry(topicName(e), e.id)));
        if (!matches.length) results.append(note('Нет доступных заданий по этому имени.'));
      }
      search.oninput = () => {
        atlasNav.patch({ studyQuery: search.value, studyFilter: treeFilter() });
        find();
      };
      if (history.state?.studyFilter === treeFilter() && history.state.studyQuery) {
        search.value = history.state.studyQuery;
        find();
      }
      box.append(search, results);
      const list = (title, items) => {
        if (!items.length) return;
        const grid = tag('div', '', 'tr-grid');
        grid.append(...items);
        box.append(details(title, grid));
      };
      list(
        'Истории',
        stories
          .filter((e) => questions.some((q) => belongs(q, e)))
          .map((e) => entry(e.title, 'event-' + e.id)),
      );
      list(
        'Главы',
        chapters.filter((c) => c.facts.length).map((c) => entry(source(c) + ' · ' + c.title, c.id)),
      );
      if (topic('pairs').pool.length) box.append(entry('Похожие имена и образы', 'pairs'));
      box.append(tag('h3', 'Тематические подборки'));
      const grid = tag('div', '', 'tr-grid');
      routes.forEach((route, i) => {
        const key = 'route-' + i,
          t = topic(key);
        if (t?.pool.length) grid.append(entry(t.title, key));
      });
      box.append(grid);
      if (!grid.children.length && !questions.length) box.append(linkTo('Мои книги', '#books', 'btn'));
    }
    function label(q) {
      return (
        q.scene?.title ||
        chapter(q.ch)?.title ||
        q.ids.map((id) => nameOf(byId[id])).join(' · ') ||
        formats[q.mode]
      );
    }
    function progress() {
      page('Прогресс');
      const tried = questions.filter((q) => practice(q)?.tries);
      const sum = (key) => tried.reduce((total, q) => total + practice(q)[key], 0);
      box.append(
        tag(
          'p',
          'Освоено · ' + tried.filter((q) => practice(q).stage >= 3).length + ' из ' + questions.length,
        ),
        note(
          'Точность · ' +
            (tried.length ? Math.round((100 * sum('hits')) / sum('tries')) + '%' : 'пока нет ответов'),
        ),
      );
      const weak = new Map();
      for (const q of missed) weak.set(label(q), (weak.get(label(q)) || 0) + 1);
      const sorted = (rows) => [...rows].sort((a, b) => b[1] - a[1]).slice(0, 6);
      if (weak.size)
        box.append(tag('h3', 'Слабые темы'), ...sorted(weak).map(([title, n]) => note(title + ' · ' + n)));
      const confusion = Object.entries(s.confusion).filter(
        ([key]) => key.split('|').length === 2 && key.split('|').every((x) => Object.hasOwn(byId, x)),
      );
      if (confusion.length)
        box.append(
          tag('h3', 'Путаемые имена'),
          ...sorted(confusion).map(([key, n]) =>
            note(
              key
                .split('|')
                .map((x) => nameOf(byId[x]))
                .join(' и ') +
                ' · ' +
                n,
            ),
          ),
        );
    }
    const filter = (pool, config) => pool.filter((q) => config.mode === 'auto' || q.mode === config.mode);
    function start(key, config, pool) {
      if (
        r &&
        !r.done &&
        !confirm(
          'Начать новый раунд? Уже поставленные оценки сохранятся, продолжить прежний раунд будет нельзя.',
        )
      )
        return;
      const keys = plan(pool, s.cards, config.marathon ? pool.length : config.size, randomOrder(seed()));
      if (!keys.length) return;
      s.round = { keys, seed: seed(), topic: key, config, index: 0, grades: [] };
      save();
      if (location.hash === '#study/round') render();
      else atlasNav.visit('#study/round', { round: { seed: s.round.seed, index: 0 } });
    }
    function home(key = '') {
      const t = topic(key);
      page(t?.title && key ? t.title : 'Проверить себя');
      if (!key) box.querySelector('h2').classList.add('tr-sr');
      if (!t || !t.pool.length) return empty();
      const resume = !key && r && !r.done;
      const controls = details('Настройки раунда');
      const action = tag('div', '', 'panel tr-head');
      function paint() {
        const pool = filter(t.pool, opts);
        action.replaceChildren();
        const n = Math.min(pool.length, opts.marathon ? Infinity : opts.size);
        if (resume) {
          action.append(
            note(
              (topic(r.topic)?.title || 'Раунд') + ' · отвечено ' + r.grades.length + ' из ' + r.keys.length,
            ),
            linkTo('Продолжить', '#study/round', 'btn primary'),
          );
        } else if (n) {
          action.append(
            note(
              [
                opts.flash ? 'Карточки' : 'Викторина',
                opts.mode !== 'quiz' && formats[opts.mode],
                opts.marathon && 'До первой ошибки',
              ]
                .filter(Boolean)
                .join(' · '),
            ),
            button('Начать · ' + n, () => start(key, { ...opts }, pool), 'primary'),
          );
        } else action.append(note('Этот формат недоступен. Выберите другой в настройках.'));
        controls.replaceChildren(tag('summary', 'Настройки раунда'));
        function change(field, value) {
          opts[field] = value;
          s.settings = { ...opts };
          save();
          paint();
          controls.querySelector('[data-setting="' + field + '"]')?.focus({ preventScroll: true });
        }
        const select = (field, title, values) => {
          const el = tag('select');
          for (const [value, text] of values) {
            const option = tag('option', text);
            option.value = value;
            option.selected = value === opts[field];
            el.append(option);
          }
          el.dataset.setting = field;
          el.onchange = () => change(field, values[el.selectedIndex][0]);
          const row = tag('label', title);
          row.append(el);
          controls.append(row);
        };
        select('flash', 'Способ', [
          [false, 'Викторина'],
          [true, 'Карточки с самооценкой'],
        ]);
        select('mode', 'Формат', [
          ['auto', 'Чередовать автоматически'],
          ...Object.entries(formats).filter(([k]) => k === opts.mode || t.pool.some((q) => q.mode === k)),
        ]);
        select('marathon', 'Раунд', [
          [false, 'Обычный'],
          [true, 'Марафон до первой ошибки'],
        ]);
        if (!opts.marathon)
          select(
            'size',
            'Заданий',
            [5, 10, 20].map((n) => [n, String(n)]),
          );
        if (resume && n) controls.append(button('Начать заново · ' + n, () => start(key, { ...opts }, pool)));
      }
      paint();
      if (t.intro) box.append(note(t.intro));
      box.append(action);
      if (!key) {
        box.append(linkTo('Выбрать тему', '#study/topics', 'tr-entry'));
        if (missed.length)
          box.append(linkTo('Разбор ошибок · ' + missed.length, '#study/mistakes', 'tr-entry'));
        box.append(linkTo('Прогресс', '#study/stats', 'tr-entry'));
      }
      box.append(controls);
      if (key === 'mistakes') review(missed);
    }
    function review(pool) {
      for (const q of pool) box.append(details(label(q), tag('p', q.question), tag('p', q.why, 'tr-why')));
    }

    // Keep graded slots for the score, even if a source is now hidden.
    // Replace only unavailable pending slots. Never grade during reconstruction.
    function restore() {
      const completed = r.grades.length;
      const seen = new Set(r.keys);
      const pending = r.keys.slice(completed).filter((k) => bank.has(k));
      const missing = r.keys.length - completed - pending.length;
      if (missing) {
        const pool = filter(topic(r.topic)?.pool || [], settings(r.config)).filter((q) => !seen.has(q.key));
        pending.push(...plan(pool, s.cards, missing, randomOrder(r.seed)));
      }
      const current = r.keys[r.index];
      r.keys = r.keys.slice(0, completed).concat(pending);
      if (r.index < completed && !bank.has(current)) r.index++;
      if (current !== r.keys[r.index]) clearStep();
      if (missing || current !== r.keys[r.index]) save();
    }
    function clearStep() {
      delete r.hint;
      delete r.shown;
      delete r.text;
    }
    function finish() {
      delete box.dataset.roundActive;
      atlasNav.patch({ round: null });
      if (!r.grades.length) {
        delete s.round;
        save();
        page('Проверить себя');
        return empty();
      }
      const config = settings(r.config);
      r.done = true;
      save();
      page('Раунд завершён');
      const mistakes = r.keys
        .filter((k, i) => r.grades[i] === 0)
        .map((k) => bank.get(k))
        .filter(Boolean);
      box.append(tag('h3', 'Верно · ' + r.grades.filter(Boolean).length + ' из ' + r.grades.length));
      if (mistakes.length) {
        box.append(note('Ошибки добавлены в повторение.'), tag('h3', 'Темы ошибок'));
        review(mistakes);
        box.append(
          button('Повторить ошибки', () =>
            start('mistakes', { ...config, marathon: false, size: 20 }, mistakes),
          ),
        );
      }
      const pool = filter(topic(r.topic)?.pool || [], config);
      if (pool.length) box.append(button('Ещё один раунд', () => start(r.topic, config, pool), 'primary'));
      box.append(linkTo('Завершить', '#study', 'btn'));
    }
    function round() {
      restore();
      if (r.done || r.index >= r.keys.length) return finish();
      const q = bank.get(r.keys[r.index]);
      const { flash, marathon } = settings(r.config);
      const shuffle = randomOrder(r.seed ^ Math.imul(r.index, 0x9e3779b9));
      const claim = q.mode === 'truth' ? shuffle([q.answer, q.falseAnswer])[0] : '';
      const target = claim ? (claim === q.answer ? 'Правда' : 'Ложь') : q.answer;
      box.dataset.roundActive = '';
      atlasNav.patch({ round: { seed: r.seed, index: r.index, grade: r.grades[r.index] } });
      const graded = r.grades.length > r.index;
      const markers = q.marks && shuffle(q.marks);
      const options = claim ? ['Правда', 'Ложь'] : shuffle(q.options || []);
      page(
        (marathon ? 'Марафон' : flash ? 'Карточки' : formats[q.mode]) +
          ' · ' +
          (r.index + 1) +
          ' из ' +
          r.keys.length,
      );
      const bar = tag('progress', '', 'tr-progress');
      bar.max = r.keys.length;
      bar.value = r.grades.length;
      bar.setAttribute('aria-label', 'Завершено заданий');
      const panel = tag('div', '', 'panel tr-question');
      const answers = tag('div', '', 'tr-answers');
      const detail = tag('div', '', 'tr-detail');
      detail.setAttribute('aria-live', 'polite');
      box.append(bar, panel);
      if (q.ch && !q.scene) panel.append(note(source(chapter(q.ch))));
      panel.append(tag('h3', r.text && q.alternative ? q.alternative : q.question));
      if (claim) panel.append(tag('p', '«' + claim + '»'));
      if (q.chain) {
        const chain = tag('ol', '', 'tr-chain');
        q.chain.forEach((name, i) => chain.append(tag('li', i === 1 && !graded && !r.shown ? '?' : name)));
        panel.append(chain);
      }
      if (q.hints) {
        panel.append(note(q.hints.slice(0, r.hint ? 3 : 2).join(' · ')));
        if (!graded && !r.hint && !r.shown && q.hints.length > 2)
          panel.append(
            button('Ещё подсказка', () => {
              r.hint = true;
              save();
              round();
            }),
          );
      }
      if (q.alternative && !r.text) {
        const frame = tag('div', '', 'tr-art');
        const tpl = document.createElement('template');
        tpl.innerHTML = q.scene ? visuals.painting(q.scene) : art(byId[q.artId]);
        const picture = tpl.content.querySelector('.painting,.print');
        function fallback() {
          if (!frame.isConnected || s.round !== r) return;
          r.text = true;
          save();
          round();
        }
        panel.append(frame);
        if (!picture) return fallback();
        frame.append(picture);
        picture.setAttribute('aria-hidden', 'true');
        const url = getComputedStyle(picture).backgroundImage.match(/url\(["']?([^"')]+)/)?.[1];
        if (!url) return fallback();
        const probe = new Image();
        probe.onerror = fallback;
        probe.src = url;
        markers?.forEach(({ id, point: [x, y] }, i) => {
          const pin = button(String(i + 1), () => grade(id === q.target ? 2 : 0, [id, q.target]), 'tr-pin');
          pin.style.left = x + '%';
          pin.style.top = y + '%';
          pin.classList.add(y < 20 ? 'tr-below' : 'tr-above');
          if ((graded || r.shown) && id === q.target) pin.classList.add('tr-correct');
          pin.disabled = flash || graded;
          pin.setAttribute('aria-label', 'Метка ' + (i + 1));
          frame.append(pin);
        });
        if (!graded && !r.shown) {
          if (markers && !flash) {
            const row = tag('div', '', 'tr-flex');
            markers.forEach(({ id }, i) =>
              row.append(button('Метка ' + (i + 1), () => grade(id === q.target ? 2 : 0, [id, q.target]))),
            );
            panel.append(row);
          }
          panel.append(button('Текстовое задание', fallback, 'tr-back'));
        }
      }
      panel.append(answers, detail);
      function explain() {
        if (target)
          detail.append(
            tag(
              'strong',
              markers && !r.text
                ? 'Метка ' + (markers.findIndex((m) => m.id === q.target) + 1) + ' · ' + target
                : claim
                  ? target + ' · ' + q.answer
                  : target,
            ),
          );
        detail.append(tag('p', q.why, 'tr-why'));
      }
      function grade(value, confused = []) {
        if (!box.isConnected || s.round !== r || r.grades.length !== r.index || r.keys[r.index] !== q.key)
          return;
        gradeCard(
          s,
          q,
          value,
          !!r.hint,
          confused.filter((x) => Object.hasOwn(byId, x)),
        );
        r.grades.push(value);
        if (!value && marathon) r.keys.length = r.grades.length;
        s.modes[flash ? 'flash' : q.mode] = true;
        save();
        round();
      }
      if (graded) {
        const value = r.grades[r.index];
        detail.append(
          tag(
            'strong',
            flash ? ['Снова', 'Трудно', 'Хорошо', 'Легко'][value] : value ? 'Верно!' : 'Есть ошибка',
            value ? 'tr-ok' : 'tr-no',
          ),
        );
        explain();
        const story =
          stories.find((e) => belongs(q, e)) ||
          stories.find((e) =>
            e.versions.some((v) => v.chapter === q.ch && q.ids.some((id) => v.roles[id])),
          ) ||
          stories.find((e) => e.versions.some((v) => q.ids.length && q.ids.every((id) => v.roles[id])));
        if (story) {
          const scene = q.scene && (story.scenes.length > 1 || q.scene.id !== story.id) ? '/' + q.scene.id : '';
          const related = linkTo(story.title, '#events/' + story.id + scene, 'tr-entry');
          detail.dataset.storyCollection = '';
          detail.append(related);
        }
        const sources =
          q.proof ||
          (q.ch ? [[q.ch, q.p]] : q.ids.flatMap((id) => refsById[id].slice(0, 1).map((a) => [a.id, a.p])));
        const days = practice(q)?.due - today();
        const more = details('Источники и повторение');
        if (Number.isFinite(days))
          more.append(note('Повторение · ' + (days <= 0 ? 'сегодня' : 'через ' + days + ' дн.')));
        for (const [cid, p] of sources) {
          const c = chapter(cid);
          if (c)
            more.append(
              linkTo(source(c) + ' · ' + c.title + ' · § ' + p, '#books/' + cid + '/' + p, 'tr-entry'),
            );
        }
        const next = button(
          r.index + 1 === r.keys.length ? 'Итоги' : 'Далее',
          () => {
            if (!next.isConnected) return;
            r.index++;
            clearStep();
            save();
            round();
          },
          'primary',
        );
        detail.append(more, next);
        next.focus({ preventScroll: true });
        return;
      }
      if (flash) {
        if (q.group) answers.append(note(q.group.map(nameOf).join(' · ')));
        if (q.events) for (const f of shuffle(q.events)) answers.append(note(f.text));
        if (r.shown) {
          explain();
          const ratings = tag('div', '', 'tr-grid');
          ['Снова', 'Трудно', 'Хорошо', 'Легко'].forEach((t, i) => ratings.append(button(t, () => grade(i))));
          detail.append(tag('h3', 'Как вспомнили?'), ratings);
        } else
          answers.append(
            button(
              'Показать ответ',
              () => {
                r.shown = true;
                save();
                round();
              },
              'primary',
            ),
          );
        return;
      }
      if (q.mode === 'order') {
        const positions = [];
        const order = shuffle(q.events);
        if (order.every((x, i) => x === q.events[i])) order.reverse();
        const list = tag('div', '', 'tr-answers');
        answers.append(note('Выберите события по порядку. Повторное нажатие отменяет выбор.'), list);
        function paint() {
          list.replaceChildren();
          for (const f of order) {
            const i = positions.indexOf(f);
            const el = button(
              (i < 0 ? '' : i + 1 + '. ') + f.text,
              () => {
                if (i < 0) positions.push(f);
                else positions.splice(i, 1);
                paint();
                list.children[order.indexOf(f)].focus();
              },
              i < 0 ? '' : 'active',
            );
            list.append(el);
          }
          if (positions.length === order.length)
            list.append(
              button(
                'Проверить',
                () => grade(positions.every((x, i) => x === q.events[i]) ? 2 : 0),
                'primary',
              ),
            );
        }
        paint();
      } else if (q.mode === 'match') {
        const left = shuffle(q.group),
          right = shuffle(q.group),
          completed = [];
        const list = tag('div', '', 'tr-grid');
        answers.append(list);
        function paint(selected) {
          const a = tag('div', '', 'tr-answers'),
            b = tag('div', '', 'tr-answers');
          list.replaceChildren(a, b);
          for (const x of left.filter((e) => !completed.includes(e)))
            a.append(
              button(
                nameOf(x),
                () => {
                  paint(x);
                  list.lastElementChild.querySelector('button').focus();
                },
                x === selected ? 'active' : '',
              ),
            );
          for (const y of right.filter((e) => !completed.includes(e))) {
            const pick = button(y.role, () => {
              if (selected !== y) return grade(0, [selected.id, y.id]);
              completed.push(y);
              if (completed.length === left.length) grade(2);
              else {
                paint();
                list.querySelector('button').focus();
              }
            });
            pick.disabled = !selected;
            b.append(pick);
          }
        }
        paint();
      } else if (!markers || r.text) {
        const lookup = (t) => names[t.toLowerCase()] || people.find((e) => e.role === t)?.id;
        for (const value of options)
          answers.append(
            button(value, () => grade(value === target ? 2 : 0, [lookup(target), lookup(value)])),
          );
      }
      answers.append(button('Не помню', () => grade(0), 'tr-back'));
    }
    if (id === 'round' && r) round();
    else if (id === 'stats') progress();
    else if (['routes', 'topics'].includes(id)) topics();
    else if (['round', 'daily', 'review'].includes(id)) home();
    else home(id);
  };
})();
