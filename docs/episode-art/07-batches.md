# 07 · Очередь иллюстраций по циклам

**Основная очередь завершена.** В [05](05-pilot.md) пользователь одобрил gylfi, oak-sword и wings из `work/episode-art/pilot/` и разрешил массовую генерацию. Пилот исключён из очереди. Принято 123 из 123. Это результат производственной проверки. Пользователь одобрял три пилота и запуск серии.

Базовая очередь совпадает по ID с [04](04-scenes.md) после исправления разметки №70. Дополнительные 142 предложения оставлены в конце 04 отдельно. Очередь сверена с [01](01-catalog.md), [02](02-audit.md) и 04. В s26 показан приход гостя до действия пилота. В s27 №4 выбран момент пленения сына. Уточнения постановок и фактические метки см. в журнале.

В журнале 25 сцен со статусом «Принято с замечанием». Перед подготовкой WebP стоит просмотреть №2, 4, 14, 17, 20, 30, 31, 32, 37, 39, 55, 56, 65, 67, 68, 69, 75, 76, 79, 86, 88, 116, 121, 122, 123. В записях отмечены перекрытия рук, мелкие детали и различия пересказов. При кадрировании №109 и №111 сохранить верхний край с раструбом и гардой соответственно.

## Порядок работы

1. Зафиксировать здесь явное решение пользователя и выбранные версии трёх PNG. Пилот ведёт 05. В очередь повторно его не ставить.
2. Перед каждым циклом сопоставить строки с 01 и 04 по действию, главе и абзацам. Сверить с 02, снять уже изображённые моменты, добавить пропуски. Рабочий ID заменить согласованным ID из 04 при отличии, записать соответствие здесь и проверить уникальность в 08 и среди файлов 09. Один момент в двух книгах получает один ID и две привязки. Сюжетные различия сохранить в описаниях версий. При спорной привязке отложить только эту строку.
3. Идти по номерам. Первые четыре цикла закрывают истории героев, где мало старых картин. Затем закрепить облик богов и их вещей до общей битвы. Сначала нарисовать первый доступный кадр цикла, проверить его по 03 и 06, использовать принятый кадр как дополнительный образец в следующих сценах с теми же героями. При смене возраста, облика или владельца сверять текст заново.
4. После допуска открыть конкретные референсы, взять постановку и промпт из 04. Через imagegen создавать по одной самостоятельной картине, горизонталь 1536 × 1024, 3:2, без надписей, рамок и меток. Путь принятого PNG — `work/episode-art/series/<id>.png`. Существующие варианты сохранять до сравнения. Проверить руки, взгляд, контакт с предметом, силуэты при ширине 320 px и сходство с соседними кадрами.
5. Вести в этом файле журнал по ID с версией 04, абзацами, фактическими референсами, путём, результатом проверки и списком видимых объектов. Строки без записи ещё не приняты. Для 08 указать только видимые метки и привязки к версиям с учётом прочитанного. Для 09 передать путь принятого PNG и ID для `assets/plate-v1-<id>.webp` и `assets/original-v1-<id>.webp`. Код, WebP и кеш остаются за 08–09.

## Как читать таблицы

Глава дана по `books-data.js` и `work/chapters.json`. Слева от косой черты — предлагаемый основной текст, справа — параллельный рассказ для проверки. Приоритет версии и точные абзацы задаёт 04. Номер означает порядок работы, ID служит именем файла. Вводные g1, g2, словарь g47 и послесловие s48 не получили самостоятельных заказов до разбора 01.

- Базовые образцы для всех строк — [bride](../../assets/original-v1-bride.webp) для интерьеров и [anvil](../../assets/original-v1-anvil.webp) для движения и металла.
- `@gylfi` (s2), `@oak-sword` (s26), `@wings` (s47) обозначают согласованные образцы `work/episode-art/pilot/<id>.png`. Для юного Велунда сохранить черты лица с поправкой на возраст. Крылья нужны только в финале.
- У каждого ключа с V путь `assets/original-v1-<ключ>.webp`. F1–F4 — `assets/faces.webp`, затем `assets/faces2.webp` … `assets/faces4.webp`. A1–A7 — `assets/atlas.webp`, затем `assets/atlas2.webp` … `assets/atlas7.webp`. В скобках [ряд,столбец] от 1 слева сверху по сетке 5 × 5 из `app.js`. Использовать одну ячейку. Ключи нужны для сверки внешности и контекста, наличие в кадре определяет сценарий.
- Знак `~` указывает старую картину для сравнения. Сохранить все 19 работ и их идентификаторы. В [sagas](../../assets/sagas.webp) слева направо по рядам идут creation / wisdom, hammer / utgard, binding / ragnarok. Для farewell брать [baldr](../../assets/baldr.webp), для bride и anvil — оригиналы выше. Остальные десять — `assets/scene-<id>.webp` с ID ash, wall, mead, apples, sword, fishing, net, lights, norns, duel. Для сцены норн использовать именно `scene-norns.webp`.
- По 02 финальный прыжок уже есть в net. Для mead, wall и duel сравнение возможных исправлений вести отдельно от очереди новых событий. Если действие уже читается в старой работе, оставить её и записать соответствие в журнале.

## Очередь

### 1. Вольсунги · от дара до обломков

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 1 | s24 | `royal-apple` | Яблоко для Рерира | rerir A6[1,3], ljod A6[1,4] |
| 2 | s26 | `stranger-oak` | Незнакомец вонзает меч в дуб | odin F1[1,1], volsung F2[1,3], @oak-sword |
| 3 | s27 | `shore-warning` | Сигни предупреждает отца о засаде | signy F2[1,4], volsung F2[1,3], gautland A2[1,5] |
| 4 | s27 | `volsung-last` | Пленение Сигмунда у павшего Вольсунга | volsung F2[1,3], sigmund F2[1,1], siggeir F2[2,1], @oak-sword |
| 5 | s28 | `elk-trap` | Мёд на лице пленника и приближение лосихи | sigmund F2[1,1], @oak-sword |
| 6 | s29 | `serpent-dough` | Испытание Синфиотли у хлебной кадки | sinfjotli F2[1,5], sigmund F2[1,1] |
| 7 | s30 | `hidden-sword` | Сигни передаёт узникам сноп в яму | signy F2[1,4], sinfjotli F2[1,5], sigmund F2[1,1] |
| 8 | s30 | `brushwood` | Хворост у стен Сиггейра | sinfjotli F2[1,5], sigmund F2[1,1] |
| 9 | s30 | `signy-fire` | Сигни у горящего замка | signy F2[1,4], siggeir F2[2,1] |
| 10 | s31 | `poisoned-horn` | Боргхильд подаёт отравленный рог | borghild A6[1,5], sinfjotli F2[1,5], sigmund F2[1,1] |
| 11 | s32 | `broken-blade` | Меч раскалывается о копьё старика | sigmund F2[1,1], odin F1[1,1], gungnir V, @oak-sword |
| 12 | s32 | `sword-shards` | Гьердис у раненого Сигмунда, обломки меча | hjordis F3[5,2], sigmund F2[1,1] |

### 2. Сигурд · кузница и клад

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 13 | s34 | `horse-choice` | Выбор Грани до ковки Грама | sigurd F1[5,2], grani V, odin F1[1,1], ~anvil |
| 14 | s35 | `otter-ransom` | Грейдмар расправляет пустую шкуру перед связанными гостями | otr A6[3,1], hreidmar A6[2,5], loki F1[1,3] |
| 15 | s35 | `stolen-ring` | Локи отнимает кольцо у Андвари | loki F1[1,3], andvari V, andvaranaut A2[3,3] |
| 16 | s35 | `hoard-guard` | Фафнир над кладом из рассказа Регина | fafnir V, andvaranaut A2[3,3], gnita A6[5,5] |
| 17 | s36 | `dragon-storm` | Старик усмиряет бурю на носу «Дракона» | odin F1[1,1], sigurd F1[5,2], ~anvil |
| 18 | s36 | `fathers-vengeance` | Сигурд вступает в бой с врагами отца | sigurd F1[5,2], gram V, hundings A6[5,2] |
| 19 | s37 | `dragon-strike` | Удар Грамом из ямы под драконом | sigurd F1[5,2], gram V, fafnir V, ~anvil |
| 20 | s37 | `swallow-warning` | Обожжённый палец и предостережение ласточки | sigurd F1[5,2], regin V, ~anvil |
| 21 | s37 | `laden-grani` | Грани с сокровищем Фафнира | sigurd F1[5,2], grani V, gnita A6[5,5] |
| 22 | s38 | `rusted-mail` | Грам разрезает панцирь спящей Брунхильд | sigurd F1[5,2], brynhild F1[5,3], gram V, hindarfjall A7[3,5] |

### 3. Гьюкинги · обман и расплата

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 23 | s39 | `forgetful-drink` | Сигурд пьёт из рога под взглядом Кримхильд | krimhild F3[5,4], sigurd F1[5,2], ~anvil |
| 24 | s39 | `gudrun-wedding` | Гудрун даёт согласие на брак с Сигурдом | sigurd F1[5,2], gudrun F1[5,4], gjuki F2[2,2] |
| 25 | s40 | `borrowed-face` | Гутторн меняет облик героев | guttorm F3[5,5], sigurd F1[5,2], gunnar F1[5,5] |
| 26 | s40 | `flame-ride` | Сигурд с лицом Гуннара пересекает огонь | gunnar F1[5,5], grani V, brynhild F1[5,3] |
| 27 | s41 | `queens-ring` | Кольцо выдаёт обман в споре королев | gudrun F1[5,4], brynhild F1[5,3] |
| 28 | s42 | `oath-gap` | Заговор братьев и выбор Гутторна | gunnar F1[5,5], hogni F2[2,4], guttorm F3[5,5] |
| 29 | s42 | `sigurd-fall` | Гибель Сигурда от руки Гутторна | sigurd F1[5,2], guttorm F3[5,5], gram V |
| 30 | s43 | `atli-warning` | Братья замечают волос на кольце из письма | gunnar F1[5,5], hogni F2[2,4], glaumvor A6[3,4] |
| 31 | s43 | `atli-ambush` | Гудрун с мечом приходит на помощь братьям | atli F2[2,3], hogni F2[2,4], gunnar F1[5,5] |
| 32 | s43 | `snake-pit` | Гуннар играет зубами на лютне в яме с гадюками | gunnar F1[5,5], gudrun F1[5,4] |

### 4. Велунд · ученичество и плен

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 33 | s45 | `smith-contract` | Вади заключает договор с гномами | vadi A3[4,3], dwarves V, volund F2[1,2], @wings |
| 34 | s45 | `dwarf-forge` | Молодой Велунд у подземной наковальни | volund F2[1,2], dwarves V, @wings, ~anvil |
| 35 | s45 | `hollow-log` | Велунд пускается в путь в полом бревне с окошком | volund F2[1,2], @wings |
| 36 | s46 | `smith-contest` | Состязание Велунда с Амилиагом | volund F2[1,2], amiliag A6[5,1], nidud F4[5,5], mimung A7[3,4], @wings |
| 37 | s47 | `captive-smith` | Кузнец в неволе у Нидгода | volund F2[1,2], nidud F4[5,5], @wings |
| 38 | s47 | `smith-revenge` | Сыновья Нидгода в кузнице перед местью | volund F2[1,2], @wings |
| 39 | s47 | `split-ring` | Бодвильд приносит сломанное кольцо | bodvild A6[4,5], volund F2[1,2], @wings |
| 40 | s47 | `feather-work` | Велунд собирает лёгкие крылья в мастерской | volund F2[1,2], @wings |
| 41 | s47 | `archer-ruse` | Эгил целится по приказу короля, лучник на первом плане | egilarcher A6[4,3], nidud F4[5,5], @wings |
| 42 | s47 | `brothers-home` | Три брата вновь вместе на острове Мен | volund F2[1,2], slagfid A6[4,2], egilarcher A6[4,3], mon A7[4,2], @wings |

### 5. Гюльфи и устройство мира

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 43 | s2 | `hall-arrival` | Путник у входа в Асгард | gylfi A2[5,3], asgard V, @gylfi |
| 44 | g6/s3 | `first-giant` | Рождение Имира на границе льда и жара | ymir F1[4,3], ginnungagap A2[5,4], ~creation |
| 45 | g6/s3 | `salt-ice` | Аудумла освобождает Бури изо льда | audhumla V, buri F4[1,1] |
| 46 | g6/s3 | `driftwood` | Один вдыхает жизнь в один из двух стволов | odin F1[1,1], ask F4[1,2], embla F4[1,3], ~creation |
| 47 | s4 | `proud-father` | Мундильфери даёт детям имена до небесной погони | mundilfari A5[4,2], sol F3[3,4], mani F4[1,4], ~lights |
| 48 | s5 | `divided-realms` | Братья определяют земли эльфов и гномов | vili F3[1,3], ve F3[1,4], elves V, dwarves V |
| 49 | s6 | `golden-age` | Конец золотого века в пророчестве норн, соседи поднимают копья | urd F3[3,1], verdandi F3[3,2], skuld F3[3,3], ~norns |
| 50 | s7 | `hall-feast` | Валькирия передаёт воину рог в Валгалле | valhalla A2[1,1], einherjar A2[4,2], odin F1[1,1], @gylfi |
| 51 | s7 | `raven-report` | Вороны возвращаются к Одину | odin F1[1,1], huginn V, muninn V, @gylfi |
| 52 | g10 | `squirrel-message` | Рататоск у Нидхёгга, крупно у корня | ratatosk V, nidhogg V, ~ash |
| 53 | g11 | `mimir-return` | Один возвращает голову Мимира к источнику | odin F1[1,1], mimir F1[4,2], mimirwell A1[5,4], ~wisdom |

### 6. Дары, обещания и уловки

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 54 | g12/s9 | `shorn-hair` | Сив обнаруживает пропажу волос | sif F1[3,5], thor F1[1,2], loki F1[1,3], ~bride |
| 55 | g12/s9 | `golden-locks` | Сыновья Ивальди показывают золотые волосы | ivaldisons A2[4,5], hair A2[3,5], loki F1[1,3], ~hammer |
| 56 | g12/s9 | `fly-bite` | Муха кусает Брокка, он один у мехов | brokk V, ~hammer |
| 57 | g12/s9 | `gifts-judged` | Боги сравнивают дары мастеров | brokk V, mjolnir V, gungnir V, ~hammer |
| 58 | g12/s9 | `loki-wager` | Брокк требует плату за проигранный спор | brokk V, loki F1[1,3] |
| 59 | g15/s11 | `builder-pact` | Условия сделки до начала стройки | freya F1[1,4], aesir V, asgard V, ~wall |
| 60 | g15/s11 | `mare-decoy` | Кобыла уводит коня в лес | svadilfari V, loki F1[1,3], ~wall |
| 61 | g18/s10 | `peace-pact` | Примирение асов и ванов | aesir V, vanir V |
| 62 | g18/s10 | `kvasir-vessels` | Мёд Квасира в сосудах гномов | fjalar V, galar V, odrerir A7[1,5], ~mead |
| 63 | g18/s10 | `mountain-drill` | Бауги сверлит гору для Одина | baugi F4[3,4], odin F1[1,1], rati A7[2,3] |
| 64 | g18/s10 | `mountain-mead` | Один и Гуннлёд у сосудов в горе | odin F1[1,1], gunnlod F4[3,3], hnitbjorg A4[1,4], ~mead |
| 65 | g23/s12 | `eagle-bargain` | Орёл вынуждает Локи дать обещание | loki F1[1,3], thjazi F3[4,5], ~apples |
| 66 | g23/s12 | `eagle-abduction` | Орёл уносит Идунн | idunn F1[3,4], thjazi F3[4,5], ~apples |
| 67 | g23/s12 | `aging-gods` | Боги стареют без яблок | odin F1[1,1], thor F1[1,2], freya F1[1,4], ~apples |
| 68 | g23/s12 | `falcon-return` | Погоня за соколом над стенами Асгарда | falcon A2[3,4], thjazi F3[4,5], asgard V, ~apples |
| 69 | s12 | `skadi-choice` | Скади выбирает мужа по ногам | skadi F1[4,1], njord F1[3,1] |
| 70 | g29 | `distant-gerd` | Фрейр замечает Герд с высокого престола | freyr F1[3,2], gerd F3[4,3], hlidskjalf A3[3,1], ~sword |
| 71 | g29 | `skirnir-plea` | Скирнир сватается к Герд от имени Фрейра | skirnir V, gerd F3[4,3], freysword A7[1,2], ~sword |

### 7. Тор · свадьба, Утгард и великаны

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 72 | g17/s13 | `hammer-demand` | Трюм объявляет Локи цену молота | thrym F3[4,4], loki F1[1,3], falcon A2[3,4], ~bride |
| 73 | g17/s13 | `bridal-veil` | Тора наряжают невестой | thor F1[1,2], loki F1[1,3], brisingamen V, ~bride |
| 74 | g19/s14 | `goat-limp` | Тор замечает хромоту козла | thor F1[1,2], thjalfi F2[4,3], goats A1[4,5] |
| 75 | g19/s14 | `giant-glove` | Ночлег в рукавице великана | thor F1[1,2], loki F1[1,3], thjalfi F2[4,3], ~utgard |
| 76 | g19/s14 | `food-race` | Локи и Логи по разные стороны корыта | loki F1[1,3], logi A5[1,2], ~utgard |
| 77 | g19/s14 | `thought-race` | Тьяльви бежит наперегонки с Хуги | thjalfi F2[4,3], hugi A3[2,2], ~utgard |
| 78 | g19/s14 | `sea-horn` | Тор пытается осушить рог | thor F1[1,2], utgardloki F2[5,2], ~utgard |
| 79 | g19/s14 | `cat-paw` | Тор отрывает от пола одну лапу кошки | thor F1[1,2], utgardloki F2[5,2], ~utgard |
| 80 | g19/s14 | `old-age` | Тор опускается на колено в борьбе с Элли | thor F1[1,2], elli F4[2,4], ~utgard |
| 81 | s15 | `horse-race` | Скачка Грунгнира за Одином | hrungnir F2[5,1], gullfaxi V, sleipnir V, ~duel |
| 82 | s15 | `stone-leg` | Магни освобождает отца из-под ноги великана | magni F3[2,2], thor F1[1,2], hrungnir F2[5,1], ~duel |
| 83 | s15 | `groa-spell` | Гроа пытается извлечь осколок | groa A5[4,5], thor F1[1,2], ~duel |
| 84 | s16 | `grid-loan` | Грид вручает Тору рукавицы и клюку | grid A4[5,3], thor F1[1,2], gridstaff A7[5,5] |
| 85 | s16 | `rising-river` | Тор с клюкой на переправе | thor F1[1,2], gridstaff A7[5,5] |
| 86 | s16 | `iron-throw` | Раскалённое железо в зале Гейрода | thor F1[1,2], geirrod A3[4,1], gridstaff A7[5,5] |
| 87 | g32/s17 | `ox-bait` | Тор выбирает наживку перед отплытием | thor F1[1,2], hymir F2[4,5], ~fishing |
| 88 | g32/s20 | `cup-test` | Испытание чаши в доме великана | thor F1[1,2], hymir F2[4,5], cauldron A7[2,4] |
| 89 | g32/s20 | `cauldron-lift` | Тор уносит котёл для пира | thor F1[1,2], cauldron A7[2,4], hymir F2[4,5] |
| 90 | s18 | `dawn-stone` | Первый луч превращает Альвиса в камень | alvis V, thor F1[1,2], thrud F3[2,4] |

### 8. Дети Локи, Бальдр и наказание

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 91 | g16/s8 | `serpent-cast` | Один бросает змея в море | odin F1[1,1], jormungandr V, midgard V |
| 92 | g16/s8 | `hel-realm` | Хель получает царство мёртвых | hel F1[2,5], helheim V, odin F1[1,1] |
| 93 | g16/s8 | `wolf-chains` | Фенрир рвёт тяжёлые цепи до Глейпнира | fenrir V, tyr F1[2,2], dromi A7[1,4], ~binding |
| 94 | g16/s8 | `thin-ribbon` | Изготовление невесомых пут у гномов | dwarves V, gleipnir V, ~binding |
| 95 | g16/s8 | `tyr-pledge` | Тюр кладёт руку в пасть волка до натяжения пут | tyr F1[2,2], fenrir V, gleipnir V, ~binding |
| 96 | g33/s19 | `frigg-oaths` | Фригг собирает клятвы | frigg F1[1,5], baldr F1[2,4] |
| 97 | g33/s19 | `mistletoe-secret` | Локи узнаёт об омеле | frigg F1[1,5], loki F1[1,3], mistletoe A3[3,2] |
| 98 | g33/s19 | `blind-shot` | Хёд выпускает дротик из омелы при Локи | hodr F2[3,1], baldr F1[2,4], mistletoe A3[3,2], ~farewell |
| 99 | g33/s19 | `bridge-ride` | Хермод у моста на пути к Хель | hermod F2[3,4], sleipnir V, modgud V |
| 100 | g33/s19 | `hel-condition` | Хель ставит условие возвращения Бальдра | hermod F2[3,4], hel F1[2,5], baldr F1[2,4] |
| 101 | g33/s19 | `dry-eyes` | Тёкк отказывается плакать | thokk F4[2,5] |
| 102 | s21 | `feast-quarrel` | Локи на пиру Эгира | loki F1[1,3], aegir F2[4,4], eldir A5[5,2] |
| 103 | g40 | `net-fire` | Локи бросает сеть в огонь | loki F1[1,3], franang A4[2,3], ~net |
| 104 | s21 | `ran-net` | Боги берут сеть Ран для ловли Локи | ran F3[3,5], rannet A3[5,1], ~net |
| 105 | g40/s21 | `venom-bowl` | Сигюн подставляет чашу под капли яда | sigyn F2[3,5], loki F1[1,3], bowl A3[3,5] |

### 9. Пророчество и Рагнарёк

| № | Глава | ID | Момент | Референсы |
|---:|---|---|---|---|
| 106 | s22 | `seer-vision` | Вала начинает пророчество перед Одином | vala A5[4,4], odin F1[1,1] |
| 107 | g44/s22 | `long-winter` | Три зимы над Мидгардом | fimbulwinter A3[5,5], midgard V |
| 108 | s22/g44 | `dark-sky` | Волк заглатывает солнце | skoll V, hati V, ~lights |
| 109 | g44/s22 | `horn-call` | Хеймдалль трубит сбор | heimdall F1[2,3], gjallarhorn V, bifrost A1[4,1] |
| 110 | g44/s22 | `ship-loose` | Нагльфар выходит в море | naglfar A3[5,2], ~ragnarok |
| 111 | g44 | `bridge-break` | Огненное войско на рушащемся мосту | bifrost A1[4,1], muspelsons A4[2,4], surtr F1[4,4], ~ragnarok |
| 112 | g44/s22 | `swordless-freyr` | Фрейр с обычным мечом против Сурта | freyr F1[3,2], surtr F1[4,4], flamesword A7[2,5], ~sword, ~ragnarok |
| 113 | g44/s22 | `wolf-swallow` | Гунгнир ломается в пасти Фенрира перед гибелью Одина | fenrir V, odin F1[1,1], gungnir V, ~ragnarok |
| 114 | g44/s22 | `vidar-revenge` | Видар мстит за отца | vidar F2[3,2], fenrir V, shoe A3[3,4], ~ragnarok |
| 115 | g44/s22 | `nine-steps` | Девять шагов Тора после победы над змеем | thor F1[1,2], jormungandr V, mjolnir V, ~ragnarok |
| 116 | g44/s22 | `last-rivals` | Хеймдалль и Локи в последней схватке | heimdall F1[2,3], loki F1[1,3], ~ragnarok |
| 117 | g44/s22 | `hound-fight` | Тюр преграждает путь Гарму | tyr F1[2,2], garm V, ~ragnarok |
| 118 | g44 | `world-fire` | Сурт предаёт мир огню | surtr F1[4,4], flamesword A7[2,5], ~ragnarok |
| 119 | s22 | `fallen-sword` | Сурт повержен, упавший меч поджигает ясень | surtr F1[4,4], flamesword A7[2,5], yggdrasil A1[2,5], ~ragnarok |
| 120 | g44/s22 | `green-earth` | Земля снова поднимается из воды | midgard V, idavoll A4[1,2] |
| 121 | g44 | `survivors` | Лив и Ливтрасир выходят из укрытия | lif A5[5,3], lifthrasir A5[5,4] |
| 122 | g44 | `golden-piece` | Магни находит золотую фигуру Одина | magni F3[2,2], modi F3[2,3], idavoll A4[1,2] |
| 123 | s22 | `new-halls` | Видар и Магни поднимают балку над морем | magni F3[2,2], modi F3[2,3], baldr F1[2,4] |

