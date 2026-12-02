// lib/types.ts
// Shared TypeScript types for StudyBuddies

export type User = {
  id: number;
  name: string;
  email: string;
  password: string; // bcrypt hash, never send to the client
  avatar_url: string | null;
  created_at: string;
};

export type NewUser = Omit<User, "id" | "created_at">;
