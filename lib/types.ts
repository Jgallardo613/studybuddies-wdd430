export type User = {
  id: number;
  name: string;
  email: string;
  password: string;
  avatar_url: string | null;
  created_at: string;
};

export type PublicUser = Omit<User, "password">;

export type NewUser = {
  name: string;
  email: string;
  password: string;
  avatar_url?: string | null;
};

export type StudyGroup = {
  id: number;
  name: string;
  description: string | null;
  subject: string;
  owner_id: number;
  created_at: string;
  visibility?: "public" | "private";
  memberCount?: number;
};

export type GroupMember = {
  id: number;
  group_id: number;
  user_id: number;
  joined_at: string;
};

export type StudySession = {
  id: number;
  group_id: number;
  title: string;
  description: string | null;
  scheduled_at: string;
  location: string | null;
  created_at: string;
  startsAt?: string;
  durationMinutes?: number;
  groupId?: number;
  groupName?: string;
};

export type Resource = {
  id: number;
  group_id: number;
  uploaded_by: number | null;
  title: string;
  url: string;
  created_at: string;
};

export type NewStudyGroup = Omit<StudyGroup, "id" | "created_at">;
export type NewStudySession = Omit<StudySession, "id" | "created_at">;
export type NewResource = Omit<Resource, "id" | "created_at">;

export type StudyGroupWithOwner = StudyGroup & {
  owner_name: string;
};

export type StudySessionWithGroup = StudySession & {
  group_name: string;
};

export interface GroupsResponse {
  groups: StudyGroup[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface DashboardResponse {
  groups: StudyGroup[];
  upcomingSessions: StudySession[];
}
