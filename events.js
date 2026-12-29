'use strict';
// Each account is a separate unit of evidence. Paragraphs cover the lead-in,
// the scene and its outcome. Fact numbers are the existing zero-based keys.
function account(chapter, paragraphs, before, story, after, roles, places, objects, facts) {
  return { chapter, paragraphs, before, story, after, roles, places, objects, facts };
}
function episode(id, image, title, theme, marks, ...versions) {
  return { id, image, title, theme, marks, versions, starId: versions[0].chapter };
}
const eventThemes = {
  origins: 'Как устроен мир', tricks: 'Хитрости Локи', journeys: 'Путешествия Тора',
  heroes: 'Подвиги героев', price: 'Цена дара', fate: 'Судьба богов',
};
// The first six plates share a sprite. Marks are percentages of a single plate.
// The norns collective portrait and the original norns scene share a slug.
const separateScenes = new Set(['bride','anvil']);
const eventCatalog = [
  episode('creation', 'sagas-0', 'Сотворение мира', 'origins', {},
    account('g6', [17, 23, 24, 26, 29], 'Рождаются три брата, сыновья Бора.',
      'Братья превращают кости Имира в горы, а его череп становится небом.',
      'Из ресниц великана братья строят ограду Мидгарда.',
      {odin:'Создаёт мир вместе с братьями', vili:'Один из трёх создателей', ve:'Один из трёх создателей', ymir:'Из его тела создан мир'}, ['midgard'], [], [0,7]),
    account('s3', [5,7,8,9], 'В потоке крови Имира спасается семья Бергельмира.',
      'Братья устраивают небо из черепа Имира и рассыпают по нему искры вместо звёзд.',
      'Из двух деревьев боги создают первых людей.',
      {odin:'Устраивает мир с братьями', vili:'Один из трёх создателей', ve:'Один из трёх создателей', ymir:'Его кровь становится морем'}, ['midgard'], [], [0,5])),
  episode('wisdom', 'sagas-1', 'Один у источника Мимира', 'price', {odin:[38,32]},
    account('g11', [2,3,9,12,13,14], 'Один приходит за мудростью в одежде путника.',
      'Мимир называет цену глотка. Один оставляет в источнике глаз и пьёт из рога.',
      'У Одина появляется прозвище Хоар.',
      {odin:'Платит за мудрость глазом', mimir:'Назначает цену за воду'}, ['mimirwell'], ['gjallarhorn'], [0,1])),
  episode('hammer', 'sagas-2', 'Создание Мьёльнира', 'tricks', {},
    account('g12', [38,39,48,90,92,135,139,143], 'Локи рассказывает Брокку о дарах соперников.',
      'В кузнице Эйтри Локи в обличье мухи мешает Брокку работать мехами.',
      'Тору достаётся молот с короткой рукоятью, который сам возвращается в руку.',
      {loki:'Мешает кузнецам', brokk:'Раздувает огонь', eitri:'Куёт молот', thor:'Получает молот'}, ['svartalfheim'], ['mjolnir'], [6,0]),
    account('s9', [12,18,26,33,34,37], 'За новыми волосами для Сиф Локи идёт к мастерам.',
      'Пока в горне лежит железо для молота, Локи оборачивается мухой и кусает Брока в глаз.',
      'На суде у источника Урд побеждает Синдри.',
      {loki:'Оборачивается мухой', brokk:'Отвлекается от работы', eitri:'Побеждает в споре мастеров'}, ['urdwell'], ['mjolnir'], [3,7])),
  episode('utgard', 'sagas-3', 'Путешествие в Утгард', 'journeys', {thor:[32,55]},
    account('g19', [31,57,106,185,189,198,199], 'По дороге путники ночуют в рукавице великана.',
      'В Утгарде Локи состязается с Логи в еде, а Тор пытается осушить рог.',
      'Хозяин раскрывает обман. Логи был огнём, а рог сообщался с морем.',
      {thor:'Пьёт из рога', loki:'Состязается в еде', utgardloki:'Раскрывает секрет испытаний', jormungandr:'Скрывается в облике кошки'}, ['utgard'], [], [0,10]),
    account('s14', [1,15,38,62,74], 'Путники принимают рукавицу за хижину.',
      'В Утгарде Локи пробует обогнать Логи за едой. Тор выходит на борьбу с Элли.',
      'Выясняется, что Тор боролся с самой старостью.',
      {thor:'Борется с Элли', loki:'Состязается в еде', utgardloki:'Обманывает гостей', jormungandr:'Предстаёт в виде кошки'}, ['utgard'], [], [4,5])),
  episode('binding', 'sagas-4', 'Связывание Фенрира', 'fate', {fenrir:[73,16]},
    account('g16', [84,101,113,116,123,124], 'Волк подозревает, что гладкая лента таит подвох.',
      'Тюр кладёт руку в пасть Фенрира. Волк напрягает все силы, но Глейпнир держит крепко.',
      'Фенрир откусывает Тюру руку.',
      {tyr:'Ручается за богов', fenrir:'Пытается порвать путы'}, [], ['gleipnir'], [1,12]),
    account('s8', [43,44,50,52,55,59], 'Фенрис требует залог у асов.',
      'Тир отдаёт в залог руку. Асы накидывают волку на шею цепь Глейпнир.',
      'Тир лишается руки, а Хеймдалль распирает волку пасть мечом.',
      {tyr:'Даёт волку залог', fenrir:'Оказывается на цепи', heimdall:'Вставляет меч в пасть волка'}, ['lyngvi'], ['gleipnir'], [0,6])),
  episode('ragnarok', 'sagas-5', 'Рагнарёк', 'fate', {surtr:[63,14],jormungandr:[87,63]},
    account('g44', [19,24,27,30,41,45,47,49,77,80], 'Сурт ведёт в бой сыновей Муспелля.',
      'Фрейр встречает Сурта без меча, отданного Скирниру. Тор убивает змея, но сам проходит лишь девять шагов.',
      'В новом мире восходит дочь прежнего солнца.',
      {surtr:'Сражается огненным мечом', freyr:'Вспоминает о потерянном мече', thor:'Побеждает змея', jormungandr:'Гибнет от руки Тора',fenrir:'Проглатывает Одина'}, ['vigrid'], ['flamesword'], [0,9]),
    account('s22', [7,8,10,11,12,13,14,17], 'После лютых зим раздаётся сигнал Хеймдалля.',
      'Вала видит, как в долине Вигрид Тор убивает змею и погибает от яда. Фрейр падает под мечом Сурта.',
      'В обновлённом мире Магни носит молот отца.',
      {surtr:'Сражает Фрейра', freyr:'Погибает от огненного меча', thor:'Побеждает змею', jormungandr:'Отравляет Тора',fenrir:'Погибает в бою с Видаром'}, ['vigrid'], ['flamesword'], [3,6])),
  episode('farewell', 'baldr', 'Прощание с Бальдром', 'fate', {odin:[19,31]},
    account('g33', [62,76,77,81,82,83,84,113], 'Хёд бросает в брата дротик, ожидая смеха.',
      'Боги несут Бальдра на ладью. Нанна умирает от горя. Один кладёт на костёр кольцо Драупнир.',
      'Хель требует, чтобы о Бальдре заплакали все.',
      {baldr:'С ним прощаются на ладье', odin:'Приносит кольцо на костёр', nanna:'Умирает от горя', hyrrokkin:'Приходит на помощь с ладьёй'}, ['helheim'], ['hringhorni','draupnir'], [6,11]),
    account('s19', [30,33,36,37,40,54,61], 'Стрела Хода попадает Бальдру в сердце.',
      'Один надевает Драупнир на палец сына. Гироккин спускает корабль на воду, и асы зажигают костёр.',
      'Хель ставит условие возвращения Бальдра. Его должно оплакать всё на свете.',
      {baldr:'С ним прощаются на корабле', odin:'Надевает кольцо на палец сына', nanna:'Умирает в день гибели мужа', hyrrokkin:'Спускает корабль на воду'}, ['helheim'], ['hringhorni','draupnir'], [6,8])),
  episode('ash', 'ash', 'Иггдрасиль и девять миров', 'origins', {ratatosk:[24,49]},
    account('g10', [1,3,4,6,7,10,21,22], 'Три источника питают корни ясеня.',
      'На вершине дерева сидит орёл. По стволу снуёт Рататоск, разнося сплетни.',
      'За корнями ухаживают норны, поливая их водой и покрывая илом.',
      {ratatosk:'Передаёт вести', norns:'Ухаживают за корнями'}, ['yggdrasil','urdwell'], [], [0,3])),
  episode('wall', 'wall', 'Возведение стены Асгарда', 'tricks', {svadilfari:[63,41]},
    account('g15', [2,16,48,81,121,147,150,152], 'Строитель просит в награду Фрейю. Локи предлагает дать ему всего одну зиму.',
      'Свадильфари возит тяжёлые камни и в непогоду. Но однажды конь убегает вслед за кобылой.',
      'Последние десять блоков ворот ставят сами боги.',
      {svadilfari:'Тянет сани с камнем', loki:'Сокращает срок стройки', freya:'Её руки просит строитель'}, ['asgard'], [], [1,8]),
    account('s11', [2,6,18,33,45,46], 'Каменщик требует в жёны Фрейю, а в приданое солнце и луну.',
      'Свадильфари помогает мастеру возводить стену. Локи принимает облик кобылы и уводит коня в лес.',
      'Асы достраивают крепость сами и горюют о нарушенной клятве.',
      {svadilfari:'Помогает каменщику', loki:'Уводит коня', freya:'Её руки просит мастер'}, ['asgard'], [], [0,3])),
  episode('mead', 'mead', 'Один уносит мёд поэзии', 'price', {odin:[56,22]},
    account('g18', [105,229,233,235,239], 'Суттунг поручает дочери стеречь мёд в горе.',
      'Один выпивает мёд и вылетает из горы орлом. За ним устремляется второй орёл.',
      'В Асгарде Один наполняет мёдом три чана.',
      {odin:'Уносит мёд в облике орла', gunnlod:'Охраняет мёд', suttung:'Бросается в погоню'}, ['hnitbjorg','asgard'], ['mead'], [3,9]),
    account('s10', [76,77,78,83,84], 'Гуннлед разрешает гостю сделать три глотка.',
      'Один осушает два кувшина и котёл. Он вылетает из пещеры орлом и в погоне теряет часть напитка.',
      'Оставшийся мёд Один передаёт Браги.',
      {odin:'Улетает орлом', gunnlod:'Разрешает выпить мёд', suttung:'Преследует Одина', bragi:'Получает мёд'}, ['asgard'], ['mead'], [0,5])),
  episode('apples', 'apples', 'Яблоки Идунн', 'tricks', {idunn:[45,42]},
    account('g23', [29,59,63,69,88,107], 'Локи уверяет Идунн, что нашёл другую яблоню.',
      'Богиня берёт свои яблоки для сравнения. В конце пути её ждёт великан в облике орла.',
      'Чтобы унести Идунн, Локи превращает её в грецкий орех.',
      {idunn:'Хранит золотые яблоки', loki:'Заманивает богиню в ловушку', thjazi:'Ждёт в облике орла'}, [], ['apples','falcon'], [7,1]),
    account('s12', [19,23,26,31,38,46], 'Локи обещает показать яблоки лучше тех, что хранит Идун.',
      'Идун идёт за Локи с корзиной яблок и попадает в руки великана.',
      'Идун сама обращается лесным орехом. Локи увозит её вместе с яблоками.',
      {idunn:'Берёт корзину с яблоками', loki:'Обманывает Идун, затем спасает её', thjazi:'Похищает богиню'}, ['asgard'], ['apples','falcon'], [6,0])),
  episode('sword', 'sword', 'Фрейр отдаёт меч Скирниру', 'price', {freyr:[20,24],skirnir:[67,35]},
    account('g29', [6,70,71,72,76,84], 'За сватовство к Герд Скирнир просит меч, способный сражаться сам.',
      'Фрейр вручает слуге меч и даёт коня для поездки на север.',
      'Герд назначает свадьбу через девять дней на острове Барри.',
      {freyr:'Расстаётся с волшебным мечом', skirnir:'Едет сватать Герд', gerd:'Назначает день свадьбы'}, ['barri'], ['freysword'], [0,8])),
  episode('fishing', 'fishing', 'Тор и Мировой змей', 'journeys', {thor:[23,37],jormungandr:[83,20],hymir:[7,67]},
    account('g32', [79,86,87,88,94,95], 'На крюк вместо наживки Тор насаживает бычью голову.',
      'Тор тянет змея из моря, упираясь ногами в морское дно. Испуганный Хюмир перерезает лесу.',
      'Тор бросает молот вслед уже скрывшемуся змею.',
      {thor:'Тянет лесу', hymir:'Перерезает лесу', jormungandr:'Плюёт ядом'}, [], ['mjolnir'], [0,8]),
    account('s17', [2,16,40,41,43,44,45], 'Узнав предсказание норн, Тор решает напасть на змею первым.',
      'Змея заглатывает бычью голову. Под ногами Тора ломается дно лодки, и Гимир режет канат.',
      'Молот Тора ранит змею в воде.',
      {thor:'Забрасывает крюк', hymir:'Спасает тонущую лодку', jormungandr:'Заглатывает приманку'}, [], ['mjolnir'], [6,4])),
  episode('net', 'net', 'Локи ускользает из сети', 'tricks', {loki:[70,19],thor:[35,42]},
    account('g40', [25,29,34,41,65,75,76,108], 'Квасир замечает след сгоревшей сети, которую сплёл Локи.',
      'У водопада Франанг Локи оборачивается лососем. Он пытается снова перепрыгнуть сеть, но Тор хватает его за хвост.',
      'Сигюн держит чашу над пленным Локи, собирая яд.',
      {loki:'Скрывается в облике лосося', thor:'Ловит лосося', kvasir:'Замечает узор в пепле'}, ['franang'], ['bowl'], [7,3]),
    account('s21', [26,27,28,31,38,39], 'Локи признаётся, что помешал возвращению Бальдра, и бежит.',
      'Асы берут сеть у Ран. На третий раз Тор перехватывает Локи в прыжке над сетью.',
      'Скади подвешивает над пленником ядовитую змею.',
      {loki:'Обращается лососем', thor:'Ловит Локи на лету', ran:'Даёт асам сеть'}, [], ['rannet'], [2,3])),
  episode('lights', 'lights', 'Суль и Мани', 'origins', {sol:[17,16],mani:[79,13]},
    account('s4', [2,3,5,6], 'Отец даёт детям имена солнца и луны.',
      'Один поднимает брата и сестру на небо. Суль везёт в колеснице солнце, а Мани ночью везёт луну.',
      'Под солнечным светом зеленеют поля и зреют плоды.',
      {sol:'Правит солнечной колесницей', mani:'Везёт луну', odin:'Берёт детей на небо'}, ['muspelheim'], [], [0,4])),
  episode('norns', 'norns', 'Норны у источника Урд', 'origins', {urd:[83,28],verdandi:[48,25],skuld:[25,43]},
    account('s6', [2,3,4,7,8,9], 'В золотом веке к людям с востока приходят три норны.',
      'Урд говорит о власти золота. Верданди предрекает войну, а Скульд рассказывает о новом мире.',
      'Предсказания сбываются. Люди берутся за оружие ради богатства.',
      {urd:'Старшая, знает прошлое', verdandi:'Средняя, воплощает настоящее', skuld:'Младшая, видит будущее'}, ['midgard'], [], [2,4])),
  episode('duel', 'duel', 'Поединок Тора и Грунгнира', 'journeys', {thor:[16,43],hrungnir:[82,15]},
    account('s15', [26,36,47,50], 'Тор назначает встречу в Каменных Горах через три дня.',
      'Молот разбивает кремневую дубину и поражает Грунгнира. Осколок вонзается Тору в лоб.',
      'Магни освобождает отца и получает коня великана.',
      {thor:'Метает молот', hrungnir:'Поднимает кремневую дубину', magni:'Освобождает отца'}, ['stonehills'], ['mjolnir'], [0,4])),
  episode('bride','bride','Молот на коленях невесты','journeys',{thor:[43,19],loki:[27,23],thrym:[91,18]},
    account('g17',[32,80,92,125,126,137,144],'Трюм спрятал молот и требует в жёны Фрейю.',
      'Тор приезжает на пир под фатой. Когда жениха пугают аппетит и взгляд невесты, Локи находит объяснение.',
      'Для обряда Трюм велит положить молот на колени невесте. Так оружие возвращается к Тору.',
      {thor:'Играет роль невесты',loki:'Выдаёт себя за служанку',thrym:'Велит принести молот'},[],['mjolnir','brisingamen'],[2,3,9,13]),
    account('s13',[17,22,28,33,36,38,39,43],'Трим признаётся Локи, что закопал молот.',
      'Под видом Фрейи на пир приезжает Тор. Локи уверяет жениха, что невеста семь дней не ела от тоски.',
      'Сестра Трима кладёт молот на колени Тору.',
      {thor:'Скрывается за фатой',loki:'Объясняет аппетит невесты',thrym:'Пугается взгляда Тора'},[],['mjolnir','brisingamen'],[0,4,5,8])),
  episode('anvil','anvil','Сигурд испытывает Грам','heroes',{sigurd:[28,12],regin:[79,34]},
    account('s34',[7,43,44],'Гьердис советует сыну отдать кузнецу обломки отцовского меча.',
      'Регин перековывает обе половины клинка. Сигурд проверяет работу кузнеца ударом по железной наковальне.',
      'Наковальня распадается надвое.',
      {sigurd:'Испытывает меч',regin:'Заново куёт клинок'},[],['gram'],[3,4])),
];