## Различия и непрерывность

- В s26 пришелец уходит до извлечения меча. Сохранить рукоять вплоть до s32. В s34 сверяться с перекованным Грамом из anvil. В s40 у всадника лицо Гуннара. Не переносить его на Сигурда в s41.
- В s47 ¶55, 66, 69 разделить изготовление крыльев, уже заказанный полёт и выстрел Эгила. Пузырь пробит только в последнем эпизоде.
- В g23 Локи превращает Идунн в грецкий орех, в s12 ¶38 она сама становится лесным орехом. Общий кадр погони возможен со скрытым содержимым ноши. В g32 рыбалка и котёл составляют одну поездку, в s17 и s20 это разные истории. Не показывать котёл в сцене наживки.
- Сверить порядок событий g44 и s22 отдельно от порядка производства. Для Нагльфара не объединять экипажи. В g44 ¶24 мост рушится под войском огня, в s22 ¶10 по мосту сходят асы. В g44 ¶53 Видар разрывает пасть руками, в s22 ¶13 действует мечом. Общий момент — нога на нижней челюсти до удара.
- В g44 Сурт сжигает мир сам, в s22 ¶14 его побеждают и падающий меч поджигает ясень. Эти развязки требуют разных кадров. В s22 ¶17 молот уже за поясом Магни, в g44 ¶80 братья несут его вдвоём. Золотая фигурка из g44 ¶87 остаётся только у Геймана.

## Журнал производства

Версия 04 от 31.12.2026 (268 сценариев с пилотом). Для каждой записи путь к PNG дан от корня проекта через ссылку. Встроенный imagegen. Общие входы 1 и 2 — `assets/plate-v1-bride.webp` и `assets/plate-v1-anvil.webp`. Дополнительные входы перечислены в порядке подачи. Общая установка ниже, продолжение в записи. Для точечных правок №91–111 использовался предыдущий результат без общего префикса. В правках №57 и №67 отдельно указаны все входы. Привязки в заголовках включают контекст и параллельные версии. Для показа конкретного действия учитывать уточнения под ссылкой. Проверка — осмотр оригинала и уменьшения до 320 px, декодирование Pillow и контроль 1536 × 1024. Для 08 указаны видимые детали, для 09 имя файла без расширения задаёт ID. WebP, подключение и проверку интерфейса здесь не выполняли.

Use case: illustration-story. Single original YGGTREE book painting, landscape 1536x1024 3:2 full bleed. Match references 1 and 2 in medium and finish: luminous romantic Nordic historical realism, fine engraved hatching in painterly strokes, soft printed grain, amber rim light from one source, cool deep shadows, expressive natural faces and hands, heavy wool, matte steel and carved timber. Clear gesture and separate silhouettes even at thumbnail size. Further references for likeness and continuity. No text, letters, panels, labels, frame, watermark, modern objects, horned helmets or CGI.

### 1. `royal-apple` · rerir · s24 §5–9

[work/episode-art/series/royal-apple.png](../../work/episode-art/series/royal-apple.png) · `work/preview6.png`

Принято. В §6–7 до передачи хорошо видны просвет между пальцами и яблоком, взгляды и силуэты на фоне неба. Кончик пера шлема у верхней кромки. Метки — Рерир, Лиод, красное яблоко, шлем, холм, замок в долине.

> On a windy grassy hilltop, right foreground tall slender young Valkyrie Ljod stands in chainmail, pale flowing blonde locks and small feather-winged helmet (reference 3 row 1 col 4). Turned three quarters toward us she extends her RIGHT hand toward the left, offering ONE large ripe RED apple resting on her open palm against the pale sky. Left, elderly king Rerir seated on a rock, gold crown, long light greying beard, embroidered red cloak (row 1 col 3), looks up in dawning hope, about to receive it, fingers still a little distance away. Intimate medium view. Far below through the gap a small Nordic castle in a misty valley, evening sun catching the chain links. Just two people. No body wings, no other fruit.

### 2. `stranger-oak` · oak · s26 §3–7

[work/episode-art/series/stranger-oak.png](../../work/episode-art/series/stranger-oak.png) · `work/faces-preview.png`, `work/episode-art/pilot/oak-sword.png`

Принято с замечанием. В §5 гарда вплотную к коре, кулак и щепки различимы, клинок скрыт. Глаз в тени полей шляпы, направление взгляда передано наклоном головы. Метки — незнакомец без раскрытия имени, рукоять меча, дуб валькирий, Вольсунг, Сигни, зал замка.

> Earlier moment in the wedding hall of reference 4, new angle from the banquet table. Close side view. Sole protagonist a majestic ancient one-eyed stranger (grid 3 top left, long wavy white beard, one keen eye beneath battered wide brimmed dark felt hat, threadbare torn BLUE cloak). He leans powerfully left into the massive living oak. His right fist has just driven the sword ALL THE WAY into the tree at waist height. Only the short horizontal gold grip, round pommel and gold vertical knotwork crossguard of ref 4 remain visible, guard pressed directly FLUSH against rough bark, ZERO exposed blade. Gaze down at his hand. Wood chips falling. Behind him a crowned old fork-bearded king and astonished wedding guests frozen over cups in amber haze. No young hero in foreground, no birds, spear, second sword or magic.

### 3. `shore-warning` · signy · s27 §2–15

[work/episode-art/series/shore-warning.png](../../work/episode-art/series/shore-warning.png) · `work/episode-art/pilot/oak-sword.png`, `work/atlas2-preview.png`

Принято. По §4 разговор на корабле после заплыва. Ладонь Сигни между лицами, второй рукой она держится за борт. Вольсунг смотрит поверх её головы. Метки — Сигни, Вольсунг, корабль, скалы Гаутланда. Дальние корабли видны в просвете.

> At sunset on the wet wooden deck of a Viking longship nearing the rocky pine shore of Gautland (grid 4 row 1 col 5). Bring forward the two background faces from painting 3. Right, tall young Signy, wet copper-gold twin braids after swimming, no wreath, drenched long-sleeve opaque teal wool gown, heavy gold bracelets, blocks the path to the prow, one palm raised imploring her father to turn back, distressed eyes on him. Left, old king Volsung, same gold crown and twin bound white beard, dark red fur mantle, looks sternly past her shoulder to the empty cliffs. Waist-up strong profiles against sea spray. Armed Frankish companions with shields behind king, smaller longboats in the distance. No combat, no visible enemies, no wedding hall.

### 4. `volsung-last` · fall · s27 §23–25

[work/episode-art/series/volsung-last.png](../../work/episode-art/series/volsung-last.png) · `work/episode-art/pilot/oak-sword.png`, `work/episode-art/series/shore-warning.png`

Принято с замечанием. В §25 взгляд и свободная рука направлены к отцу. Видна непрерывная полоса ремня от кулака к вороту, низ петли скрыт мехом. Остриё перекрыто рукой отца. Метки — Вольсунг, Сигмунд, меч у гарды, ремень, гаутландцы, поле боя. Сиггейр остался во дворце (§23).

> Dynamic ground-level view of the battle on rocky coastal heath at dusk. Center: young Sigmund from ref 3 (chestnut waves, russet beard, green tunic, twin brooches) drops to one knee looking down in shock beside his fallen elderly father, exactly the crowned king with twin white beard and red mantle of ref 4, lying still eyes shut lower left. Son still grips the same golden hilt in one fist, straight sword angled low across bottom. Crucial detail: a broad brown leather loop just catches the collar of Sigmund's cloak at base of neck, trace the taut leather strap clearly diagonally up to one helmeted enemy's fist at upper right pulling him backwards. More shields advancing in pale sea mist. No second king, no women, no visible wounds, no gore.

### 5. `elk-trap` · elk · s28 §12–20

[work/episode-art/series/elk-trap.png](../../work/episode-art/series/elk-trap.png) · `work/episode-art/series/volsung-last.png`

Принято. В §20 морда лосихи ещё отделена от лица, видны встречные взгляды и цепь от запястья к стволу (§11). Верх уха уходит за край. Метки — Сигмунд, лосиха, мёд на щеке, оковы, лес. Облик колдуньи заранее не раскрывать.

> Tense quiet close side view in a remote Nordic pine forest at blue hour under the first stars. Left: exhausted young captive Sigmund from ref 3, tousled chestnut hair and short russet beard, worn dark green tunic stripped of cloak and jewelry, seated against a massive HORIZONTAL fallen tree trunk, wrists restrained in iron cuffs chained to the log. His head raised, still, eyes fixed on the animal. Thick transparent amber honey smeared on cheeks glistens in the last light, clear golden drops on beard. Right: enormous dark brown female European moose emerges from trees, tall ears, long bulbous muzzle lowered to sniff a short distance from his cheek. Mouth closed, no antlers. Silhouette gap against silver blue mist. No other people, no weapon, no battle, no blood.

### 6. `serpent-dough` · bread · s29 §14–22

[work/episode-art/series/serpent-dough.png](../../work/episode-art/series/serpent-dough.png) · `assets/faces2.webp`

Принято. Воспоминание из §20, возраст по §15. Руки погружены в тесто, тёмный изгиб между ними виден в миниатюре. Метки — десятилетний Синфиотли, деревянная кадка, тесто, змея, землянка. Название змеи раскрывается в §21.

> Intimate slightly overhead view in a rustic earth shelter in the Nordic forest. Ten-year-old Sinfjotli alone, the child version of portrait 3 top row col 5, wavy light blond hair, large blue eyes, sturdy, bareheaded in simple linen tunic with rolled sleeves. Calm fearless face looking down. His two flour-dusted hands knead pale bread dough in a shallow wooden tub on a broad tree stump. Crucial detail near center foreground: one small dark zigzag patterned snake clearly curves between folds of dough, its head visible, no attack. Oblique shaft of morning light from doorway lights drifting flour, fingers and dough against dark earth and log walls, green forest glimpsed outside. No wolf pelt, weapons, adult, oven or finished bread.

### 7. `hidden-sword` · sheaf · s30 §11–18

[work/episode-art/series/hidden-sword.png](../../work/episode-art/series/hidden-sword.png) · `work/episode-art/series/shore-warning.png`, `work/episode-art/series/serpent-dough.png`, `assets/faces2.webp`

Принято. В §16 видны руки матери на снопе и поднятые ладони сына, светлая солома отделена от кладки. Сигни смотрит чуть в сторону. Метки — Сигни, взрослый Синфиотли, сноп, брёвна, яма. Меч и Сигмунд скрыты.

> View steeply UP from inside a deep dim stony pit through a gap between massive rough horizontal pine logs. Upper left, Signy of ref 3 now middle aged with same two auburn braids and teal sleeves with gold trim, ashen determined face rimlit by light from above, leans down pushing a single long thick tied sheaf of golden dry straw diagonally through the opening. Below right, her imprisoned son Sinfjotli now a muscular young adult in his twenties, blond curls and freckles of ref 4 grown up, strong clean-shaven profile like grid 5 row 1 col 5, dark brown wool tunic, looking up and raising open hands to catch the lower end. A few stalks fall in the light. Exactly two people, no child, no animal, no visible sword or metal in the straw. No water.

### 8. `brushwood` · castle · s30 §29–31

[work/episode-art/series/brushwood.png](../../work/episode-art/series/brushwood.png) · `work/episode-art/series/elk-trap.png`, `work/episode-art/series/hidden-sword.png`

Принято. В §30 мужчина слева укладывает ветки, юноша справа держит охапку обеими руками. На воротах видны тени, пламени ещё нет. Метки — Сигмунд, Синфиотли, хворост, замок Сиггейра.

> Wide three-quarter view along the outside of a massive Nordic castle wall of stacked horizontal pine logs and a closed double plank gate with iron straps and carved uprights. Night under a pale rising moon. Two escaped men furtively piling dry brushwood against the wall, long cast shadows. Left middle-aged Sigmund (man of ref 3 twenty years older, russet beard streaked with grey, chestnut waves greying at temples, dark green wool tunic, free hands) crouches placing a bundle against the gate. Right the young adult blond curly-haired man in brown of ref 4 stoops carrying one great armful of distinct loose crooked twigs and branches across the last gap, eyes on his task. Hands visible, warm highlights on bark and faces in cool blue darkness. No straw, no shackles, no women, no fire, no smoke, no torches.

### 9. `signy-fire` · castle · s30 §34–40

[work/episode-art/series/signy-fire.png](../../work/episode-art/series/signy-fire.png) · `work/episode-art/series/brushwood.png`, `work/episode-art/series/hidden-sword.png`

Принят второй вариант (§39). В первом оставались сомнения в направлении шага и рисунке кисти. Теперь Сигни переступает порог внутрь, две косы на спине, брат тянется вслед, пальцы разделены. Метки — Сигни, Сигмунд, ворота горящего замка. Сын за кадром.

> Tragic farewell of adult siblings. Camera BEHIND both characters facing straight into the burning open gate with twin carved dragon posts of ref 3. Full figure of Signy from behind centered exactly between the open doors stepping across the threshold into the courtyard, back to us, face seen just in profile turning back, two long copper braids down her back, flowing teal dress with gold trim like woman in ref 4. In left foreground outside her brother, same greying bearded man in green from left of ref 3, reaches out in vain after her with one hand in side view, anatomically correct five fingers. Clear space between them. Warm scarlet fire lights billowing smoke inside the castle, dark blue night outside. Only two people. No injury, weapons or straw.

### 10. `poisoned-horn` · poison · s31 §38–50

[work/episode-art/series/poisoned-horn.png](../../work/episode-art/series/poisoned-horn.png) · `work/preview6.png`, `work/episode-art/series/brushwood.png`

Принято. Перед ответом в §46 взгляд юноши опущен к золотому ободу, пальцы Боргхильд обхватывают рог. Сигмунд положил руку на плечо воспитанника. Метки — Боргхильд, Синфиотли, Сигмунд, рог с мёдом, пиршественный зал. Яд отдельно не виден.

> Tight triangular composition in a carved Nordic feast hall, candlelight on three faces. Left in profile queen Borghild (ref 3 row 1 col 5, dark hair, black veil, fine gold circlet and earrings, cold mocking expression) offers a single curved drinking horn of amber mead, wide open gilded rim centered between faces. Right foreground young adult blond curly-haired freckled Sinfjotli from right of ref 4 in brown feast clothes stares warily down inside the horn, has not yet drunk. Just behind his shoulder his older foster father King Sigmund from left of ref 4, russet and grey beard, dark green tunic and small crown, seated smiling tipsily. One visible hand firmly holding the horn belongs to the queen. Ordinary clear drink, absolutely no fumes, glow, green liquid, bottles or extra horns.

### 11. `broken-blade` · spear · s32 §29–31

[work/episode-art/series/broken-blade.png](../../work/episode-art/series/broken-blade.png) · `work/episode-art/series/poisoned-horn.png`, `work/episode-art/series/stranger-oak.png`, `work/episode-art/pilot/oak-sword.png`

Принято. В §31 целое древко разделяет части стали, пальцы обхватывают оружие, взгляд Сигмунда следует за отлетевшим концом. Обломки в ракурсе короче клинка пилота. Для формы копья отдельно просмотрен `assets/original-v1-gungnir.webp`. Метки — Сигмунд, старик, сломанный меч, копьё, поле боя.

> On windswept coastal battlefield at sunset, dramatic waist-up clash. Left elderly King Sigmund (center of ref 3 aged further, grey wavy hair, grey beard, gold crown, green cloak over mail) strikes rightward with the single straight silver sword with gold knotwork guard from ref 5. Right: exactly the white-bearded one-eyed stranger in ragged blue cape and worn wide hat from ref 4, holding a single intact near-vertical long carved dark spear with steel leaf point with gold socket, ornaments without writing. Key action at center against pale mist: the horizontal sword SNAPS IN TWO across the spear shaft with a small white flash and sparks. Show a jagged broken end to the half blade still in king's fist and ONE clearly detached silver pointed half spinning upwards at a different angle above it. Both men watching the fracture. No extra swords, no visible valkyries, wounds or blood.

### 12. `sword-shards` · shards · s32 §35–46

[work/episode-art/series/sword-shards.png](../../work/episode-art/series/sword-shards.png) · `work/episode-art/series/broken-blade.png`, `assets/faces3.webp`, `work/episode-art/pilot/oak-sword.png`

Принят второй вариант (§42–43). В первом клинок выглядел кинжалом. Теперь обломки занимают всю ширину, между изломами виден просвет. Гьердис смотрит на ладони, Сигмунд полулежит. Метки — Гьердис, Сигмунд, обе части меча, поле после боя. Имя будущего Грама оставить тексту.

> Quiet intimate aftermath of ref 3 on the now empty coastal battlefield in violet twilight. Left, old wounded king Sigmund in crown and green mantle over mail exactly as on left of ref 3, lies weakly on his back with head on folded cloak on the ground, still alive speaking to his young adult wife kneeling beside him at right. Hjordis from grid 4 bottom row column 2, dark brown hair under a deep dark hood with gold edging, tearful eyes looking down. Focus on the two halves of ONE very long broken broadsword from reference 5, each fragment as long as a whole arm. The weapon spans the FULL WIDTH of the composition across both laps she has just received, resting flat on her upturned palms in the foreground, her hands widely separated: one piece with ornate golden guard, round pommel and half blade ending abruptly in a jagged break, one separate silver tip half with matching jagged break, no hilt. Leave visible space between the breaks. Last amber light on steel. No miniature sword, no dagger. No other people, no spear, no extra weapons or visible wound.

**Итог цикла 1.** Приняты №1–12. Из 14 вариантов выбрано 12. Проверка Python (Pillow Image.verify, hashlib.sha256, сверка имён и ссылок) прошла для всех 12 разных PNG. Для 08 и 09 готовы оригиналы и перечни выше.

**Цикл 2.** №13–22 сверены с 01, 02, 04. Сцена anvil остаётся между выбором коня и походом. В №14 требуют выкуп, золото ещё не принесли. В №18 у Линги рогатый шлем по s36 §72. В №22 шатёр без огненной стены.

### 13. `horse-choice` · grani · s34 §18–27

[work/episode-art/series/horse-choice.png](../../work/episode-art/series/horse-choice.png) · `assets/original-v1-grani.webp`, `work/episode-art/series/stranger-oak.png`

Принят второй вариант (§24–25). В первом табун следовал за Грани. Теперь серый жеребец один на дальней отмели, четыре ноги различимы. В ракурсе вытянутой руки юноши видны четыре пальца. Метки — Сигурд, старик, Грани, река.

> Wide Nordic river in bright morning light. At left foreground seen in three-quarter rear profile young golden-curled Sigurd in navy tunic and red fur mantle exactly from painting 2, empty handed, beside the old white-bearded traveller in worn wide hat and blue cloak from painting 4. Both look across rushing water towards the ONLY horse to reach the far bank. Make Grani from painting 3 the large focal point at right: powerful dapple grey stallion with flowing pale mane emerging onto gravel bar in full side view facing right, exactly FOUR natural legs, wet hooves scattering droplets. At far LEFT behind the men a small group of wet brown horses already returning to the men, facing the viewer and splashing out onto the NEAR riverbank. Empty water in center. Only Grani on the right. Pine forest, mountain light. No sword, tack, riders, anvil or smith.

### 14. `otter-ransom` · price · s35 §6–18

[work/episode-art/series/otter-ransom.png](../../work/episode-art/series/otter-ransom.png) · `work/preview6.png`, `work/faces-preview.png`, `assets/faces3.webp`

Принято с замечанием. В §13–14 ладони Грейдмара расправляют пустую шкуру, трое смотрят вниз. У Одина и Генира связанные кисти перекрываются, для метки пут лучше взять запястья Локи. Метки — Грейдмар, Локи, Один, Генир, шкура Отра, путы, дом семьи Регина.

> Inside a humble timber farmhouse by firelight. Slight overhead composition. Left foreground grieving angry farmer Hreidmar (grid 3 row 2 col 5, balding with thick dark beard, rough wool) kneels spreading a huge empty dark brown otter pelt flat fur side up on the plank floor, unmistakable long tapering tail and small round ears. Opposite him exactly three seated prisoners, wrists bound in coarse rope, all looking down at the hide. Loki (grid 4 row 1 col 3, black curls, clean shaven, green tunic), Odin (grid 4 top left, white beard and wide hat), Hoenir (grid 5 row 1 col 5, long fair hair, blond moustache and circlet). All four faces distinct. No other people, no treasure, no coins, no live animals, no blood.

### 15. `stolen-ring` · andvari · s35 §22–38

[work/episode-art/series/stolen-ring.png](../../work/episode-art/series/stolen-ring.png) · `work/episode-art/series/otter-ransom.png`, `assets/original-v1-andvari.webp`, `work/atlas2-preview.png`

Принято. В §36–37 Локи уже поднял кольцо к глазам, второй рукой удерживает щуку по §19, 28. Метки — Локи, Андвари в облике щуки, Андваранаут, сеть Ран с золотом, река и водопад.

> At the river waterfall of ref 4 in late afternoon. Intimate diagonally composed close action at waterline. Only one human: Loki, exactly the clean shaven young man with black curls in green from ref 3, kneeling free of ropes. With one hand he holds a large realistic spotted olive northern PIKE fish just behind its long head at the surface. The fish is the transformed Andvari, no dwarf in human form. Its eye glares up. With his other hand Loki lifts a single small golden finger ring with dark red stone as in grid 5 row 3 col 3 pinched between thumb and forefinger just above the fin, staring at it covetously. Ring silhouette against pale falling water. A knotted fishing net full of gold on the bank behind. No magical glow, hook, fishing rod, blood or other figures.

### 16. `hoard-guard` · dragon · s35 §56–59

[work/episode-art/series/hoard-guard.png](../../work/episode-art/series/hoard-guard.png) · `assets/original-v1-fafnir.webp`, `assets/original-v1-regin.webp`

Принято. В §57 Регин оглядывается на бегу, пустые руки отделены от головы дракона просветом. Фафнир обвил клад. Метки — Фафнир, Регин, сокровища, логово. Кольцо среди золота неразличимо.

> Inside a rocky lair looking out toward cool daylight at right. Dramatic low view across treasure. Fafnir from reference 3, colossal single dragon with russet copper scales, pale ochre belly plates, sharp dorsal spines and folded leathery wings, coils protectively around a mound of gold vessels and coins. His head peers low through the gap between massive coils, amber eye fixed on his escaping brother. At right against the light Regin, short muscular man with dark cropped hair, stubble and leather apron like reference 4, flees empty-handed toward opening in mid-stride looking back in fear. Keep his figure clearly separate from dragon. Gold reflections under scales. No Sigurd, no weapons, no fire breath, no other people.

### 17. `dragon-storm` · gnikar · s36 §27–47

[work/episode-art/series/dragon-storm.png](../../work/episode-art/series/dragon-storm.png) · `work/episode-art/series/horse-choice.png`

Принято с замечанием. В §35 обе руки подняты, кисть слева видна ребром, большой палец скрыт. Сигурд смотрит на старика. Метки — Гникар (имя в §42), Сигурд, нос «Дракона», море.

