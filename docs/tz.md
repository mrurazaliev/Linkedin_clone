# ТЗ: LinkedIn Clone — команда из 2 человек

> Оригинальное ТЗ курса (17 дек. 2026). Этот файл — источник правды по требованиям.
> Чек-боксы `[ ]` ставим в `[x]` только когда пункт работает end-to-end (UI → API → JSON-файл).
> Как это ТЗ разложено по задачам: [docs/tasks/](tasks/README.md).

## 1. О проекте

Команда из 2 человек за 2 дня делает fullstack-клон LinkedIn: профессиональную соцсеть с профилями, лентой постов, контактами, вакансиями, сообщениями и уведомлениями. Полностью копировать LinkedIn не нужно. Задача — реализовать основную идею и ключевые сценарии, чтобы проект работал end-to-end: frontend ↔ backend ↔ хранилище данных.

| Параметр | Значение |
|---|---|
| Срок | 2 дня |
| Команда | 2 разработчика |
| Тип | Fullstack: Next.js + Express |
| Результат | Рабочее приложение + 2 GitHub-репозитория (или monorepo) + демо |

Цель проекта: закрепить Next.js и Express на реальной задаче, научиться работать в команде через Git, делить задачи и соединять frontend с собственным API.

**Главное правило:** сначала всё обязательное (раздел 3) работает end-to-end, потом бонусы. Красивый, но не работающий проект оценивается ниже простого и рабочего.

## 2. Стек

Стек — то, что пройдено к этому моменту: Next.js на frontend и Node.js + Express на backend. Базы данных ещё не было, поэтому данные хранятся в JSON-файлах через модуль fs.

| Часть | Технологии |
|---|---|
| Frontend | Next.js (App Router), TypeScript или JavaScript, Tailwind CSS (или CSS Modules) |
| Запросы к API | fetch или axios; общий api-клиент с base URL и token |
| Формы | react-hook-form (желательно), простая validation |
| Состояние | React Context или Zustand для текущего user и token |
| Backend | Node.js + Express, REST API |
| Хранилище | JSON-файлы в папке `data/` (users.json, posts.json и т.д.), чтение и запись через fs |
| Auth | JWT (jsonwebtoken) + хеширование пароля (bcrypt) |
| Middleware | cors, express.json(), свой authMiddleware, обработчик ошибок |
| Инструменты | Git + GitHub, Postman или Thunder Client, nodemon, .env |

Пароли хранятся только в виде hash. JWT_SECRET лежит в .env, и .env не попадает в Git (есть .env.example).

> У нас папки называются `server/` и `web/` (как в cinema-tickets), а не `backend/` и `frontend/`. Раскладка: [docs/structure.md](structure.md).

## 3. Функциональные требования

Обязательны все 9 модулей ниже. Пункты «Бонус» делаются только после того, как обязательная часть работает end-to-end.

### 3.1 Auth
- [x] Страница Register: имя, фамилия, email, password, headline
- [x] Страница Login: email + password
- [x] Validation: email в правильном формате, password от 6 символов, понятные ошибки под полями
- [x] После login token сохраняется (localStorage или cookie), пользователь попадает на /feed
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
- [x] Страница /jobs: список вакансий (title, company, location, type: remote / office / hybrid, дата)
- [x] Страница /jobs/[id]: описание и требования
- [x] Кнопка Apply: modal (сопроводительное письмо + ссылка на CV), сохраняется на backend
- [x] Нельзя откликнуться дважды на одну вакансию (кнопка «Вы откликнулись»)
- [x] Вакансии заранее заполнены в jobs.json (seed, от 8 штук)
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
- [ ] Layout как у LinkedIn: header (лого, поиск, Home, My Network, Jobs, Messaging, Notifications, Me)
- [ ] На /feed: left sidebar с мини-профилем, right sidebar (например, «People you may know»)
- [ ] Loading и error состояния на каждой странице
- [ ] Responsive: корректно на mobile (от 375px)
- Бонус: dark mode, skeleton loaders, toast-уведомления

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

### 4.2 Модели данных (JSON-файлы)

| Файл | Поля |
|---|---|
| users.json | id, firstName, lastName, email, passwordHash, headline, location, about, avatarUrl, coverUrl, experience[], education[], skills[], createdAt |
| posts.json | id, authorId, text, imageUrl, likes[] (userId), createdAt, updatedAt |
| comments.json | id, postId, authorId, text, createdAt |
| connections.json | id, senderId, receiverId, status (pending / accepted / declined), createdAt |
| jobs.json | id, title, company, location, type, description, requirements[], createdAt |
| applications.json | id, jobId, userId, coverLetter, cvUrl, createdAt |
| messages.json | id, senderId, receiverId, text, read, createdAt |
| notifications.json | id, userId, type (like / comment / request / accepted), fromUserId, postId?, read, createdAt |

Ответ API никогда не содержит passwordHash. Для ошибок — правильные статусы (400, 401, 403, 404) и тело `{ "message": "..." }`. На старте в JSON-файлах должны быть seed-данные: от 5 пользователей, 10 постов и 8 вакансий.

## 5. Распределение задач

| Кто | Блок | Что входит |
|---|---|---|
| Вместе (первые 2–3 часа) | Старт | Репозиторий и структура, db.js, Layout + Header, Auth целиком (register, login, authMiddleware), helper createNotification(), seed-данные, договорённость по моделям данных |
| Dev 1 — Fotima | Профиль и карьера | Profile (Experience, Education, Skills), Network / Connections, Search, Jobs |
| Dev 2 — Ibrohim | Контент и общение | Feed / Posts (likes, comments), Messaging, Notifications (страница + badge) |
| Вместе (последние 2–3 часа) | Финал | Responsive, исправление багов, README, подготовка демо |

Единственная связь между блоками — данные: Dev 2 читает connections.json (кому можно писать в Messaging), а Dev 1 вызывает createNotification() при connection request. Формат этих данных фиксируется на старте ([docs/api.md → Shared contracts](api.md#shared-contracts)).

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
