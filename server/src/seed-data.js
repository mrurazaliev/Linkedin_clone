import bcrypt from 'bcryptjs';

// sample data for the database (npm run seed). Every seed user's password: password123
// Times are counted back from now, so the feed always shows "2h", "1d"... instead of old dates.

const HOUR = 60 * 60 * 1000;
const ago = (hours) => new Date(Date.now() - hours * HOUR).toISOString();
// the sample pictures live in the site itself (web/public/seed/), so the demo doesn't depend on other websites
const avatar = (n) => `/seed/avatar-${n}.jpg`;
const cover = (name) => `/seed/cover-${name}.jpg`;
const image = (name) => `/seed/post-${name}.jpg`;

// the sample users' password: password123 on your computer. On the real site (NODE_ENV=production)
// it must come from SEED_PASSWORD in .env, so the public README password doesn't open the demo accounts
export function seedPassword() {
  const password = process.env.SEED_PASSWORD ?? '';
  if (password.length >= 8) return password;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Set SEED_PASSWORD in server/.env before seeding the real site (at least 8 characters)');
  }
  return 'password123';
}

export function seedData() {
  const passwordHash = bcrypt.hashSync(seedPassword(), 10);

  const users = [
    {
      id: 1, firstName: 'Ibrohim', lastName: 'Rahimov', email: 'ibrohim@test.com', passwordHash,
      headline: 'Full-stack developer · Next.js, Node.js', location: 'Dushanbe, Tajikistan',
      about: 'I build web apps end to end: React and Next.js on the front, Node.js and Express on the back.',
      avatarUrl: avatar(12), coverUrl: cover('ibrohim'),
      experience: [
        { id: 1, title: 'Junior full-stack developer', company: 'Alif Tech', from: '2025-09', to: null, description: 'Internal dashboards with Next.js and REST APIs.' },
        { id: 2, title: 'Frontend intern', company: 'Babilon-M', from: '2025-02', to: '2025-08', description: 'Landing pages and a customer portal in React.' },
      ],
      education: [{ id: 1, school: 'Tajik Technical University', field: 'Computer Science', from: 2022, to: 2026 }],
      skills: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Express'],
      languages: [['Tajik', 'Native or bilingual'], ['Russian', 'Full professional'], ['English', 'Professional working']],
      createdAt: ago(24 * 60),
    },
    {
      id: 2, firstName: 'Fotima', lastName: 'Nazarova', email: 'fotima@test.com', passwordHash,
      headline: 'Frontend developer · React, Tailwind CSS', location: 'Dushanbe, Tajikistan',
      about: 'Frontend developer who cares about clean UI and fast pages.',
      avatarUrl: avatar(47), coverUrl: cover('fotima'),
      experience: [
        { id: 1, title: 'Frontend developer', company: 'Tcell', from: '2025-06', to: null, description: 'Self-care web app for subscribers.' },
      ],
      education: [{ id: 1, school: 'Tajik National University', field: 'Applied Mathematics', from: 2021, to: 2025 }],
      skills: ['React', 'Tailwind CSS', 'Figma', 'JavaScript'],
      languages: [['Tajik', 'Native or bilingual'], ['Russian', 'Professional working'], ['English', 'Limited working']],
      createdAt: ago(24 * 55),
    },
    {
      id: 3, firstName: 'Aziz', lastName: 'Karimov', email: 'aziz@test.com', passwordHash,
      headline: 'Backend engineer · Node.js, PostgreSQL', location: 'Tashkent, Uzbekistan',
      about: 'APIs, databases and making things fast.',
      avatarUrl: avatar(13), coverUrl: cover('aziz'),
      experience: [
        { id: 1, title: 'Backend engineer', company: 'Uzum', from: '2024-03', to: null, description: 'Order and payment services in Node.js.' },
        { id: 2, title: 'Backend developer', company: 'EPAM', from: '2022-01', to: '2024-02', description: 'REST APIs for a logistics client.' },
      ],
      education: [{ id: 1, school: 'Inha University in Tashkent', field: 'Software Engineering', from: 2018, to: 2022 }],
      skills: ['Node.js', 'PostgreSQL', 'Docker', 'Redis'],
      languages: [['Uzbek', 'Native or bilingual'], ['Russian', 'Full professional'], ['English', 'Professional working']],
      createdAt: ago(24 * 50),
    },
    {
      id: 4, firstName: 'Madina', lastName: 'Sharipova', email: 'madina@test.com', passwordHash,
      headline: 'HR manager · Hiring developers in Central Asia', location: 'Dushanbe, Tajikistan',
      about: 'I help tech companies find great developers.',
      avatarUrl: avatar(45), coverUrl: cover('madina'),
      experience: [{ id: 1, title: 'HR manager', company: 'Somon Air', from: '2023-05', to: null, description: 'IT and digital hiring.' }],
      education: [{ id: 1, school: 'Russian-Tajik Slavonic University', field: 'Psychology', from: 2016, to: 2020 }],
      skills: ['Recruiting', 'Interviewing', 'Employer branding'],
      languages: [['Tajik', 'Native or bilingual'], ['English', 'Full professional']],
      createdAt: ago(24 * 45),
    },
    {
      id: 5, firstName: 'Rustam', lastName: 'Yusupov', email: 'rustam@test.com', passwordHash,
      headline: 'Mobile developer · Flutter', location: 'Khujand, Tajikistan',
      about: 'Flutter apps for banks and delivery services.',
      avatarUrl: avatar(15), coverUrl: cover('rustam'),
      experience: [{ id: 1, title: 'Flutter developer', company: 'Dushanbe City Bank', from: '2024-01', to: null, description: 'The bank’s mobile app.' }],
      education: [{ id: 1, school: 'Khujand State University', field: 'Informatics', from: 2019, to: 2023 }],
      skills: ['Flutter', 'Dart', 'Firebase'],
      languages: [['Russian', 'Native or bilingual'], ['English', 'Elementary']],
      createdAt: ago(24 * 40),
    },
    {
      id: 6, firstName: 'Nilufar', lastName: 'Ahmedova', email: 'nilufar@test.com', passwordHash,
      headline: 'UI/UX designer', location: 'Remote',
      about: 'Designing simple products people enjoy.',
      avatarUrl: avatar(44), coverUrl: cover('nilufar'),
      experience: [{ id: 1, title: 'Product designer', company: 'Freelance', from: '2023-01', to: null, description: 'Web and mobile design for startups.' }],
      education: [{ id: 1, school: 'Tajik State Pedagogical University', field: 'Graphic Design', from: 2018, to: 2022 }],
      skills: ['Figma', 'UX research', 'Prototyping'],
      languages: [['Tajik', 'Native or bilingual'], ['Russian', 'Professional working']],
      createdAt: ago(24 * 35),
    },
  ];

  const posts = [
    { id: 1, authorId: 3, text: 'Moved our order service from callbacks to async/await this week. 400 lines shorter and much easier to read.', imageUrl: '', likes: [1, [2, 'insightful'], [5, 'celebrate']], createdAt: ago(2) },
    { id: 2, authorId: 4, text: 'We are hiring two junior frontend developers in Dushanbe. React and a bit of TypeScript is enough. Message me!', imageUrl: image('hiring'), likes: [1, [2, 'love'], 3, [5, 'support'], 6], createdAt: ago(5) },
    { id: 3, authorId: 1, text: 'Started a LinkedIn clone with Next.js and Express for our course. Two days, two developers. Wish us luck!', imageUrl: image('laptop'), likes: [[2, 'celebrate'], 3], createdAt: ago(8) },
    { id: 4, authorId: 2, text: 'Tailwind tip: `size-10` sets width and height at once. Small thing, saves a lot of typing.', imageUrl: '', likes: [1, 6], createdAt: ago(12) },
    { id: 5, authorId: 5, text: 'Shipped dark mode in our banking app today. The hardest part was not the code, it was agreeing on the grey.', imageUrl: image('phone'), likes: [6], createdAt: ago(20) },
    { id: 6, authorId: 6, text: 'Good design is mostly removing things. Today I removed three buttons from a checkout page and conversions went up.', imageUrl: image('design'), likes: [2, 4, 5], createdAt: ago(26) },
    { id: 7, authorId: 3, text: 'PostgreSQL indexes are not magic: an index on (user_id, created_at) took one of our queries from 900 ms to 4 ms.', imageUrl: '', likes: [1], createdAt: ago(34) },
    { id: 8, authorId: 1, text: 'Learned today: in Express 5 you can throw inside an async handler and the error handler catches it. No more try/catch everywhere.', imageUrl: '', likes: [3], createdAt: ago(48) },
    { id: 9, authorId: 4, text: 'Interview tip for juniors: say "I don’t know, but here is how I would find out". It beats guessing every time.', imageUrl: '', likes: [1, [2, 'insightful'], 3, [5, 'funny']], createdAt: ago(60) },
    { id: 10, authorId: 2, text: 'Finished the React course with my team. Next stop: Next.js App Router and server actions.', imageUrl: image('team'), likes: [1, 4], createdAt: ago(75) },
    { id: 11, authorId: 5, text: 'Flutter or React Native? After two years of Flutter my answer is: the one your team already knows.', imageUrl: '', likes: [], createdAt: ago(90) },
    { id: 12, authorId: 6, text: 'Free UI kit for Figma I made for students: buttons, inputs, cards. Link in the comments.', imageUrl: image('figma'), likes: [2, 5], createdAt: ago(110) },
  ].map((post) => ({ ...post, updatedAt: post.createdAt }));

  const comments = [
    { id: 1, postId: 1, authorId: 1, text: 'Async/await is so much cleaner. Did you hit any problems with error handling?', createdAt: ago(1.5) },
    { id: 2, postId: 1, authorId: 3, text: 'A few, but one error handler at the end fixed most of them.', createdAt: ago(1) },
    { id: 3, postId: 2, authorId: 2, text: 'Sent you a message!', createdAt: ago(4) },
    { id: 4, postId: 3, authorId: 2, text: 'We got this 💪', createdAt: ago(7) },
    { id: 5, postId: 3, authorId: 3, text: 'Good luck! Keep the API simple.', createdAt: ago(6) },
    { id: 6, postId: 4, authorId: 6, text: 'Didn’t know that one, thanks!', createdAt: ago(11) },
    { id: 7, postId: 6, authorId: 5, text: 'Which three buttons? Asking for a friend.', createdAt: ago(24) },
    { id: 8, postId: 9, authorId: 1, text: 'Best advice I got before my first interview.', createdAt: ago(58) },
    { id: 9, postId: 10, authorId: 4, text: 'Congrats to the whole team!', createdAt: ago(70) },
    { id: 10, postId: 12, authorId: 2, text: 'Downloaded it, very clean.', createdAt: ago(100) },
  ];

  // accepted pairs can message each other; 5 → 1 and 6 → 2 are waiting in "Incoming requests"
  const connections = [
    { id: 1, senderId: 1, receiverId: 2, status: 'accepted', createdAt: ago(24 * 30) },
    { id: 2, senderId: 3, receiverId: 1, status: 'accepted', createdAt: ago(24 * 20) },
    { id: 3, senderId: 1, receiverId: 4, status: 'accepted', createdAt: ago(24 * 10) },
    { id: 4, senderId: 2, receiverId: 3, status: 'accepted', createdAt: ago(24 * 8) },
    { id: 5, senderId: 5, receiverId: 1, status: 'pending', createdAt: ago(3) },
    { id: 6, senderId: 6, receiverId: 2, status: 'pending', createdAt: ago(9) },
  ];

  // employmentType: full-time | part-time | contract | internship; level: internship | entry | associate | mid-senior
  const job = (id, title, company, location, type, hours, description, requirements, employmentType = 'full-time', level = 'entry') =>
    ({ id, title, company, location, type, employmentType, level, description, requirements, createdAt: ago(hours) });

  const jobs = [
    job(1, 'Junior Frontend Developer', 'Alif Tech', 'Dushanbe', 'office', 6,
      'Build screens for our payment apps with React and Next.js together with a senior mentor.',
      ['React basics', 'HTML and CSS', 'Git', 'English to read docs']),
    job(2, 'Node.js Backend Developer', 'Uzum', 'Tashkent', 'hybrid', 20,
      'Work on order and delivery services used by millions of customers.',
      ['Node.js and Express', 'SQL', 'REST API design', '1+ year of experience'], 'full-time', 'associate'),
    job(3, 'Full-stack Developer (Next.js)', 'Somon Air', 'Dushanbe', 'hybrid', 30,
      'Booking website and internal tools: Next.js front end, Node.js API.',
      ['Next.js App Router', 'TypeScript', 'Node.js', 'Teamwork'], 'full-time', 'associate'),
    job(4, 'React Developer', 'EPAM', 'Remote', 'remote', 48,
      'Join a distributed team building dashboards for a European logistics client.',
      ['React and hooks', 'TypeScript', 'Unit tests', 'Upper-intermediate English'], 'contract', 'mid-senior'),
    job(5, 'Flutter Developer', 'Dushanbe City Bank', 'Dushanbe', 'office', 72,
      'Grow the bank’s mobile app: cards, transfers, payments.',
      ['Flutter and Dart', 'REST APIs', 'Published app is a plus']),
    job(6, 'UI/UX Designer', 'Tcell', 'Dushanbe', 'hybrid', 96,
      'Design the self-care app and website for our subscribers.',
      ['Figma', 'Portfolio', 'User research basics'], 'part-time', 'entry'),
    job(7, 'QA Engineer', 'Babilon-M', 'Dushanbe', 'office', 120,
      'Test web and mobile releases, write test cases and automate the boring parts.',
      ['Manual testing', 'Postman', 'Attention to detail']),
    job(8, 'DevOps Intern', 'Cloud Asia', 'Remote', 'remote', 150,
      'Help the team with CI/CD, Docker images and monitoring.',
      ['Linux basics', 'Docker', 'Wish to learn'], 'internship', 'internship'),
    job(9, 'Junior Python Developer', 'Humo', 'Khujand', 'office', 200,
      'Internal services and reports in Python and Django.',
      ['Python', 'Django or Flask', 'SQL basics']),
    job(10, 'Technical Recruiter', 'TalentHub', 'Tashkent', 'remote', 260,
      'Hire developers for our partners across Central Asia.',
      ['Recruiting experience', 'Know tech roles', 'Russian and English'], 'full-time', 'mid-senior'),
  ];

  // only between accepted connections
  const messages = [
    { id: 1, senderId: 2, receiverId: 1, text: 'Hi! Ready for tomorrow?', read: true, createdAt: ago(10) },
    { id: 2, senderId: 1, receiverId: 2, text: 'Yes! I take feed, messages and notifications.', read: true, createdAt: ago(9.9) },
    { id: 3, senderId: 2, receiverId: 1, text: 'Great, I take profile, network, search and jobs.', read: true, createdAt: ago(9.8) },
    { id: 4, senderId: 1, receiverId: 2, text: 'Let’s agree on connections.json first.', read: true, createdAt: ago(9.7) },
    { id: 5, senderId: 2, receiverId: 1, text: 'Done, it’s in docs/api.md 👍', read: false, createdAt: ago(1) },
    { id: 6, senderId: 3, receiverId: 1, text: 'Saw your post about the clone. Need help with Express?', read: true, createdAt: ago(7) },
    { id: 7, senderId: 1, receiverId: 3, text: 'Thanks! I’ll write if I get stuck.', read: true, createdAt: ago(6.5) },
    { id: 8, senderId: 3, receiverId: 2, text: 'Nice Tailwind tip today.', read: false, createdAt: ago(11) },
    { id: 9, senderId: 4, receiverId: 1, text: 'Hi Ibrohim, are you open to a junior frontend role?', read: false, createdAt: ago(4) },
    { id: 10, senderId: 1, receiverId: 4, text: 'Hi Madina! Yes, after the course. Can we talk next week?', read: false, createdAt: ago(3.5) },
  ];

  const notifications = [
    { id: 1, userId: 1, type: 'request', fromUserId: 5, read: false, createdAt: ago(3) },
    { id: 2, userId: 1, type: 'like', fromUserId: 2, postId: 3, read: false, createdAt: ago(7.5) },
    { id: 3, userId: 1, type: 'comment', fromUserId: 3, postId: 3, read: false, createdAt: ago(6) },
    { id: 4, userId: 2, type: 'request', fromUserId: 6, read: false, createdAt: ago(9) },
    { id: 5, userId: 2, type: 'like', fromUserId: 1, postId: 4, read: true, createdAt: ago(11.5) },
  ];

    // applications by other people (Ibrohim, id 1, has none, so he can apply anywhere)
  const applications = [
    { jobId: 1, userId: 2 }, { jobId: 1, userId: 3 }, { jobId: 1, userId: 6 },
    { jobId: 3, userId: 2 }, { jobId: 4, userId: 3 }, { jobId: 4, userId: 5 }, { jobId: 6, userId: 6 },
  ];

  return { users, posts, comments, connections, jobs, applications, messages, notifications };
}