> Dramatic low view along the wet planks of the Viking longship Dragon at daybreak on the open sea. Same two men as ref 3. At the high prow beside a carved wooden dragon figurehead, Gnikar the white-bearded ancient traveller in worn wide-brimmed hat and blue cloak stands full height with BOTH hands raised high above his shoulders, open palms separated against a break in storm clouds. Lower left foreground in profile young golden-curled Sigurd in navy and fur-lined red mantle turns in awe toward him. Behind the prow a dark receding squall on the left gives way to a broad expanse of perfectly mirror-flat sea on the right, reflected shaft of morning sunlight. No lightning from hands, no horse visible, no birds, no land or weapons.

### 18. `fathers-vengeance` · vengeance · s36 §68–76

[work/episode-art/series/fathers-vengeance.png](../../work/episode-art/series/fathers-vengeance.png) · `work/episode-art/series/horse-choice.png`, `assets/original-v1-gram.webp`, `work/preview6.png`

Принято. В §72 хват и удар по центру щита видны, над умбоном разлетаются щепки. Оба коня направлены вправо, пересечение траекторий передано разворотом Линги. Из общего промпта убрано «, horned helmets». Метки — Сигурд, Грани, Линги, Грам, щит, шлем, земля франков.

> Fast horseback encounter on windswept Frankish grassland. Tight side view, two riders crossing paths. Left: bareheaded clean shaven young golden curly Sigurd in navy, fur and red of ref 2 astride dapple grey Grani of ref 3. His right hand strikes down diagonally with Gram, one long straight patterned silver sword with gold guard of ref 4. At center the blade clearly cuts deep into the upper edge of a raised round wooden shield splitting it into two halves with flying splinters, the exact instant before further impact. Right: shield owner stocky fierce red-bearded King Lyngi in rich mail on dark bay horse, gilded helmet with two horns ONLY on Lyngi per the story (grid 5 bottom row col 2 for his warriors). Horse heads separated below, dusty troops in distance. No injuries, gore, extra blades or old man.

### 19. `dragon-strike` · strike · s37 §40–42

[work/episode-art/series/dragon-strike.png](../../work/episode-art/series/dragon-strike.png) · `work/episode-art/series/fathers-vengeance.png`, `work/episode-art/series/hoard-guard.png`, `assets/original-v1-gram.webp`

Принято. Начало удара в §40. Клинок проходит между чешуями, взгляд направлен вверх, рука и гарда отделены от ветвей. В просвете ещё видно заходящее солнце, в тексте оно уже за лесом. Метки — Сигурд, Грам, брюхо Фафнира, ракита, яма.

> View from the bottom of a narrow earthen pit looking upward, roots and parted leafy willow branches on the rim, dusk. Upper third filled by the immense arched underside of passing dragon Fafnir from ref 4, russet side scales and overlapping ochre belly plates overhead, no head visible. Lower left close profile of young golden curly-haired Sigurd from left of ref 3 in navy tunic, looking fiercely UP at the contact point. He drives the straight patterned sword Gram from ref 5 diagonally UP between two scales, golden guard above his clenched fist, continuous steel blade partly embedded, tip hidden inside. Face framed in gap against last amber light. One man, just one sword. No blood, horses, shield, helmet, treasure or fire.

### 20. `swallow-warning` · heart · s37 §62–73

[work/episode-art/series/swallow-warning.png](../../work/episode-art/series/swallow-warning.png) · `work/episode-art/series/dragon-strike.png`, `work/episode-art/series/hoard-guard.png`

Принято с замечанием. В §66 палец у нижней губы, юноша поднял глаза к птицам. Две ласточки разделены на фоне неба. Форма жаркого условная, в виде сердца. Метки — Сигурд, спящий Регин, ласточки, сердце Фафнира, костёр.

> At sunrise on rocky heath beside low campfire. Intimate close narrative triangle. Center young Sigurd with golden curls and navy tunic of ref 3, seated, tip of one index finger touching his lips after burning it, startled eyes turning up towards two barn swallows flying close overhead against pale morning sky on the right, dark forked tails, red throats. Lower left a single browned heart-shaped roast of dragon meat on a spit over embers. Behind him lower right Regin, adult stocky smith with cropped dark hair, short stubble and leather apron from ref 4 asleep on his side eyes closed. No visible wounds, raw meat, dragons, gold or weapons. Bird silhouettes well separated from hair and hands.

### 21. `laden-grani` · south · s37 §85–93

[work/episode-art/series/laden-grani.png](../../work/episode-art/series/laden-grani.png) · `work/episode-art/series/horse-choice.png`, `work/episode-art/series/swallow-warning.png`, `work/episode-art/series/hoard-guard.png`

Принято с уточнением 04. Выбран §85–86. Сигурд пеший, повод натянут, четыре копыта упираются в землю. Ласточка летит выше, на плечо она сядет только после начала езды (§89). Метки — Грани, Сигурд, ласточка, ближний мешок с золотом, выход из логова. Дальний мешок скрыт.

> Outside the now empty rocky cave of ref 5, morning. Side-on view of powerful dapple grey stallion Grani of ref 3 on the right, entire body visible. His four hooves planted firmly apart, neck drawn back, refusing to move. A huge bulging pair of stitched brown leather sacks tightly strapped across the saddle, few gold coins peeking from one. At left golden curly Sigurd in navy and red from ref 4 ON FOOT leans away looking back at his horse, pulling a clearly taut rein running straight from his closed hand to the bridle. One small red-throated swallow with forked tail flying above him in open sky. No rider, old man, dragon, campfire or others.

### 22. `rusted-mail` · awake · s38 §2–12

[work/episode-art/series/rusted-mail.png](../../work/episode-art/series/rusted-mail.png) · `work/episode-art/series/dragon-strike.png`, `assets/original-v1-gram.webp`, `work/faces-preview.png`

Принято. В §11 Грам под звеньями рукава, рука приподнимает край, глаза Брунхильд ещё закрыты. Каштановые волосы с золотыми бликами по §9. Метки — Сигурд, Брунхильд, Грам, панцирь и кольчуга, шатёр из щитов.

> Inside a mountain shelter built entirely from overlapping gleaming round shields, daylight reflected from metal. Slightly overhead intimate side view. Left young golden-curled Sigurd in navy from ref 3 kneels beside a plain wooden bench. On it adult warrior Brynhild asleep eyes closed, face like grid 5 row 5 column 3 but with abundant chestnut hair with warm gold highlights, helmet removed. Fully clothed high-necked long-sleeved linen tunic under rusty chainmail and old iron armour. Focus on his careful work: Sigurd uses Gram, the long straight patterned silver sword with golden guard from ref 4, almost horizontal, to slice open a raised rusty mail seam on her upper arm, safely away from skin. A few parted rings fall. He watches the seam. No wounds, bare skin beneath armor, romance pose, flames, crowns, horse or other people.

**Итог цикла 2.** №13–22 приняты, 10 из 11 вариантов. Накопительная проверка 22 PNG, уникальности SHA-256 и ссылок прошла. В №21 уточнена хронология по §85–89.

**Цикл 3.** №23–32 сверены с 01, 02, 04. В №24 выбран ответ Гудрун, в №30 — первое предупреждение с волосом. В №25–26 у Сигурда лицо Гуннара.

### 23. `forgetful-drink` · potion · s39 §67–83

[work/episode-art/series/forgetful-drink.png](../../work/episode-art/series/forgetful-drink.png) · `work/episode-art/series/rusted-mail.png`, `assets/faces3.webp`

Принято. Взято продолжение жеста из §74. Сигурд держит рог у губ, Кримхильд наблюдает из-за плеча, а не локтя. Метки — Сигурд, Кримхильд, рог, зал Гьюки.

> Victory feast in Gjuki's tall carved hall. Low angle close view of young adult Sigurd from left ref 3, golden curls, clean shaven, navy and red cloak, standing at table lifting one curved drinking horn of mead to his mouth, elbow high, golden rim just touching lips, head tilting back. Beyond his raised elbow at left, keep clear the face of middle-aged Queen Krimhild, grid 4 bottom row col 4, gold crown over a deep wine-dark veil, long earrings, watching him intently with a faint calculating smile. Distant feast guests soft in torchlight. No second drink, magic, visions or weapons.

### 24. `gudrun-wedding` · gudrun · s39 §92–99 s40 §2

[work/episode-art/series/gudrun-wedding.png](../../work/episode-art/series/gudrun-wedding.png) · `work/episode-art/series/forgetful-drink.png`, `work/faces-preview.png`, `assets/faces2.webp`

Принято. В §97 Гудрун смущённо отворачивается, сжимая мех, Гьюки задумался, Кримхильд улыбается. Метки — Гудрун, Кримхильд, Гьюки, зал. Свадьба подтверждена в s40 §2, церемония не показана.

> Quiet family conversation in the carved timber royal hall of ref 3 after a marriage proposal. Right foreground young adult Gudrun (grid 4 bottom row col 4, fair blonde hair in two thick long braids, pale fur cape, soft slate-blue wool gown) has just said yes, turns away shyly with happy blush and lowered eyes, fingers gathering her cloak. At left her mother queen Krimhild, same wine veil, crown and earrings as ref 3, smiles in satisfaction. Behind between them elderly father king Gjuki with flowing white moustache, clean-shaven chin, gold circlet and pale fur from grid 5 row 2 column 2, looks doubtful. Warm side light. Exactly three people. No bride costume, ritual, groom, ring exchange, drinking vessels or guests.

### 25. `borrowed-face` · swap · s40 §53–62

[work/episode-art/series/borrowed-face.png](../../work/episode-art/series/borrowed-face.png) · `work/faces-preview.png`, `assets/faces3.webp`, `work/episode-art/series/laden-grani.png`

Принято с уточнением. В §59–60 Сигурд ещё отвечает другу, уже держит повод. На раскрытых руках слева часть пальцев перекрывается. Метки слева направо — Гуннар в облике Сигурда, Гутторн, Сигурд в облике Гуннара (голубые глаза и Грам на поясе), Грани. Видны повод и опушка.

> At a Nordic forest edge after a spell, exactly three different young adult men waist up and one horse. Left Gunnar now looks exactly like golden curly clean-shaven Sigurd in ref 2: amazed, studying his own powerful open hands. Center slightly behind, Guttorm (grid 4 bottom right: pale clean-shaven, black strands falling over forehead, dark grey cloak) watches slyly. At right real Sigurd has the appearance of King Gunnar (grid 3 bottom right: wavy dark chestnut hair, short full brown beard, small golden crown, fur mantle over forest green), but retains bright blue eyes and the gold hilt of sheathed Gram on his belt. He speaks gently holding the reins of the bridled dapple grey stallion Grani of ref 5, horse head at far right, no baggage. Separated faces in slanting sunlight. No magical effects, no fire, no duplicate faces.

### 26. `flame-ride` · flames · s40 §62–66

[work/episode-art/series/flame-ride.png](../../work/episode-art/series/flame-ride.png) · `work/episode-art/series/borrowed-face.png`, `work/episode-art/series/horse-choice.png`

Принято. В §65 корона и тёмная борода видны на фоне неба. Четыре ноги коня разделены, повод ведёт к рукам. Метки — Сигурд в облике Гуннара, Грани, повод, Грам в ножнах, склон Гиндарфиаля. Седло закрыто одеждой, видно стремя.

> One rider only. Dynamic side profile of dapple grey Grani from ref 4 galloping uphill to the right through a towering wall of bright windblown flames on rocky Hindarfjall. Exactly the crowned BROWN-HAIRED BEARDED man in forest green with fur cloak and sheathed gold sword at right of reference 3 rides in the saddle, blue eyes focused forward, leaning into the reins. Pale mane streams high over fire. All four horse legs clearly separated in a natural extended gallop. Keep a band of cool smoky open air behind the rider's face and horse's head, distant crags ahead, fire sweeping behind and below, no burns. No blond man, no extra horses, no woman, no bags.

### 27. `queens-ring` · queens · s41 §13–29

[work/episode-art/series/queens-ring.png](../../work/episode-art/series/queens-ring.png) · `work/episode-art/series/gudrun-wedding.png`, `work/episode-art/series/rusted-mail.png`, `work/episode-art/series/stolen-ring.png`

Принято. В §21–23 Гудрун поднимает руку между лицами. На безымянном пальце ясно виден красный камень, большой палец за ладонью. Метки — Гудрун, Брунхильд, Андваранаут, река.

> Waterline extreme close-up of an argument in a Nordic river. Only two adult women's heads above opaque rippling water up to chins, and ONE raised hand, no bodies visible. Left Gudrun, blonde braided woman at right of ref 3, angry flushed face, raises the back of her wet hand between them close to the other woman's face showing a single golden ring with red oval gem from ref 5 WORN around one finger. Right Brynhild, chestnut-haired face from ref 4, blue eyes wide in disbelief staring at ring. Natural five fingers loosely together. Wet hair, glints on ripples breaking the ring reflection, soft forest bank behind. No men, no crowns, no nudity, no magic.

### 28. `oath-gap` · plot · s42 §17–35

[work/episode-art/series/oath-gap.png](../../work/episode-art/series/oath-gap.png) · `work/episode-art/series/borrowed-face.png`, `assets/faces2.webp`

Принят второй вариант. Неясная кисть из первого заменена кулаком на столе. В §30–35 Хогни хмурится, Гутторн улыбается напротив братьев. Метки — Гуннар, Хогни, Гутторн, замок Гьюкингов.

> Tense private conversation inside a dark timber castle. Exactly three adult men. At left foreground king Gunnar, crowned man with chestnut waves, short brown beard, grey eyes and green fur cloak from right of ref 3 leans forward making a secret offer with his closed fist resting on the edge of a heavy plain oak table. Beside him Hogni (grid 4 row 2 column 4, close dark buzz cut, short stubble, broad jaw, dark brown tunic), disapproving, arms folded, shoulders raised in a shrug. Separate them by a narrow diagonal shaft of window light from the third man on right, Guttorm (black tousled forelock, clean-shaven pale angular young man in charcoal wool from center ref 3), eyes suddenly gleaming with greed, a sly smile as he listens to the promise of treasure. Three distinct faces, no blond man, coins, weapons, animals or extra people.

### 29. `sigurd-fall` · gram · s42 §36–41

[work/episode-art/series/sigurd-fall.png](../../work/episode-art/series/sigurd-fall.png) · `work/episode-art/series/forgetful-drink.png`, `work/episode-art/series/oath-gap.png`, `assets/original-v1-gram.webp`

Принят второй вариант (§41). Исправлены направление броска и силуэт пальцев. Грам летит от раскрытой руки к дверям, до Гутторна есть просвет. Метки — Сигурд, Гутторн, Грам, спальня.

> Dramatic cinematic wide side view across a Nordic carved wood bedchamber at midday. Lower left foreground: weakened young golden-curled Sigurd from ref 3 lying on bed in navy linen tunic under heavy blankets, face strained looking right, arm extended with palm facing camera, four fingers together and one separate thumb, five digits clearly visible in follow-through after throwing his sword. Center ONE fully airborne straight silver sword Gram of ref 5, golden hilt on LEFT clearly separated by air from his fingertips, tip pointing RIGHT across dark empty wall slightly downward toward the back of the fleeing man in the lighted doorway, before contact. Far right smaller fleeing Guttorm, black hair and charcoal cloak like right man from ref 4, runs through sunlit door looking back terrified. Leave air gap between sword tip and man. Exactly two men, no visible wounds, blood, touching blade, second sword, crown, cup or spectators.

### 30. `atli-warning` · runes-letter · s43 §28–45

[work/episode-art/series/atli-warning.png](../../work/episode-art/series/atli-warning.png) · `work/episode-art/series/oath-gap.png`, `work/episode-art/series/stolen-ring.png`

Принято с замечанием. В §34 братья рассматривают Андваранаут. Волос похож на тонкую скрученную нить. На письме видны зачёркивания без читаемых букв. Метки — Хогни, Гуннар, кольцо, волос у ободка, письмо, замок.

> An intimate macro foreground mystery. Only the two older brothers on left of ref 3 in their timber castle. Right foreground Hogni, close cropped dark hair and stubble, holds the single gold ring with red stone from ref 4 between thumb and finger close to his eye. One thin coarse grey wolf hair is wrapped around the gold band, its two curved loose ends clearly picked out in side light against a dark background. Crowned chestnut-bearded Gunnar in green leans in from left with worried eyes on the hair. On table beneath hands a small unfolded parchment letter with scratched out smudges and blurred traces of altered ink, completely illegible. Keep ring and faces large. No third man, wolf, water, writing that can be read or weapons.

### 31. `atli-ambush` · battle · s43 §78–89

[work/episode-art/series/atli-ambush.png](../../work/episode-art/series/atli-ambush.png) · `work/episode-art/series/atli-warning.png`, `work/episode-art/series/gudrun-wedding.png`

Принято с замечанием. В §80–81 братья стоят спина к спине, меч Гудрун поднят у верхней кромки. Остриё Хогни перекрыто платьем, в свободной кисти Гудрун справа различимы четыре пальца. Метки — Гуннар, Хогни, Гудрун, шлем, поднятый меч, гунны, зал Атли. Сам Атли не выделен.

> Dynamic wide view INSIDE Atli's torchlit royal timber hall during ambush. Left two brothers of ref 3 standing back to back surrounded by enemy round shields: crowned wavy chestnut-haired and bearded Gunnar in green facing left and dark close-cropped stubbled Hogni in brown facing right, each defending with a sword held low. Right foreground their sister Gudrun (blonde double braids and slate blue gown from right of ref 4) wearing a borrowed plain iron helmet, rushes left through the enemy ranks to help them with ONE raised straight sword above her head in clear silhouette. Distinct actions, faces, convincing grips. Hunnish warriors seen mostly from behind at frame edges. No gore, wounds, extra crowns, magic or letters.

### 32. `snake-pit` · snakes · s43 §106–118

[work/episode-art/series/snake-pit.png](../../work/episode-art/series/snake-pit.png) · `work/episode-art/series/atli-ambush.png`

Принято с замечанием. В §117 струна у зубов видна на тёмном фоне, её крепление со стороны подставки не прослеживается. Руки связаны за спиной. Метки — Гуннар, лютня, путы, гадюки, заболоченная яма. Гудрун уже ушла (§116).

> Close side view from the bottom of a deep marshy earthen pit. Captive Gunnar, chestnut wavy hair, short brown beard and green tunic like left man ref 3 but crown and weapons lost, lying on his side in wet grass, his wrists visibly bound together behind him with rough rope. In profile he bends down, front teeth just catching and plucking ONE taut string of a small carved wooden lute lying face up on the grass, pear shaped soundbox with circular rosette and short fretted neck. Make lips touching strings the central visual focus. Several grey zigzag vipers lie still in grass around instrument, one larger adder approaches with lifted head. Sunbeam through reeds catches strings and cheek. No bite, wounds, hands playing, other people, harp or modern guitar.

**Итог цикла 3.** №23–32 приняты, 10 из 12 вариантов. Накопительная проверка 32 PNG, уникальности SHA-256 и ссылок прошла.

**Цикл 4.** №33–42 сверены с 01, 02, 04. Плен в №37 относится к s47. №41 следует за полётом wings, в центре действия лучник.

### 33. `smith-contract` · mime · s45 §6–13

[work/episode-art/series/smith-contract.png](../../work/episode-art/series/smith-contract.png) · `work/atlas3-preview.png`, `assets/original-v1-dwarves.webp`, `work/episode-art/pilot/wings.png`

Принят второй вариант с более юным Велундом (12 лет по §3). Сумерки, отец склонился, старший гном протянул ладонь. По §12 золото лишь обещано, Вади принесёт его в §17. Метки — Вади, Велунд, братья-гномы, вход в гору Каллева.

> At the natural split entrance to Mount Kalleva AFTER sunset, blue twilight outside, warm forge glow within. Child eye level. Left enormous giant father Vadi (grid 3 row 4 col 3, long tawny wild hair and thick beard, rough grey wool) bends very low to negotiate the apprenticeship of his son. Center Volund a twelve year old CHILD standing upright, soft round boyish cheeks, small narrow shoulders, dark wavy curls like ref 5 but clearly a little boy, simple dark wool tunic, looking DOWN at the two tiny masters. Right TWO tiny almost identical adult dwarf smith brothers barely half the boy's height, like smiths in ref 4 but BOTH with long BLACK beards and red wool caps, older one's beard slightly longer. Elder extends open palm naming the price, father nods in agreement empty-handed. Exactly four figures. No sunlight, payment yet, wings, crowns or water.

### 34. `dwarf-forge` · knife · s45 §30 s45 §14–21

[work/episode-art/series/dwarf-forge.png](../../work/episode-art/series/dwarf-forge.png) · `work/episode-art/series/smith-contract.png`, `assets/original-v1-dwarves.webp`, `work/episode-art/pilot/wings.png`

Принято. В §30 оба смотрят на ажурный изгиб между пальцами Велунда. Молоточек касается наковальни. Метки — Велунд, гном, золотое украшение, молоточек, наковальня, мастерская.

> Inside a subterranean workshop, no daylight. Intimate close focus on fine goldsmith craft. Young Volund from center of ref 3 now fourteen with dark wavy curls, youthful face, dark tunic and worn leather apron with two small brass buckles like ref 5. At a small anvil he holds a delicate curling gold filigree brooch between his fingertips to inspect the curve. His other hand holds a tiny jeweller's hammer resting on anvil. One short teacher, long black beard and red wool cap from ref 3, leans in from right peering critically at the gold curve. Forge light glints on fine metal against cool cave shadows and tools as in ref 4. Exactly two people, no swords, crowns, wings or floating sparks.

### 35. `hollow-log` · log · s45 §45–48 s46 §2–12

[work/episode-art/series/hollow-log.png](../../work/episode-art/series/hollow-log.png) · `work/episode-art/series/dwarf-forge.png`

Принято. В §47–48 лицо юноши видно за стеклом, на стволе различимы следы инструмента. Метки — Велунд, полое бревно, окно, море. В s46 §2 начинается эпизод с сетью, его здесь ещё нет.

> Wave-level view at sea. A single huge stripped tree trunk floats diagonally across choppy deep blue waves, pale wet wood with adze marks, knots and grain, round sawn end sealed with a close fitting plug showing growth rings. It is a hollowed log, NOT planks, barrel or boat. One small square glass window cut directly into its side above water, just large enough to see the alert, wondering face of young dark curly-haired Volund from left of ref 3 INSIDE behind the glass. Face large enough to read, droplets on edge of glass. Low warm light across foaming wave crest. Only sky, waves and log, no coast, ships, rigging, metal porthole, hands outside or other people.

### 36. `smith-contest` · armour · s46 §49–58

[work/episode-art/series/smith-contest.png](../../work/episode-art/series/smith-contest.png) · `work/episode-art/pilot/wings.png`, `work/preview6.png`, `work/preview7.png`

Принято. Перед §53 над шлемом остаётся узкий зазор, Мимунг отличим от Грама по серебристой гарде. Дальняя кисть Велунда в профиль, пальцы перекрыты. Метки — Велунд, Амилиаг, Нидгод, Мимунг, шлем, панцирь, крыльцо.

> At a Nordic stone castle courtyard, an armour test before the blow. Left standing young smith Volund (face, dark waves, leather apron with two buckles of ref 3, NO wings) looks reluctant. He holds Mimung (grid 5 row 3 col 4, narrow bright plain steel blade and silver guard), a single sword horizontally with the edge just above the helmet of his rival. Right Amiliag, muscular dark-bearded older man from grid 4 bottom left, proudly seated on a wooden bench fully dressed in immensely thick unbroken iron breastplate, mail and plain domed helmet. Center background old king Nidgod in spiked gold crown and pointed white beard from ref 3 stands on castle porch watching. Clear air between blade and helmet. No contact, injuries, flight gear, other blades or gilded sword.

### 37. `captive-smith` · captive · s47 §15–21

[work/episode-art/series/captive-smith.png](../../work/episode-art/series/captive-smith.png) · `work/episode-art/pilot/wings.png`, `work/episode-art/series/smith-contest.png`