// Directed links include both endpoints in the same retelling.
const eventLinks = [
  ['g29',71,'g44',41,'В бою с Суртом Фрейр вспоминает отданный меч.'],
  ['g16',116,'g44',19,'В день последней битвы волк разрывает путы.'],
  ['s8',55,'s22',8,'В предсказании Валы волк вырывается на свободу.'],
  ['g40',108,'g44',27,'Локи сбрасывает оковы.'],
  ['s21',39,'s22',8,'С Локи падают оковы.'],
  ['s19',61,'s21',26,'Локи признаётся, что сорвал возвращение Бальдра.'],
  ['s4',6,'s6',9,'Волки пускаются в погоню за небесными колесницами.'],
  ['s6',7,'s22',11,'Вала описывает последнюю битву, предсказанную норнами.'],
  ['g32',94,'g44',45,'Ушедший с крюка змей вновь встречается с Тором.'],
  ['s17',2,'s22',11,'Сбывается предсказание о гибели Тора.'],
];
const chapterEvents = new Map(eventCatalog.flatMap(e => e.versions.map(v => [v.chapter,e])));

function availableEvent(e) {
  if (!e) return;
  const versions = e.versions.filter(v => visible(chap[v.chapter])).map(v => ({
    ...v,
    roles: Object.fromEntries(Object.entries(v.roles).filter(([id]) => eligible(db[id]))),
    places: v.places.filter(id => eligible(db[id])),
    objects: v.objects.filter(id => eligible(db[id])),
  }));
  if (!versions.length) return;
  const marks = Object.entries(e.marks).filter(([id]) => versions.some(v => v.roles[id]));
  // The setting of the illustration is named only in the next chapter.
  const title = e.id === 'norns' && !visible(chap.s7) ? 'Три норны' : e.title;
  return { ...e, title, versions, marks };
}
function availableEvents() {
  return eventCatalog.map(availableEvent).filter(Boolean);
}
function sharedEvents(...ids) {
  return availableEvents().flatMap(e => {
    const versions = e.versions.filter(v => ids.every(id => v.roles[id]));
    return versions.length ? [{ ...e, versions }] : [];
  });
}
function eventAnchor(e, label = e.title) {
  return `<a href="#events/${e.id}">${esc(label)}</a>`;
}
function chapterEvent(c, factIndex) {
  const e = availableEvent(chapterEvents.get(c.id));
  const v = e?.versions.find(v => v.chapter === c.id);
  if (!v || (factIndex != null && !v.facts.includes(factIndex))) return '';
  return '<div class="eventLink">' + eventAnchor(e, 'Событие · ' + e.title) + '</div>';
}
function eventNames(v, id) {
  return (chap[v.chapter].book === 's' && db[id].s) || db[id].name;
}
function eventNeighbors(v, forward) {
  return eventLinks.map(([a,p,b,q,text]) => {
    if ((forward ? a : b) !== v.chapter || !visible(chap[a]) || !visible(chap[b])) return '';
    const target = availableEvent(chapterEvents.get(forward ? b : a));
    return '<p>' + eventAnchor(target) + ' · ' + esc(text) + ' <small>' +
      citation(forward ? [b,q] : [a,p]) + '</small></p>';
  }).join('');
}
function eventVersion(v) {
  const c = chap[v.chapter];
  const links = (title, ids) => ids.length ? '<h3>' + title + '</h3><div class="chips">' +
    ids.map(id => link(id,eventNames(v,id))).join('') + '</div>' : '';
  const roles = Object.entries(v.roles).map(([id,role]) =>
    '<li>' + link(id,eventNames(v,id)) + ' ' + esc(role) + '</li>').join('');
  const facts = v.facts.map(i =>
    `<p><a href="#facts/${c.id}-${i}">${esc(c.facts[i].text)}</a></p>`).join('');
  return `<section class="panel eventVersion">
    <h2><a href="#books/${c.id}">${source(c)} · ${esc(c.title)}</a></h2>
    <p class="lead">${esc(v.story)}</p>
    ${roles ? '<h3>Участники</h3><ul>' + roles + '</ul>' : ''}
    ${links('Места',v.places)}${links('Предметы',v.objects)}
    ${c.id === 's6' && visible(chap.s7) ? '<p>На картине · ' + link('urdwell') + ' · ' + citation(['s7',5]) + '</p>' : ''}
    <h3>Что привело к событию</h3><p>${esc(v.before)}</p>${eventNeighbors(v,false)}
    <h3>Что было дальше</h3><p>${esc(v.after)}</p>${eventNeighbors(v,true)}
    <h3>Факты</h3>${facts}
    <h3>Абзацы главы</h3><div class="chips">${v.paragraphs.map(p =>
      `<a class="chip" href="#books/${c.id}/${p}">§ ${p}</a>`).join('')}</div>
    <a class="btn" href="#study/${c.id}">Тренировка по главе</a></section>`;
}
function events(id, theme) {
  const list = availableEvents();
  const timeline = id === 'timeline';
  const tabs = '<div class="chips">' +
    [['','Галерея'],['timeline','Хронология']].map(([key,title]) =>
      `<a class="chip ${timeline === !!key ? 'active' : ''}" href="#events${key ? '/' + key : ''}">${title}</a>`
    ).join('') + '</div>';
  if (id && !timeline && id !== 'theme') {
    const e = list.find(e => e.id === id);
    if (!e) {
      root.innerHTML = '<h1>События</h1>' + tabs + empty('Нет доступных сведений.');
      return;
    }
    recordVisit('events/' + e.id);
    root.innerHTML = `<div class="chips"><button id="back" class="chip">${icon('back')} Назад</button><a class="chip" href="#events">Галерея</a>
      <a class="chip" href="#events/theme/${e.theme}">${eventThemes[e.theme]}</a></div>
      <article class="eventDetail"><h1>${esc(e.title)}</h1>
      ${visuals.scene(chap[e.versions[0].chapter], false)}
      <div class="row eventStars"><label>${star('sceneStars',e.starId,'Избранное · картина')} Картина</label>
      <label>${star('eventStars', e.id,'Избранное · событие ' + e.title)} Событие</label></div>
      ${e.versions.map(eventVersion).join('')}</article>`;
    $('#back').onclick = () => history.state?.internal ? history.back() : go('events');
    return;
  }
  root.innerHTML = '<h1>События</h1>' + tabs;
  if (timeline) return chronology();
  const themes = Object.entries(eventThemes).filter(([key]) => list.some(e => e.theme === key));
  const active = themes.some(([key]) => key === theme) ? theme : '';
  const chips = [['','Все картины'], ...themes].map(([key,title]) =>
    `<a class="chip ${active === key ? 'active' : ''}" href="#events${key ? '/theme/' + key : ''}">${title}</a>`).join('');
  const cards = list.filter(e => !active || active === e.theme).map(e =>
    '<figure>' + visuals.scene(chap[e.versions[0].chapter], false) +
    '<figcaption>' + eventAnchor(e) + star('eventStars', e.id,'Избранное · событие ' + e.title) + '</figcaption></figure>').join('');
  root.insertAdjacentHTML('beforeend', cards ?
    '<div class="chips eventThemes">' + chips + '</div><div class="eventGrid">' + cards + '</div>' :
    empty('Нет доступных картин. Откройте хронологию или отметьте прочитанные главы.'));
}
