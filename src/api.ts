const API_URL = import.meta.env.VITE_API_URL || "/api";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
};

export type RecordItem = {
  id: number;
  name: string;
  organization: string;
  category: string;
  location: string;
  mode: string;
  deadline: string;
  status: string;
  progress: number;
  skills: string;
  notes?: string;
  created_at?: string;
  goal_id?: number;
  sourceModule?: string;
  [key: string]: string | number | undefined;
};

export type SyncPayload = {
  user: AuthUser;
  skills: RecordItem[];
  internships: RecordItem[];
  hackathons: RecordItem[];
  goals: RecordItem[];
  milestones: RecordItem[];
  calendar: RecordItem[];
  state: Record<string, unknown>;
  syncedAt: string;
};

async function request<T = Record<string, unknown>>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "content-type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Cannot reach backend API server. Make sure 'npm run api' and MySQL Server are running."
    );
  }

  const text = await response.text();
  let result: Record<string, unknown> = {};
  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      if (response.status >= 500) {
        throw new Error(
          "Backend API server is unavailable on port 8787. Start it with 'npm run api'."
        );
      }
      throw new Error("Unexpected response from backend server.");
    }
  }

  if (!response.ok) {
    throw new Error(
      typeof result.error === "string" ? result.error : `Request failed (${response.status})`
    );
  }

  return result as T;
}

export const api = {
  health: () => request<{ ok: boolean; database: string }>("/health"),

  me: async (): Promise<AuthUser> => {
    const result = await request<{ user: AuthUser }>("/auth/me");
    return result.user;
  },

  login: async (identifier: string, password: string): Promise<AuthUser> => {
    const result = await request<{ user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ identifier, password }),
    });
    return result.user;
  },

  register: async (payload: {
    email: string;
    password: string;
    name?: string;
  }): Promise<AuthUser> => {
    const result = await request<{ user: AuthUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return result.user;
  },

  demoLogin: async (): Promise<AuthUser> => {
    const result = await request<{ user: AuthUser }>("/auth/demo", {
      method: "POST",
    });
    return result.user;
  },

  logout: () => request<{ ok: boolean }>("/auth/logout", { method: "POST" }),

  updateProfile: async (name: string): Promise<AuthUser> => {
    const result = await request<{ user: AuthUser; ok: boolean }>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify({ name }),
    });
    return result.user;
  },

  syncWorkspace: () => request<SyncPayload>("/sync"),

  loadState: () => request<{ state: Record<string, unknown> }>("/state"),

  saveState: (state: Record<string, unknown>) =>
    request<{ ok: boolean }>("/state", {
      method: "PUT",
      body: JSON.stringify({ state }),
    }),

  loadSkills: () => request<{ skills: RecordItem[] }>("/skills"),
  addSkill: (skill: Partial<RecordItem>) =>
    request<{ id: number; skill: RecordItem; ok: boolean }>("/skills", {
      method: "POST",
      body: JSON.stringify(skill),
    }),
  updateSkill: (id: number, skill: Partial<RecordItem>) =>
    request<{ skill: RecordItem; ok: boolean }>(`/skills/${id}`, {
      method: "PUT",
      body: JSON.stringify(skill),
    }),
  deleteSkill: (id: number) =>
    request<{ ok: boolean }>(`/skills/${id}`, {
      method: "DELETE",
    }),

  loadInternships: () => request<{ internships: RecordItem[] }>("/internships"),
  addInternship: (item: Partial<RecordItem>) =>
    request<{ id: number; internship: RecordItem; ok: boolean }>("/internships", {
      method: "POST",
      body: JSON.stringify(item),
    }),
  updateInternship: (id: number, item: Partial<RecordItem>) =>
    request<{ internship: RecordItem; ok: boolean }>(`/internships/${id}`, {
      method: "PUT",
      body: JSON.stringify(item),
    }),
  deleteInternship: (id: number) =>
    request<{ ok: boolean }>(`/internships/${id}`, {
      method: "DELETE",
    }),

  loadHackathons: () => request<{ hackathons: RecordItem[] }>("/hackathons"),
  addHackathon: (item: Partial<RecordItem>) =>
    request<{ id: number; hackathon: RecordItem; ok: boolean }>("/hackathons", {
      method: "POST",
      body: JSON.stringify(item),
    }),
  updateHackathon: (id: number, item: Partial<RecordItem>) =>
    request<{ hackathon: RecordItem; ok: boolean }>(`/hackathons/${id}`, {
      method: "PUT",
      body: JSON.stringify(item),
    }),
  deleteHackathon: (id: number) =>
    request<{ ok: boolean }>(`/hackathons/${id}`, {
      method: "DELETE",
    }),

  loadGoals: () => request<{ goals: RecordItem[] }>("/goals"),
  addGoal: (item: Partial<RecordItem>) =>
    request<{ id: number; goal: RecordItem; ok: boolean }>("/goals", {
      method: "POST",
      body: JSON.stringify(item),
    }),
  updateGoal: (id: number, item: Partial<RecordItem>) =>
    request<{ goal: RecordItem; ok: boolean }>(`/goals/${id}`, {
      method: "PUT",
      body: JSON.stringify(item),
    }),
  deleteGoal: (id: number) =>
    request<{ ok: boolean }>(`/goals/${id}`, {
      method: "DELETE",
    }),

  loadMilestones: (goalId?: number) =>
    request<{ milestones: RecordItem[] }>(
      goalId ? `/milestones?goalId=${goalId}` : "/milestones"
    ),
  addMilestone: (item: {
    goal_id: number;
    name: string;
    status?: string;
    deadline?: string;
    progress?: number;
  }) =>
    request<{ id: number; milestone: RecordItem; ok: boolean }>("/milestones", {
      method: "POST",
      body: JSON.stringify(item),
    }),
  updateMilestone: (id: number, item: Partial<RecordItem>) =>
    request<{ milestone: RecordItem; ok: boolean }>(`/milestones/${id}`, {
      method: "PUT",
      body: JSON.stringify(item),
    }),
  deleteMilestone: (id: number) =>
    request<{ ok: boolean }>(`/milestones/${id}`, {
      method: "DELETE",
    }),

  loadCalendar: () => request<{ events: RecordItem[] }>("/calendar"),
  addCalendarEvent: (item: Partial<RecordItem>) =>
    request<{ id: number; event: RecordItem; ok: boolean }>("/calendar", {
      method: "POST",
      body: JSON.stringify(item),
    }),
  updateCalendarEvent: (id: number, item: Partial<RecordItem>) =>
    request<{ event: RecordItem; ok: boolean }>(`/calendar/${id}`, {
      method: "PUT",
      body: JSON.stringify(item),
    }),
  deleteCalendarEvent: (id: number) =>
    request<{ ok: boolean }>(`/calendar/${id}`, {
      method: "DELETE",
    }),
};
