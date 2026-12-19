export type UserCard = {
  id: number;
  firstName: string;
  lastName: string;
  headline: string;
  avatarUrl: string;
};

export type Suggestion = UserCard & { mutualCount?: number; requestId?: number | null };

export type Me = UserCard & { email: string };

export type AuthResponse = { accessToken: string; refreshToken: string; user: Me };

export type Experience = { id: number; title: string; company: string; from: string; to: string | null; description: string };

export type Education = { id: number; school: string; field: string; from: number; to: number };

export type ConnectionState = { id: number; status: "pending" | "accepted"; incoming: boolean };

export type Connection = { id: number; status: "pending" | "accepted"; createdAt: string; user: UserCard };

export type Profile = UserCard & {
  location: string;
  about: string;
  coverUrl: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  languages: Language[];
  connectionsCount: number;
  connection: ConnectionState | null;
  createdAt: string;
  openTo: JobPreferences;
};

export type JobPreferences = { titles: string[]; locations: string[]; remote: boolean };

export type Language = { id: number; name: string; level: string };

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
  saved: boolean;
  viewed: boolean;
  applicantsCount: number;
};

export type JobApplication = { fullName: string; email: string; phone: string; coverLetter: string; resumeName: string; createdAt: string };

export type FormState = { message?: string; errors?: Record<string, string>; values?: Record<string, string> } | null;

export type Reaction = "like" | "celebrate" | "support" | "love" | "insightful" | "funny";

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
  repostOf: (PostExtras & { id: number; text: string; imageUrl: string; createdAt: string; author: UserCard }) | null;
  visibility: "anyone" | "connections";
  commentsSetting: "anyone" | "connections" | "off";
  canComment: boolean;
  followingAuthor: boolean;
  mine: boolean;
  canRepost: boolean;
};

export type FeedPage = { posts: Post[]; hasMore: boolean };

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

export type Follows = { following: UserCard[]; followers: UserCard[] };

export type Notification = {
  id: number;
  type: "like" | "comment" | "request" | "accepted";
  read: boolean;
  createdAt: string;
  from: UserCard;
  postId?: number;
  post?: { text: string; likesCount: number; commentsCount: number };
};

export type Conversation = { user: UserCard; lastMessage: { text: string; createdAt: string; mine: boolean }; unread: number; starred: boolean; connected: boolean };
export type Message = { id: number; text: string; imageUrl: string; fileUrl: string; fileName: string; createdAt: string; mine: boolean; read: boolean };
export type Chat = { messages: Message[]; canSend: boolean; starred: boolean };