Принято с замечанием. В §20 обе руки держат перекладины, обе опоры касаются земли. У левого на картине костыля верх и низ смещены относительно друг друга. Метки — Велунд, костыли, лубки, кузница, замок вдали.

> Solitary full length portrait in a small Nordic smithy beside a castle. Young adult captive Volund, same dark wavy hair, stubble and two buckled leather apron straps as ref 3 and left of ref 4. He takes a difficult step supported on TWO separate rough wooden underarm crutches with horizontal hand grips, one under each arm, both hands clenched on the crossbars, shoulders bearing weight, eyes down with determination. Both lower legs braced with narrow wooden splints over trousers tied with linen strips. Show both boots and crutch tips on packed earth, clear gap between supports. Low forge in background, light from narrow window. No visible wounds, wings, feathers, weapons, king, other people, modern medical devices or chains.

### 38. `smith-revenge` · chest · s47 §22–34

[work/episode-art/series/smith-revenge.png](../../work/episode-art/series/smith-revenge.png) · `work/episode-art/series/captive-smith.png`

Принято. Начало §32. Руки принцев опираются на край сундука, крышка поднята. Велунд сидит в стороне и смотрит на них. Метки — Велунд, два сына Нидгода, железный сундук, лубки, костыли у стены, кузница.

> Suspenseful still moment inside the same small Nordic forge as ref 3, first snow visible outside. Side view. Left seated Volund, same young adult smith with dark wavy hair, short stubble and two buckled apron straps, sits motionless with a fixed watchful expression. Wooden crutches lean against wall. Right exactly two distinct young adult royal sons in fine wool tunics, one in burgundy one in blue, lean side by side eagerly peering into a tall open riveted iron chest. Heavy hinged lid stays fully upright behind the chest, faces lit from side by the hearth, contents unseen. Unharmed, curious, quiet anticipation. No violence, weapons, crowns, wings, magic or extra people.

### 39. `split-ring` · bodvild · s47 §35–41

[work/episode-art/series/split-ring.png](../../work/episode-art/series/split-ring.png) · `work/episode-art/series/smith-revenge.png`, `work/preview6.png`

Принято с замечанием. В §38 Велунд смотрит на ладонь, Бодвильд на мастера. Половинки с просветом хорошо видны, кольцо крупновато для пальца. Метки — Бодвильд, Велунд, сломанное кольцо, кузница.

> Quiet intimate close-up in the same winter forge as ref 3. Left seated dark wavy-haired young smith Volund with stubble, leather apron and twin buckles from left of ref 3, blushing, looks down with recognition. Right young adult princess Bodvild (grid 4 row 4 col 5, blonde braid wrapped like a crown, russet dress) looks up at him anxiously, offering her open palm in foreground. KEY detail: on the palm lie two clearly separated curved C-shaped broken halves of ONE small engraved gold finger ring, clean gap between, no gemstone. Focus on gesture and eye lines, light catches both broken ends. No intact rings, other people, chest, wings or swords.

### 40. `feather-work` · egil · s47 §54–56

[work/episode-art/series/feather-work.png](../../work/episode-art/series/feather-work.png) · `work/episode-art/pilot/wings.png`, `work/episode-art/series/smith-revenge.png`

Принято. В §54–55 Велунд натягивает шнур, прижимая перо к ребру. На дальней скамье второе крыло кажется короче. Метки — Велунд, каркас, перья, перевязи, кузница, костыли.

> Inside the quiet forge of ref 4, workshop process BEFORE flight. Slight high angle over workbench. Only Volund seated behind the bench, dark waves, short stubble and two buckled leather apron of ref 3. He is carefully fastening a long cream and brown eagle feather with a thin cord to the exposed bent wooden ribs of a large handmade wing lying flat diagonally across the table. Focus on fingertips pulling the binding, overlapping rows of feathers, leather straps and visible frame exactly matching ref 3. Second completed wing rests on a bench along the wall. Crutches in corner. No wings on his back, no flying, no live birds, king, princes, chest, machinery or other people.

### 41. `archer-ruse` · arrow · s47 §67–71

[work/episode-art/series/archer-ruse.png](../../work/episode-art/series/archer-ruse.png) · `work/preview6.png`, `work/episode-art/pilot/wings.png`

Принят третий вариант. В §69 до выстрела стрела остаётся на тетиве, её продолжение проходит на высоте пузыря под левой рукой. В первых двух вариантах мешали наложение и отклонение прицела. Метки — Эгил, лук, стрела, Велунд, крылья, пузырь при увеличении, замок.

> A new scene after ref 4. Over the shoulder of Egil the archer on a carved castle rampart. Middle left foreground large profile of adult Egil (ref 3 row 4 col 3, fair brown hair with small feathers), fingers draw taut bowstring to cheek, other arm extended holding a tall bent wooden bow. A single nocked arrow ends JUST beyond the grip of the bow at the center of the image. Wide gap of empty sky from arrowhead to distant figure. The implied sightline continues HORIZONTALLY LEVEL to the right toward a tied tan ox bladder under flying Volund's own LEFT arm (viewer right). Middle right at arrow height smaller Volund facing us, dark wavy hair, apron with buckles, handmade eagle feather wings lashed to wooden frame and distinct knotted pouch as in ref 4. Fjord and pale sunrise beyond. Crucial focus on archer and unbroken line of aim BEFORE release. No blood, hit, injury, second arrow or king.

### 42. `brothers-home` · home · s47 §72–74

[work/episode-art/series/brothers-home.png](../../work/episode-art/series/brothers-home.png) · `work/episode-art/series/archer-ruse.png`, `work/episode-art/series/captive-smith.png`, `work/preview6.png`

Принято. В §73–74 Эгил вернулся, Слагфид положил ему руку на плечо, Велунд приветствует сидя. Метки — Эгил, Слагфид, Велунд, лук, серп, молот, наковальня, остров Мен.

> Warm reunion of exactly three adult brothers a week later in a humble island farmyard beside a smithy, sliver of sea beyond fields. Left Egil the fair brown-haired archer with feathers in hair and fur cloak of ref 3 returns on foot from a path, smiling with bow slung on back. Center their eldest brother Slagfid, sturdy blond-bearded farmer in plain linen with sickle at belt like grid 5 row 4 col 2, welcomes him with hand on his shoulder. Right dark curly Volund, same young smith with apron, splinted legs and crutches of ref 4, seated on a bench by small anvil and tools, turns to greet Egil with a joyful smile. No wings, flight, drawn bows, crowns, castle or other figures.

**Итог цикла 4.** №33–42 приняты, 10 из 13 вариантов. Проверка первых 42 PNG, уникальности SHA-256 и ссылок прошла. Пользователь разрешил параллельную работу субагентов по независимым циклам. Записи сведены в порядке очереди.

**Цикл 5.** №43–53 сверены с 01, 02, 04. Сцена у ворот предшествует пилоту. В №46 берём версию Геймана, №49 показывает предсказание, №52 дополняет общий вид ясеня, №53 происходит после жертвы Одина.

### 43. `hall-arrival` · gate · s2 §5–9

[work/episode-art/series/hall-arrival.png](../../work/episode-art/series/hall-arrival.png) · `work/episode-art/pilot/gylfi.png`, `assets/original-v1-asgard.webp`

Принят третий вариант. После двух недосчётов встроенный imagegen добавил к предыдущему варианту один нож. Пересчёт в §7 — семь в воздухе, по одному в каждой руке. Метки — Гюльфи, посох, привратник, девять ножей группой, ворота Асгарда.

> Outside the enormous carved doorway of Asgard in sunlight. At far left lower step the elderly wanderer Gylfi of ref 3 in ragged grey hood with crooked staff held with both hands stops astonished. Center-right on the threshold a young bearded gatekeeper in russet tunic juggling knives against a very dark empty doorway. Exact count is essential: NINE knives overall arranged in this precise sequence: one knife held in left hand, then three separate small knives flying upward along left of doorway, one flying horizontal at the top, then three separate small knives flying down along right of doorway, one held in right hand. Count 1+3+1+3+1 = 9. Nine knives total, separate with clear space. Gatekeeper gazes upward. No other weapons or people, no thrones, no crowns, no motion trails.

> Precise object edit of this 1536x1024 painting. Preserve every figure, composition, texture and all existing knives exactly. Add just ONE small airborne matching knife slanting down into the dark empty space to the RIGHT of the juggler's head directly above his rightmost forearm, near x=1160 y=305. This brings the asymmetric six flying knives to SEVEN flying knives. Both hands still hold one each. No text. Do not remove anything.

### 44. `first-giant` · ice · g6 §9–14 s3 §2–3

[work/episode-art/series/first-giant.png](../../work/episode-art/series/first-giant.png) · `work/faces-preview.png`, `assets/original-v1-audhumla.webp`, `work/atlas2-preview.png`

Принято. Взгляд поднят к огню, морда коровы у талой воды. Метки — Имир, Аудумла без рогов по g6 §12, лёд, Гиннунгагап. В s3 §3 виден только Имир, корову привязывать к §5.

> Primordial Ginnungagap as in grid 5 row 5 col 4, vast black abyss between blue glaciers left and fiery orange sparks right. Out of melting ice and torrents of droplets emerges the living colossal face of Ymir like grid 3 row 4 col 3, deep eyes opening in wonder, beard of cascading icicles, hair mingling with jagged ice. Only face above waters, dwarfing ice cliffs. Far below right, distinct shaggy white cow Audhumla bends to meltwater on an ice shelf, like ref 4 but completely HORNLESS, just two soft ears. Mist and falling water give scale. No other beings, no sun, buildings, vegetation or body visible beneath giant face.

### 45. `salt-ice` · cow · g6 §15–17 s3 §4–5

[work/episode-art/series/salt-ice.png](../../work/episode-art/series/salt-ice.png) · `work/episode-art/series/first-giant.png`, `assets/faces4.webp`

Принято. Сохранены светлая шерсть и безрогий силуэт из №44. Язык упирается в соль, Бури смотрит вверх, руки подо льдом. На 320 px обе головы отчётливы. Метки — Аудумла, Бури, солёный лёд.

> Close at the blue salt glacier edge on the second day. Left dominant shaggy cream HORNLESS cow Audhumla from ref 3, warm pink muzzle, her extended pink tongue touching salt crystals in a wet groove in translucent ice. Just beside that groove on right the living head of Buri emerging upwards from within the ice, serene strong elderly face, swept silver hair and flowing white beard from grid 4 top left. His body remains fully encased, beard partly trapped under translucent ice. Clear profile against dark mist, warm reflections on fur and cool ice crystals. No Ymir, other faces, horns, sun, grass or buildings.

### 46. `driftwood` · logs · g6 §32–40 s3 §9

[work/episode-art/series/driftwood.png](../../work/episode-art/series/driftwood.png) · `work/faces-preview.png`, `assets/faces3.webp`

Принята правка. Убрано солнце ради согласования с началом s4. Один держит ствол обеими руками, виден выдох. На 320 px различимы братья и два бревна. В g6 второе дерево — вяз, в s3 — ольха, порода на рисунке неопределима. Метки — Один, Вили, Ве, плавник, берег Мидгарда.

> On a wet shingle beach at dawn, two separate upright human-height driftwood logs of ash and elm, rough sea-worn bark with broken tops, no branches. Odin in the center clutches the nearer trunk to his chest with both arms and breathes visible mist from pursed lips onto its wood. White wavy beard, broad dark hat, blue mantle from ref 3 top left but BOTH eyes intact before sacrifice. Flanking him, Vili on left and Ve on right from ref 4 top row columns 3 and 4 watch intently, hands resting by their sides. Three men only. Logs still completely wooden. Cold breakers, amber sunrise catching spray, pebbles visible down to feet. No weapons, no faces in wood.

> Edit (ref 3 = first result, exec-8faa1758-e5cd-4368-9553-211f34e418e1.png). Edit reference 3 only. Preserve its exact composition, brothers, Odin's hands and breath, two logs, surf, clothing. Remove the sun disk and sunset completely: in this mythology the sun and moon do not exist yet. Show starlit blue twilight with distant clouds faintly glowing from primordial fire behind mountains, soft warm highlights on figures against the cool sky. No celestial bodies except tiny stars.

### 47. `proud-father` · lights · s4 §2–5

[work/episode-art/series/proud-father.png](../../work/episode-art/series/proud-father.png) · `work/preview5.png`, `assets/faces3.webp`, `assets/faces4.webp`

Принято. Отец поднял подбородок, обе ладони лежат на плечах детей. Брат и сестра переглядываются. На 320 px различимы все три лица, очаг и звёздная ночь. Метки — Мундильфери, Суль, Мани, очаг, дом.

> Intimate hearthlit three-quarter family portrait in humble early Norse timber dwelling. Proud father Mundilfari (dark curls and beard ref 3 row 4 column 2) standing behind his two seated young adult children, chin lifted as he announces their names, one hand resting naturally on a shoulder of each. Left golden haired daughter Sol ref 4 row 3 column 4 in ochre wool, right handsome pale son Mani ref 5 top row column 4 in slate blue. The siblings exchange an uncertain glance. Small hearth lower left, dark blue starry night through open door. No sun, moon, halos, weapons, crowns, other people.

### 48. `divided-realms` · elves · s5 §2–9

[work/episode-art/series/divided-realms.png](../../work/episode-art/series/divided-realms.png) · `work/episode-art/series/driftwood.png`, `assets/original-v1-dwarves.webp`

Принято. Ве из №46 смотрит вдоль поднятой руки. На 320 px слева видны две парящие фигуры, справа гномы опираются на камни у входа в тёмную выработку. Метки — Ве, светлые эльфы, гномы, руда, пещера.

> At the rocky threshold of an iron mine, Ve (only the young long-haired man on far right of ref 3 in olive mantle, no other gods) stands central in profile pointing one index finger up to the open sky on the left. Two small luminous adult light elves with flowing pale robes and hair float upwards in an angled shaft of daylight over a distant valley, feet visibly off ground. At lower right two short stocky bearded dwarves like ref 4 in leather aprons turn away and descend into deep shadow towards a rusty metallic vein of ore in rock, always protected from sunlight. Strong diagonal movement between dark and bright groups, all in one continuous landscape. No wings, no modern mining equipment.

### 49. `golden-age` · warning · s6 §3–9

[work/episode-art/series/golden-age.png](../../work/episode-art/series/golden-age.png) · Только общие образцы.

Принято. Визуализация предсказания норн по 04. Соседи держат каждое древко двумя руками и смотрят друг на друга. В миниатюре лемех на первом плане отделён от перекрестия копий. Метки — два земледельца, соха, копья, поле Мидгарда.

> Vision of the golden age ending in rural Midgard. Low viewpoint along one deep fresh sunlit furrow. A discarded primitive wooden ard plow with a broad muddy iron plowshare tipped over in the immediate foreground. Behind it exactly two adult neighboring farmers in plain linen and wool, one fair and the other dark, glare at each other across the furrow, each raising a single long straight spear with steel point in both hands. Shafts cross above the furrow against pale sky. The first moment of hostility. Late afternoon golden grain on edges of field, two distant turf-roof farms, dark clouds advancing over fjord. No armor, no other figures, no violence yet, no deities.

### 50. `hall-feast` · hall · s7 §41–43 g2 §13–14

[work/episode-art/series/hall-feast.png](../../work/episode-art/series/hall-feast.png) · `work/episode-art/pilot/gylfi.png`, `work/atlas2-preview.png`

Принято. Валькирия и воин смотрят друг на друга, руки держат разные концы рога. На 320 px рог читается над рядом чаш. Метки — валькирия, эйнхерии, рог, чаши, щиты, Валгалла. Конкретный жест подачи относится к s7 §42, пир — к g2 §14.

> Inside Valhalla at the long banquet table of fallen warriors. Architecture and firelight from ref 3 and grid 4 top left. A strong adult Valkyrie in a mail shirt and deep blue wool, blonde braid, stands on left, offering one large curved gold-rimmed drinking horn upright by its narrow end to a seated smiling bearded warrior in mail on right who takes it near rim. Eye contact, hands distinct on separate parts of horn. A line of simple cups recedes down oak table among companions, rows of round shields under lofty timber roof. Focus on the exchange. No gods, helmets on heads, wings, battle or wounds.

### 51. `raven-report` · ravens · s7 §13–15 g2 §9–12

[work/episode-art/series/raven-report.png](../../work/episode-art/series/raven-report.png) · `work/faces-preview.png`, `work/episode-art/pilot/gylfi.png`, `work/episode-art/series/driftwood.png`

Принято. По s7 закрыт правый глаз Одина, правая рука держит копьё. На 320 px у каждого плеча по ворону, один шепчет, второй уже сложил крылья. Метки — Один, Хугин и Мунин (Гугин и Мумин), Гери и Фреки, Гунгнир, крылатый шлем, Хлидскьяльв, Асгард. Волки и шлем указаны в s7.

> Odin alone seated on the high carved throne in Asgard hall, frontal. Long white wavy beard like ref 3 top left and ref 5 center man, now a dark eye patch over HIS RIGHT eye (viewer left), his left eye keenly open. Blue cloak, gold helmet with small sculpted wings. He inclines his head listening to one black raven whispering directly at his ear from his shoulder. Second raven on opposite shoulder folding wings. Perched claws, birds clearly distinct. His right hand holds a tall vertical slender ash spear with a leaf-shaped steel point along left edge. Other hand relaxed on armrest. Two grey wolves reclining at his boots visible at lower edge. Bronze light behind black birds. No other figures.

### 52. `squirrel-message` · squirrel · g10 §6–8 s7 §3–6

[work/episode-art/series/squirrel-message.png](../../work/episode-art/series/squirrel-message.png) · `assets/scene-ash.webp`

Принято. Лапы на коре, белка перед мордой чуть выше глаза. Зубы обхватили корень, щепки заметны при 320 px. Метки — Нидхёг, Рататоск, корни Иггдрасиля. Для 08 основной текст g10 §4 и §7. В s7 §6 белка только у вершины, совпадение по персонажу, без привязки всей сцены.

> Dramatic intimate closeup far beneath the immense ash from ref 3. Nidhogg, the dark scaled serpentine dragon with fine bronze spines from that painting, looms out of mist right, jaws physically clamped around a gnarled living root, pale fresh wood chips caught between its teeth and flying out of dark bark. Its large golden eye rolls upward toward Ratatosk, a single small rust-red tufted squirrel poised on a twisting root directly above the eye, leaning down chattering, tail arched against cool haze. Amber shaft on fur and splinters. No landscape, humans, birds, fire or writing.

### 53. `mimir-return` · head · g11 §17–19

[work/episode-art/series/mimir-return.png](../../work/episode-art/series/mimir-return.png) · `work/episode-art/series/raven-report.png`, `work/faces-preview.png`, `work/atlas-preview.png`

Принято. Один поддерживает травы, мудрец смотрит на него. Край бороды касается воды. На 320 px хорошо видны оба лица и каменный бортик. Метки — Один, голова Мимира, травы, источник, корни ясеня.

> Quiet mythic reunion under massive arching ash roots, close view at water level. On right Odin with long wavy white beard, dark right eye patch as ref 3 and soft broad dark hat as ref 4 top left, blue wool mantle, kneels leaning left. He reverently lowers the living oracular head of Mimir (ref 4 row four column two, thick bristly grey beard, heavy brow, open wise eyes, mouth beginning to speak) in a nest of damp green herbs onto the far left rim of a round low stone spring (ref 5 bottom row column 4 without roof). His two hands cup the herbs. Mimir's flowing beard just touches luminous rippling water. Eye contact. No visible neck or body for Mimir, no injury, horror, blood, animals, weapons, armor or extra faces. Cool mist and reflected golden rings.

**Итог цикла 5.** №43–53 приняты, 11 из 14 вариантов. Первые 53 PNG прошли проверку размеров, целостности, уникальности SHA-256 и ссылок. В №46 убран преждевременный восход, в №52 уточнены места в тексте.

**Цикл 6.** Дары, обещания и уловки.

### 54. `shorn-hair` · hair · g12 §3–12, s9 §2–5

[work/episode-art/series/shorn-hair.png](../../work/episode-art/series/shorn-hair.png) · `assets/faces.webp`

Принято. Жест у виска и встреча взглядов читаются на 320 px. Момент g12 §8, у Светланова Тор прибежал на плач в s9 §3. Метки — Сив (Сиф), Тор, покрывало, спальня.

> Dawn, a carved wooden bedchamber in Asgard. Intimate waist-up two-shot. Left adult Sif (ref 3 row 3 col 5, blue eyes, pale skin, but now her scalp entirely shorn smooth, faintly pink) has just awoken. Fully dressed in a linen gown and wrapped to her shoulders in a heavy blue wool coverlet, she touches her own bare temple with delicate fingertips and turns her horrified gaze to her husband. Right massive Thor (ref 3 row 1 col 2, long loose red hair and huge ginger beard, simple russet tunic) leans forward staring in puzzled concern directly at her bald head. Soft morning sunshine through a narrow window catches her hand. No other characters, wedding finery, weapons, loose locks or tools.

### 55. `golden-locks` · ivaldi · s9 §12–17, g12 §110–116

[work/episode-art/series/golden-locks.png](../../work/episode-art/series/golden-locks.png) · `assets/atlas2.webp`, `assets/faces.webp`

Принято с замечанием. В s9 §16 Ивальди подаёт дары Локи, в g12 показано уже вручение богам. На 320 px читаются три изделия и просвет между ладонями. Корабль уменьшен, парус развёрнут. Метки — Ивальди (только s9), братья, Локи, золотые волосы, Гунгнир, Скидбладнир, мастерская.

> In a subterranean Norse smithy three short stocky dwarf brothers (ref 3 row 4 col 5) give Loki their completed gifts. The senior grey-bearded brother left extends one open palm with a magnificent long lustrous sheaf of fine golden hair falling over it, loosely plaited above then flowing like silk down the center in firelight (ref 3 row 3 col 5). His two brothers behind watch quietly. Right, tall young Loki (ref 4 row 1 col 3, wild black curls, angular clean-shaven face, dark green wool tunic edged with fur) smiles in relief, reaching out palm up to receive the tresses. A slender engraved spearhead on a long shaft rests diagonally across the bench below beside a tiny golden folded longship with curved prow and furled striped sail. Keep hands apart. No women, no hammer in action, no boat at sea.

### 56. `fly-bite` · hammer · g12 §88–93, s9 §33

[work/episode-art/series/fly-bite.png](../../work/episode-art/series/fly-bite.png) · `assets/original-v1-brokk.webp`

Принято с замечанием. В g12 §92 одна рука уже взлетела, вторая на верхней скобе. У мехов заметны ещё две торцевые ручки. Муха крупная, различима и на 320 px. Метки — Брокк, Локи-муха, мехи, кузница.

> Dramatic close waist-up scene in a small enclosed forge. Only one person: dwarf smith Brokk as in ref 3, bald crown, immense curly copper beard, broad bare forearms, leather apron. One unmistakable black horsefly with translucent wings is perched ON the bridge of his nose between his tightly shut eyes. He winces and jerks back. His right hand has just left the bellows and rises to swat the fly, fingers spread to one side of his forehead clear of his face. His left hand still grips one wooden handle of the large traditional pleated leather bellows in foreground pointing into the glowing stone hearth on the right. Show the empty second handle. Raking furnace light on his eyelids. No gore, no second smith, no hammer or human Loki.

### 57. `gifts-judged` · gifts · g12 §139–150, s9 §36–37

[work/episode-art/series/gifts-judged.png](../../work/episode-art/series/gifts-judged.png) · `assets/faces.webp`, `assets/original-v1-mjolnir.webp`, `assets/original-v1-gungnir.webp`

До исправления повязки выбран третий вариант. Убраны современный жест Одина и неоднозначная постановка пальцев Тора. Кулак охватывает короткую рукоять, копьё отделено на 320 px. Зал по g12, в s9 суд у источника Урд. Метки — Тор, Фрейр, Один, Мьёльнир, Гунгнир, совет асов.

