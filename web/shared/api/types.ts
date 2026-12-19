// the API's JSON shapes (docs/api.md). Add a type here when you add an endpoint.

// a person as everyone sees them
export type UserCard = {
  id: number;
  firstName: string;
  lastName: string;
  headline: string;
  avatarUrl: string;
};

// a row of /api/users/suggestions: also how many of my connections know them
// requestId: a request I sent them that waits for an answer (the card says "Pending")
export type Suggestion = UserCard & { mutualCount?: number; requestId?: number | null };

// the logged-in user (/api/auth/me)
export type Me = UserCard & { email: string };

// login and register: a new token pair (see shared/api/tokens.ts) and who logged in
export type AuthResponse = { accessToken: string; refreshToken: string; user: Me };

// "2024-09" months; to = null means "Present"
export type Experience = { id: number; title: string; company: string; from: string; to: string | null; description: string };

export type Education = { id: number; school: string; field: string; from: number; to: number };

// the row between me and the person on the page; incoming = they sent it to me
export type ConnectionState = { id: number; status: "pending" | "accepted"; incoming: boolean };

// a row of /api/connections and /api/connections/requests; user = the other person
export type Connection = { id: number; status: "pending" | "accepted"; createdAt: string; user: UserCard };

// the full profile page (/api/users/:id)
export type Profile = UserCard & {
  location: string;
  about: string;
  coverUrl: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  languages: Language[]; // "English · Professional working"
  connectionsCount: number;
  connection: ConnectionState | null;
  createdAt: string;
  openTo: JobPreferences; // "Open to work"; empty lists = not looking
};

// the onboarding's "What kind of jobs are you interested in?"
export type JobPreferences = { titles: string[]; locations: string[]; remote: boolean };

// one row of the profile's Languages section
export type Language = { id: number; name: string; level: string };

// /api/jobs and /api/jobs/:id; applied = I already sent an application
export type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  type: "remote" | "office" | "hybrid";
  employmentType: "full-time" | "part-time" | "contract" | "internship";
  level: "internship" | "entry" | "associate" | "mid-senior";
  description: string;
  requirements: string[];
  createdAt: string;
  applied: boolean;
  saved: boolean;  // "Save" / "Saved"
  viewed: boolean; // I opened it before: "Viewed" in the list
  applicantsCount: number; // "16 people clicked apply"
};

// my application to a job (GET /api/jobs/:id/application), shown on the job page after I applied
export type JobApplication = { fullName: string; email: string; phone: string; coverLetter: string; resumeName: string; createdAt: string };

// what a form's server action returns: a message on top, one per field,
// and what was typed (React clears the form after an action, so it is filled back from here)
export type FormState = { message?: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

// LinkedIn's six reactions (the popup over Like)
export type Reaction = "like" | "celebrate" | "support" | "love" | "insightful" | "funny";

// /api/posts (task 10). imageUrl is "" when the post has no picture, a link or an uploaded data:image.
// myReaction = what I reacted with; topReactions = up to 3 most used, for the icons by the count;
// degree = "you" (my post), "1st" (connected) or "2nd"
// what the post window's extra tools add to a post (at most one of them)
export type PostEvent = { title: string; startsAt: string; place: string };
export type PostJob = { id: number; title: string; company: string; location: string; type: "office" | "hybrid" | "remote" };
export type PollOption = { id: number; text: string; votes: number };
export type Poll = { question: string; endsAt: string; ended: boolean; totalVotes: number; myVote: number | null; options: PollOption[] };
export type PostDocument = { url: string; name: string };
export type PostExtras = { event: PostEvent | null; job: PostJob | null; poll: Poll | null; document: PostDocument | null };

export type Post = PostExtras & {
  id: number;
  text: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  author: UserCard;
  likesCount: number;
  likedByMe: boolean;
  myReaction: Reaction | null;
  topReactions: Reaction[];
  degree: "you" | "1st" | "2nd";
  commentsCount: number;
  repostsCount: number;
  repostedByMe: boolean;
  // a repost shows this original inside its card
  repostOf: (PostExtras & { id: number; text: string; imageUrl: string; createdAt: string; author: UserCard }) | null;
  visibility: "anyone" | "connections"; // "Post to Anyone / Connections only"
  commentsSetting: "anyone" | "connections" | "off";
  canComment: boolean; // what commentsSetting means for me
  followingAuthor: boolean;
  mine: boolean;
  canRepost: boolean; // only public posts can be reposted
};

// GET /api/posts?offset=0: one page of the feed (10 posts) and whether older ones are left
export type FeedPage = { posts: Post[]; hasMore: boolean };

// /api/posts/:id/comments; parentId = the comment a reply answers (null for a comment); mine = I wrote it, so I can delete it
export type Comment = {
  id: number;
  postId: number;
  parentId: number | null;
  text: string;
  createdAt: string;
  author: UserCard;
  likesCount: number;
  likedByMe: boolean;
  mine: boolean;
};

// /api/follows: who I follow and who follows me
export type Follows = { following: UserCard[]; followers: UserCard[] };

// /api/notifications (task 12). postId and post (its first 120 characters and counts) only for like and comment
export type Notification = {
  id: number;
  type: "like" | "comment" | "request" | "accepted";
  read: boolean;
  createdAt: string;
  from: UserCard;
  postId?: number;
  post?: { text: string; likesCount: number; commentsCount: number };
};

// /api/conversations (task 11). mine = I sent it: right side, blue
// starred: ☆ in the chat header (the Starred filter); connected: for the Connections filter
export type Conversation = { user: UserCard; lastMessage: { text: string; createdAt: string; mine: boolean }; unread: number; starred: boolean; connected: boolean };
// imageUrl: a photo sent from the computer (data:image/…), "" for none
export type Message = { id: number; text: string; imageUrl: string; fileUrl: string; fileName: string; createdAt: string; mine: boolean; read: boolean };
// one chat: canSend is false when we are not (or no longer) connected
export type Chat = { messages: Message[]; canSend: boolean; starred: boolean };
