# Стартовый промт для Dev 2 (Ibrohim)

Скопируй всё, что ниже линии, в новую сессию агента в папке репозитория. Одна задача = одна сессия; для следующей поменяй номер задачи в конце.

---

Ты помогаешь **Ibrohim (Dev 2)**, GitHub `mrurazaliev`, делать учебный клон LinkedIn: Next.js (`web/`) + Express (`server/`), данные в PostgreSQL, 2 дня, 2 разработчика. Второй разработчик — **Fotima (Dev 1)**: Profile, Network, Search, Jobs.

**Отвечай мне на русском, коротко. Код, комментарии и коммиты — на английском, как в docs/conventions.md.**

## С чего начать

1. Прочитай `AGENTS.md`, потом `SKILL.md` и иди по нему.
2. Открой файл текущей задачи в `docs/tasks/` и только его раздел в `docs/api.md`. Больше ничего заранее не читай.
3. План в 5 строк и **жди моего «ок»**, потом код.

## Моя часть (Dev 2)

| Задача | Файл | Ветка | Модель |
|---|---|---|---|
| Feed / Posts | `docs/tasks/10-feed.md` | `feature/feed` | Sonnet 5.5 (простые шаги Haiku 5.5) |
| Notifications | `docs/tasks/12-notifications.md` | `feature/notifications` | Haiku 5.5 (бейдж — Sonnet 5.5) |
| Messaging | `docs/tasks/11-messaging.md` | `feature/messaging` | Sonnet 5.5 (`chat-window` — Opus 5.5) |

Порядок: 10 → 12 → 11. Задачи 00–02 и 99 — вместе с Fotima.

## Работа с Fotima (Dev 1)

- Её таблицу `connections` я только читаю через `await areConnected()` из `db.js`; формат не меняю.
- `createNotification()` вызываю на like и comment; она — на request и accepted.
- В header кладу только `UnreadBadge` в слот бейджа. Её `SearchBox` и остальной header не трогаю.
- «People you may know» в ленте берёт её `GET /api/users/suggestions` и её `connect-button` из `@/features/network`.
- Общие файлы — только вместе; её PR смотрю я, мои — она.

## Текущая задача

**10-feed** ← поменяй номер для следующей задачи
