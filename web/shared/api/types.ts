// the API's JSON shapes (docs/api.md). Add a type here when you add an endpoint.

// a person as everyone sees them
export type UserCard = {
  id: number;
  firstName: string;
  lastName: string;
  headline: string;
  avatarUrl: string;
};

// the logged-in user (/api/auth/me)
export type Me = UserCard & { email: string };

// login and register: a new token pair (see shared/api/tokens.ts) and who logged in
export type AuthResponse = { accessToken: string; refreshToken: string; user: Me };

// what a form's server action returns: a message on top, one per field,
// and what was typed (React clears the form after an action, so it is filled back from here)
export type FormState = { message?: string; errors?: Record<string, string>; values?: Record<string, string> } | null;
