// The site's language: English (default) or Russian, picked in Settings → Language and kept in the "lang" cookie.
// Texts are written in English in the code; t("Home") looks the Russian up here. A text with no entry stays English,
// and what people write (posts, messages, names) is never translated.
export type Lang = "en" | "ru";
export const LANG_COOKIE = "lang";
export const LANGS: { value: Lang; label: string }[] = [
  { value: "en", label: "English (English)" },
  { value: "ru", label: "Русский (Russian)" },
];

const RU: Record<string, string> = {
  // header and menus
  Home: "Главная", Network: "Сеть", Jobs: "Вакансии", Messaging: "Сообщения", Notifications: "Уведомления",
  More: "Ещё", Me: "Я", Search: "Поиск", "For Business": "Для бизнеса", "Undo repost": "Отменить репост", "Show password": "Показать пароль", "Hide password": "Скрыть пароль", "Instantly bring this post to others’ feeds": "Сразу показать эту публикацию в лентах других", "Create a new post with this post attached": "Создать новую публикацию с этой внутри", "Remove your repost from feeds": "Убрать ваш репост из лент", "My apps": "Мои приложения", "Hire on Linkup": "Нанимайте в Linkup", "Find people to hire": "Найти людей для найма", "Your connections": "Ваши контакты",
  "Describe the job you want": "Опишите работу, которую ищете", "View profile": "Посмотреть профиль",
  "Settings & Privacy": "Настройки и конфиденциальность", Help: "Справка", Language: "Язык", "Sign out": "Выйти",
  "Search people": "Поиск людей", Invitations: "Приглашения", "Following & followers": "Подписки и подписчики",
  Groups: "Группы", Events: "Мероприятия", Pages: "Страницы", Newsletters: "Рассылки",
  // footer
  About: "О нас", Accessibility: "Специальные возможности", "Help Center": "Справочный центр",
  "Privacy & Terms": "Конфиденциальность и условия", "Ad Choices": "Настройки рекламы", Advertising: "Реклама",
  "Business Services": "Услуги для бизнеса", "Get the app": "Скачать приложение",
  // feed
  "Start a post": "Создать публикацию", Video: "Видео", Photo: "Фото", "Write article": "Написать статью",
  Like: "Нравится", Comment: "Комментировать", Repost: "Репост", Send: "Отправить", Post: "Опубликовать",
  "People you may know": "Возможно, вы знакомы", Connections: "Контакты", Connect: "Связаться",
  Pending: "Ожидание", Follow: "Отслеживать", Following: "Вы отслеживаете", Message: "Сообщение",
  "Add a comment…": "Добавить комментарий…", "Add a reply…": "Добавить ответ…", Reply: "Ответить",
  "Most relevant": "Самые релевантные", "Most recent": "Самые новые", "Share your thoughts…": "Чем вы хотите поделиться?",
  "Post to Anyone": "Видят все", "Post to Connections": "Видят контакты", "Comments: Anyone": "Комментарии: все",
  "Repost with your thoughts": "Репост с вашими мыслями",
  "Only public posts can be reposted": "Репостить можно только публичные посты",
  // network
  "Network overview": "Обзор сети", "Invites sent": "Отправлено", "Show less": "Свернуть", "Show more": "Показать ещё",
  "Manage invitations": "Управление приглашениями", Received: "Полученные", Sent: "Отправленные",
  Ignore: "Пропустить", Accept: "Принять", Withdraw: "Отозвать", Manage: "Управлять", "Show all": "Показать все",
  "No pending invitations": "Нет новых приглашений", "People you may know based on your recent activity": "Возможно, вы знакомы: на основе вашей недавней активности",
  Followers: "Подписчики", Remove: "Удалить",
  // jobs
  "Recent job searches": "Недавние поиски вакансий", Clear: "Очистить", "Search for jobs": "Поиск вакансий",
  "Start a search and we’ll share opportunities that meet your search criteria.": "Начните поиск, и мы покажем подходящие вакансии.",
  "Search now": "Искать", "Top job picks for you": "Лучшие вакансии для вас", "All jobs": "Все вакансии", "Job tracker: saved and applied": "Отслеживание: сохранённые и отклики",
  "Job tracker": "Отслеживание вакансий", "Date posted": "Дата публикации", Company: "Компания",
  "Workplace type": "Тип места работы", "Experience level": "Уровень опыта", "Employment type": "Тип занятости",
  "Under 10 applicants": "Меньше 10 откликов", "Clear all": "Сбросить все", Apply: "Откликнуться", Applied: "Отклик отправлен",
  Save: "Сохранить", Saved: "Сохранено", Viewed: "Просмотрено", "About the job": "О вакансии", Requirements: "Требования",
  "Get job alerts for this search": "Получать уведомления о вакансиях", Any: "Любой",
  // the jobs search form and a job's own page with the apply form
  "Title, skill or company": "Должность, навык или компания", City: "Город",
  "Back to results": "Все вакансии", Share: "Поделиться", "Link copied": "Ссылка скопирована",
  "Apply for this job": "Откликнуться на вакансию", "Your application": "Ваш отклик", "Application sent": "Отклик отправлен",
  "Office address": "Адрес офиса", Posted: "Опубликовано",
  "Full name": "ФИО", Phone: "Телефон", "Cover letter": "Сопроводительное письмо", Resume: "Резюме",
  "Enter your full name": "Введите ФИО", "Tell us about yourself": "Расскажите о себе",
  "Drag a file here or upload it": "Перетащите или загрузите файл", "pdf, doc or docx, up to 2 MB": "Файлы pdf, doc, docx размером не более 2 МБ",
  "Choose a pdf, doc or docx file": "Выберите файл pdf, doc или docx", "Send application": "Отправить отклик",
  "First and last name": "Имя Фамилия", "Phone number": "Номер телефона", "Upload your CV": "Загрузите CV", Upload: "Загрузить",
  "CV / Portfolio": "CV / Портфолио", "Why should we hire you?": "Почему мы должны взять именно Вас?",
  // messaging
  "Search messages": "Поиск сообщений", Focused: "Отсортированные", Other: "Другие", Unread: "Непрочитанные",
  Starred: "Помеченные", "Write a message…": "Напишите сообщение…", "Choose a conversation to start messaging.": "Выберите беседу, чтобы начать переписку.",
  TODAY: "СЕГОДНЯ", YESTERDAY: "ВЧЕРА",
  // notifications
  All: "Все", "My posts": "Мои публикации", Mentions: "Упоминания", "Mark all as read": "Отметить все как прочитанные",
  "Manage notifications": "Управление уведомлениями",
  // profile
  "Open to": "Открыт к", "Add profile section": "Добавить раздел", Experience: "Опыт работы", Education: "Образование",
  Skills: "Навыки", Languages: "Языки", "Contact info": "Контактные сведения", "Edit intro": "Изменить вступление",
  // settings
  Settings: "Настройки", "Account preferences": "Настройки аккаунта", "Sign in & security": "Вход и безопасность",
  "Select the language you use on Linkup": "Выберите язык, который вы используете в Linkup",
  "Account access": "Доступ к аккаунту", "Email address": "Адрес эл. почты", "Change password": "Сменить пароль",
  "Where you’re signed in": "Где выполнен вход", "Sign out of all sessions": "Выйти из всех сеансов",
  "Current password": "Текущий пароль", "New password": "Новый пароль", "Save password": "Сохранить пароль",
  "Password changed": "Пароль изменён", Back: "Назад",
  // sign in
  "Sign in": "Вход", "Join now": "Присоединиться", Email: "Эл. почта", Password: "Пароль",
  "Welcome to your professional community": "Добро пожаловать в ваше профессиональное сообщество", "First name": "Имя", "Last name": "Фамилия", "Password (6+ characters)": "Пароль (не менее 6 символов)", Headline: "Заголовок профиля", "Frontend developer at …": "Frontend-разработчик в …", "Please wait…": "Подождите…", "Agree & Join": "Принять и присоединиться", "Make the most of your professional life": "Получите максимум от своей профессиональной жизни", "Already on Linkup?": "Уже есть аккаунт в Linkup?", "Stay updated on your professional world": "Будьте в курсе событий в своей профессии", "New here?": "Впервые здесь?", Present: "Настоящее время", "Back to jobs": "Назад к вакансиям", "Turn off": "Отключить",
  "Explore": "Обзор", "Articles": "Статьи", "People": "Люди", "Sign in with email": "Войти по эл. почте", "New to Linkup? Join now": "Впервые в Linkup? Присоединяйтесь", "By joining you agree to Linkup’s rules: be kind, be real, keep it professional.": "Присоединяясь, вы принимаете правила Linkup: будьте вежливы, честны и профессиональны.", "Explore collaborative articles": "Ознакомьтесь с популярным контентом", "We’re unlocking community knowledge in a new way. People share their experience in posts, and you learn from it.": "Люди делятся опытом в публикациях, а вы учитесь на нём. Темы подобраны для вас.", "Career": "Карьера", "Productivity": "Продуктивность", "Finance": "Финансы", "Soft skills": "Гибкие навыки", "Project management": "Управление проектами", "Technology": "Технологии", "Leadership": "Лидерство", "E-commerce": "Электронная коммерция", "Find the right job or internship for you": "Найдите подходящую работу или стажировку", "Engineering": "Инженерное дело", "Business development": "Развитие бизнеса", "Administrative assistant": "Административный помощник", "Retail": "Розничная торговля", "Customer service": "Обслуживание клиентов", "Operations": "Операционная деятельность", "Information technology": "Информационные технологии", "Marketing": "Маркетинг", "Human resources": "Управление персоналом", "Post your job for millions of people to see": "Разместите свою вакансию для просмотра миллионами людей", "Post a job": "Разместить вакансию", "Connect with people who can help": "Установите контакт с людьми, которые могут помочь", "Find people you know": "Найти знакомых", "Learn the skills you need to succeed": "Освойте навыки, которые нужны для успеха", "Start learning": "Начать обучение", "Who is Linkup for?": "Кому будет полезен Linkup?", "Anyone looking to navigate their professional life.": "Любому специалисту, желающему развиваться профессионально.", "Find a coworker or classmate": "Найдите сотрудника или однокурсника", "Find a new job": "Найдите новую работу", "Find a course or training": "Найдите курс или тренинг", "Join your colleagues, classmates, and friends on Linkup.": "Присоединяйтесь к своим коллегам, однокурсникам и друзьям в Linkup.", "Get started": "Начать", "Where do you study?": "Где вы учитесь?", "What’s your most recent job title?": "Какая у вас последняя должность?", "Hi": "Здравствуйте,", "Your profile helps you discover new people and opportunities. You can change it later.": "Профиль поможет найти новых людей и возможности. Его всегда можно изменить.", "I’m a student": "Я студент", "School or college/university*": "Школа, колледж или университет*", "Field of study*": "Специальность*", "Ex: Computer Science": "Например: Computer Science", "Start year*": "Год начала*", "End year (or expected)*": "Год окончания (или ожидаемый)*", "Most recent job title*": "Последняя должность*", "Most recent company*": "Последняя компания*", "Ex: Frontend developer": "Например: Frontend developer", "Continue": "Продолжить", "What kind of jobs are you interested in?": "Какая работа вас интересует?", "Choose up to 5 job titles and locations. We’ll show them on your profile as Open to work.": "Выберите до 5 должностей и городов. Мы покажем их в профиле в блоке «Открыт к работе».", "Job titles": "Должности", "Locations": "Местоположения", "Ex: Dushanbe": "Например: Душанбе", "I’m open to remote work": "Готов(а) к удалённой работе", "Skip": "Пропустить", "You’ve chosen 5": "Уже выбрано 5", "Add": "Добавить", "Enter your job title": "Укажите должность", "Enter your company": "Укажите компанию", "School is required": "Укажите учебное заведение", "Field of study is required": "Укажите специальность", "Choose up to 5": "Выберите не больше 5", "Open to work": "Открыт(а) к работе", "Popular on Linkup": "Популярно в Linkup", "The most talked-about posts right now": "Самые обсуждаемые публикации сейчас", "Sort by:": "Сортировка:", Newest: "Сначала новые", "reacted to your post": "оценил(а) вашу публикацию", "commented on your post": "прокомментировал(а) вашу публикацию", "wants to connect with you": "хочет установить с вами контакт", "accepted your invitation to connect": "принял(а) ваше приглашение установить контакт", "View invitation": "Посмотреть приглашение", "No notifications yet. Reactions, comments and invitations show up here.": "Уведомлений пока нет. Здесь появятся реакции, комментарии и приглашения.", "Nothing new here yet.": "Здесь пока ничего нового.", "See who’s hiring on Linkup": "Узнайте, кто нанимает в Linkup", "Open Jobs": "Открыть вакансии", "Based on the newest jobs on the site": "На основе самых новых вакансий на сайте", "Change profile photo": "Изменить фото профиля", "Change background photo": "Изменить фоновое фото", "Profile photo": "Фото профиля", "Background photo": "Фоновое фото", "Upload photo": "Загрузить фото", Delete: "Удалить", "Saving…": "Сохранение…", "Choose a job on the left to see it here.": "Выберите вакансию слева, чтобы увидеть её здесь.", Article: "Статья", "1st": "1-й", "2nd": "2-й", "This person doesn’t exist": "Такого пользователя нет", "Select a conversation": "Выберите переписку", "Pick a chat on the left, or start one with a connection.": "Откройте чат слева или начните новый с одним из контактов.", "Message a connection": "Написать контакту", "Actively recruiting": "Активно нанимает", h: "ч", comments: "комментариев", Dushanbe: "Душанбе", Khujand: "Худжанд", "accepted your invitation": "принял(а) ваше приглашение", "We’re hiring two frontend developers in Dushanbe. React, TypeScript, a friendly team and remote Fridays. Send me a message!": "Ищем двух frontend-разработчиков в Душанбе. React, TypeScript, дружная команда и удалённые пятницы. Пишите мне!", "How I moved from Flutter to the web in 30 days: my notes": "Как я перешёл с Flutter на веб за 30 дней: мои заметки", "and others are already on Linkup": "и другие уже в Linkup", "Ex: Tajik National University": "Например: Таджикский национальный университет", "Ex: Somon Digital": "Например: Somon Digital",
  "Loading…": "Загрузка…", "Sending…": "Отправка…", "Close": "Закрыть", "You": "Вы", "More options": "Ещё", "No messages yet.": "Сообщений пока нет.", "New message": "Новое сообщение", "Manage conversations": "Управление переписками", "Type a name or multiple names": "Введите одно или несколько имён", "Suggested": "Рекомендуемые", "No connections found": "Контакты не найдены", "connections": "контакты", "connection": "контакт",
  "1 day": "1 день", "1 week": "1 неделя", "2 weeks": "2 недели", "3 days": "3 дня", "Add a document": "Добавить документ", "Add an emoji": "Добавить эмодзи", "Add option": "Добавить вариант", "Address or venue*": "Адрес или место*", "Associate": "Специалист", "Attach a file": "Прикрепить файл", "Choose a PDF file": "Выберите PDF-файл", "Choose file": "Выбрать файл", "Company*": "Компания*", "Contract": "Контракт", "Create a poll": "Создать опрос", "Create an event": "Создать мероприятие", "Date and time*": "Дата и время*", "Document title*": "Название документа*", "Done": "Готово", "Download": "Скачать", "E.g., How do you commute to work?": "Например: как вы добираетесь до работы?", "E.g., Public transport": "Например: общественный транспорт", "Edit": "Изменить", "Entry level": "Начальный уровень", "Event": "Мероприятие", "Event name*": "Название мероприятия*", "Full-time": "Полный день", "Hiring": "Мы нанимаем", "Hybrid": "Гибрид", "Internship": "Стажировка", "Job title*": "Должность*", "Job type": "Тип занятости", "Location*": "Местоположение*", "Mid-Senior level": "Средний и высокий уровень", "On-site": "В офисе", "Online event": "Онлайн-мероприятие", "Open": "Открыть", "Option": "Вариант", "PDF, up to 2 MB": "PDF, до 2 МБ", "Part-time": "Неполный день", "Poll duration": "Длительность опроса", "Poll ended": "Опрос завершён", "Remote": "Удалённо", "Remove file": "Убрать файл", "Sent a photo": "Отправлено фото", "Share a document": "Поделиться документом", "Share that you're hiring": "Сообщить о найме", "View job": "Смотреть вакансию", "You can see how people vote.": "Вы видите, как голосуют люди.", "Your question*": "Ваш вопрос*", "vote": "голос", "votes": "голосов",
  // feed: infinite scroll
  "No posts yet. Write the first one.": "Постов пока нет. Напишите первый.",
  "Loading more posts": "Загружаем ещё посты",
  "Couldn't load more posts.": "Не удалось загрузить посты.",
  "Try again": "Повторить",
  "You're all caught up": "Вы посмотрели все посты",
};