> Asgard council hall, low view across an oak table. Three Norse gods judge the gifts. In the center foreground a single magnificent Mjolnir with a noticeably SHORT grip standing handle up on its decorated square metal head exactly as ref 4. Beside it lies the long shaft and leaf blade of Gungnir diagonally across the tabletop as in ref 5 with no lettering. Left enormous red-bearded Thor (ref 3 row 1 col 2, red cloak and fur) leans forward looking down delightedly at Mjolnir, his fist firmly closed around the short leather grip, four curled fingers clearly visible in a row, thumb behind the handle, the head of the hammer still resting on the table. Right elderly white-bearded Odin (ref 3 row 1 col 1, dark broad hat, black eyepatch over one eye) his hands completely hidden below the table, solemnly looks across at youthful golden curly-haired, clean-shaven Freyr in the middle distance (ref 3 row 3 col 2). Separate the faces, frame both weapons clearly against the dark hall. Odin and Freyr have no visible hands. Serious quiet deliberation. No thumbs up, no other weapons, birds or people.

### 58. `loki-wager` · lips · g12 §172–179, s9 §43–47

[work/episode-art/series/loki-wager.png](../../work/episode-art/series/loki-wager.png) · `work/episode-art/series/fly-bite.png`, `work/episode-art/series/golden-locks.png`, `work/episode-art/series/gifts-judged.png`

Принято. По g12 §178 Брокк уже отступил. Лента и сердитый взгляд ясны на 320 px, отдельные стежки видны в увеличении. Метки — Брокк (только g12, в s9 действует Синдри), Локи, шило, нить, кожаная лента, Асгард.

> Quiet aftermath of Loki losing his wager in the Asgard hall of ref 5. Medium two shot, torso up. Left short sturdy Brokk (same bald crown, ginger beard, apron as ref 3), has just stepped back to inspect his work with satisfaction, holding a small wooden handled leatherworker's awl point down safely at his waist. Right adult Loki (same sharp face, black curls and fur trimmed green tunic as right of ref 4) glares down at him furiously. A narrow brown leather strip lies horizontally covering only Loki's closed mouth with a neat row of pale vertical thread stitches across the leather and a short loose thread at one end. The eyes tell the story. No visible wounds or blood, no close-up, no knife, no fly, no other characters, no weapons.

### 59. `builder-pact` · contract · g15 §13–22, s11 §4–16

[work/episode-art/series/builder-pact.png](../../work/episode-art/series/builder-pact.png) · `assets/faces.webp`, `work/episode-art/series/gifts-judged.png`, `assets/scene-wall.webp`

Принято. Три пальца на фоне долины и гнев Фрейи видны на 320 px. Повязка Одина в профиль совпадает с исправленной версией №57. Референсом служила первоначальная версия №57. Метки — строитель, Фрейя, ожерелье Брисингов, Один, резное кресло, Асгард.

> Before construction, inside Asgard's council hall with a wide open doorway framing an undefended cluster of gilded timber houses and a mountain valley. Center the builder (the burly man at right of ref 5, his brown beard and rough fur mantle over smith's apron, no hood) stands confident with a sly smile, asking for three rewards by raising one hand showing exactly three extended fingers, ring and little finger folded. He faces seated elderly Odin on the left in a high carved chair (ref 4 right, white beard, black eye patch, broad hat). Right stands a furious pale adult Freyja, lips tight, staring at the builder, long golden waves caught by a thin gold circlet, prominent amber pendant necklace as ref 3 row 1 col 4. No other figures, no wall, hammer, spear, horse, construction, or celestial symbols.

### 60. `mare-decoy` · mare · g15 §119–125, s11 §31–33

[work/episode-art/series/mare-decoy.png](../../work/episode-art/series/mare-decoy.png) · `assets/original-v1-svadilfari.webp`, `assets/scene-wall.webp`

Принято. Вечер и серый жеребец по g15. Уточнение к 04 по g15 §111–114 — конь ещё на выпасе, оборванные постромки относятся к утру в s11. На 320 px лошади разделены, задние ноги кобылы частично перекрываются. Метки — Свадильфари, Локи-кобыла, опушка.

> Dynamic wide landscape. Exactly two free horses racing from left to right across a flowery spring meadow towards an opening in a dark pine forest at golden dusk. Left nearer us the huge broad-backed draft stallion Svadilfari of ref 3, but dapple GREY with flowing charcoal mane and feathered fetlocks, swerves into pursuit across two faint old wheel tracks. Right, leading by just one body length, a smaller graceful glossy bay mare (warm reddish brown with black mane, black tail and lower legs) gallops away into the trees. One clear gap between the horses. Anatomically accurate horses with four natural legs each, both entirely visible in full gallop, loose manes, flying turf, low mist. Far left faint distant stone wall and mountains. In this account horses are still at pasture. No harnesses, ropes, tack, riders, people or loads.

### 61. `peace-pact` · peace · s10 §4–6, g11 §16–17, g18 §2–6

[work/episode-art/series/peace-pact.png](../../work/episode-art/series/peace-pact.png) · `assets/faces3.webp`, `assets/faces.webp`, `work/episode-art/series/builder-pact.png`

Принято. Встречный шаг и просвет в строю видны на 320 px. Состав обмена по s10 §6. В g11 упомянут Мимир, в g18 другой момент примирения у чана. Метки — Генир (Хёнир), Нйодр (Ньёрд), Фрейр, Фрейя, щиты, ворота Асгарда.

> At Asgard's open carved gates, two ranks of guards part their round shields and lower spears to let four prominent unarmed adult hostages pass peacefully between them. The exact moment of an exchange after a siege, solemn and hopeful. Left striding right alone tall royal Hoenir (ref 3 row 1 col 5, long pale hair, narrow metal circlet, prominent long blond moustache, blue cloak) meets the gaze of Njord, approaching from right with long grey beard and sea green cloak (ref 4 row 3 col 1). Close behind Njord walk his two adult children, golden curly haired clean-shaven Freyr (ref 4 row 3 col 2) and Freyja (ref 5 right, amber necklace, golden circlet, green gown). Clear space between the two leaders, visible stride, guards in shadow only at edges, rising sun behind. No battle, chains, ritual vessels or modern handshake.

### 62. `kvasir-vessels` · brew · g18 §36–44, s10 §12–16

[work/episode-art/series/kvasir-vessels.png](../../work/episode-art/series/kvasir-vessels.png) · `assets/original-v1-fjalar.webp`, `assets/original-v1-galar.webp`, `assets/atlas7.webp`

Принято. По g18 §39 золотая струя падает в тёмную жидкость, руки на кувшине и мешалке видны раздельно на 320 px. На заднем плане два чана, у Светланова кувшины. Метки — Фьялар, Галар, Одрёрир, мёд, чаны, кинжал, мастерская.

> Dwarves' shadowy workshop, slightly elevated viewpoint looking down into Odrerir, a low broad bronze cauldron with twin curving handles and knotwork like ref 5 row 1 col 5 on a low bed of embers. Left Fjalar (ref 3, bushy red beard with small braids, red cap) looks down stirring the dark burgundy brew with a long wooden stick. Right Galar (ref 4, vast black beard, balding crown, dark furs) carefully tilts a small golden pitcher by its handle, pouring a continuous luminous amber stream of honey into the dark liquid. Honey sharply silhouetted, reflections and a few berries on the surface. Two large wooden vats behind them, a discarded clean dagger on side bench. Both faces intent, secretive. No other characters, harm, gore, floating magic or hammer.

### 63. `mountain-drill` · drill · g18 §170–184, s10 §54–67

[work/episode-art/series/mountain-drill.png](../../work/episode-art/series/mountain-drill.png) · `assets/faces4.webp`, `assets/atlas7.webp`, `assets/atlas4.webp`

Принято. Хвост виден отдельно от сверла на 320 px, Бауги смотрит на отверстие, обе руки на рукояти. В s10 Один принял облик червя. Метки — Бауги, Один-змей (g18), Рати, склон Хнитбьёрга.

> On a windy mountain cliff at dusk, tightly composed profile action scene. Left, angry giant farmer Baugi (ref 3 row 3 col 4, battered straw hat over grey hair, short grey beard, heavy wool) thrusts a large iron spiral hand auger with a wooden T-handle (ref 4 row 2 col 3) horizontally at the dark vertical rock wall occupying right third. Its pointed tip strikes the rock a handspan just BELOW a small round drilled hole at his eye level, sending a puff of stone dust and small chips flying. Crucial: from that hole only the last curved length of a green snake's scaled tail protrudes, tapering to a fine free tip, like ref 5 row 1 col 4. Tail rim-lit against stone. Baugi's eyes track the escaping tail. Cold snowy peaks behind. No snake head, other men, power tools, handles without blades or flames.

### 64. `mountain-mead` · keeper · g18 §215–226, s10 §68–76

[work/episode-art/series/mountain-mead.png](../../work/episode-art/series/mountain-mead.png) · `assets/faces4.webp`, `work/episode-art/series/kvasir-vessels.png`, `assets/faces.webp`

Принято. Встреча взглядов и приглашающая ладонь видны на 320 px. Оба держатся за ручки котла из №62. Два чана позади не различать по именам. Метки — Гуннлёд, Один-Бёльверк, Одрёрир, чаны, мёд поэзии, пещера.

> Inside the mountain, intimate quiet scene in a cool crystalline cavern. Exactly two fully clothed adult giants beside the same low bronze cauldron of dark mead with twin curved handles and two tall wooden vats as ref 4. No dwarves. The keeper Gunnlod (ref 3 row 3 col 3, thick copper braids over her shoulders, forest green gown and fur mantle) stands left with a trusting tender smile looking into her guest's eyes, palm up inviting him to taste the mead. Right handsome tall young adult Bolverk (Odin from ref 5 row 1 col 1 transformed into a youthful stranger, strong nose in profile showing only one eye, dark blond hair and short beard, dark blue cloak) leans toward the rim, looking back at her before his first sip. Honey reflections light their faces, distant blue crystal light and open rock doorway. No drinking horn, flames, wings, birds, hats, weapon or other people.

### 65. `eagle-bargain` · promise · s12 §8–16, g23 §19–39

[work/episode-art/series/eagle-bargain.png](../../work/episode-art/series/eagle-bargain.png) · `work/episode-art/series/golden-locks.png`, `assets/scene-apples.webp`, `assets/faces3.webp`

Принято с замечанием. Включено действие ox. Верх крыльев срезан, обе руки и когти держат один сук, ноги касаются камней. Диагональ читается на 320 px. Метки — Тиаци в облике орла, Локи, сук (только s12, в g23 копьё), склон.

> Cinematic diagonal action across a rugged Nordic hillside, full figures in side view. Upper right an enormous dark brown golden eagle Thjazi (ref 4 bird, ref 5 row 4 col 5), wings heaved upwards, flies fast to the right close above the rocks, both talons firmly gripping the upper end of a thick crooked bare tree branch. At the opposite lower left end, young adult Loki (same sharp face, wild black curls, green tunic and fur cloak as right of ref 3) hangs by BOTH hands gripping the wood, arms stretched up in desperation, looking up and pleading. His body trails diagonally back to the left, legs and boots almost scraping jagged stones and scrub. Clear light sky behind the single continuous bark-covered branch connecting claws to hands. No spear, rope, apples, woman, other persons or injuries.

### 66. `eagle-abduction` · bait · s12 §26, g23 §63–70

[work/episode-art/series/eagle-abduction.png](../../work/episode-art/series/eagle-abduction.png) · `assets/scene-apples.webp`, `work/episode-art/series/eagle-bargain.png`, `assets/faces.webp`

Принято. Идунн прижимает корзину к груди, когти держат плащ, ноги отделены от крон и на 320 px. Крылья уходят за края. К контексту g23 §63–69 добавлен §70, где орёл хватает богиню и ларец. Метки — Идунн, Тиаци, корзина (s12), яблоки, лес за Асгардом.

> Thjazi carries Idunn high above a dark pine forest. Dramatic frontal wide view: colossal brown eagle as ref 4 with huge dark wings spread across the sky, fierce golden beak above and distinctly separate from her head. Both talons clasp thick gathered cloak fabric at her shoulders from behind. Idunn, adult goddess same face as ref 3 (ref 5 row 3 col 4, long blonde braid dotted with tiny white flowers, flowing blue wool gown with gold trim), looks down in alarm, cradling a small wicker basket full of golden apples tight to her chest in both arms. Full body and dangling shoes, daylight clearly visible between her feet and receding forest canopy, mountain mist beyond. No injuries, branches in claws, box, apple tree, Loki or other people.

### 67. `aging-gods` · age · g23 §73–88, s12 §27–31

[work/episode-art/series/aging-gods.png](../../work/episode-art/series/aging-gods.png) · `work/episode-art/series/gifts-judged.png`, `work/episode-art/series/builder-pact.png`, `work/episode-art/series/golden-locks.png`

Принято с замечанием. В g23 седеют Тор и Фрейя, Один опирается на посох, Локи закован. В s12 боги только опасаются утраты молодости. Лица и цепь различимы на 320 px, пальцы раскрытых ладоней частично перекрываются. Метки — Тор, Мьёльнир, Локи, цепь, Фрейя, Один, посох, Асгард.

> Inside the same Asgard council hall, exactly four people. The gods have aged horribly without the apples of youth. In sharp contrast, central prisoner Loki (same young adult at right of ref 5 with black curls, green tunic and fur cloak) remains young, his wrists in iron chains, nervously turning to old Odin. Left Thor (left ref 3), now stooped and deeply wrinkled, once red hair and beard now snowy WHITE with a few pale ginger streaks, same red cloak. He leans threateningly over Loki with familiar short-handled hammer resting on the table below. Behind Loki is elderly Freyja (right ref 4), with long silver hair, lined face, tarnished necklace and green gown. Right ancient frail Odin (right ref 3, black eyepatch and brimmed hat) leans heavily on a wooden staff, bony knotted fingers trembling as he confronts Loki. Tense interrogation, clearly separated faces. No attack, apples, eagle, fifth person or spear.

### 68. `falcon-return` · blaze · g23 §107–118, s12 §38–49

[work/episode-art/series/falcon-return.png](../../work/episode-art/series/falcon-return.png) · `work/episode-art/series/eagle-bargain.png`, `assets/original-v1-asgard.webp`, `assets/atlas2.webp`

Принято с замечанием. Орех в зелёной кожице и горящие стружки видны на 320 px. Орёл развёрнут вправо, сокол влево, вторая лапа орла скрыта пламенем. В s12 лесной орех в корзине, сокол пролетает сквозь огонь. Метки — Локи-сокол, Идунн-орех (видна по g23), Тьяцци, стружки, стена Асгарда.

> Fast low aerial chase above the stone rampart of Asgard, two distinct birds flying toward the viewer. Foreground lower left a small swift peregrine falcon, slate grey pointed wings swept back, pale barred breast bright against dark smoke, clear hooked beak. It has already escaped over the parapet unscathed. VERY IMPORTANT: its yellow feet clutch exactly one small fresh walnut with green outer husk, visibly suspended beneath the pale breast. Behind upper right the huge dark golden eagle Thjazi from ref 3 hurtles into rising orange flames from a heap of kindling and wood shavings on the outer edge of the stone wall. Clear air between birds, strong difference in shape and scale. Golden towers as ref 4 beyond at left, mountains in distance. No humans, baskets, apples, branches in talons, magic effects or other birds.

### 69. `skadi-choice` · feet · g23 §126–132, s12 §64–70

[work/episode-art/series/skadi-choice.png](../../work/episode-art/series/skadi-choice.png) · `assets/faces.webp`, `work/episode-art/series/gifts-judged.png`

Принято с замечанием. Жест указывает именно на освещённую пару из трёх и на 320 px. На дальних ступнях крайние пальцы сливаются в тени. В s12 боги закутались в плащи у ворот. Метки — Скади, занавес, зал асов, выбранные ступни (имя Ньёрда после раскрытия выбора).

> Skadi chooses her husband in the Asgard hall of ref 4. Low angle looking straight across an oak plank floor. Left adult huntress Skadi (ref 3 row 4 col 1, dark braids, fur-lined hood, quiver on back) crouches in profile, delighted by her discovery, looking down and pointing with one extended index finger toward a sunlit pair of feet just beyond her fingertip. To the right a single opaque dark blue wool curtain stretches across the hall, its straight gold embroidered hem stopping just above the ankles of three adult men standing hidden behind it. ONLY three distinct pairs of bare human feet on the floor beneath the curtain, facing forward, six feet total. Warm narrow light picks out the nearest pair, the others in shade. No male faces, bodies, shadows on curtain, footwear or extra figures. A wry restrained narrative illustration.

### 70. `distant-gerd` · gerd · g29 §33–54

[work/episode-art/series/distant-gerd.png](../../work/episode-art/series/distant-gerd.png) · `assets/scene-sword.webp`, `assets/faces3.webp`, `assets/atlas3.webp`

Принято. Свет у засова и дорожка бликов связывают дальнюю фигуру Герд с профилем Фрейра даже на 320 px. Подробности рук у двери читаются в увеличении. Метки — Фрейр, Хлидскьяльв, Герд, дом Гюмира.

> Over the shoulder of seated Freyr looking north from Odin's high seat Hlidskjalf (tall carved knotwork seat of ref 5 row 3 col 1). Foreground left a clear glimpse of Freyr's rapt profile (ref 3 left, long wavy blond hair, clean shaven, deep green cloak with gold trim), one hand resting on the carved arm. Beyond him a continuous impossible vista over a dark blue fjord with misty mountains and pines. Right on the opposite rocky shore stands a beautiful great Nordic timber hall. At its door a small but clearly distinct adult woman Gerd (ref 4 row 4 col 3, long copper hair, flower wreath and soft ivory dress) raises both hands to unlatch the door. Golden light shines FROM HER HANDS, illuminating the air and forming a path of shimmering reflections across the water to his cheek. No visible sun, beams, magic symbols, other people, horses or swords.

### 71. `skirnir-plea` · barri · g29 §72–76

[work/episode-art/series/skirnir-plea.png](../../work/episode-art/series/skirnir-plea.png) · `assets/scene-sword.webp`, `work/episode-art/series/distant-gerd.png`, `assets/faces3.webp`

Принято. По 03 темноволосый Скирнир из sword склонил голову, Герд из №70 улыбается. Жест у сердца, эфес и конь различимы на 320 px. Метки — Герд, Скирнир, меч Фрейра, конь, дом Гюмира.

> Outside Gymir's carved timber doorway beside the fjord from right of ref 4. Medium two shot of Gerd happily agreeing to meet Freyr. Right, adult Gerd, long copper flowing hair with small white flower wreath, ivory gown and golden woven girdle (as at door in ref 4, ref 5 row 4 col 3), smiles brightly at the messenger, one hand over her heart as she gives her answer in the warm open doorway. Left, Skirnir, same dark-haired bearded man in rough brown cloak as right of ref 3, bows his head slightly listening attentively to her. The sword received in ref 3 is now sheathed at his belt, only the ornate golden hilt visible above the leather scabbard. Behind him a saddled pale grey horse waits outside. No Freyr, no drawn blade, no wedding, no other people.

#### Исправление №57 · `gifts-judged`

Встроенный imagegen. Входы — исходный `gifts-judged.png`, `mimir-return.png`, `raven-report.png` из `work/episode-art/series/`. Исходник сверен по SHA-256 и сохранён локально. После проверки оригинала 1536 × 1024 и миниатюры 320 px заменён только этот PNG. Левый глаз Одина открыт, справа для зрителя. Повязка на правом глазу слева от переносицы. Силуэты, положение молота и копья сохранены, мелкое зерно местами стало мягче.

> Surgical local correction to IMAGE 1 ONLY. Reproduce this exact full-bleed painting, 1536x1024, changing only the eyes of the white-bearded elderly man Odin in the black broad-brimmed hat on the right of image 1. Reference images 2 and 3 are ONLY to clarify the CORRECT side of his eye patch. Swap the side of his eyepatch. Paint a clearly OPEN blue-grey human eye looking toward the hammer at x=1360 y=245 on the RIGHT of his nose in the picture (his anatomical LEFT eye, near the viewer). No patch there. Put a small black leather eye patch over his far eye at x=1304 y=258, on the LEFT side of his nose in the picture (his anatomical RIGHT eye), partly occluded by bridge of nose as he is turned. Thin leather strap runs ABOVE the open eye. Keep exactly the same camera angle, facial features, angle of head, hat, expressions, figures, hands, props, details, composition, colors, fine engraved hatching, grain, lighting and edges as in image 1. Do not flip the picture or face. No new objects, text or borders.

#### Исправление №67 · `aging-gods`

Встроенный imagegen. Входы — исходный `aging-gods.png`, `mimir-return.png`, `raven-report.png` из `work/episode-art/series/`. Исходник сверен по SHA-256 и сохранён локально. После проверки оригинала 1536 × 1024 и миниатюры 320 px заменён только этот PNG. Открыт левый глаз, взгляд направлен к Локи. У переносицы слева для зрителя виден край повязки на дальнем правом глазу. Поза, трость и цепь сохранены, фактура слегка смягчилась, губы Одина сомкнуты.

> Surgical local correction to IMAGE 1 ONLY. Reproduce this exact full-bleed painting, 1536x1024, changing only the eyes of the white-bearded elderly man Odin in the black broad-brimmed hat on the right of image 1. Reference images 2 and 3 are ONLY to clarify the CORRECT side of his eye patch. The eye CLOSEST to us, at x=1165 y=303 on screen, MUST be an uncovered natural OPEN blue-grey eye, looking intently down-left toward Loki. This is his anatomical left eye. Remove the black patch from that eye entirely. Move his small black leather eyepatch to his FAR eye, x=1124 y=315 (left of his nose in the picture), nearly hidden by bridge of his nose in this profile, as in image 2. A thin leather strap passes above the open eye under the hat brim. Keep exactly the same camera angle, facial features, angle of head, hat, expressions, figures, hands, props, details, composition, colors, fine engraved hatching, grain, lighting and edges as in image 1. Do not flip the picture or face. No new objects, text or borders.

**Итог цикла 6.** Приняты все 18 сцен №54–71. При сверке с s7 §13 в №57 и №67 скорректирована сторона повязки. В №66 привязка продлена до самого похищения.

**Цикл 7.** Тор, Утгард и великаны.

### 72. `hammer-demand` · thrym · g17 §28–38 s13 §12–18

[work/episode-art/series/hammer-demand.png](../../work/episode-art/series/hammer-demand.png) · `assets/faces.webp`, `assets/atlas2.webp`

Принято. В §32–34 g17 палец Трюма касается земли, оба собеседника смотрят друг на друга. Локи в плаще по §38, у Светланова он остаётся птицей. Метки — Трюм, Локи, соколиный плащ, ошейники, холм в Йотунхейме.

> On a grassy burial mound above the blue jagged mountains of Jotunheim, intimate low angle. At right huge seated giant Thrym, exact shaggy grizzled grey hair and beard, coarse brown fur and face of the startled man on the right in ref 1, now leaning forward in three quarter view, grinning with crooked teeth as he speaks to Loki. His massive hand dominates center, one index finger pointing emphatically straight DOWN to the earth where the hammer lies deeply buried, unseen. A pile of braided leather dog collars beside him. Left, smaller standing Loki in profile looks up with raised brows, black curls and sharp clean shaven face ref 3 top row col 3, wrapped in Freya's grey falcon feather cloak with round gold clasp like ref 4 row 3 col 4, wind ruffling the layered feathers. No hammer visible. Just those two. No wedding attire.

### 73. `bridal-veil` · veil · g17 §80–92 s13 §28–35

[work/episode-art/series/bridal-veil.png](../../work/episode-art/series/bridal-veil.png) · `assets/faces.webp`, `work/episode-art/series/hammer-demand.png`

Принято. Локи держит кромку фаты двумя руками, рыжая борода просвечивает. Венок и наряды продолжают `bride`. Жест Локи взят из постановки 04, в g17 §84–92 помогают богини. Метки — Тор, Локи, фата, венок, Брисингамен, кольца, покои Асгарда.

