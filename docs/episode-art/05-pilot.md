# 05 · Три пилотные картины YGGTREE

**Этап 05 завершён.** Пользователь одобрил все три пилотные картины (`gylfi`, `oak-sword`, `wings`) и их художественный стиль. Пользователь разрешил приступить к массовой генерации на этапе 07.

Исходники остаются локально в игнорируемом Git каталоге work. Экспорт WebP и подключение относятся к 09 и 08.

Встроенный imagegen, три отдельных PNG 1536 × 1024, 3:2. Размеры и целостность проверены. Сверено с [портретами и стилем](03-style.md) и [сценариями](04-scenes.md). Источник текста — Светланов, «Скандинавские сказания о богах и героях», локальная разбивка `work/chapters.json`, заголовок считается первым абзацем. Пути от корня проекта. Координаты портрета — [ряд, столбец] от единицы.

Первые два визуальных входа во всех запросах — [bride](../../assets/plate-v1-bride.webp) для пира, света и фактуры и [anvil](../../assets/plate-v1-anvil.webp) для силуэта, неба и стали. Формат по `assets/original-v1-bride.webp` и `assets/original-v1-anvil.webp`. Дополнительно просмотрена подборка `work/paintings.jpg`, в том числе полёт орла из `assets/scene-mead.webp`.

## Гюльфи перед тремя тронами

[work/episode-art/pilot/gylfi.png](../../work/episode-art/pilot/gylfi.png) · s2 «Путешествие короля Гюльфи в Асгард», §5, 12–15, жест Хара в §14.

Входы 3 и 4 — `work/atlas2-preview.png` и `work/preview5.png`. В атласах приложения им соответствуют `assets/atlas2.webp` [5,3] и `assets/atlas5.webp` [3,4], [3,5], [4,1]. Слева Гюльфи с посохом. Вверх по ступеням сидят Хар в зелёном, Яфнхар в красном и белобородый Триди. У странника на рваном плаще заметна нарядная застёжка. Ориентир зала — резная колонна.

## Сигмунд вынимает меч из дуба

[work/episode-art/pilot/oak-sword.png](../../work/episode-art/pilot/oak-sword.png) · s26 «Свадьба Сигни», §3, 5–8, 12–20, действие в §18.

Вход 3 — `assets/faces2.webp` [1,1] Сигмунд, [1,3] Вольсунг, [1,4] Сигни. Клинок ещё касается прорези в дубе, одна рука на золочёной рукояти, вторая опущена. За клинком видны отец и сестра. Сиггейр из сценария 04 неразличим, метку ему не ставить. Для зала видны стол и балки. Клинок показан до перековки.

## Побег Велунда на крыльях

[work/episode-art/pilot/wings.png](../../work/episode-art/pilot/wings.png) · s47 «Месть Велунда», §48–56, 59–70. Взлёт в §66, до выстрела. Назначение пузыря раскрывается в §69–70.

Входы 3 и 4 — `assets/faces2.webp` [1,2] Велунд и `assets/faces4.webp` [5,5] Нидгод. Выбран повторный вариант с королём у окна слева и завязанным пузырём под левой рукой Велунда. Видны перевязи и перья на деревянном каркасе. Верхний край кадра срезает часть оперения. Метки крыльев лучше привязать к видимым креплениям.

## Промпты выбранных вариантов

К общему началу через пробел добавлялся соответствующий текст сцены.

Use case: illustration-story. Create a single original YGGTREE book painting, landscape 1536x1024 (3:2) full bleed. Match the first two reference paintings exactly in medium and finish: luminous romantic Nordic historical realism with fine engraved hatching in the brushwork, tactile printed grain, warm amber highlights, deep cool forest shadows, richly observed faces, hands, wool, gold knotwork, carved oak. New scene, no characters from the paintings. Further reference grids for likeness only. No panels, text, letters, border, watermark, modern objects or CGI.

### gylfi

In the enormous carved timber hall of Asgard, low angle. Left foreground large dignified elderly wanderer Gylfi in profile looking up, silver beard, ragged grey hood, gripping a crooked walking staff, no crown (grid 3 row 5 column 3). His eye line leads up a dramatic staircase of EXACTLY THREE separate occupied royal thrones, ascending diagonally from lower middle to upper right. Match grid 4: lowest Har (row 3 col 4) dark curls short dark beard green cloak gold round brooches, beckoning kindly to Gylfi with open hand; noticeably higher Jafnhar (row 3 col 5) red beard red mantle gold circlet; far right highest Thridi (row 4 col 1) very long flowing white beard, gold crown. All three seated looking down at visitor, clear silhouettes against smoky shafts of golden light from high windows, tall carved pillars and hanging fire bowls. Exactly four people, no other seats, no weapons.

### oak-sword

At Volsung's wedding feast for his daughter inside a timber hall built around a living gigantic oak. Close action. Left third dominated by deeply furrowed vertical oak trunk, roots through earth floor. At center-right powerful young Sigmund (third reference row 1 col 1: swept back chestnut waves, short full reddish chestnut beard, fur cloak, two round gold brooches, dark green tunic) effortlessly drawing a single long straight double-edged steel sword horizontally out of the side of the tree with ONE hand. Show the instant the last inch is still embedded in a narrow cut in bark at waist height. Unbroken bright blade clearly visible from trunk to golden crossguard and gilded hilt in fist. His other hand relaxed down away from sword. Calm concentration looking at blade. Behind him between roots, astonished wedding guests at torchlit laden long tables, smaller but distinct old crowned Volsung (row 1 col 3, forked silver beard) and solemn auburn braided Signy (row 1 col 4). Sunlight through smoke. No Odin, no other weapons, no anvil, no magic glow.

### wings

At sunrise Volund the young smith escapes captivity in flight just above and to the right of a carved Nordic stone castle tower. Slight low angle. Lower left: clearly visible furious old king Nidgod (reference 4 bottom right, silver pointed beard, tall jagged gold crown, no ring) watches from an open tower window. Center: young athletic man airborne, legs dangling back, flying towards viewer and slightly to the right with space ahead. Intent face chin raised, dark wavy windswept hair, short pale stubble, rough sleeveless dark tunic, leather smith apron, two leather straps with brass buckles like reference 3 top row second portrait. He holds a small tied ox bladder like a tan waterskin with a visible knot tight under his LEFT arm (viewer right). Two enormous handmade eagle-shaped wings of layered brown and cream feathers lashed to wooden spars on his back harness, sweeping upwards at different angles, both tips inside frame, individual feathers rim-lit by sunrise. Clear air below boots. Misty pine fjord, distant blue mountains, gold morning sky. Before the arrow shot. No arrow, blood, weapons, halos, angel robes, machinery or birds.
