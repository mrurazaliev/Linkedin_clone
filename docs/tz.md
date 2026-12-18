# ТЗ: LinkedIn Clone — команда из 2 человек

> Оригинальное ТЗ курса (17 дек. 2026). Этот файл — источник правды по требованиям.
> Чек-боксы `[ ]` ставим в `[x]` только когда пункт работает end-to-end (UI → API → база данных).
> Как это ТЗ разложено по задачам: [docs/tasks/](tasks/README.md).

## 1. О проекте

Команда из 2 человек за 2 дня делает fullstack-клон LinkedIn: профессиональную соцсеть с профилями, лентой постов, контактами, вакансиями, сообщениями и уведомлениями. Полностью копировать **все функции** LinkedIn не нужно (только 9 модулей ниже). Задача — реализовать основную идею и ключевые сценарии, чтобы проект работал end-to-end: frontend ↔ backend ↔ хранилище данных.

| Параметр | Значение |
|---|---|
| Срок | 2 дня |
| Команда | 2 разработчика |
| Тип | Fullstack: Next.js + Express |
| Результат | Рабочее приложение + 2 GitHub-репозитория (или monorepo) + демо |

Цель проекта: закрепить Next.js и Express на реальной задаче, научиться работать в команде через Git, делить задачи и соединять frontend с собственным API.

> **Дизайн копируем максимально близко к LinkedIn** (решили 18 дек.): раскладка, цвета, шрифты, размеры, карточки, иконки на своих местах. Своё только лого. Все детали: [docs/design.md](design.md).

**Главное правило:** сначала всё обязательное (раздел 3) работает end-to-end, потом бонусы. Красивый, но не работающий проект оценивается ниже простого и рабочего.

## 2. Стек

Стек — то, что пройдено к этому моменту: Next.js на frontend и Node.js + Express на backend. Базы данных ещё не было, поэтому данные хранятся в JSON-файлах через модуль fs.

Слева — что просит курс, справа — что выбрали мы. Замены разрешены ТЗ («fetch или axios», «Context или Zustand» и т.д.) или делают то же самое проще.

| Часть | ТЗ курса | У нас |
|---|---|---|
| Frontend | Next.js (App Router), TypeScript или JavaScript, Tailwind CSS (или CSS Modules) | Next.js 16 (App Router), TypeScript, Tailwind CSS 4 |
| Запросы к API | fetch или axios; общий api-клиент с base URL и token | fetch; один api-клиент `web/shared/api/server.ts` (base URL из `API_URL`, token из cookie) |
| Формы | react-hook-form (желательно), простая validation | server actions + `useActionState`; ошибки под каждым полем |
| Validation | — | **Zod** на обеих сторонах: схемы в `server/src/schemas.js` проверяют `req.body` (400 + ошибка по каждому полю), те же правила в `web/shared/lib/schemas.ts` проверяют форму до отправки |
| Состояние | React Context или Zustand для текущего user и token | token в httpOnly cookie, user берётся на сервере через `requireUser()`; Zustand только если понадобится на клиенте |
| Backend | Node.js + Express, REST API | Node.js 22 + Express 5, REST API под `/api` |
| Хранилище | JSON-файлы в папке `backend/data/`, чтение и запись через fs | **PostgreSQL** (пакет `pg`, чистый SQL). Таблицы в `server/src/schema.sql`, запросы только через `server/src/db.js` (`q`, `one`, `transaction`). JSON-файлы были демо-версией: их данные теперь в `seed-data.js` и заливаются в базу (`npm run seed`) |
| Auth | JWT (jsonwebtoken) + хеширование пароля (bcrypt) | jsonwebtoken + **bcryptjs** (тот же bcrypt, но без сборки C++ на Windows). **access + refresh** (см. «Токены» ниже, задача 04) |
| Middleware | cors, express.json(), свой authMiddleware, обработчик ошибок | cors, express.json(), `requireAuth`, `errorHandler` |
| Инструменты | Git + GitHub, Postman или Thunder Client, nodemon, .env | Git + GitHub, Postman, `node --watch` (встроенная замена nodemon), .env |

