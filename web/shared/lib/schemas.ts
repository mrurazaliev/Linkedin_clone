import { z } from "zod";
import type { FormState } from "@/shared/api/types";

// The same form rules as the API (server/src/schemas.js), so a server action can show the errors
// before it calls the API. The API checks again: that check is the one that really counts.
// Keep the two files in step: same fields, same limits, same messages.

// a text field: missing becomes "", spaces around it are cut off
const text = (max: number, message?: string) => z.preprocess((value) => String(value ?? "").trim(), z.string().max(max, message));
const required = (message: string, max = 200, tooLong = `Keep it under ${max} characters`) => text(max, tooLong).pipe(z.string().min(1, message));

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const email = (message: string) => text(200, message).pipe(z.string().toLowerCase().regex(EMAIL, message));

// a picture: a link, one picked on the computer (data:image/..., about 2 MB of picture at most),
// or one of the sample pictures that come with the site (/seed/avatar-12.jpg)
export const MAX_FILE_LENGTH = 3_000_000;
const PICTURE = /^(https?:\/\/|data:image\/(png|jpeg|webp|gif);base64,|\/seed\/[\w.-]+$)/;
const picture = (message: string) => text(MAX_FILE_LENGTH, "This picture is too big. Choose one under 2 MB")
  .refine((value) => !value || PICTURE.test(value), message);

// ---------- auth ----------

export const registerSchema = z.object({
  firstName: required("First name is required", 50),
  lastName: required("Last name is required", 50),
  email: email("Enter a valid email"),
  password: z.preprocess((value) => String(value ?? ""), z.string().min(6, "Password must be at least 6 characters").max(100, "Keep it under 100 characters")),
  headline: required("Headline is required", 220),
});

export const loginSchema = z.object({
  email: text(200).pipe(z.string().toLowerCase().min(1, "Enter email and password")),
  password: z.preprocess((value) => String(value ?? ""), z.string().min(1, "Enter email and password")),
});

export const passwordSchema = z.object({
  currentPassword: z.preprocess((value) => String(value ?? ""), z.string().min(1, "Enter your current password")),
  newPassword: z.preprocess((value) => String(value ?? ""), z.string().min(6, "Use at least 6 characters").max(100, "Keep it under 100 characters")),
  // the browser"s own refresh token: that one session stays logged in, every other one is signed out
  refreshToken: text(2000),
});

// ---------- posts ----------

export const postSchema = z.object({
  text: text(3000, "Keep it under 3000 characters"),
  imageUrl: picture("Image link must start with http:// or https://"),
  // missing = the defaults, so the edit form keeps working
  visibility: text(20).pipe(z.enum(["", "anyone", "connections"], "Choose Anyone or Connections only")).transform((v) => v || "anyone"),
  commentsSetting: text(20).pipe(z.enum(["", "anyone", "connections", "off"], "Choose Anyone, Connections only or Off")).transform((v) => v || "anyone"),
});

// what the post window adds besides text and picture. kind = "" means nothing extra
export const eventSchema = z.object({
  eventTitle: required("Give the event a name", 100, "Keep the name under 100 characters"),
  eventStartsAt: text(40).pipe(z.coerce.date("Choose the date and time")),
  eventPlace: text(200).transform((v) => v || "Online"),
});

export const jobPostSchema = z.object({
  jobTitle: required("Write the job title", 100),
  jobCompany: required("Write the company", 100),
  jobLocation: required("Write the city", 100),
  jobType: text(20).transform((v) => v || "office").pipe(z.enum(["office", "hybrid", "remote"], "Choose on-site, hybrid or remote")),
  jobEmployment: text(20).transform((v) => v || "full-time").pipe(z.enum(["full-time", "part-time", "contract", "internship"], "Choose the job type")),
  jobLevel: text(20).transform((v) => v || "entry").pipe(z.enum(["internship", "entry", "associate", "mid-senior"], "Choose the experience level")),
  jobDescription: text(5000, "Keep it under 5000 characters"),
});

export const pollSchema = z.object({
  pollQuestion: required("Write your question", 140, "Keep the question under 140 characters"),
  // pollOption1 ... pollOption4: the empty ones are left out
  pollOption1: text(30, "Keep each option under 30 characters"),
  pollOption2: text(30, "Keep each option under 30 characters"),
  pollOption3: text(30, "Keep each option under 30 characters"),
  pollOption4: text(30, "Keep each option under 30 characters"),
  pollDays: z.preprocess((value) => Number(value) || 7, z.union([z.literal(1), z.literal(3), z.literal(7), z.literal(14)], "Choose how long the poll runs")),
}).refine((poll) => [poll.pollOption1, poll.pollOption2, poll.pollOption3, poll.pollOption4].filter(Boolean).length >= 2, {
  message: "Add at least 2 options", path: ["pollOption1"],
});

export const documentSchema = z.object({
  documentUrl: text(MAX_FILE_LENGTH, "This file is too big. Choose a PDF under 2 MB").pipe(z.string().regex(/^data:application\/pdf;base64,/, "Choose a PDF file")),
  documentName: text(200).transform((v) => v || "Document.pdf"),
});