// Counted words. Russian has three forms: 1 контакт, 2 контакта, 5 контактов. Keyed by the English plural
const RU_COUNT: Record<string, [string, string, string]> = {
  connections: ["контакт", "контакта", "контактов"],
  "mutual connections": ["общий контакт", "общих контакта", "общих контактов"],
  "people clicked apply": ["человек откликнулся", "человека откликнулись", "человек откликнулись"],
  yrs: ["г.", "г.", "л."],
  mos: ["мес.", "мес.", "мес."],
  reactions: ["реакция", "реакции", "реакций"],
  results: ["результат", "результата", "результатов"],
  comments: ["комментарий", "комментария", "комментариев"],
};

// which of the three Russian forms: 1, 21 -> 0; 2–4, 22–24 -> 1; the rest (5–20, 11–14) -> 2
function ruForm(n: number) {
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return 0;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return 1;
  return 2;
}

// "4 connections" / "4 контакта". one and many are the English words
export function countText(lang: Lang, n: number, one: string, many: string) {
  const forms = RU_COUNT[many];
  if (lang === "ru" && forms) return `${n} ${forms[ruForm(n)]}`;
  return `${n} ${n === 1 ? one : many}`;
}

export function translate(lang: Lang, text: string) {
  return lang === "ru" ? RU[text] ?? text : text;
}