> Quiet candlelit dressing room of Asgard BEFORE the wedding, medium close side view, just two standing characters, costumes and faces exactly as the two on left of ref 1. Left, immensely broad Thor in ivory bridal gown with golden round medallion and amber drop necklace over chest, flower crown, thick red beard seen through translucent lace. He glares sideways, arms folded in reluctant resignation, heavy gold rings. Right in profile a mischievous Loki, same sharp face and black curls as ref 4 left, now in green attendant's dress and linen kerchief like ref 1, concentrates on lowering and arranging the edge of Thor's lace veil over his beard. Show delicate pinch of fabric between fingers, diagonal cascade of glowing lace. In shadow behind them a chest of gowns and carved timber wall. No table, hammer, feast, guests, or giant.

### 74. `goat-limp` · bone · g19 §13–23 s14 §6–10

[work/episode-art/series/goat-limp.png](../../work/episode-art/series/goat-limp.png) · `assets/faces2.webp`, `assets/atlas.webp`, `assets/scene-fishing.webp`

Принято. В g19 §18–19 до лубка, s14 §9. Под задним копытом остаётся просвет, Тьяльви опустил взгляд, Тор сжал рукоять. Метки — Тор, Тьяльви, белый и серый козлы, Мьёльнир, крестьянский двор.

> Morning in a Norse croft yard. Ground-level close view of a lame goat and guilty boy. Big white shaggy billy goat with sweeping horns in FULL side view facing left, limping, nearest HIND hoof bent at hock lifted clearly a foot off sunlit ground in center with empty space under it, other three hooves planted. Close at right a slim kneeling teenage farm lad Thjalfi (ref 3 row 4 col 3, tousled sandy hair, rusty red scarf, plain flax tunic) looks guiltily down at this lifted hoof, head bowed. Towering behind them powerful Thor (ref 5 in red cape, fur, bracers, fiery red beard) furrows brow looking down at hoof, holding his short handled hammer like ref 1 lowered at side. Second healthy grey goat stands on grass farther left (pair ref 4 row 4 col 5). Timber cottage, morning haze. Exactly two goats, two people. No injury visible, no splint yet.

### 75. `giant-glove` · glove · g19 §53–58 s14 §11–15

[work/episode-art/series/giant-glove.png](../../work/episode-art/series/giant-glove.png) · `work/episode-art/series/goat-limp.png`, `assets/faces.webp`, `assets/sagas.webp`

Принято с замечанием. В g19 §56–57 Локи и Тьяльви падают из рукавицы. Одна нога Локи скрыта одеждой и снегом, пальцы дальней руки Тьяльви сливаются с краем раструба. В s14 §15 только открытие, что хижина была рукавицей. Метки — Скрюмир, Локи, Тьяльви, Тор, рукавица, Мьёльнир, заснеженный лес.

> Dawn in snowy pine woods, cold blues of ref 5 middle right. Monumental giant Skrymir, curious black haired bearded man with icy blue eyes peering down from top left, enormous bare fingers at top gripping toe of ONE colossal stitched russet leather MITTEN upside down, single side thumb, flared open cuff facing down like a cave mouth. Exactly TWO small travellers tumble out together from it into powder snow below the cuff, each a distinct airborne figure arms flung out legs kicking: black curly haired clean shaven adult Loki in dark green and fur (ref 4 row 1 col 3) on left and teenage Thjalfi in flax and red scarf (ref 3 right) on right. At far right red bearded Thor in crimson cloak (ref 3 center) stands safely on snow, back view watching in astonishment hammer lowered. All travellers same human scale. Impressive difference in size. No goats, no houses, no extra people.

### 76. `food-race` · fire · g19 §107–111 s14 §37–40

[work/episode-art/series/food-race.png](../../work/episode-art/series/food-race.png) · `work/episode-art/series/giant-glove.png`, `assets/atlas5.webp`

Принято с замечанием. В g19 §109–111 и s14 §39 у Локи остаются кости, Логи грызёт дерево. Край корыта и щепки видны, на ближней руке Локи различимы три пальца над краем. Рыжебородый справа — Логи, не подписывать его как Тора. Метки — Локи, Логи, корыто, кости, зал Утгарда.

> Eating contest in cavernous timber hall of Utgard, amber hearths and hazy silhouettes of watching giants on benches. Low diagonal view down length of wooden feeding trough on flagstone floor from bottom left to center. Contestants have met nose to nose at its midpoint. Left young sharp clean shaven Loki with wild black curls in dark green and fur like ref 3 falling man on left, astonished holding a stripped bone near lips. Right huge ravenous Logi wild copper hair and flame-like beard (ref 4 row 1 column 2, human in rust wool, no literal fire), biting into last morsel of WOOD gripping a jagged chunk in hands, splinters flying. Trough's entire right half eaten away down to bare stone, sudden jagged bitten edge in center, intact left half full of clean gnawed animal bones. Contrast of two halves and profiles. No plates or table, no Thor, no magical effects.

### 77. `thought-race` · thought · g19 §120–134 s14 §41–46

[work/episode-art/series/thought-race.png](../../work/episode-art/series/thought-race.png) · `work/episode-art/series/goat-limp.png`, `assets/atlas3.webp`, `assets/sagas.webp`

Принято. Хуги обернулся у столба, Тьяльви бежит в пыли, красный шарф сохраняет связь с №74–75. В g19 §134 Хуги уже поворачивает обратно, в s14 §45 сказано только о финише. Метки — Хуги, Тьяльви, ристалище, ворота Утгарда.

> Foot race outside Utgard. Strong diagonal in depth across broad packed earth track against monumental mountain fortress like ref 5 middle right. Right foreground young Hugi, lithe teenage boy with long copper hair loose and green sleeveless wool tunic like ref 4 row 2 column 2, already at carved finish post. Calmly turned to face LEFT, smiling, beginning to step back toward rival. Farther away on left teenage Thjalfi (exact sandy hair, bright red scarf streaming behind and flax tunic of ref 3 boy) strains in full sprint RIGHT toward him, one knee high and rear leg stretched behind, foot kicking up dust, arms pumping. Show both full figures in separate silhouettes against the gold dust. Distant giant onlookers behind low fence, windswept upland field, cool mountain haze and patches of snow. No flags, letters, modern sportswear or goats.

### 78. `sea-horn` · drink · g19 §141–151 s14 §50–57

[work/episode-art/series/sea-horn.png](../../work/episode-art/series/sea-horn.png) · `work/episode-art/series/goat-limp.png`, `assets/faces2.webp`, `work/episode-art/series/food-race.png`

Принято. Пальцы обхватывают рог, над напитком видна внутренняя полоска серебра, кончик выходит из кадра справа внизу. В g19 §147 в роге мёд, в s14 §53 вода. Метки — Тор, Утгарда-Локи, рог, трон, зал Утгарда.

> At a timber table in the giant hall from ref 5, elevated intimate three quarter view, looking down just enough to see the liquid. Left foreground powerfully built red haired bearded Thor in fur, scarlet cape and dark blue tunic as in ref 3 peers down incredulously, eyes wide, at ONE enormously long ornate ox drinking horn held with both hands. The silver mounted wide open oval mouth faces UP revealing rippling amber mead one finger breadth below silver rim. Rich interlace carving along tapered section sweeping down and right over edge of table and disappearing out of view. Right behind him amused giant king Utgard-Loki (ref 4 bottom row col 2, pointed dark beard, spiked gold crown, knowing smile and green mantle) watches from throne. Distant giant onlookers in soft shadow. No other vessels, hammer, horned headgear, lettering, runes, or magic.

### 79. `cat-paw` · cat · g19 §153–161 s14 §58–60

[work/episode-art/series/cat-paw.png](../../work/episode-art/series/cat-paw.png) · `work/episode-art/series/sea-horn.png`, `work/episode-art/series/goat-limp.png`

Принято с замечанием. В g19 §159 и s14 §59 видны три опоры и поднятая передняя лапа. Обе кисти упираются в шерсть, разворот запястий условный, от поднятой лапы вниз идёт тонкий блик. Метки — Тор, кошка, Утгарда-Локи слева, очаг, зал Утгарда.

> Floor-level wide shot on the stone floor by the hearth in same giant hall as ref 3. A single ENORMOUS silver grey domestic cat as tall as a man seen entirely in side view, head at left tail sweeping up at right. Cat's back arched like a bridge, belly lifted very high. Crucial: show ALL FOUR PAWS distinctly separated, BOTH back paws and far front paw firmly on lit floor, ONLY the near front paw bent and dangling slightly ABOVE the ground with a small stripe of golden light underneath. Under arch stands red bearded Thor from refs 3 and 4, face strained teeth clenched on tiptoe pushing UP with BOTH palms against cat's belly, red cloak trailing. Small distant amused crowned king ref 3 watches. Dramatic effort against serene cat. No hammer, goats, table, horn, serpent, magic or extra paws.

### 80. `old-age` · old · g19 §165–170 s14 §65–70

[work/episode-art/series/old-age.png](../../work/episode-art/series/old-age.png) · `work/episode-art/series/cat-paw.png`, `assets/faces4.webp`, `work/episode-art/series/sea-horn.png`

Принято. Колено касается пола, вторая стопа держит вес. Ближняя кисть Элли на плече, дальняя за бородой Тора. В g19 §169 захват плеч, в s14 §67 подножка. Метки — Тор, Элли, очаг, зал Утгарда.

> Wrestling in same firelit hall as references 3 and 5, intimate full body side view emphasizing the ONE KNEE on flagstones. Right, emaciated ancient nurse Elli (ref 4 row 2 column 4, deeply wrinkled, sparse white hair in bun, faded grey wool dress and shawl, no cane) stands immovable bending forward with BOTH bony hands firmly gripping the red bearded Thor's shoulders, effortlessly pressing him down. Left, mighty Thor same appearance and attire as ref 3 facing her, straining to resist with gritted teeth, hands pushing against her upper arms, one knee has just hit the floor and other boot firmly planted with knee raised. Red cloak streams out behind him to left. Tense hushed audience of giants in deep shadow far behind. No cat, horn, weapon, speech, magic or injury.

### 81. `horse-race` · race · s15 §6–13

[work/episode-art/series/horse-race.png](../../work/episode-art/series/horse-race.png) · `assets/original-v1-sleipnir.webp`, `assets/original-v1-gullfaxi.webp`, `assets/scene-duel.webp`

Принято после двух правок. У Слейпнира четыре передних и четыре задних копыта, у Гульфакси четыре. Вороной конь по §10, золотая грива по 04. Грунгнир почти достал до плаща Одина, его собственная ступня теряется на тёмном боку коня. Метки — Один, Грунгнир, Слейпнир, Гульфакси, узда, крылатый шлем, ворота Асгарда.

> Spectacular side-on airborne horse race above a sea of clouds toward golden gates of Asgard at far right. TWO full horses galloping to the RIGHT in distinct silhouettes, all hooves visible against pale sky. Leading at right larger and closer: grey Sleipnir EXACTLY EIGHT LEGS as ref 3, FOUR separate front legs reaching forward, FOUR separate hind legs stretching behind. Count eight distinct hooves. Ornate bridle, Odin rides him, elderly white beard, one black eyepatch, winged golden helmet with feather wings, deep blue cloak. Behind at left slightly higher is a normal FOUR-legged BLACK stallion Gullfaxi with flowing bright GOLD mane and tail as in ref 4 but ebony coat per story. His nose almost reaches Sleipnir's tail. On him unarmed giant Hrungnir, huge rugged stone skinned bearded man from right of ref 5, grimly leaning forward gripping reins. Mountains far below. No horse wings, weapons, other riders, shields or lightning.

Повторная правка с общими входами и первым вариантом №81.

> Edit the horse race in reference 3. Remove the THREE EXTRANEOUS small legs in the center directly underneath Odin's boot, replacing them with clouds. This must leave open sky between the group of FOUR extended grey hind legs on the left and the FOUR extended grey front legs on the right, with absolutely no hooves or legs under the horse's belly. Fix the black horse's far hind hoof so it has a normal dark hoof. Preserve the two horses, faces, gates, composition, colors, etched texture and all other details of reference 3.

Вторая правка с общими входами и результатом первой.

> Only edit the third picture, the horse race. Erase ONE extra front leg of the grey horse: the bottommost leftmost of the FIVE front legs, whose hoof is at x=1202 y=855, pointing downward and right, directly beneath Odin's boot. Replace this leg with sky. Keep remaining FOUR front hooves at x=1270, 1370, 1435 and 1490, keep all four hind legs. No other changes.

### 82. `stone-leg` · magni · s15 §38–48

[work/episode-art/series/stone-leg.png](../../work/episode-art/series/stone-leg.png) · `assets/scene-duel.webp`, `assets/faces3.webp`, `work/episode-art/series/goat-limp.png`

Принято. В §47–48 видны обе кисти под ногой, просвет над шеей и открытые глаза Тора. Лицо Магни юное по §40–43. Остальных асов поимённо не выделять. Метки — Магни, Тор, каменная нога Грунгнира, кремень на лбу, место поединка.

> Aftermath of the mountain duel in ref 3, intimate ground level view. Across bottom foreground powerful Thor (ref 5 red hair, beard, blue tunic, red cape) lies on back head at left on moss, opening his eyes breathing again, a small dark triangular flint splinter embedded high in forehead, no blood. Over him bends his son Magni: exceptionally strong broad shoulders like ref 4 row 2 col 2 but very young, boyish round CLEAN SHAVEN face, big dark blue eyes, tousled ginger hair, short sleeved belted wool tunic. Smiling with ease he scoops up with both hands one tremendous heavy grey granite leg of the fallen stone giant, lifting its colossal knee clear of his father's throat, visible space between. Stone leg extends across image, huge stone foot to left and thigh leading off right to fallen giant out of frame. Emphasize weight through contrasting scale and cracked stone texture. Distant gods watch stunned in warm mountain haze. No wounds, gore, floating weapon or severed limb.

### 83. `groa-spell` · groa · s15 §54–58

[work/episode-art/series/groa-spell.png](../../work/episode-art/series/groa-spell.png) · `work/episode-art/series/stone-leg.png`, `assets/atlas5.webp`

Принято. В §56–58 пальцы Гроа замерли над выступившим изо лба кремнем. Взгляды встречаются, на щеке блестит слеза. Метки — Гроа, Тор, осколок кремня, ложе Тора.

> Quiet close two-shot at Thor's carved timber bedside. Lower left Thor reclines on a cream linen pillow, same thick red beard and hair, blue tunic and small triangular dark grey flint shard sticking out of forehead at hairline as ref 3. Looks up speaking gratefully. Right, beautiful mature sorceress Groa (ref 4 row 4 column 5, wavy auburn hair, deep blue green embroidered gown) leans over him, surprised joyful smile with distinct shining tears rolling down cheeks at good news, eyes meeting his. Her delicate fingers have stopped an inch ABOVE the shard mid-spell, separated by clear dark gap, other hand over her heart. Side light from candle catching tears and edge of flint. No other figures, no blood, wand, magic glow, extra stones or outdoor scene.

### 84. `grid-loan` · grid · s16 §34–40

[work/episode-art/series/grid-loan.png](../../work/episode-art/series/grid-loan.png) · `assets/atlas4.webp`, `assets/atlas7.webp`, `work/episode-art/series/goat-limp.png`

Принято. В §40 руки держат одну клюку на разной высоте, обе пустые рукавицы хорошо различимы на тёмно-зелёной ткани. Метки — Грид, Тор, клюка, железные рукавицы, дом Грид, морской берег.

> At sunrise on threshold of a carved timber doorway overlooking a cold rocky sea. On left wise tall giantess Grid (ref 3 bottom row column 3: long thick dark braid, green wool gown and fur collar) looking concerned hands her old iron walking crook (ref 4 bottom right, simple curled hook at top) and a pair of well worn iron gauntlets to Thor. Distinct simple handoff: her one hand grips upper shaft, his hand closes lower on same staff, both empty metal gauntlets draped across her other forearm, articulated fingers hanging down against green dress. Right, Thor in profile, red beard, fur trimmed red cape and blue tunic as ref 5, grateful, ready to travel. NO belt of strength, hammer, goats, other people, weapons, jewels on staff or magic. Close medium shot, focus on the borrowed objects.

### 85. `rising-river` · ford · s16 §41–43

[work/episode-art/series/rising-river.png](../../work/episode-art/series/rising-river.png) · `work/episode-art/series/grid-loan.png`, `assets/scene-fishing.webp`

Принято. В §41 Тор держит клюку по диагонали, пальцы обеих рукавиц охватывают стержень. Великанша опирается на противоположные берега и гонит волну. Метки — Тор, старшая дочь Гейрода, клюка и рукавицы Грид, горная река.

> Water level in a raging mountain river, slate blue foam and amber spray like ref 4. In LEFT foreground, red bearded Thor in soaked red cloak and dark blue tunic from ref 3 struggles chest deep against breaking waves, profile looking upstream to right. BOTH hands now WEARING the old iron gauntlets from ref 3 grip the same iron walking crook diagonally braced against current (curled hook near shoulder high at left, lower end disappearing into whitewater at right). Face above foam. In distance at upper right a single colossal wild haired giantess in a rough brown belted long dress straddles gorge, one foot on each bank, leaning down sweeping a great surge of water at him with her hands. Dark pines, sheer crags, high mountain sunlight. No boats, hammer, belt of strength, goats, serpents or other people.

### 86. `iron-throw` · metal · s16 §54–57

[work/episode-art/series/iron-throw.png](../../work/episode-art/series/iron-throw.png) · `work/episode-art/series/rising-river.png`, `assets/atlas3.webp`, `work/episode-art/series/grid-loan.png`

Принято с замечанием. В §54–55 Тор уже поднял железо над головой, рукавица охватывает раскалённый кусок. Щипцы Гейрода пусты, их шарнир не прорисован. Метки — Тор, Гейрод, железо, рукавицы, щипцы, колонна, очаг, зал Гейрода.

> Inside Geirrod's cavernous dim stone great hall lit by hearth fire. Dynamic low angle. Left foreground fiery red-bearded Thor in blue tunic red cape and iron gloves just as in ref 3 has caught a single white-hot lump of iron in midair and holds it above his head in center, visibly gripped by articulated iron gauntlet fingers curling around its glowing edges. Sparks falling and reflected molten orange light on his fierce face. Right in middle distance enormous dark bearded Geirrod (ref 4 row 4 column 1) recoils by hearth clutching long empty open blacksmith tongs, staring at the catch, face glowing red in firelight. One solid intact tall stone column behind, no damage yet. Just two people. No hammer, belt, weapons, anvil, staff or casualties.

### 87. `ox-bait` · bait-ox · g32 §76–79 s17 §14–18

[work/episode-art/series/ox-bait.png](../../work/episode-art/series/ox-bait.png) · `assets/scene-fishing.webp`, `assets/faces2.webp`, `work/episode-art/series/goat-limp.png`

Принято. В g32 §76–79 голова в суме, Тор придерживает рог и берётся за кольцо. Рог на фоне моря, крюк на фоне туники. В s17 §16–18 приманка подготовлена до отплытия. Метки — Тор, Хюмир, бычья голова, крюк, леса, лодка, море.

> Earlier moment of ref 3 sea fishing story aboard same small wooden rowboat in choppy blue sea. Intimate over shoulder angle past terrified old giant Hymir (ref 3 hooded fisherman and ref 4 row 4 column 5 frosty grey beard), his startled profile at left edge looking down. On right red bearded Thor in fur and red cape with leather bracers as ref 5, bare hands, bends over his huge fishing tackle. He steadies a brown ox head by its single visible sweeping horn and fits a large iron fishing hook at the muzzle, thick rope tied through the eye of hook. Show horn, hook ring and rope clearly silhouetted against sea. Ox head resting partially in canvas sack hiding the neck, no blood or gore. Stormy golden horizon. No serpent yet, no iron gloves, hammer or catch.

### 88. `cup-test` · cup · s20 §25–31 g32 §119–129

[work/episode-art/series/cup-test.png](../../work/episode-art/series/cup-test.png) · `work/episode-art/series/ox-bait.png`, `assets/faces2.webp`, `assets/atlas7.webp`

Принято с замечанием. В s20 §29–30 осколки разлетаются у лба, видны ножка и основание кубка, у вытянутой руки Тора видны четыре пальца. Позади Тора мать Гимира. В g32 §119–128 подсказывает жена Хюмира, Тор бьёт кубком в упор. Метки — Тор, Гимир, его мать только в s20, хрустальный кубок, котёл, зал Гимира.

> Dramatic crystal goblet test in a firelit rough granite cavern hall. Left, powerful red bearded Thor in blue tunic fur and red cloak from ref 3 has just thrown a single crystal goblet across the wooden table, empty outstretched hand in follow through. Right huge seated Hymir from ref 3 without hood, shaggy grey hair, long frosted white beard (ref 4 row 4 col 5), eyes squeezed shut as the transparent goblet shatters against his invulnerable bare forehead. Catch precise instant of contact: identifiable glass stem and base, bowl bursting into many glittering crystal shards cascading over table, warm firelight on sharp bright edges. Behind Thor a kindly elderly silver haired woman in linen headscarf, Hymir's mother, smiles knowingly. A dark huge cauldron ref 5 row 2 col 4 in background. Just three figures. No wounds, blood, hammer, modern glassware, other cups or lettering.

### 89. `cauldron-lift` · lift · g32 §133–139 s20 §34–38

[work/episode-art/series/cauldron-lift.png](../../work/episode-art/series/cauldron-lift.png) · `work/episode-art/series/cup-test.png`, `assets/atlas7.webp`, `assets/faces.webp`

Принято после исправления подошв. В g32 §134–138 у Тора видны только сапоги, Тюр оглядывается, кисти закрыты плащом. В s20 §37 котёл на плечах. Метки — Тор у нижней кромки котла, Тюр, котёл с кольцами, двор Хюмира.

> Low ground level rear view from a dark giant doorway looking out into a bright cold rocky seaside courtyard. Main subject at center left: the ENORMOUS black iron cauldron from ref 3 and ref 4 row 2 column 4, now UPSIDE DOWN like a closed rounded dome taller than a man. Heavy riveted lip just above ground with two metal rings swinging down. Crucial visual joke: Thor is entirely concealed inside it except for exactly TWO booted HEELS taking a long stride away from us under the rim, one sole lifted facing viewer. No torso, arms or head visible under pot. At right beside it hurries Tyr glancing anxiously back over shoulder (ref 5 row 2 column 2, swept back dark hair, short dark beard, green travelling cloak with paired gold clasps hiding hands), sole visible man's face. Dust from footsteps. No other people, cart, visible Thor face, flames, legs on cauldron or steam.

Правка с общими входами и первым вариантом №89.

> Edit only the two visible boot soles in reference 3, at bottom center and lower right. Remove the modern rubber hiking tread patterns and block heels entirely, replace with flat smooth worn brown leather soles of handmade Viking shoes, stitched edges, no grooves or patterns. Preserve all else including walking pose, boot uppers, upside down iron pot with brass rings, cloaked man and landscape, direction of light, painterly engraved details.

### 90. `dawn-stone` · sun · s18 §58–66

[work/episode-art/series/dawn-stone.png](../../work/episode-art/series/dawn-stone.png) · `assets/original-v1-alvis.webp`, `work/episode-art/series/goat-limp.png`, `assets/atlas.webp`

Принято. В §64–65 палец и борода Альвиса окаменели, Тор смотрит на восток. Руки с посохом и указующим пальцем поменялись сторонами относительно промпта, в тексте сторона не задана. Метки — Альвис, Тор, посох, звёзды, солнце, Бифрест, Асгард.

