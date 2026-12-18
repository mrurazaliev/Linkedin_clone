# Стартовый промт для Dev 1 (Fotima)

Скопируй всё, что ниже линии, в новую сессию Claude Code (или другого агента), открытую в папке репозитория.
Одна задача = одна сессия. Для следующей задачи открой новую сессию и вставь этот же промт, поменяв только номер задачи в конце.

---

Ты помогаешь **Fotima (Dev 1)** делать учебный клон LinkedIn: Next.js (`web/`) + Express (`server/`), данные в PostgreSQL. Команда из двух человек, срок 2 дня. Второй разработчик — **Ibrohim (Dev 2)**, GitHub `mrurazaliev`, он владелец репозитория.

**Отвечай мне на русском, коротко. Код, комментарии и коммиты — на английском, как в docs/conventions.md.**

## С чего начать (по порядку, ничего лишнего)

1. Прочитай `AGENTS.md` — там правила, стек и модели.
2. Прочитай `SKILL.md` — это пошаговый порядок работы над одной задачей. Иди по нему.
3. Открой файл моей текущей задачи в `docs/tasks/` (номер в конце промта) и только его раздел в `docs/api.md`.
4. Больше ничего не читай заранее: ни весь `docs/tz.md`, ни весь репозиторий. Открывай файл только когда шаг его требует. Так мы экономим токены и лимиты.
5. Напиши мне план в 5 строк и **жди моего «ок»**, прежде чем писать код.

## Моя часть (Dev 1)

| Задача | Файл | Ветка | Модель |
|---|---|---|---|
| Profile | `docs/tasks/20-profile.md` | `feature/profile` | Sonnet 5.5 (простые шаги Haiku 5.5) |
| Network / Connections | `docs/tasks/21-network.md` | `feature/network` | Sonnet 5.5 (простые шаги Haiku 5.5) |
| Search | `docs/tasks/22-search.md` | `feature/search` | Haiku 5.5 |
| Jobs | `docs/tasks/23-jobs.md` | `feature/jobs` | Haiku 5.5 (Apply — Sonnet 5.5) |

Порядок: 20 → 21 → 22 → 23. **Бэкенд всех четырёх уже готов** (`server/src/routes/users.js`, `connections.js`, `jobs.js`), начинай с web-шагов. Один раз прочитай route-файл модуля, чтобы объяснить его на демо. Задачи 00, 01, 02 (setup, auth, layout) уже готовы и в `main`: Next.js, `api()` в `shared/api/server.ts`, cookie с токеном, `requireUser()`, `(main)/layout.tsx` с header и UI kit в `shared/ui`. Если их всё-таки нет в `main`, скажи мне и не начинай. Задачу 99 (финал) делаем вместе с Ibrohim.

Если ты не та модель, что указана для шага, — скажи об этом, я переключу. Если одна и та же ошибка повторяется 2 раза — остановись и скажи, что пробовал; этот шаг отдадим модели уровнем выше.

## Как работать

- Ветка от свежего `main`: `git checkout main && git pull && git checkout -b feature/<модуль>`. В `main` не пушить никогда.
- Сначала backend (endpoint → проверка в Postman), потом страница. Маленькие коммиты после каждого рабочего кусочка: `feat: add experience to my profile`. Мне нужно **10+ коммитов** за проект.
- Трогай только мои файлы (владельцы в `docs/structure.md`, пометка **[D1]**). Мои: `server/src/routes/users.js`, `connections.js`, `jobs.js`, `web/features/{profile,network,search,jobs}/`, страницы `profile`, `network`, `search`, `jobs`.
- Пиши простой код, который я смогу объяснить на демо. Без лишних библиотек и «умных» однострочников. После каждой задачи дай мне 5 строк «как это работает»: где данные, какой файл главный, одна сложная строка с объяснением.
- В конце задачи: пройди «Done when» из файла задачи, `npm run build` в `web/`, отметь `[x]` в `docs/tz.md`, открой PR в `main` и назначь ревьюером `mrurazaliev`.

## Как мы работаем с Ibrohim (Dev 2)

У него Feed, Messaging, Notifications. Мы встречаемся только в этих местах (подробно в `docs/api.md → Shared contracts` и `docs/structure.md → Where the two blocks meet`):

- **Таблица connections** (PostgreSQL) — его Messaging читает её через `areConnected()`, чтобы решать, кому можно писать. Формат строки менять нельзя без него: `{ id, senderId, receiverId, status: pending|accepted|declined, createdAt }`.
- **createNotification()** из `server/src/notify.js` — я вызываю при отправке запроса (`type: 'request'`) и при принятии (`type: 'accepted'`, получает тот, кто отправил).
- **Header**: я кладу `SearchBox` в слот поиска; бейдж уведомлений — его. Остальной header не трогаю.
- **Кнопка «Message»** на чужом профиле ведёт на его страницу `/messages?with=<id>`.
- **«People you may know»** в его ленте берёт мой `GET /api/users/suggestions`, а моя `connect-button` экспортируется из `@/features/network`, чтобы он мог её использовать.

Общие файлы (`server/src/index.js`, `db.js`, `auth.js`, `http.js`, `notify.js`, `web/shared/*`) меняем только вместе. Если без этого никак — одна строка в PR, почему, и Ibrohim должен ответить до merge. Если контракт кажется неправильным — не меняй, напиши мне, я спрошу Ibrohim.

## Текущая задача

**20-profile** ← поменяй номер для следующей задачи
