(() => {
  'use strict';
  const nameOf = (e) =>
    window.nameOf(e) +
    ({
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
  };
  const ranks = [
    [0, 'Странник'],
    [10, 'Слушатель сказаний'],
    [50, 'Знаток рун'],
    [150, 'Скальд'],
    [350, 'Хранитель саг'],
    [700, 'Мудрец Иггдрасиля'],
  ];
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
  function shuffle(xs) {
    const arr = xs.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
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
  window.studyStats = () => {
    const s = state(),
      cards = Object.values(s.cards),
      day = today();
    let streak = 0,
      end = s.days[day] ? day : day - 1;
    while (s.days[end - streak]) streak++;
    const learned = cards.filter((c) => c.stage >= 3).length;
    const rank = ranks.filter(([n]) => n <= learned).at(-1)[1];
    return { rank, learned, streak, due: cards.filter((c) => c.due <= day).length };
  };

  function build() {
    const scope = S.scope || 'all';
    const chapters = CHAPTERS.filter(
      (c) => (scope === 'all' || scope === c.book) && (!S.safe || S.read.includes(c.id)),
    );
    const allowed = new Set(chapters.map((c) => c.id)),
      refsById = {};
    const people = entities().filter((e) => {
      refsById[e.id] = refs(e).filter((r) => allowed.has(r.id));
      return !S.safe || refsById[e.id].length;
    });
    const byId = Object.fromEntries(people.map((e) => [e.id, e]));
    const names = Object.fromEntries(people.map((e) => [nameOf(e).toLowerCase(), e.id]));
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
        const common = { ch: c.id, p: f.p, ids, why: f.text };
        const key = c.id + '.' + i;
        add({
          ...common,
          key: 'q.' + key,
          mode: 'quiz',
          question: f.q,
          answer: f.answer,
          options: [f.answer, ...f.wrong],
        });
        add({
          ...common,
          key: 't.' + key,
          mode: 'truth',
          question: f.q,
          answer: f.answer,
          falseAnswer: f.wrong[0],
        });
        if (!timeline.some((t) => t.p === f.p)) timeline.push(f);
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
    if (S.safe === 2) return { chapters, people, byId, names, questions, refsById };
    for (const e of people) {
      const others = people.filter((x) => x.id !== e.id && nameOf(x) !== nameOf(e) && x.role !== e.role);
      const near = others.filter((x) => x.kind === e.kind);
      const far = others.filter((x) => x.kind !== e.kind);
      const candidates = [...near, ...far];
      const base = { ids: [e.id], why: nameOf(e) + ' — ' + e.role + '.' };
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
    return { chapters, people, byId, names, questions, refsById };
  }

  window.trainingCount = () => build().questions.length;
  window.renderStudy = function (root, id, extra) {
    const s = state();
    const { chapters, people, byId, names, questions, refsById } = build();
    const chapter = (cid) => chapters.find((c) => c.id === cid);
    const practice = (q) => s.cards[q.key];
    const due = (q) => practice(q)?.due <= today();
    const mistake = (q) => !!practice(q)?.miss;
    const missed = questions.filter(mistake);
    const pairs = questions.filter((q) => q.pair);
    const deck = questions.filter((q) => ['quiz', 'hint', 'link'].includes(q.mode));
    const box = document.createElement('section');
    box.className = 'training';
    root.replaceChildren(box);
    function tag(type, content, cls = '') {
      const el = document.createElement(type);
      el.className = cls;
      el.append(content);
      return el;
    }
    const group = (...items) => {
      const out = tag('div', '', 'tr-flex');
      out.append(...items);
      return out;
    };
    const note = (t) => tag('p', t, 'muted');
    const heading = (t) => tag('h3', t);
    function button(t, action, cls = '') {
      const el = tag('button', t, 'btn ' + cls);
      el.type = 'button';
      el.onclick = action;
      return el;
    }
    function page(title, back = home) {
      box.replaceChildren();
      if (back) box.append(button('← ' + (back === home ? 'Тренировки' : 'Назад'), back, 'tr-back'));
      const h = tag('h2', title);
      h.tabIndex = -1;
      box.append(h);
      h.focus({ preventScroll: true });
      if (box.getBoundingClientRect().top < 0) window.scrollTo(0, 0);
    }
    function empty() {
      box.append(
        note(
          S.safe
            ? 'Нет заданий для прочитанных глав. Отметьте главу в разделе «Книги».'
            : 'В этой подборке нет заданий. Выберите другую книгу или тему.',
        ),
        button('К книгам', () => go('books')),
      );
    }
    function choice(title, subtitle, action) {
      const el = button(tag('strong', title), action, 'tr-choice');
      el.append(tag('span', subtitle, 'muted'));
      return el;
    }
    const grid = (...children) => {
      const el = group(...children);
      el.className = 'tr-grid';
      return el;
    };
    const chips = (ids) =>
      group(...ids.filter((x) => byId[x]).map((x) => button(nameOf(byId[x]), () => go('person', x), 'chip')));
    let count = 10;
    function home() {
      page('Тренировки', null);
      const stats = window.studyStats();
      const head = tag('div', heading(stats.rank), 'panel tr-head');
      const done = dailyProgress();
      head.append(
        note(
          'Серия дней · ' +
            stats.streak +
            '   /   Выучено · ' +
            stats.learned +
            '   /   К повторению · ' +
            questions.filter(due).length,
        ),
      );
      head.append(
        group(
          button(
            done >= 10 ? 'Ещё 10 заданий' : done ? 'Продолжить · ' + done + ' из 10' : 'Тренировка дня · 10',
            daily,
            'primary',
          ),
          button('Мой прогресс', report),
        ),
      );
      box.append(head);
      if (!questions.length) {
        empty();
        return;
      }
      box.append(
        grid(
          choice('Повторение', questions.filter(due).length + ' на сегодня', () =>
            run(
              'Повторение',
              questions.filter(due).sort((a, b) => practice(a).due - practice(b).due),
            ),
          ),
          choice('Мои ошибки', missed.length + ' для разбора', () => run('Мои ошибки', shuffle(missed))),
          choice('Карточки', deck.length + ' · самооценка', () =>
            run('Карточки', adaptive(deck), { flash: true }),
          ),
          choice('Часто путают', pairs.length + ' сравнений', () => pairRound()),
          choice('Маршруты', 'По героям и сюжетам', journeys),
          choice('По главам', 'Повторить прочитанное', chapterList),
          choice('Только новые', 'Без повторений', () =>
            run('Только новые', shuffle(questions.filter((q) => !practice(q)))),
          ),
          choice('Марафон', 'До первой ошибки', () =>
            run('Марафон', shuffle(questions), { limit: Infinity, marathon: true }),
          ),
        ),
      );
      const sizes = group();
      for (const n of [5, 10, 20]) {
        const b = button(
          String(n),
          () => {
            count = n;
            home();
          },
          'chip' + (count === n ? ' active' : ''),
        );
        b.setAttribute('aria-pressed', String(n === count));
        sizes.append(b);
      }
      box.append(
        group(heading('Заданий за подход'), sizes),
        button('Смешанный раунд', () => run('Смешанный раунд', adaptive(questions)), 'primary'),
      );
      const modes = grid();
      for (const [key, label] of Object.entries(formats)) {
        const pool = questions.filter((q) => q.mode === key);
        const b = choice(label, pool.length + ' заданий', () => run(label, adaptive(pool)));
        b.disabled = !pool.length;
        modes.append(b);
      }
      box.append(heading('Форматы'), modes);
    }
    function adaptive(pool) {
      const priority = (q) => (mistake(q) ? 0 : due(q) ? 1 : !practice(q) ? 2 : 3);
      return shuffle(pool).sort((a, b) => priority(a) - priority(b));
    }
    function dailyProgress() {
      return s.daily?.day === today() ? s.daily.keys.length : 0;
    }
    function daily() {
      if (!dailyProgress()) s.daily = { day: today(), keys: [] };
      const bonus = dailyProgress() >= 10;
      const limit = bonus ? 10 : 10 - dailyProgress();
      const available = adaptive(questions.filter((q) => bonus || !s.daily.keys.includes(q.key)));
      const plan = [];
      function take(pool, n) {
        for (const q of pool) {
          if (!n || plan.length >= limit) break;
          if (!plan.includes(q)) {
            plan.push(q);
            n--;
          }
        }
      }
      take(
        available.filter((q) => q.mode === 'link' && q.ids.length > 1),
        1,
      );
      take(available.filter(mistake), 2);
      take(
        available.filter((q) => due(q) && !mistake(q)),
        4,
      );
      take(
        available.filter((q) => !practice(q)),
        3,
      );
      take(available, limit);
      run('Тренировка дня', shuffle(plan), { daily: !bonus, limit });
    }
    function pairRound() {
      run('Часто путают', adaptive(pairs));
    }
    function chapterList() {
      page('По главам');
      for (const c of chapters)
        box.append(
          choice(
            c.title,
            (c.book === 'g' ? 'Гейман' : 'Светланов') + ' · ' + c.facts.length + ' фактов',
            () => topic(c.id, chapterList),
          ),
        );
    }
    function topic(key, back = home) {
      const c = chapter(key),
        e = byId[key];
      const pool = questions.filter((q) => (c ? q.ch === key : e && q.ids.includes(key)));
      page(c?.title || (e && nameOf(e)) || 'Тематическая тренировка', back);
      if (!pool.length) return empty();
      const start = (opts) =>
        run(c?.title || nameOf(e), adaptive(opts.flash ? pool.filter((q) => deck.includes(q)) : pool), {
          ...opts,
          back: () => topic(key, back),
        });
      box.append(
        note((c?.summary || e?.role || '') + ' · Заданий в подборке — ' + pool.length),
        group(
          button('Начать', () => start({}), 'primary'),
          button('Карточки', () => start({ flash: true })),
        ),
      );
    }
    function journeys() {
      page('Маршруты');
      const list = grid();
      routes.forEach(([title, intro, ids, ch], i) => {
        const story = ch.split(' ').map(chapter).filter(Boolean);
        if (!story.length) return;
        if (S.safe === 2) {
          title = story[0].title;
          intro = story[0].summary;
        }
        const cast = unique([
          ...ids.split(' ').filter((x) => byId[x]),
          ...people
            .filter((e) => refsById[e.id].some((r) => story.some((c) => c.id === r.id)))
            .map((e) => e.id),
        ]).slice(0, 6);
        const pool = questions.filter(
          (q) =>
            story.some((c) => c.id === q.ch) ||
            (!q.ch && ['hint', 'back', 'link'].includes(q.mode) && cast.includes(q.ids[0])),
        );
        function detail() {
          page(title, journeys);
          box.append(note(intro), heading('Карточки'), chips(cast));
          const train = () => run(title, adaptive(pool), { route: i, back: detail });
          box.append(button('Начать тренировку', train, 'primary'), heading('Факты'));
          for (const c of story) {
            const facts = tag('details', tag('summary', c.title));
            for (const f of c.facts)
              facts.append(
                tag('p', f.text),
                button('К тексту · § ' + f.p, () => go('books', c.id, f.p), 'tr-back'),
              );
            box.append(facts);
          }
        }
        const attempted = pool.filter((q) => practice(q)?.tries).length;
        const learned = pool.filter((q) => practice(q)?.stage >= 3).length;
        list.append(
          choice(
            title,
            story.length + ' гл. · Заданий: ' + pool.length +
              (attempted ? ' · Попробовано: ' + attempted + ' · Освоено: ' + learned : ''),
            detail,
          ),
        );
      });
      if (!list.children.length) return empty();
      box.append(list);
    }

    function report() {
      page('Мой прогресс');
      const stats = window.studyStats();
      const next = ranks.find(([n]) => n > stats.learned);
      const scores = Object.values(s.cards);
      const total = scores.reduce((a, x) => a + x.tries, 0);
      const accuracy = total ? Math.round((100 * scores.reduce((a, x) => a + x.hits, 0)) / total) : 0;
      box.append(
        heading(stats.rank),
        note('Выучено · ' + stats.learned + '   /   Ответов · ' + total + '   /   Верно · ' + accuracy + '%'),
      );
      if (next)
        box.append(
          note('До уровня «' + next[1] + '» осталось выучить ' + (next[0] - stats.learned) + ' заданий.'),
        );
      box.append(
        note('Задание считается выученным с третьей ступени повторений. Оценки карточек тоже идут в зачёт.'),
      );
      box.append(heading('Последние 28 дней · серия ' + stats.streak));
      const calendar = tag('div', '', 'tr-calendar');
      for (let d = today() - 27; d <= today(); d++) {
        const date = new Date(d * 86400000);
        const el = tag('span', String(date.getUTCDate()), s.days[d] ? 'tr-day' : '');
        el.title = date.toLocaleDateString('ru-RU', { timeZone: 'UTC' }) + ' · Ответов ' + (s.days[d] || 0);
        el.setAttribute('aria-label', el.title);
        calendar.append(el);
      }
      box.append(calendar, heading('Достижения'));
      const awards = [
        ['Первые шаги', 'Ответить на 10 заданий', total >= 10],
        [
          'Три ночи',
          'Заниматься три дня подряд',
          Object.keys(s.days).some((d) => s.days[d - 1] && s.days[d - 2]),
        ],
        ['Следопыт', 'Завершить раунд в маршруте', Object.keys(s.routes).length],
        ['Мастер испытаний', 'Попробовать восемь форматов', Object.keys(formats).every((k) => s.modes[k])],
        ['Память ворона', 'Выучить 25 заданий', stats.learned >= 25 || s.record >= 25],
      ];
      box.append(
        grid(
          ...awards.map(([title, text, ok]) => {
            const item = tag('div', tag('strong', (ok ? '✓ ' : '○ ') + title), 'panel');
            item.append(note(text));
            return item;
          }),
        ),
      );
      box.append(heading('Слабые места'));
      const weak = Object.entries(formats)
        .map(([k, label]) => {
          const pool = questions.filter((q) => q.mode === k && practice(q));
          const tries = pool.reduce((a, q) => a + practice(q).tries, 0);
          return { label, pool, tries, bad: tries - pool.reduce((a, q) => a + practice(q).hits, 0) };
        })
        .filter((x) => x.bad)
        .sort((a, b) => b.bad / b.tries - a.bad / a.tries);
      if (!weak.length) box.append(note('Здесь появятся форматы, в которых вы ошибались.'));
      for (const w of weak.slice(0, 3))
        box.append(
          choice(w.label, 'Ошибок · ' + w.bad + ' из ' + w.tries + '   /   Повторить', () =>
            run(w.label, adaptive(w.pool), { back: report }),
          ),
        );
      box.append(heading('Кого вы путаете'));
      const errors = Object.entries(S.safe === 2 ? {} : s.confusion)
        .sort((a, b) => b[1] - a[1])
        .filter(([k]) => k.split('|').every((x) => byId[x]))
        .slice(0, 6);
      if (!errors.length)
        box.append(note('Здесь появятся пары, если вы выберете другое имя вместо верного.'));
      for (const [k, n] of errors) {
        const ids = k.split('|');
        const title = ids.map((x) => nameOf(byId[x])).join(' и ');
        box.append(
          choice(title, 'Ошибок · ' + n + '   /   Сравнить', () =>
            run(
              title,
              ids.map((x) => ({
                key: 'h.' + x,
                ids,
                mode: 'back',
                question: 'Кто это · ' + byId[x].role + '?',
                answer: nameOf(byId[x]),
                options: ids.map((y) => nameOf(byId[y])),
                why: ids.map((y) => nameOf(byId[y]) + ' — ' + byId[y].role).join('\n'),
              })),
              { back: report },
            ),
          ),
        );
      }
    }
    function run(title, pool, options = {}) {
      const { flash = false, limit = count, back = home, route, daily = false } = options;
      const round = pool.slice(0, limit);
      let index = 0;
      const errors = [];
      if (!round.length) {
        page(title, back);
        if (title === 'Повторение' || title === 'Мои ошибки')
          box.append(
            note(title === 'Повторение' ? 'На сегодня повторений больше нет.' : 'Все ошибки разобраны.'),
          );
        else empty();
        return;
      }
      function finish() {
        if (route !== undefined) {
          s.routes[route] = today();
          save();
        }
        page('Раунд завершён', back);
        box.append(heading(title + ' · Верно ' + (round.length - errors.length) + ' из ' + round.length));
        if (errors.length) {
          box.append(
            note('Задания с ошибками уже добавлены в повторение.'),
            button(
              'Повторить ошибки · ' + errors.length,
              () => run('Работа над ошибками', errors, { flash, back, limit: errors.length }),
              'primary',
            ),
          );
        } else box.append(note('Все ответы верны!'));
        box.append(group(button('Мой прогресс', report), button('К тренировкам', home)));
      }
      function step() {
        if (index === round.length) return finish();
        const q = round[index];
        page(title, back);
        const bar = tag('progress', '', 'tr-progress');
        bar.max = round.length;
        bar.value = index;
        bar.setAttribute('aria-label', 'Завершено заданий');
        const status = note(
          index + 1 + ' / ' + round.length + ' · ' + (flash ? 'Карточка' : formats[q.mode]),
        );
        const panel = tag('div', '', 'panel tr-question');
        if (q.ch) panel.append(note(chapter(q.ch).book === 'g' ? 'Гейман' : 'Светланов'));
        const answers = tag('div', '', 'tr-answers');
        const detail = tag('div', '', 'tr-detail');
        detail.setAttribute('aria-live', 'polite');
        box.append(status, bar, panel);
        const claim = q.mode === 'truth' ? (Math.random() < 0.5 ? q.answer : q.falseAnswer) : '';
        const prompt = flash && q.mode === 'hint' ? nameOf(byId[q.ids[0]]) : q.question;
        panel.append(heading(prompt));
        if (claim) panel.append(tag('p', '«' + claim + '»'));
        panel.append(answers, detail);
        let answered = false,
          usedHint = false;
        function stage(grade) {
          const prev = practice(q)?.stage || 0;
          return grade === 0
            ? 0
            : usedHint || practice(q)?.due > today()
              ? Math.max(1, prev)
              : grade === 1
                ? Math.max(1, prev - 1)
                : Math.min(7, prev + (grade === 3 ? 2 : 1));
        }
        const interval = (grade) => [0, 1, 3, 7, 14, 30, 60, 120][stage(grade)];
        const schedule = (grade) =>
          grade === 0 ? 'Сегодня' : interval(grade) === 1 ? 'Завтра' : 'Через ' + interval(grade) + ' дн.';
        function explanation() {
          const correct = claim ? (claim === q.answer ? 'Правда' : 'Ложь') + ' · ' + q.answer : q.answer;
          if (correct) detail.append(tag('strong', correct));
          detail.append(tag('p', q.why, 'tr-why'));
          if (q.proof) {
            for (const [c, p] of q.proof)
              detail.append(
                button(
                  (c[0] === 'g' ? 'Гейман' : 'Светланов') + ' · ' + chapter(c).title + ' · § ' + p,
                  () => go('books', c, p),
                  'tr-back',
                ),
              );
          } else if (q.ch)
            detail.append(
              button(chapter(q.ch).title + ' · § ' + q.p, () => go('books', q.ch, q.p), 'tr-back'),
            );
          detail.append(chips(q.ids));
        }
        function gradeAnswer(grade, confused = []) {
          if (answered) return;
          answered = true;
          const ok = grade > 0,
            days = interval(grade),
            level = stage(grade);
          const rec = (s.cards[q.key] ||= { tries: 0, hits: 0 });
          (rec.history ||= []).push([today(), grade, usedHint]);
          rec.tries++;
          rec.stage = level;
          rec.due = today() + days;
          rec.miss = !ok;
          if (ok) rec.hits++;
          else {
            errors.push(q);
            if (options.marathon) round.length = index + 1;
          }
          if (confused.length === 2 && confused.every((x) => byId[x]) && confused[0] !== confused[1]) {
            const key = confused.sort().join('|');
            s.confusion[key] = (s.confusion[key] || 0) + 1;
          }
          if (daily) s.daily.keys.push(q.key);
          s.days[today()] = (s.days[today()] || 0) + 1;
          s.modes[flash ? 'flash' : q.mode] = true;
          s.record = Math.max(s.record || 0, window.studyStats().learned);
          save();
          bar.value = index + 1;
          answers.replaceChildren();
          detail.replaceChildren(
            tag('strong', flash ? 'Оценка сохранена' : ok ? 'Верно!' : 'Есть ошибка', ok ? 'tr-ok' : 'tr-no'),
          );
          detail.append(note('Повторение · ' + (days ? 'через ' + days + ' дн.' : 'сегодня')));
          explanation();
          const next = button(
            index + 1 === round.length ? 'Итоги' : 'Далее',
            () => {
              index++;
              step();
            },
            'primary',
          );
          detail.append(next);
          next.focus({ preventScroll: true });
        }
        if (flash) {
          answers.append(
            button(
              'Показать ответ',
              () => {
                answers.replaceChildren();
                explanation();
                const ratings = grid();
                ['Снова', 'Трудно', 'Хорошо', 'Легко'].forEach((label, i) =>
                  ratings.append(choice(label, schedule(i), () => gradeAnswer(i))),
                );
                detail.append(heading('Как вспомнили?'), ratings);
              },
              'primary',
            ),
          );
        } else if (q.mode === 'order') {
          const positions = [];
          const ordered = shuffle(q.events);
          if (ordered.every((x, i) => x === q.events[i])) ordered.reverse();
          function paint() {
            answers.replaceChildren(note('Выбирайте по порядку, начиная с первого события.'));
            for (const f of [...positions, ...ordered.filter((x) => !positions.includes(x))]) {
              const chosen = positions.includes(f);
              answers.append(
                button(
                  (chosen ? positions.indexOf(f) + 1 + '. ' : '') + f.text,
                  () => {
                    if (chosen) positions.splice(positions.indexOf(f), 1);
                    else positions.push(f);
                    paint();
                  },
                  chosen ? 'active' : '',
                ),
              );
            }
            if (positions.length === q.events.length)
              answers.append(
                button(
                  'Проверить',
                  () => gradeAnswer(positions.every((x, i) => x === q.events[i]) ? 2 : 0),
                  'primary',
                ),
              );
          }
          paint();
        } else if (q.mode === 'match') {
          const left = shuffle(q.group),
            right = shuffle(q.group);
          let selected,
            completed = [];
          function paint() {
            const a = tag('div', '', 'tr-answers'),
              b = tag('div', '', 'tr-answers');
            answers.replaceChildren(grid(a, b));
            for (const x of left.filter((e) => !completed.includes(e)))
              a.append(
                button(
                  nameOf(x),
                  () => {
                    selected = x;
                    paint();
                  },
                  x === selected ? 'active' : '',
                ),
              );
            for (const y of right.filter((e) => !completed.includes(e))) {
              const pick = button(y.role, () => {
                if (selected !== y) return gradeAnswer(0, [selected.id, y.id]);
                completed.push(y);
                selected = null;
                if (completed.length === left.length) gradeAnswer(2);
                else paint();
              });
              pick.disabled = !selected;
              b.append(pick);
            }
          }
          paint();
        } else {
          if (q.hints) {
            let n = Math.min(2, q.hints.length);
            const clues = tag('ol', '');
            for (const clue of q.hints.slice(0, n)) clues.append(tag('li', clue));
            const more = button('Ещё подсказка', () => {
              usedHint = true;
              clues.append(tag('li', q.hints[n++]));
              if (n === q.hints.length) more.remove();
            });
            answers.append(clues);
            if (n < q.hints.length) answers.append(more);
          }
          const target = claim ? (claim === q.answer ? 'Правда' : 'Ложь') : q.answer;
          const lookup = (t) => names[t.toLowerCase()] || people.find((e) => e.role === t)?.id;
          for (const value of claim ? ['Правда', 'Ложь'] : shuffle(q.options)) {
            answers.append(
              button(value, () => gradeAnswer(value === target ? 2 : 0, [lookup(target), lookup(value)])),
            );
          }
        }
        if (!flash) answers.append(button('Не помню', () => gradeAnswer(0), 'tr-back'));
      }
      step();
    }
    if (id === 'daily') daily();
    else if (id === 'pairs') pairRound();
    else if (id === 'stats') report();
    else if (id === 'routes') journeys();
    else if (id === 'mistakes') run('Мои ошибки', shuffle(missed));
    else if (id === 'review') run('Повторение', questions.filter(due));
    else if (id) topic(id);
    else home();
  };
})();