> Dawn at the mountain edge of Asgard by the top of Bifrost. On left foreground elderly short dwarf scholar Alvis like ref 3 (long wavy white beard, white cloak with intricate gold border, walking staff in left hand). Frozen mid-sentence gazing upward, right index finger clearly pointing at last few fading stars in pale blue sky, still counting. FIRST narrow golden ray of sunrise from far RIGHT has petrified him, raised finger, beard, face and folds of robes visibly carved solid rough grey granite with delicate fissures and chips, a lifelike stone statue with no pedestal. Right behind him much taller living Thor in red cape, blue tunic, red hair and beard from ref 4, looking east toward the rising sun with a small knowing smile. A faint arch of rainbow bridge ref 5 row 4 col 1 descends from rocks into mist far below. Strong contrast warm living man vs cool grey stone. No other people, goats, hammer, constellations drawn with lines or magical glow.

**Итог цикла 7.** Приняты все 19 сцен №72–90. Проверены четыре пары ног Слейпнира в №81 и опора ног Тора в №89. Замечания по рукам и мелким деталям в №75, 76, 79, 86 и 88.

**Цикл 8.** Дети Локи, Бальдр и наказание.

### 91. `serpent-cast` · deep · g16 §24–26 s8 §20

[work/episode-art/series/serpent-cast.png](../../work/episode-art/series/serpent-cast.png) · `assets/faces.webp` [1,1], `assets/original-v1-jormungandr.webp`, `assets/original-v1-midgard.webp`

Принято. По g16 §24–25. Вопреки промпту повязка на правом глазу героя, как в №51. Профиль Одина с повязкой и опущенная кисть отделены от волн. На 320 px петли уходят к закату, голова мала, кольцо ещё не замкнулось. В s8 §20 описан и последующий рост змеи. Метки — Один, Ёрмунганд, море Мидгарда.

> Odin has released the young world serpent on Midgard's rocky ocean shore. Still figure at left viewed from behind in partial profile, looking right after it, arms at rest. Reference 3 only top left portrait for Odin, long snowy white beard and hair, dark wide brim hat with gold woven band, patch over his own left eye, fur mantle and dark blue cloak. Beyond him one sea snake swimming away from shore, long sinuous grey scaled back breaking through waves in successive loops getting smaller towards horizon, small head farthest away heading right, mouth shut. Ref 4 for scales and dorsal ridge only, still young, no closed ring. Ref 5 coast without houses. Gray heaving ocean and one low amber slit of sunlight. No other figures, no boats or weapons.

### 92. `hel-realm` · hel · s8 §13–19 g16 §27–39

[work/episode-art/series/hel-realm.png](../../work/episode-art/series/hel-realm.png) · `assets/faces.webp` [2,5], `assets/original-v1-helheim.webp`

Принято. Показано прибытие в царство (s8 §19, g16 §38). Подбородок приподнят как в портрете, кивок при согласии остался за кадром. Костяная половина справа для зрителя, ворота и вереница теней различимы на 320 px. Метки — Хель, умершие, ворота, Хельхейм.

> Young Hel arrives to rule Helheim. Medium close view. Left of center at the threshold she faces the viewer with head slightly bowed in acceptance, calm half smile, long loose black hair, high necked heavy charcoal wool cloak fastened with a small bronze brooch. Follow only portrait row 2 column 5 of ref 3. Her single young face divided precisely down its midline: viewer LEFT living pale cheek and green eye in dim amber light, viewer RIGHT ivory skull cheek with dark orbit in cool reflected frost light. Sublime and restrained, no gore. Behind her right shoulder a line of silent hooded human shades approaches through open monumental carved gates of reference 4, frosty mist on the ground, subterranean dusk. No crowns, no weapons, no Odin.

### 93. `wolf-chains` · iron · g16 §61–70 s8 §31–37

[work/episode-art/series/wolf-chains.png](../../work/episode-art/series/wolf-chains.png) · `assets/original-v1-fenrir.webp`, `assets/faces.webp` [2,2], `assets/atlas7.webp` [1,4]

Принято. Момент g16 §70. Разлетающиеся осколки и просвет в цепи заметны на 320 px. Обе кисти Тюра целы. В s8 §36 Дромми надета на шею, здесь по 04 цепь проходит по груди. Метки — Фенрир, Тюр, Дроми, асы, двор Асгарда.

> The mighty grey wolf Fenrir of reference 3 snaps Dromi the second iron chain in the courtyard of Asgard. Low viewpoint. Huge dark grey wolf with amber eyes and raised hackles dominates center-left, snarling as he twists up, forepaws digging into the stone. One massive chain of thick oval iron links around his chest bursts apart across his breast, obvious gap and jagged broken ends flying out, small shards airborne, see reference 5 only first row fourth column. At right Tyr, much smaller, recoils in alarm with both hands still intact, eyes fixed on wolf. Reference 4 only second row second column for Tyr, dark tied back hair, short dark beard, brown wool cloak clasped with a pair of bronze roundels. Distant anonymous figures retreat under carved gables. Low evening light. No ribbons, ropes, blood, swords or wounds.

### 94. `thin-ribbon` · ribbon · s8 §40–44 g16 §74–84

[work/episode-art/series/thin-ribbon.png](../../work/episode-art/series/thin-ribbon.png) · `assets/original-v1-dwarves.webp`, `assets/original-v1-gleipnir.webp`, `assets/original-v1-skirnir.webp`

Принято. Взгляды сходятся на ленте, оба мастера держат её кончиками пальцев. На 320 px просвет над открытым ящиком отделяет Глейпнир от стола. Ящик взят из g16 §84. Метки — гномы, Скирнир, Глейпнир, деревянный ящик, кузница Свартальвхейма.

> Dwarves present the finished magic fetter Gleipnir to Skirnir inside the underground forge of Svartalfheim. An intimate view across a low workbench. Left, a stocky ginger bearded smith in leather apron, right, older grey bearded smith in hood (ref 3). Each carefully pinches one end of the SAME narrow, nearly transparent golden silk ribbon between thumb and forefinger. It spans the center of the image with a gentle sag and one airy twist against dark background, like ref 4 with fine interlace, no writing. Between them further back, Skirnir the youthful clean shaven wavy blond messenger in green cloak and round clasp of reference 5 leans in, gaze lowered towards the marvel. Small open wooden box below. Warm indirect forge glow, dark cave. No metal chain, no weapons, no animals.

### 95. `tyr-pledge` · binding · g16 §108–116 s8 §50–55

[work/episode-art/series/tyr-pledge.png](../../work/episode-art/series/tyr-pledge.png) · `work/episode-art/series/wolf-chains.png`, `work/episode-art/series/thin-ribbon.png`

Принято. По g16 §113 и s8 §52 перед сжатием челюстей. На 320 px различимы встречные взгляды и правая кисть Тюра между клыками. Лента ещё свободна, в старой `binding` она натянута. Метки — Тюр, Фенрир, Глейпнир, скалистый берег острова.

> Tyr's pledge to Fenrir before the binding. Close eye-level double profile on a rocky pine island at dusk. Left is Tyr, facing right, his own RIGHT shoulder nearest viewer, dark beard, hair in low knot and paired bronze clasps as in ref 3. At right huge reclining grey wolf Fenrir of ref 3, facing left, amber eye intent on his friend. The central gesture: Tyr extends his bare right forearm horizontally from left to right and places his whole relaxed right hand palm down inside the open jaws of the trusting wolf. Show the intact hand clearly silhouetted against the dark space BETWEEN upper and lower fangs, fingers together, wrist still outside. Quiet, solemn eye contact, no aggression, no injury, no blood. A delicate loose pale gold ribbon like ref 4 draped in soft focus across a distant rock by the lake. No chains or other figures.

### 96. `frigg-oaths` · vows · g33 §26–30 s19 §11–13

[work/episode-art/series/frigg-oaths.png](../../work/episode-art/series/frigg-oaths.png) · `assets/faces.webp` [1,5]

Принято. По g33 §28. Виден контакт ладони с корой. На 320 px огонь и вода различимы за спиной Фригг, камень на первом плане. Метки — Фригг, дуб, камень, ручей, огонь, роща.

> Frigg asks the whole world to swear never to harm her son. Alone in an ancient Nordic oak grove. Reference 3 use ONLY first row fifth column for Frigg, dignified mature woman, fair braid beneath a light linen veil with woven border and narrow gold headband, deep blue mantle fastened with twin round brooches. Three quarter length at center left, her intent face turned towards a giant oak trunk at right, lips softly parted in solemn appeal, one open palm pressed flat to the rough bark at eye level. Natural fingers. In foreground a huge weathered stone at her feet, a silver stream flowing around it. Small vivid open flame of a campfire farther back at left on the riverbank. Gold shafts through leaves, cool deep forest. No other figures, no mistletoe, no faces in tree or elements.

### 97. `mistletoe-secret` · mistletoe · g33 §37–45 s19 §18–25

[work/episode-art/series/mistletoe-secret.png](../../work/episode-art/series/mistletoe-secret.png) · `work/episode-art/series/frigg-oaths.png`, `assets/faces.webp` [1,3]

Принято. Странница в покоях Фригг по s19 §19–24. В g33 §39–45 незнакомка смотрит на игры. На 320 px Фригг доверчиво отворачивается, собеседница следит за ней. Омелы в кадре нет. Метки — Фригг, Локи в облике старухи, платок, покои Фригг.

> The secret of mistletoe. Close two-woman conversation in Frigg's private chamber in Asgard. At right foreground Frigg from reference 3, identical light bordered veil, gold circlet, fair braid and blue cloak. She smiles trustingly, eyes turned aside to the right toward a narrow window as she speaks. At left an elderly poor female traveler leans in listening intently, her sharp eyes fixed on Frigg's face from under a coarse faded brown headscarf, a tiny crooked smile of concealed delight. She is Loki in perfect disguise as an old woman, echo only the arched brow and angular chin from reference 4 first row third column. Distinct faces, a sliver of shadow between their profiles. Warm light on faces, dim carved wood wall and wool tapestry. No men, no plants or branches, no mistletoe, no magic.

### 98. `blind-shot` · death · g33 §55–69 s19 §26–30

[work/episode-art/series/blind-shot.png](../../work/episode-art/series/blind-shot.png) · `assets/faces2.webp` [3,1], `assets/faces.webp` [1,3] и [2,4], `assets/atlas3.webp` [3,2]

Принято. Бросок по g33 §61 до попадания. Дротик с двумя листьями отделён от пальцев, на 320 px читается направление к Бальдру. Кисть Бальдра близко к правому краю. В s19 §29–30 Ход стреляет из лука. Метки — Хёд, повязка, Локи, Бальдр, омеловый дротик, зрители, поле игр.

> On the games field in Asgard, the instant blind Hodr throws the small mistletoe dart towards Baldr, still in flight before impact. Strong left to right storytelling. Left foreground, side view of fair long haired young man Hodr with wide ivory cloth blindfold completely covering both eyes (ref 3 row 3 col 1), in dark wool, throwing arm extending to right with fingers just opening. Just behind him at far left, slim black curly haired clean shaven Loki in green with sharp sly expression (ref 4 row 1 col 3) whispers close to his ear, guiding hand on Hodr's shoulder. Beyond the fingertips, a small pointed green twig dart flying horizontally right with two oval leaves and white berries at the trailing end, ref 5 row 3 col 2. Aligned perfectly towards a smiling young man Baldr standing at right middle distance facing them in sunlight, golden curls, clean shaven, white fur mantle, ref 4 row 2 col 4. Distant onlookers on edge of meadow. No bow, arrow, metal, wound or blood.

### 99. `bridge-ride` · ride · g33 §90–98 s19 §44–47

[work/episode-art/series/bridge-ride.png](../../work/episode-art/series/bridge-ride.png) · `assets/faces2.webp` [3,4], `assets/original-v1-sleipnir.webp`, `assets/original-v1-modgud.webp`

Принято. У первого варианта девять копыт, после правки различимы четыре передние и четыре задние ноги. На 320 px читаются наклон всадника и встречный взгляд стражницы. Кончик хвоста у края. Метки — Хермод, Слейпнир, Модгуд, узда, копьё, щит, золотой мост, река Гьёлль.

> At the far end of the golden bridge over the river Gjoll in the black starless underworld, Modgud halts Hermod riding Sleipnir. Side view. Keep horse EXACTLY in profile facing LEFT as reference 4, entire silver-grey body and all EIGHT distinct legs and eight hooves in frame, four forelegs and four hindlegs spaced and staggered in walking motion as in ref 4. Dark flowing mane and ornamental bridle. At right seated on this horse, Hermod (ref 3 row 3 col 4, youthful fair curly hair, clean shaven, dark hood with gold edging) holds reins and leans forward to answer. At left across the path stands tall pale fair-haired woman Modgud in armour and russet cloak of ref 5 with upright spear and round shield, looking up at him. Golden paving shines and reflects beneath hooves. Carved parapet, cold blue black river and mist behind, dark rock walls. No daylight or sun. Two people, one horse.

Повторная правка imagegen по первому результату

> Edit the supplied painting in place, keep its 1536x1024 landscape dimensions, exact framing, faces, gestures and style. Remove only the single extra leg at horizontal coordinate 63 percent of the picture, the FIFTH hoof counted from the left (x=965 y=835) and its whole leg from belly down. Restore dark water, railing and gold floor behind that leg. This leaves an open gap under the middle of the belly between the first four front legs and last four hind legs. Four front hooves plus four back hooves, eight hooves in total. Preserve every other detail.

### 100. `hel-condition` · condition · g33 §107–114 s19 §50–55

[work/episode-art/series/hel-condition.png](../../work/episode-art/series/hel-condition.png) · `work/episode-art/series/hel-realm.png`, `work/episode-art/series/bridge-ride.png`

Принято. По g33 §110–113. Поднятая ладонь отделена от лица Хель, на 320 px видны её костяная половина справа и поза просителя. Вершина трона вне кадра. Бальдр не показан. Метки — Хель, Хермод, трон, жаровня, зал Хель.

> Hel sets the condition for Baldr's return. Dramatic low viewpoint from the stone steps beside kneeling Hermod. Left foreground, young messenger Hermod seen from behind in three quarter lost profile, on his knees looking up, dark hood with gold edging and fur cloak like the rider in ref 4. No horse. Center right, formidable tall Queen Hel of ref 3 seated upright on a monumental high carved stone throne. Her single face nearly frontal with black hair swept away, viewer LEFT half living pale with emerald eye, viewer RIGHT half ivory skull and dark socket, precisely as in ref 3. She looks down sternly at him and raises one open palm to interrupt his gratitude. Dim cool subterranean hall, amber brazier light from side, ranks of shadowy pillars fading into mist. Exactly these two figures, no crown, no weapons or gifts.

### 101. `dry-eyes` · tears · g33 §119–129 s19 §58–61

[work/episode-art/series/dry-eyes.png](../../work/episode-art/series/dry-eyes.png) · `assets/faces4.webp` [2,5]

Принято. После правки взгляд направлен к посланцам, усмешка и сухие щёки видны на фоне мокрой скалы. На 320 px чётко читается разница в росте. Подмена не раскрыта. Метки — Тёкк, посланцы, серьга, горная пещера.

> Thokk refuses to weep for Baldr. View from a wet rocky mountain ledge at dusk looking into a cavern. Dominant at right, a huge elderly giantess seated just inside the dark cave, three quarter close view, chin raised in a dismissive smirk and utterly DRY eyes and cheeks, narrowed gaze down towards two much smaller halted Norse messengers at lower left in simple travel cloaks seen from behind. Match ONLY ref 3 second row fifth portrait: rough dark hood casting a shadow over the eyes, single gold hoop earring, sharp cheekbones, thin crooked smile, weathered face. Clear silver rivulets rushing down the stone and dripping from the rim of the cave near her, separated from her face. Cool wet rock gleams against dry coarse wool. Narrow glimpse of amber evening sky on left. No tears on the giantess, no other people, no magic.

Повторная правка imagegen по предыдущему результату

> Keep the whole painting identical except for turning the giantess's head. Have the giantess turn her face to the LEFT with chin lowered looking DOWN LEFT directly at the two small messengers below. Three-quarter profile facing LEFT. Keep her dry eyes, elderly features, crooked smirk, visible gold earring and dark hood. Preserve the angle, clothing, arms, dripping rocks, other figures, light and composition unchanged. Landscape 1536x1024.

### 102. `feast-quarrel` · insults · g40 §13–19 s21 §10–26

[work/episode-art/series/feast-quarrel.png](../../work/episode-art/series/feast-quarrel.png) · `work/episode-art/series/blind-shot.png`, `assets/faces.webp` [1,2], `assets/original-v1-mjolnir.webp`

Принято. Момент s21 §24–25, g40 §17–18. После правки на поднятой кисти Локи видны четыре пальца, пятый скрыт ракурсом. Фактура мягче, чем у №98. Молот у верхней кромки, на 320 px над ним есть просвет. Гостей поимённо не определять. Метки — Локи, Тор, Мьёльнир, гости, чаши, чертог Эгира.

> Thor interrupts Loki's insults at Aegir's feast. Diagonal view down a long laden banquet table in the carved timber hall. At left foreground in sharp profile, Loki seated, lean black tousled curls, green tunic and short dark fur cape as leftmost man in ref 3, former smirk fading as he turns towards the door. Across the table at right in the open doorway, towering red-haired, full red-bearded Thor in dark tunic and red cloak, ref 4 first row second column. Thor glares at Loki shouting with arm raised, gripping the short handle of ONE compact rectangular iron hammer with gold knotwork matching ref 5, held high above all heads clearly silhouetted against the doorway with space above it. Between them seated guests freeze with cups halfway to lips. Candlelight and dark blue evening outside. No bridal costume, no blows or lightning.

Повторная правка imagegen по предыдущему результату

> Edit only the small raised hand of the black-haired man at left, just above the gold cup near pixel x=560 y=660. The hand is missing fingers. Make it a natural anatomically correct adult left hand with four distinct gently curled long fingers and a thumb. Keep wrist, gesture, all other people, table and objects and full original framing unchanged. Keep 1536x1024.

### 103. `net-fire` · ashes · g40 §29–46

[work/episode-art/series/net-fire.png](../../work/episode-art/series/net-fire.png) · `work/episode-art/series/feast-quarrel.png`, `assets/atlas4.webp` [2,3]

Принято. Только g40 §33–34. Край сети ещё в руке Локи, нижняя часть в пламени. Узор ячеек различим на 320 px, преследователи мелкие. Метки — Локи, сеть из крапивной пряжи, очаг, асы в проёме, Франанг, горный дом.

> Loki casts the first fishing net into his hearth just as pursuers approach his mountain house. Low close view from the fire. At right, the slim angular man with tousled black curls and green tunic from far left of ref 3, alone, twisting abruptly to look back towards the open doorway at left while releasing a light hand-knotted nettle yarn fishing net into flames. Show a large curving sheet of dark, clearly spaced square mesh suspended between his open hand and the glowing bed of coals across the lower center, its bottom edge just catching alight. The net is the focus. In cold daylight through the door, tiny distant figures climbing the slope towards the hut, mist and a glimpse of a tall waterfall (ref 4 row 2 column 3 for landscape only). Rough beams, flagstone floor. No fish, no transformation, no other people indoors.

### 104. `ran-net` · net · s21 §31

[work/episode-art/series/ran-net.png](../../work/episode-art/series/ran-net.png) · `assets/atlas3.webp` [5,1], `assets/scene-net.webp`

Принято. По s21 §31. Две группы держат одну сеть, дуга поплавков пересекает устье даже на 320 px. Ракурс ниже запрошенного, берега видны полностью по обе стороны сети. Ран и Локи вне кадра. Метки — асы, сеть Ран, устье реки.

> High oblique view down from a rocky bank overlooking a Nordic river mouth opening out into a fjord. Two separate groups of three rugged Norse gods in wool cloaks, one group on the rocky left bank, one on the opposite right bank, lean back gripping the two ends of ONE broad wet fishing net to close off the entire river mouth. Make a very clear long golden arc of net from bank to bank across the center, pulled by the current away from viewer towards distant open sea. Dark green river flows through knotted diamond mesh trailing below the line of pale cork floats into foaming water. Use ref 3 row 5 column 1 for Ran's net only. Ref 4 only for mountain, forest and light. Low amber sun over fjord beyond, clear distance. No fish, no waterfall, no woman, no Loki, no figure in water, no boat, no weapons.

### 105. `venom-bowl` · venom · g40 §103–112 s21 §39

[work/episode-art/series/venom-bowl.png](../../work/episode-art/series/venom-bowl.png) · `work/episode-art/series/net-fire.png`, `assets/faces2.webp` [3,5], `assets/atlas3.webp` [3,5]

Принято. Пещера по g40 §108, в s21 §39 открытая скала. После двух правок капля, чаша и лицо на одной вертикали, белая линия под чашей убрана. На 320 px чаша отделена от лица. После правок фактура кожи стала мягче. Метки — Сигюн, Локи, змея, капля яда, чаша, путы, пещера.

> Sigyn shields her husband Loki from dripping venom inside a deep cool stone cavern. Intimate side view. Key vertical line at center-right: a snake hanging head down from the rock ceiling with two fangs, then one bright amber droplet suspended in dark air, then the open rim of an engraved shallow gold bowl directly beneath it, then Loki's upturned face below it with a gap. Ref 5 third row fifth column for snake and bowl. At left Sigyn leans forward holding this bowl firmly with both hands, fair braid and ivory hooded veil of ref 4 third row fifth column, mournful steady gaze. Across the bottom, black curly haired clean shaven adult man in green tunic like ref 3 lying on his back, eyes squeezed shut, grey cord bonds around his torso pinning him to stone. Dark rock behind, one warm shaft from left. Compassion, quiet and restraint, no injuries, no blood, no other figures.

Повторная правка imagegen по предыдущему результату

> Keep the original painting and its expressive engraved linework exactly as is with one compositional correction. Move the snake's head, its hanging droplet and the golden bowl together about 160 pixels to the RIGHT so that the drop and center of the bowl are directly vertically aligned above the closed eye of the reclining man. Extend the arms holding the bowl naturally. Retain the clear dark gaps between the droplet and the rim, and between bowl and man's face. Keep all faces, colors, clothes, lead figures and 1536x1024 framing unchanged.

Повторная правка imagegen по предыдущему результату

> Only erase the thin white vertical guideline beneath the woman's hand that touches the man's brow, and the short fine line under the droplet. Restore plain dark cavern background there. No line, beam, string or liquid beneath the woman's hand or bowl. Keep everything else exactly the same, including the amber drop above the bowl, etched texture and 1536x1024 composition.

**Итог цикла 8.** Приняты все 15 сцен №91–105. Для №98 выбран дротик из g33. Для №103 и №104 отдельно показаны сожжение сети и получение сети Ран.

**Цикл 9.** Пророчество и Рагнарёк. Порядок внутри каждой книги задают абзацы. В №110 взят экипаж Геймана. Для двух версий пожара и возвращения мира сохранены разные привязки.

### 106. `seer-vision` · vala · s22 §2–6

[work/episode-art/series/seer-vision.png](../../work/episode-art/series/seer-vision.png) · `assets/atlas5.webp` [4,4], `work/episode-art/series/raven-report.png`

Принято. Только s22 §2–6. После правки слушателей исключено сходство с Локи и Бальдром. Один с повязкой справа у героя, как в №51 и №91, несмотря на указание слева в промпте. На 320 px читаются обращённый вверх взгляд Валы и наклон Одина. Метки — Вала, посох, Один, асы, очаг, Асгард.

> Vala begins her prophecy among the gods in the hall of Asgard. Intimate close view at the level of seated listeners. Dominant center-left, an elderly human seer speaking quietly, deeply lined expressive face turned slightly upwards, parted lips and eyes fixed on something beyond the picture. Use ONLY ref 3 fourth row fourth column for her dark hood, twin white braids, upright wooden staff with carved twist in hand. At right Odin leans towards her to listen, long white beard, patch over his own left eye, golden winged helmet and blue mantle as in ref 4. A semicircle of Aesir in deep shadow behind them. Almost extinguished small hearth, faintly glowing red coals in foreground lighting faces from below, cool twilight from roof opening. No visions, no tree, firestorm, animals or battle.

