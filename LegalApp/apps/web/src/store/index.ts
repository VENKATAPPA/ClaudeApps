import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User, Notification, DashboardMetrics } from "@/types";

// ─── Auth Store ───────────────────────────────────────────────────────────────

interface AuthStore {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setTokens: (token: string, refreshToken: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setTokens: (token, refreshToken) => set({ token, refreshToken }),
      logout: () => set({ user: null, token: null, refreshToken: null, isAuthenticated: false }),
    }),
    {
      name: "nyayaone-auth",
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// ─── UI Store ─────────────────────────────────────────────────────────────────

interface UIStore {
  sidebarCollapsed: boolean;
  theme: "dark" | "light";
  commandPaletteOpen: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: "dark" | "light") => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleSidebar: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      theme: "dark",
      commandPaletteOpen: false,
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setTheme: (theme) => set({ theme }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
    }),
    {
      name: "nyayaone-ui",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// ─── Notification Store ───────────────────────────────────────────────────────

interface NotificationStore {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  addNotification: (notification) => {
    set((state) => ({
      notifications: [notification, ...state.notifications].slice(0, 100),
      unreadCount: state.unreadCount + (notification.read ? 0 : 1),
    }));
  },
  markAsRead: (id) => {
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      );
      return {
        notifications,
        unreadCount: notifications.filter((n) => !n.read).length,
      };
    });
  },
  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    }));
  },
  removeNotification: (id) => {
    set((state) => {
      const notifications = state.notifications.filter((n) => n.id !== id);
      return {
        notifications,
        unreadCount: notifications.filter((n) => !n.read).length,
      };
    });
  },
}));

// ─── Case Store ───────────────────────────────────────────────────────────────

interface CaseStore {
  selectedCaseId: string | null;
  caseFilter: {
    search: string;
    status: string[];
    priority: string[];
    caseType: string[];
  };
  setSelectedCase: (id: string | null) => void;
  setCaseFilter: (filter: Partial<CaseStore["caseFilter"]>) => void;
  resetCaseFilter: () => void;
}

export const useCaseStore = create<CaseStore>((set) => ({
  selectedCaseId: null,
  caseFilter: {
    search: "",
    status: [],
    priority: [],
    caseType: [],
  },
  setSelectedCase: (id) => set({ selectedCaseId: id }),
  setCaseFilter: (filter) =>
    set((state) => ({ caseFilter: { ...state.caseFilter, ...filter } })),
  resetCaseFilter: () =>
    set({ caseFilter: { search: "", status: [], priority: [], caseType: [] } }),
}));

// ─── eDiscovery Store ─────────────────────────────────────────────────────────

interface EDiscoveryStore {
  activeProjectId: string | null;
  selectedDocIds: Set<string>;
  reviewFilter: {
    reviewStatus: string[];
    aiRelevanceMin: number;
    aiPrivilegeMin: number;
    custodian: string;
    fileType: string[];
  };
  setActiveProject: (id: string | null) => void;
  toggleDocSelection: (id: string) => void;
  selectAllDocs: (ids: string[]) => void;
  clearDocSelection: () => void;
  setReviewFilter: (filter: Partial<EDiscoveryStore["reviewFilter"]>) => void;
}

export const useEDiscoveryStore = create<EDiscoveryStore>((set) => ({
  activeProjectId: null,
  selectedDocIds: new Set(),
  reviewFilter: {
    reviewStatus: [],
    aiRelevanceMin: 0,
    aiPrivilegeMin: 0,
    custodian: "",
    fileType: [],
  },
  setActiveProject: (id) => set({ activeProjectId: id }),
  toggleDocSelection: (id) =>
    set((state) => {
      const next = new Set(state.selectedDocIds);
      next.has(id) ? next.delete(id) : next.add(id);
      return { selectedDocIds: next };
    }),
  selectAllDocs: (ids) => set({ selectedDocIds: new Set(ids) }),
  clearDocSelection: () => set({ selectedDocIds: new Set() }),
  setReviewFilter: (filter) =>
    set((state) => ({ reviewFilter: { ...state.reviewFilter, ...filter } })),
}));

// ─── AI Copilot Store ─────────────────────────────────────────────────────────

interface CopilotStore {
  sessionId: string | null;
  contextItems: string[];
  isStreaming: boolean;
  addContextItem: (item: string) => void;
  removeContextItem: (item: string) => void;
  setStreaming: (streaming: boolean) => void;
  newSession: () => void;
}

export const useCopilotStore = create<CopilotStore>((set) => ({
  sessionId: null,
  contextItems: [],
  isStreaming: false,
  addContextItem: (item) =>
    set((state) => ({
      contextItems: state.contextItems.includes(item)
        ? state.contextItems
        : [...state.contextItems, item],
    })),
  removeContextItem: (item) =>
    set((state) => ({
      contextItems: state.contextItems.filter((c) => c !== item),
    })),
  setStreaming: (streaming) => set({ isStreaming: streaming }),
  newSession: () => set({ sessionId: crypto.randomUUID(), contextItems: [] }),
}));