export const commentSchema = z.object({
  text: required("Write a comment first", 1250, "Keep it under 1250 characters"),
  parentId: z.preprocess((value) => (value ? Number(value) : null), z.number().int().positive().nullable()),
});

export const repostSchema = z.object({
  text: text(3000, "Keep it under 3000 characters"),
});

// ---------- messages ----------

export const messageSchema = z.object({
  text: text(2000, "Keep it under 2000 characters"),
  imageUrl: text(MAX_FILE_LENGTH, "This picture is too big. Choose one under 2 MB")
    .refine((value) => !value || /^data:image\/(png|jpeg|webp|gif);base64,/.test(value), "Choose a PNG, JPEG, WebP or GIF picture"),
  // any file as a data URL with its name
  fileUrl: text(MAX_FILE_LENGTH, "This file is too big. Choose one under 2 MB")
    .refine((value) => !value || /^data:[\w.+-]*\/?[\w.+-]*;base64,/.test(value), "This file could not be read. Choose it again"),
  fileName: z.preprocess((value) => String(value ?? "").trim().slice(0, 200), z.string()),
})
  .refine((m) => m.text || m.imageUrl || m.fileUrl, { message: "Write a message first", path: ["text"] })
  .refine((m) => !m.fileUrl || m.fileName, { message: "The file needs a name", path: ["fileName"] });

// ---------- profile ----------

export const profileSchema = z.object({
  firstName: required("First name is required", 50),
  lastName: required("Last name is required", 50),
  headline: required("Headline is required", 220),
  location: text(100, "Keep it under 100 characters"),
  about: text(2600, "Keep it under 2600 characters"),
  avatarUrl: picture("Choose a picture from your computer"),
  coverUrl: picture("Choose a picture from your computer"),
});

// "2024-09" months, to = "" means "Present"
const MONTH = /^\d{4}-\d{2}$/;
export const experienceSchema = z.object({
  title: required("Title is required", 100),
  company: required("Company is required", 100),
  from: required("Start date is required", 7).pipe(z.string().regex(MONTH, "Start date is required")),
  to: text(7).refine((value) => !value || MONTH.test(value), "Choose the end date").transform((v) => v || null),
  description: text(2000, "Keep it under 2000 characters"),
}).refine((e) => !e.to || e.to >= e.from, { message: "End date is before the start", path: ["to"] });

export const educationSchema = z.object({
  school: required("School is required", 100),
  field: required("Field of study is required", 100),
  from: z.coerce.number("Enter the start year").int("Enter the start year").min(1950, "Enter the start year").max(2100, "Enter the start year"),
  to: z.coerce.number("End year must be after the start year").int("End year must be after the start year").max(2100, "End year must be after the start year"),
}).refine((e) => e.to >= e.from, { message: "End year must be after the start year", path: ["to"] });

export const skillSchema = z.object({
  skill: required("Skill is required", 50),
});

// "What kind of jobs are you interested in?": up to 5 job titles and 5 cities, and "Open to remote"
const shortList = z.array(text(60, "Keep each one under 60 characters")).max(5, "Choose up to 5").default([])
  .transform((list) => [...new Set(list.filter(Boolean))]);
export const jobPreferencesSchema = z.object({
  titles: shortList,
  locations: shortList,
  remote: z.boolean().default(false),
});

// the onboarding's first step for someone who works: "Most recent job title" and "Most recent company".
// Saved as an experience that starts this month (web only: the API gets an experienceSchema form)
export const recentJobSchema = z.object({
  title: required("Enter your job title", 100),
  company: required("Enter your company", 100),
});

export const LANGUAGE_LEVELS = ["Elementary", "Limited working", "Professional working", "Full professional", "Native or bilingual"] as const;
export const languageSchema = z.object({
  name: required("Language is required", 40, "Keep it under 40 characters"),
  level: text(40).pipe(z.enum(LANGUAGE_LEVELS, "Choose a level")),
});

// ---------- jobs ----------

export const applySchema = z.object({
  fullName: text(100, "Keep it under 100 characters").pipe(z.string().min(3, "Enter your full name")),
  email: email("Enter a valid e-mail"),
  phone: text(20, "Enter a phone number, for example +992 93 123 45 67").pipe(z.string().regex(/^\+?[\d\s()-]{7,20}$/, "Enter a phone number, for example +992 93 123 45 67")),
  coverLetter: required("Write a few words about yourself", 3000),
  resumeUrl: text(MAX_FILE_LENGTH, "This file is too big. Choose one under 2 MB"),
  resumeName: text(200),
}).refine((form) => form.resumeUrl.startsWith("data:") && /\.(pdf|docx?)$/i.test(form.resumeName), {
  message: "Upload your resume: a pdf, doc or docx file", path: ["resume"],
});

// Checks a form with a schema. null when it's fine, or the FormState the form shows:
// one message per field, the first one on top, and what was typed so nothing is lost.
export function checkForm(schema: z.ZodType, values: Record<string, unknown>, shown: Record<string, string> = {}): FormState {
  const result = schema.safeParse(values);
  if (result.success) return null;
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) errors[field] = issue.message;
  }
  return { message: Object.values(errors)[0], errors, values: shown };
}