Повторная правка imagegen по предыдущему результату

> Keep this painting unchanged except TWO men in the background. Replace the black curly haired young man at far left with a grey haired, grey bearded older man listening. Replace the blond curly haired young man just behind the woman's hood with a mature auburn haired woman with a braid. Keep their position, all other people, the white bearded king, old prophetess, engraved hatching, grain, lighting and 1536x1024 framing identical.

### 107. `long-winter` · winter · s22 §7 g44 §9–15

[work/episode-art/series/long-winter.png](../../work/episode-art/series/long-winter.png) · `assets/atlas3.webp` [5,5], `assets/original-v1-midgard.webp`

Принято. Золото из s22 §7, брат против брата по g44 §11. На 320 px руки на рукоятях и перекрёст клинков над рассыпанными монетами читаются на фоне метели. Метки — братья, мечи, кошель, золотые монеты, заснеженный Мидгард.

> The endless winter of Midgard. Cold blue-grey blizzard with pale amber sun barely showing in fog. Two ordinary adult Norse brothers with similar rough features, one older bearded in weathered brown wool and one younger with stubble in dark grey, turn their swords against each other over spilled gold. Low viewpoint on a snow-covered village lane. At opposite sides facing inwards in tense crouches, their two steel blades meet at center over a torn leather pouch with a clearly visible scatter of bright gold coins in the snow in the foreground. Wind drives a streak of snow horizontally between them. Behind them the wooden cottages of ref 4 snowed in, half collapsed as in ref 3 fifth row fifth column. Restrained cold bleak palette, sharp amber accents on steel and coins. No blood, injuries, gods, other people, magic or modern objects.

### 108. `dark-sky` · eclipse · g44 §13 g44 §77 s22 §14

[work/episode-art/series/dark-sky.png](../../work/episode-art/series/dark-sky.png) · `assets/original-v1-skoll.webp`, `assets/scene-lights.webp`, `work/episode-art/series/long-winter.png`

Принято. Момент g44 §13 с уточнением из §77. На 320 px челюсти перекрывают край солнечного диска. В s22 §14 оба волка глотают светила после падения ясеня, здесь снег и один волк. Метки — волк, солнце, звёзды, заснеженный Мидгард.

> The last light of the old sun disappears into a wolf's jaws above a winter-darkened Midgard. Mythic wide view looking upward. A single gigantic grey wolf like reference 3 in sharp profile facing right fills the heavens, neck and head emerging from shadowed storm clouds at left, wind tugging the fur. He has CAUGHT the sun. The bright amber solar disc is already halfway inside his mouth with its left edge hidden behind the muzzle and its upper and lower rims partially eclipsed by the silhouette of fangs. Last light shining through teeth. Almost black blue sky to the right, a few distant stars fading out above a low horizon of snowy mountains and frozen valley, landscape ref 4 in winter like ref 5. No second wolf, moon, chariot, people, letters, sword or ornaments.

### 109. `horn-call` · alarm · g44 §33 s22 §10 g11 §20–21

[work/episode-art/series/horn-call.png](../../work/episode-art/series/horn-call.png) · `assets/faces.webp` [2,3], `assets/original-v1-gjallarhorn.webp`, `assets/original-v1-asgard.webp`

Принято. Сигнал g44 §33 и s22 §10. В g11 §20–21 это предсказание, а не повод открывать финал раньше. Мундштук у губ, пальцы обхватывают рог. На 320 px над раструбом минимальный просвет, сохранить верх кадра. Метки — Хеймдалль, Гьяллархорн, Асгард.

> Heimdall sounds the one and only alarm of Ragnarok. Heroic waist-up side profile at left facing right into a cold blue-grey storm sky. Match reference 3 ONLY row 2 column 3: fair hair flowing back, short blond beard, bronze helmet with ONE low swept-back curled metal crest, dark cloak with two round golden clasps. The narrow mouthpiece of the huge curved Gjallarhorn is pressed firmly to his pursed lips, cheeks taut. His hands grip the instrument, one near the mouthpiece, another supporting the gold rim. Use ref 4 for pale natural horn with ornate gold bands, knotwork, broad bell opening upward to right, the entire arc strongly silhouetted with clear space above. Far down at lower right Asgard's golden halls like ref 5 awake with windows flaring into light through mist. No bridge or rainbow, no other figures, no sun, no sound waves or magic.

### 110. `ship-loose` · ship · g44 §27–29 s22 §9

[work/episode-art/series/ship-loose.png](../../work/episode-art/series/ship-loose.png) · `work/episode-art/series/net-fire.png`, `assets/atlas5.webp` [1,3], `assets/atlas3.webp` [5,2]

Принято. По g44 §27–29. На 320 px руки Локи на весле отделены от щита Хрюма. В воде видны рыбы и верхушки затопленных деревьев. Сурт на судне только в s22 §9, здесь его нет. Метки — Локи, Хрюм, щит, Нагльфар, рулевое весло, рыбы, разлившееся море.

> Naglfar crossing the flooded world at Ragnarok. Close, low waterline view from outside the stern quarter of a huge Norse longship in storm waves, looking diagonally along the vessel. In sharp focus Loki, angular clean-shaven man, black curls, green tunic and dark fur as ref 3, braces and steers with both hands gripping one massive timber steering oar going over the side into the water. Immediately behind him, much taller, the frost giant captain Hrym with icy white beard and snowflake round shield, ref 4 ONLY row 1 col 3. Behind, crew silhouettes, a ragged dark sail and receding curved hull plated with overlapping pale nail-like scales exactly as ref 5 row 5 col 2. A few small silver fish floating belly up on the dark water in foreground. Flooded treetops and mountain peaks, amber slit in storm clouds. No fire, no Surtr, no rainbow or serpent.

### 111. `bridge-break` · bridge · g44 §24–26

[work/episode-art/series/bridge-break.png](../../work/episode-art/series/bridge-break.png) · `assets/atlas.webp` [4,1], `assets/atlas4.webp` [2,4], `work/episode-art/series/swordless-freyr.png`

Принято. Только g44 §24–26. После правки различимы четыре ноги коня и сапог Сурта в стремени. На 320 px читаются перелом радужной кромки и серый пепел под копытом. Гарда у верхней кромки. Метки — Сурт, огненный меч, сыны Муспелля, кони, Биврёст.

> Bifrost collapses into grey ash beneath the mounted sons of Muspell. Extreme low viewpoint from BELOW, looking up THROUGH a great fresh opening in the rainbow bridge. A broad curving roadway of luminous rainbow bands, ref 3 only row 4 column 1, sweeps from upper left towards lower right and BREAKS APART in the foreground. At the ragged bright edge the last supporting hoof of a powerful dark warhorse turns the bands to black charcoal and grey powder falling down towards us. Forelegs already clear in a leap across the gap. Leading rider Surtr, giant with long fiery red hair, full flame beard, dark scale armour and blazing sword held aloft, exactly the man at RIGHT of ref 5. More mounted fire warriors following behind him at left, lit beneath by burning bridge, likeness ref 4 only second row fourth column. Faces clear against split smoky sky. Strong contrast of rainbow edge and dead grey ash. No blond opponent, no ship, no sea serpent, no wings, no modern architecture.

Повторная правка imagegen по предыдущему результату

> Correct only the anatomy of the main horse and foremost rider. Show the rider's near-side bent knee and dark leather boot resting in a stirrup against the horse's flank, emerging from under his scale armour in the center. Show BOTH hind legs of the foremost leaping horse separately, one kicking off the breaking rainbow as now, the other trailing slightly farther behind and silhouetted above the rainbow to its left. Preserve exactly the two raised forelegs, the horse's head, rider's face and sword, riders behind, composition, sharp etched hatching, colours and 1536x1024 framing.

### 112. `swordless-freyr` · freyr · g44 §41 s22 §12

[work/episode-art/series/swordless-freyr.png](../../work/episode-art/series/swordless-freyr.png) · `work/faces-preview.png`, `work/preview7.png`

Принято. Оба держат мечи двумя руками, дальняя кисть Сурта частично перекрыта ближней. Фрейр смотрит вверх. В миниатюре на простом мече лишь отсвет, клинок Сурта залит огнём. Метки — Фрейр, Сурт, стальной меч, огненный меч, Вигрид. Обычный меч прямо назван в g44 §41.

> Ragnarok. On the frosty plain of Vigrid, low view past Freyr in left foreground (long fair curls, cloak with wheat sheaf brooch, ring mail from grid 3 row 3 col 2) in profile looking up, bracing his very ordinary plain straight steel sword, cold silver with a thin reflection of flame. On right a vastly taller fire giant Surtr (ref 3 row 4 col 4, coal dark human face, blazing red hair and fiery beard, dark iron scale armor) swings his colossal flaming sword high across the sky like a burning arc, intact straight blade with golden guard like ref 4 row 2 column 5. Clearly two different blades separated by grey sky. Cold sea horizon distant left and windborne embers. No halos, antlers, glow on Freyr, additional figures or gore.

### 113. `wolf-swallow` · wolf · g44 §49 s22 §11

[work/episode-art/series/wolf-swallow.png](../../work/episode-art/series/wolf-swallow.png) · `work/episode-art/series/raven-report.png`, `work/episode-art/series/tyr-pledge.png`, `work/episode-art/series/swordless-freyr.png`

Принята правка направления броска. Копьё летит наконечником в пасть, обломки уже разошлись между клыками. На 320 px руки раскинуты, силуэт Одина отделён от волка. Метки — Один, Фенрир, Гунгнир, Вигрид. Перелом копья описан у Геймана, у Светланова иной исход нападения.

> Ragnarok, storm and frozen field as ref 5. Show a single colossal grey wolf Fenrir (amber eye and fur ref 4) jaws gaping in profile from right dwarfing the lone Odin, tiny but unmistakable seen from behind on the left, white beard streaming, winged gold helmet and blue cloak over mail as ref 3. His empty hands thrown apart after his cast. Already between the fangs the thrown leaf-point spear Gungnir snaps across its wooden shaft into two pieces, burst of splinters. Odin silhouetted just before the enormous maw, still standing and untouched, defiantly facing his fate, cold distant mountain ridge. No other people, animals, sun, blood, wound, sword or throne.

> Edit (ref 3 = exec-ccf2f246-b7be-4854-9ab6-27467ebabcd0.png). Edit ref 3 preserving scene exactly except the spear. Reverse the broken spear end for end: the LEFT end close to Odin is blunt wood, the only steel spearhead is on the RIGHT end pointing rightward deep into the wolf's throat. Keep broken splintered shaft in two pieces. Upper and lower fangs nearly meet at breaking point. No other changes.

### 114. `vidar-revenge` · vidar · g44 §50–53 s22 §13

[work/episode-art/series/vidar-revenge.png](../../work/episode-art/series/vidar-revenge.png) · `work/episode-art/series/wolf-swallow.png`, `assets/faces2.webp`, `work/atlas3-preview.png`

Принято. Руки держат верхнюю челюсть, многослойная подошва упирается в нижнюю, обычный башмак на камне. На 320 px крупный башмак сразу заметен. Метки — Видар, башмак, Фенрир, Вигрид. Для g44. В s22 §13 другой способ победы с мечом.

> Ragnarok. Extreme close low side view of the struggle with the giant grey wolf from ref 3. Replace Odin entirely with his son Vidar, strong dark-haired bearded man from ref 4 row 3 col 2 in dark moss cloak and mail, in profile on left facing right. His raised front foot plants an enormous boot with a very thick sole built from many stacked layers of brown leather scraps stitched together (ref 5 row 3 col 4) firmly ON the wolf's LOWER jaw between fangs. His other ordinary boot on rocky ground. He strains upward grasping the fur of the wolf's upper snout with hands above his head holding jaws open. Bright rimlight picks out layered sole against dark mouth, breath and frost. No Odin, spear, sword, injuries, blood, or other figures.

### 115. `nine-steps` · steps · g44 §47–48 s22 §11

[work/episode-art/series/nine-steps.png](../../work/episode-art/series/nine-steps.png) · `assets/original-v1-jormungandr.webp`, `work/episode-art/series/ox-bait.png`, `work/episode-art/series/swordless-freyr.png`

Принято. В снегу девять отпечатков. Тор опирается на ладонь, второй рукой держится за горло. В миниатюре виден путь ядовитого облака от пасти к лицу. Метки — Тор, Йормунганд, следы, яд, Вигрид. Брошенный молот за кадром.

> Ragnarok, on the frozen plain from ref 5. High oblique view. At upper left the great sea serpent of ref 3 lies motionless, head flat on snow, eye shut, coils stretching away. A single clear trail of nine staggered dark boot prints curves diagonally across pale snow from the serpent to Thor in right foreground. Only ONE man. Thor, red mane and beard, russet cloak of ref 4, reels and collapses onto one buckling knee, one empty hand reaching for the ground, other clutching throat, as a thick black cloud of poison streaming from serpent's jaws overtakes him. Chiaroscuro catches hair and face against black vapor. Keep tracks legible below smoke. No blood, hammer in hand, repeated figures, boats, sun or lettering.

### 116. `last-rivals` · last-duel · g44 §55–69 s22 §11

[work/episode-art/series/last-rivals.png](../../work/episode-art/series/last-rivals.png) · `work/faces-preview.png`, `work/episode-art/series/feast-quarrel.png`, `work/episode-art/series/nine-steps.png`

Принято с замечанием. Хофуд и опущенный меч Локи в руках, противники смотрят друг на друга, силуэты разделены в миниатюре. Шрам от уголка рта продолжается по щеке. Метки — Хеймдалль, Локи, Хофуд, второй меч, щиты, Вигрид.

> Ragnarok, final duel on empty plain from ref 5, soot, frost and distant fires in fog. Medium two shot, opponents slowly approaching through broken shields. Left stern Heimdall from ref 3 row 2 column 3, fair hair, gilded helmet with a swept curved crest, torn chainmail. His hand grips straight sword Hofud at waist level, its glinting red-stained edge leads diagonally to the crooked smile of Loki on right, sharp chin, tousled black curls, green cloak over mail like man on far left in ref 4. Small old stitch scars across Loki's lips. Loki holds his own sword low at his side. Exhausted, bruised and soot streaked, locking eyes, not yet touching. Strong negative space. No other figures, horn, serpent, graphic wounds or text.

### 117. `hound-fight` · garm · g44 §43–44 s22 §11

[work/episode-art/series/hound-fight.png](../../work/episode-art/series/hound-fight.png) · `work/episode-art/series/tyr-pledge.png`, `assets/original-v1-garm.webp`, `work/episode-art/series/last-rivals.png`

Принята правка. Убраны солнце и лишний отрезок цепи. Взгляды встречаются, правая манжета завязана, левая рука держит меч. На 320 px чёрный пёс заметно меньше Фенрира из №113. Метки — Тюр, меч, Гарм, оборванная цепь, Вигрид.

> Ragnarok. Ground-level view at the paws of the charging hound Garm on empty frozen Vigrid from ref 5. On RIGHT a snarling muscular short-haired black mastiff-like hound from ref 4 as high as a man's chest, red mouth, heavy iron collar with broken chain trailing. On LEFT Tyr (man with tied dark hair, short dark beard, brown cloak and twin clasps from ref 3), turned three quarters toward viewer facing right, braces to block it. Tyr has ONLY ONE HAND. His own RIGHT hand was lost years ago: his right sleeve on viewer LEFT ends in a conspicuous tightly knotted empty cuff at wrist against light sky, no fingers. His surviving LEFT hand on viewer right holds a single straight sword angled toward dog. Keep both arms distinct. No wolf, shield, wounds, blood or other figures.

> Edit (ref 3 = exec-5a2e7851-985b-4fdd-abaa-0f437ab894cb.png). Edit reference 3. Preserve exactly the one-handed swordsman, empty knotted sleeve, hand, sword and black hound. Remove sun disk behind man completely. Sun has been swallowed, light comes only from distant burning mountains and smoke. Remove stray chain segment sticking out behind dog's rump, keep broken chain attached to collar on chest.

### 118. `world-fire` · world-fire · g44 §70–73

[work/episode-art/series/world-fire.png](../../work/episode-art/series/world-fire.png) · `work/episode-art/series/swordless-freyr.png`, `work/episode-art/series/last-rivals.png`

Принято. Сурт со спины держит меч высоко в правой руке. На 320 px клинок отделён от полосы пожара. Метки — Сурт, огненный меч, Вигрид, огонь, пепел. Только g44. ID совпадает с ключом этого события в events.js, одноимённой старой картины нет.

> Ragnarok, the end of the nine worlds. Very wide vista from behind the only standing figure, Surtr the fire giant from right of ref 3. His immense broad back in black iron scale armor, streaming fire-red hair, stands silhouetted on black rocks overlooking all Vigrid from ref 4. With one arm high overhead he lifts his single enormous perfectly vertical blazing sword with golden guard, tip within frame. A continuous front of incandescent white-gold fire eats the distant plain, boiling sea turns to steam beyond cliffs. Flakes of black ash falling like snow against the light, dark smoky edges. Monumental and lonely. No visible sun, world tree, humans, bodies or other weapons.

### 119. `fallen-sword` · tree-fire · s22 §14

[work/episode-art/series/fallen-sword.png](../../work/episode-art/series/fallen-sword.png) · `work/episode-art/series/swordless-freyr.png`, `work/episode-art/series/new-halls.png`, `assets/faces3.webp`

Принято. Пустая рука поверженного Сурта в стороне от эфеса. У Магни единственный молот, Моди с косой. На 320 px видно, где загорается кора. Метки — Сурт, Магни, Моди, Мьёльнир, огненный меч, Игдразиль. Только s22 §14.

> Alternate end of Ragnarok. A huge fallen straight flaming sword with golden guard matching Surtr's from ref 3 lies unattended diagonally across the deeply furrowed base of the enormous living ash Yggdrasil, dominant in foreground. Show the FIRST small bright ignition in the bark where hot blade touches wood, embers rising. Behind it giant Surtr with fiery red beard and black iron scales from ref 3 lies defeated flat on ground, hand empty. Two smaller strong young grown brothers stand beyond him, looking in dismay toward the sword. Ginger curly short-bearded Magni in russet from RIGHT ref 4 holds one compact square short-handled hammer like his belt hammer down by his side. Beside him Modi with long ginger braid ref 5 row 2 col 3 empty-handed. Cold storm ocean horizon. No other weapons or figures, no architecture, no blood. Keep the two brothers distinct and the giant down.

### 120. `green-earth` · dawn · g44 §76–77, s22 §16–17

[work/episode-art/series/green-earth.png](../../work/episode-art/series/green-earth.png) · `assets/original-v1-midgard.webp`, `assets/atlas4.webp`

Принято. С уровня моря видны потоки с зелёной кромки, на 320 px солнце отделено от леса. В s22 сперва показано только море. Метки — новое солнце, новая земля, море.

> After Ragnarok: a serene uninhabited Nordic earth rises fresh and green from the grey ocean. Water-level view, almost touching the ripples. Across the middle of the image a broad shelf of dark wet rock crowned in vivid spring meadows, wildflowers and forest emerges from the water. Wide sheets and countless slender rivulets drain from the still flooded grass over its edge into the sea, catching the first light. New sun rising just above the forest through receding silver clouds. Distant layered mountains as in ref 3, green land as ref 4 row 1 col 2. Pale gold path of light on quiet pewter waves, exquisite fine printed texture. Majestic silence after the fire. No village, people, animals, buildings, boats, flames, destruction, rainbow, text or supernatural symbols.

### 121. `survivors` · life · g44 §78

[work/episode-art/series/survivors.png](../../work/episode-art/series/survivors.png) · `assets/atlas5.webp`, `assets/scene-ash.webp`, `work/episode-art/series/green-earth.png`

Принято с замечанием. Капля росы над ладонью укрупнена и видна даже на 320 px. Пара в проёме ясеня, на дальнем плане берег из №120. Только g44 называет этих двоих. Метки — Жизнь, Жажда Жизни, ствол Иггдрасиля, роса.

> First dawn after Ragnarok. Low intimate medium shot from the wet grass just outside an immense ancient ash tree (bark and gnarled roots as ref 4). The dark hollow opening in the living trunk naturally frames two young adult human survivors emerging into the sunlit meadow of ref 5. Left Lif, fair young woman in simple moss-green wool dress (ref 3 row 5 col 3), bends down and extends a cupped palm beneath a curved blade of tall grass to collect a clear glistening drop of morning dew, eyes intent on her hand. Just behind her Lifthrasir (ref 3 row 5 col 4, brown curls, clean shaven, plain linen tunic with dark cloak), one hand resting against the bark, gazes out in quiet amazement. Delicate fresh green leaves and wildflowers. No other figures, animals, buildings, crowns, tools or weapons.

### 122. `golden-piece` · game · g44 §82–91

[work/episode-art/series/golden-piece.png](../../work/episode-art/series/golden-piece.png) · `assets/faces3.webp`, `assets/faces.webp`, `work/episode-art/series/green-earth.png`

Принято с замечанием. Фигурка опирается на два пальца, большой палец сзади скрыт. На 320 px выделяются золотой король и ищущий в траве Бальдр. Метки — Магни, Бальдр, фигурка Одина на престоле, Идавёлль. Живого Одина в кадре нет.

> At grass level in the endless fresh meadow of Idavoll, same sunrise palette and wildflowers as ref 5. Close foreground right Magni son of Thor (ref 3 row 2 col 2, young strong adult with wavy ginger hair, short red beard, russet tunic and fur cloak) lying low in tall grass, looking with wonder at the tiny solid GOLD GAME PIECE he has just found. Center of attention: his fingertips hold its small round base, sharply outlined against dark grass. A thumb-sized carved golden statuette of a bearded king in a broad brimmed hat sitting on a high throne (Odin ref 4 row 1 col 1 in miniature). Much smaller in left background Baldr (ref 4 row 2 col 4, handsome clean-shaven adult, short golden curls, white fur) searches on hands and knees through the grass. No living Odin, no other people, chessboard, hammer, architecture or weapons.

### 123. `new-halls` · return · s22 §17

[work/episode-art/series/new-halls.png](../../work/episode-art/series/new-halls.png) · `work/episode-art/series/golden-piece.png`, `work/episode-art/series/vidar-revenge.png`, `assets/original-v1-mjolnir.webp`

Принято с замечанием. Взгляды направлены к пазу. Все четыре руки под балкой, на ближней кисти Видара пальцы широко разведены. На 320 px заметен молот у пояса Магни и берег внизу. Только s22, в g44 Магни и Моди несут молот вдвоём. Метки — Видар, Магни, балка, Мьёльнир, новая страна богов, зелёная земля.

> After Ragnarok the surviving gods build their new country high in the sky. From the upper platform of a half-built Nordic timber hall look down through open rafters and broken clouds at a green land emerging from a grey ocean far below. Two young adult gods working together, waist to knee view. Left dark-haired bearded Vidar in green as in ref 4. Right strong young Magni with wavy ginger hair, short red beard and russet tunic as right of ref 3. They jointly lift ONE long heavy squared wooden beam on upturned palms at chest height between the uprights, straining, watching its end rise toward a notched joint. Clear contact of hands with the underside of the beam, both faces visible above it. Important: one compact rectangular knotwork hammer with short handle like ref 5 hangs at Magni's belt on his visible hip. Fresh morning light on new oak, immense height above sea. No other characters, game pieces, wolves, fighting, metal cranes, modern tools or helmets.

**Итог цикла 9.** Приняты все 18 сцен №106–123. Для №113 исправлено направление копья. В №115 девять отпечатков. В №117 убраны солнечный диск и лишнее звено цепи. Для g44 использовать №118, для s22 — №119.

**Контроль комплекта.** 123 самостоятельных PNG 1536 × 1024 декодированы в Pillow. Все 123 значения SHA-256 различаются. Список имён совпадает с очередью, все ID найдены в 04. Номера записей и ссылки на файлы проверены. Пилоты в этот комплект не входят.