Пароли хранятся только в виде hash. JWT_SECRET лежит в .env, и .env не попадает в Git (есть .env.example).

> Папки называются `server/` и `web/`, а не `backend/` и `frontend/`, как в нашем прошлом проекте cinema-tickets. Раскладка: [docs/structure.md](structure.md).
>
> **Отступление от ТЗ (решили 18 дек.):** вместо JSON-файлов данные хранятся в PostgreSQL. ТЗ просит JSON через fs; мы сознательно идём дальше. JSON-версия была демо (PR #2–#4), её seed-данные остались в `server/src/seed-data.js`.

### Токены (решили 18 дек.)

- **Access token:** JWT на 15 минут, уходит в API с каждым запросом (`Authorization: Bearer`). Не хранится в базе.
- **Refresh token:** JWT на 7 дней, нужен только чтобы получить новую пару через `POST /api/auth/refresh`. В базе (таблица `refresh_tokens`) хранится его **hash**, поэтому можно выйти со всех устройств и отозвать украденный токен. При каждом refresh выдаётся **новый** refresh token, старый отзывается.
- **Где хранить:** оба в cookie `httpOnly` + `Secure` (в production) + `SameSite=Lax`, никогда не в localStorage (его читает любой внедрённый скрипт, XSS).
- Cookie ставит сайт Next.js, браузер в API сам не ходит. Обновляет пару `web/proxy.ts` перед каждой страницей, поэтому refresh-cookie нужен ему на всех путях: `path=/`. Ограничить его путём `/api/auth/refresh` можно только если refresh перенести в отдельный route handler сайта; пока не делаем.
- Logout: `POST /api/auth/logout` отзывает refresh token в базе, сайт удаляет оба cookie.
- Реализация: задача 04 (сделано 18 дек.). Cookie: `access_token` и `refresh_token`. Hash — sha256 (токен и так длинный и случайный, а строку нужно найти по нему). 10 секунд после refresh старый токен ещё работает: две страницы, открытые одновременно, не должны выкинуть пользователя.
>
> Zod добавлен 18 дек.: в уже готовом коде (auth, users, connections, jobs) проверки пока написаны вручную, их переводим на Zod отдельной задачей.

## 3. Функциональные требования

Обязательны все 9 модулей ниже. Пункты «Бонус» делаются только после того, как обязательная часть работает end-to-end.

### 3.1 Auth
- [x] Страница Register: имя, фамилия, email, password, headline
- [x] Страница Login: email + password
- [x] Validation: email в правильном формате, password от 6 символов, понятные ошибки под полями
- [ ] Validation через **Zod**: одна схема на форму, проверка и на web (до отправки), и на server (до записи в базу) — см. «4.3 Validation»
- [x] После login token сохраняется (localStorage или cookie), пользователь попадает на /feed (всегда на /feed, даже если до входа открывали другую страницу)
- [x] Protected routes: без token перенаправление на /login
- [x] Logout: удаление token, переход на /login
- [x] Backend: проверка, что email не занят; password хранится как hash

### 3.2 Profile
- [x] Страница /profile/[id]: avatar, cover, имя, headline, location, about
- [x] Если профиль свой — кнопка «Редактировать» (modal с формой)
- [x] Секция Experience: должность, компания, даты, описание; добавить, редактировать, удалить
- [x] Секция Education: учебное заведение, специальность, годы; добавить, удалить
- [x] Секция Skills: список тегов, добавить и удалить skill
- [x] На чужом профиле кнопки «Connect» / «Message» (в зависимости от статуса)
- [x] Avatar и cover задаются по URL картинки
- Бонус: endorsements — подтвердить skill на чужом профиле, счётчик подтверждений

### 3.3 Feed / Posts
- [ ] Страница /feed: форма создания поста (текст + image URL) и лента постов
- [ ] Карточка поста: автор (avatar, имя, headline), время, текст, картинка
- [ ] Like / Unlike, счётчик лайков
- [ ] Comments: показать список, добавить комментарий
- [ ] Редактирование и удаление только своего поста
- [ ] Посты отсортированы от новых к старым
- Бонус: repost, bookmark (сохранённые посты), pagination или infinite scroll

### 3.4 Network / Connections
- [x] Страница /network с блоками «Входящие запросы», «People you may know», «Мои connections»
- [x] Отправить connection request (статус pending)
- [x] Accept / Decline входящего запроса
- [x] Удалить connection
- [x] Счётчик connections на профиле
- Бонус: follow без connection

### 3.5 Search
- [x] Поле поиска в header
- [x] Поиск пользователей по имени и headline (на backend через query ?q=)
- [x] Страница результатов /search с карточками пользователей и переходом на профиль
- Бонус: debounce, поиск по постам

### 3.6 Jobs
- [ ] Страница /jobs: список вакансий (title, company, location, type: remote / office / hybrid, дата)
- [ ] Страница /jobs/[id]: описание и требования
- [ ] Кнопка Apply: modal (сопроводительное письмо + ссылка на CV), сохраняется на backend
- [ ] Нельзя откликнуться дважды на одну вакансию (кнопка «Вы откликнулись»)
- [ ] Вакансии заранее заполнены в jobs.json (seed, от 8 штук)
- Бонус: фильтр по type и location, Saved jobs

### 3.7 Messaging
- [ ] Страница /messages: слева список диалогов, справа открытый чат
- [ ] Написать можно только своему connection
- [ ] Отправка сообщения и отображение истории (свои справа, чужие слева)
- [ ] Обновление без перезагрузки: polling раз в 3–5 секунд
- Бонус: счётчик непрочитанных сообщений

### 3.8 Notifications
- [ ] Backend создаёт уведомление при: like поста, комментарии, connection request, принятии запроса
- [ ] Страница /notifications: список уведомлений, новые выделены
- [ ] Badge с количеством непрочитанных в header
- [ ] Отметить все как прочитанные

### 3.9 UI / Общее
- [ ] Layout как у LinkedIn: header (лого, поиск, Home, My Network, Jobs, Messaging, Notifications, Me); размеры, цвета и шрифты по [docs/design.md](design.md)
- [ ] На /feed: left sidebar с мини-профилем, right sidebar (например, «People you may know»)
- [ ] Loading и error состояния на каждой странице
- [ ] Responsive: корректно на mobile (от 375px)
- Бонус: dark mode, skeleton loaders, toast-уведомления

### 3.10 Решения по неясным местам (18 дек.)

ТЗ в этих местах молчит или допускает два прочтения. Решили так:

**Порядок и окружение**
- Сначала Feed, Messaging, Notifications (30 баллов), задачи 04 (токены) и 03 (Zod) — в конце, если останется время: они не дают баллов, Auth уже набирает свои 12.
- Для проверяющего есть бесплатная база в Neon (облачный PostgreSQL), ставить ничего не нужно. Её URL с паролем **не в Git**: отправляем проверяющему лично вместе со ссылкой на репозиторий. В `.env.example` — локальный URL, в README оба способа запуска.

**Feed**
- В ленте посты всех пользователей, от новых к старым (не только connections).
- Пост: нужен текст или картинка (хотя бы одно), текст до 3000 символов, как в LinkedIn. Редактирование меняет и текст, и картинку.
- Время как в LinkedIn: «2h», «3d», полная дата при наведении; у изменённого поста «• Edited».
- Комментарии до 1250 символов. Удалить комментарий может только его автор; редактирования комментариев нет.
- Комментарии скрыты, пока не нажать «N comments»; лента грузит только счётчики.
- Удаление поста удаляет его комментарии, лайки и уведомления.

**Notifications**
- Только 4 типа из ТЗ: like, comment, request, accepted. Сообщения уведомлений не создают (как в LinkedIn).
- Лайк и комментарий к своему посту уведомлений не создают. Повторный like того же поста не создаёт второе уведомление; unlike удаляет уведомление о лайке.
- Прочитанными уведомления делает только кнопка «Отметить все»; новые выделены до её нажатия.
- Badge в header обновляется раз в 10 секунд.

**Messaging**
- Кнопка «Message» на профиле ведёт на `/messages?with=<userId>`: открывается старый чат, если переписка была, иначе пустой.
- В списке диалогов только люди, с кем уже есть сообщения.
- Если connection удалён, история остаётся видна, но отправить нельзя (403, поле ввода пишет «Вы больше не в контактах»).
- Сообщения становятся прочитанными при открытии чата. Чат обновляется раз в 4 секунды.
- Бонус: число непрочитанных сообщений на иконке Messaging в header (тот же опрос раз в 10 секунд).

## 4. API и модели данных

Все endpoints начинаются с `/api`. Кроме register и login, все требуют header `Authorization: Bearer <token>`. Полный контракт с форматами ответов: [docs/api.md](api.md).

### 4.1 Endpoints

| Модуль | Method | Endpoint | Что делает |
|---|---|---|---|
| Auth | POST | /api/auth/register | Регистрация, возвращает token + user |
| Auth | POST | /api/auth/login | Вход, возвращает token + user |
| Auth | GET | /api/auth/me | Текущий user по token |
| Users | GET | /api/users/:id | Профиль пользователя |
| Users | PUT | /api/users/me | Обновить свой профиль |
| Users | GET | /api/users/search?q= | Поиск по имени и headline |
| Users | GET | /api/users/suggestions | People you may know |
| Profile | POST / PUT / DELETE | /api/users/me/experience/:expId? | CRUD Experience |
| Profile | POST / DELETE | /api/users/me/education/:eduId? | Добавить / удалить Education |
| Profile | POST / DELETE | /api/users/me/skills | Добавить / удалить skill |
| Posts | GET | /api/posts | Лента (новые сверху) |
| Posts | POST | /api/posts | Создать пост |
| Posts | PUT / DELETE | /api/posts/:id | Изменить / удалить (только автор, иначе 403) |
| Posts | POST | /api/posts/:id/like | Like / Unlike (toggle) |
| Posts | GET / POST | /api/posts/:id/comments | Список / добавить комментарий |
| Connections | GET | /api/connections | Мои connections |
| Connections | GET | /api/connections/requests | Входящие запросы |
| Connections | POST | /api/connections/:userId | Отправить запрос |
| Connections | PUT | /api/connections/:id/accept и /decline | Принять / отклонить |
| Connections | DELETE | /api/connections/:id | Удалить connection |
| Jobs | GET | /api/jobs и /api/jobs/:id | Список / детали вакансии |
| Jobs | POST | /api/jobs/:id/apply | Отклик |
| Messages | GET | /api/conversations | Список диалогов |
| Messages | GET / POST | /api/conversations/:userId/messages | История / отправить сообщение |
| Notifications | GET | /api/notifications | Список + количество непрочитанных |
| Notifications | PUT | /api/notifications/read-all | Отметить все прочитанными |

### 4.2 Модели данных

В ТЗ это JSON-файлы; у нас это таблицы PostgreSQL с теми же полями (`server/src/schema.sql`, имена в snake_case: `authorId` → `author_id`). Массивы `likes[]`, `experience[]`, `education[]` стали отдельными таблицами `post_likes`, `experience`, `education`; `skills[]` и `requirements[]` — колонки `text[]`. API по-прежнему отвечает в camelCase.

| Файл | Поля |
|---|---|
| users.json | id, firstName, lastName, email, passwordHash, headline, location, about, avatarUrl, coverUrl, experience[], education[], skills[] (строки), createdAt |
| posts.json | id, authorId, text, imageUrl, likes[] (userId), createdAt, updatedAt |
| comments.json | id, postId, authorId, text, createdAt |
| connections.json | id, senderId, receiverId, status (pending / accepted / declined), createdAt |
| jobs.json | id, title, company, location, type, description, requirements[], createdAt |
| applications.json | id, jobId, userId, coverLetter, cvUrl, createdAt |
| messages.json | id, senderId, receiverId, text, read, createdAt |
| notifications.json | id, userId, type (like / comment / request / accepted), fromUserId, postId?, read, createdAt |

Элементы массивов внутри users.json:

| Массив | Поля |
|---|---|
| experience[] | id, title (должность), company, from (`"2024-09"`), to (`"2025-06"` или `null` = «Present»), description |
| education[] | id, school (учебное заведение), field (специальность), from (год, `2020`), to (год, `2024`) |

`id` — номер строки в таблице `experience` / `education`, по нему работают `PUT` / `DELETE /api/users/me/experience/:expId` и `DELETE /api/users/me/education/:eduId`.

Ответ API никогда не содержит passwordHash. Для ошибок — правильные статусы (400, 401, 403, 404) и тело `{ "message": "..." }`. На старте в базе должны быть seed-данные: от 5 пользователей, 10 постов и 8 вакансий.

### 4.3 Validation (Zod)

Каждый запрос, который что-то пишет в базу, проверяется **Zod**-схемой. Правила одни и те же на двух сторонах:

| Где | Файл | Когда |
|---|---|---|
| server | `server/src/schemas.js` | первым делом в обработчике: `schema.safeParse(req.body)`; ошибка → `400 { "message": "Check the form", "errors": { "email": "Enter a valid email" } }` |
| web | `web/shared/lib/schemas.ts` | в server action до вызова API: ошибки сразу под полями, без лишнего запроса |

Схемы на старте: `registerSchema`, `loginSchema`, `profileSchema`, `experienceSchema`, `educationSchema`, `skillSchema`, `postSchema`, `commentSchema`, `applySchema`, `messageSchema`. Строки `.trim()`, тексты ошибок на английском и понятны пользователю. Server никогда не доверяет web: даже если форма уже проверила, server проверяет ещё раз.

Перевод уже написанных проверок (auth, users, connections, jobs) на Zod — задача 03.

## 5. Распределение задач

| Кто | Блок | Что входит |
|---|---|---|
| Вместе (первые 2–3 часа) | Старт | Репозиторий и структура, db.js, Layout + Header, Auth целиком (register, login, authMiddleware), helper createNotification(), seed-данные, договорённость по моделям данных |
| Dev 1 — Fotima | Профиль и карьера | Profile (Experience, Education, Skills), Network / Connections, Search, Jobs |
| Dev 2 — Ibrohim | Контент и общение | Feed / Posts (likes, comments), Messaging, Notifications (страница + badge) |
| Вместе (последние 2–3 часа) | Финал | Responsive, исправление багов, README, подготовка демо |

Единственная связь между блоками — данные: Dev 2 читает таблицу connections через `areConnected()` (кому можно писать в Messaging), а Dev 1 вызывает createNotification() при connection request. Формат этих данных фиксируется на старте ([docs/api.md → Shared contracts](api.md#shared-contracts)).

## 6. Сдача и оценка

### Требования к Git
- Каждый работает в своей ветке (feature/auth, feature/feed и т.д.), слияние в main через Pull Request
- Понятные commit-сообщения (`feat: add like endpoint`, `fix: protected route redirect`)
- От 10 commits у каждого участника; один огромный commit в конце не принимается
- В репозитории нет node_modules и .env

### Что сдать
- [ ] Ссылка на GitHub-репозиторий
- [ ] README: описание, как запустить frontend и backend, тестовые аккаунты, кто что сделал
- [ ] Postman-коллекция или список endpoints в README
- [ ] Демо 5–7 минут: каждый участник показывает и объясняет свои модули и свой код

### Критерии оценки (100 баллов + бонус)

| Критерий | Баллы |
|---|---|
| Auth (register, login, JWT, protected routes, hash пароля) | 12 |
| Profile (просмотр, редактирование, Experience, Education, Skills) | 12 |
| Feed (посты, likes, comments, права автора) | 15 |
| Network / Connections | 10 |
| Search | 5 |
| Jobs (список, детали, Apply) | 8 |
| Messaging | 8 |
| Notifications | 7 |
| UI: схожесть с LinkedIn, responsive, loading / error | 8 |
| Качество кода: структура, компоненты, обработка ошибок | 7 |
| Git и работа в команде, README | 4 |
| Демо и объяснение своего кода | 4 |
| **Итого** | **100** |
| Бонусы (любые пункты «Бонус» из раздела 3) | до +10 |

Если участник не может объяснить свой код на демо, баллы за этот модуль снижаются. AI-инструменты можно использовать, но понимать каждую строку обязательно.
