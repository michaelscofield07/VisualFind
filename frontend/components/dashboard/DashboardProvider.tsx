'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CLUSTER_SEED,
  EXPORT_SEED,
  INITIAL_IMAGES,
  INITIAL_RECENT_SEARCHES,
  SMART_GROUP_SEED,
  type Cluster,
  type DashImage,
  type ExportJob,
  type RecentSearch,
  type SmartGroup,
} from '@/lib/dashboard';

export type ToastTone = 'success' | 'error' | 'info';

export type Toast = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
};

export type Theme = 'dark' | 'light';

export type Preferences = {
  notifications: boolean;
  autoTags: boolean;
  showSimilarity: boolean;
};

type DashboardContextValue = {
  images: DashImage[];
  recents: RecentSearch[];
  groups: SmartGroup[];
  clusters: Cluster[];
  exports: ExportJob[];
  preferences: Preferences;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  setPreference: (key: keyof Preferences, value: boolean) => void;
  addImages: (images: DashImage[]) => void;
  removeImages: (ids: string[]) => void;
  removeImage: (id: string) => void;
  updateImage: (id: string, patch: Partial<DashImage>) => void;
  addRecent: (query: string, results: number) => void;
  removeRecent: (id: string) => void;
  clearRecents: () => void;
  addGroup: (group: SmartGroup) => void;
  updateGroup: (id: string, patch: Partial<SmartGroup>) => void;
  removeGroup: (id: string) => void;
  renameCluster: (id: string, name: string) => void;
  updateCluster: (id: string, patch: Partial<Cluster>) => void;
  addExport: (job: ExportJob) => void;
  updateExport: (id: string, patch: Partial<ExportJob>) => void;
  removeExport: (id: string) => void;
  toasts: Toast[];
  toast: (input: ToastInput) => void;
  dismissToast: (id: string) => void;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

const DEFAULT_PREFERENCES: Preferences = {
  notifications: true,
  autoTags: true,
  showSimilarity: true,
};

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const [images, setImages] = useState<DashImage[]>(INITIAL_IMAGES);
  const [recents, setRecents] = useState<RecentSearch[]>(INITIAL_RECENT_SEARCHES);
  const [groups, setGroups] = useState<SmartGroup[]>(SMART_GROUP_SEED);
  const [clusters, setClusters] = useState<Cluster[]>(CLUSTER_SEED);
  const [exports, setExports] = useState<ExportJob[]>(EXPORT_SEED);
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [theme, setThemeState] = useState<Theme>('dark');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem('vf-theme');
      if (stored === 'light' || stored === 'dark') setThemeState(stored);
      const storedPrefs = window.localStorage.getItem('vf-preferences');
      if (storedPrefs) {
        const parsed = JSON.parse(storedPrefs) as Partial<Preferences>;
        setPreferences((current) => ({ ...current, ...parsed }));
      }
    } catch {
      /* localStorage can be unavailable in private modes — the prototype still works. */
    }
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem('vf-theme', next);
    } catch {
      /* ignore */
    }
  }, []);

  const setPreference = useCallback((key: keyof Preferences, value: boolean) => {
    setPreferences((current) => {
      const next = { ...current, [key]: value };
      try {
        window.localStorage.setItem('vf-preferences', JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((current) => current.filter((item) => item.id !== id));
    const timer = timers.current[id];
    if (timer) {
      clearTimeout(timer);
      delete timers.current[id];
    }
  }, []);

  const toast = useCallback(({ title, description, tone = 'info' }: ToastInput) => {
    counter.current += 1;
    const id = `toast-${counter.current}`;
    setToasts((current) => [...current.slice(-3), { id, title, description, tone }]);
    timers.current[id] = setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
      delete timers.current[id];
    }, 4400);
  }, []);

  const addImages = useCallback((incoming: DashImage[]) => {
    if (!incoming.length) return;
    setImages((current) => [...incoming, ...current]);
  }, []);

  const removeImages = useCallback((ids: string[]) => {
    if (!ids.length) return;
    setImages((current) => {
      current
        .filter((image) => ids.includes(image.id))
        .forEach((image) => {
          if (image.src?.startsWith('blob:')) URL.revokeObjectURL(image.src);
        });
      return current.filter((image) => !ids.includes(image.id));
    });
  }, []);

  const removeImage = useCallback(
    (id: string) => {
      removeImages([id]);
    },
    [removeImages],
  );

  const updateImage = useCallback((id: string, patch: Partial<DashImage>) => {
    setImages((current) =>
      current.map((image) => (image.id === id ? { ...image, ...patch, id: image.id } : image)),
    );
  }, []);

  const addRecent = useCallback((query: string, results: number) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    setRecents((current) => {
      const existing = current.find((item) => item.query.toLowerCase() === key);
      if (existing) {
        return [
          { ...existing, results, when: 'Just now', at: Date.now() },
          ...current.filter((item) => item.id !== existing.id),
        ].slice(0, 8);
      }
      return [
        {
          id: `${key.replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
          query: trimmed,
          results,
          when: 'Just now',
          at: Date.now(),
        },
        ...current,
      ].slice(0, 8);
    });
  }, []);

  const removeRecent = useCallback((id: string) => {
    setRecents((current) => current.filter((item) => item.id !== id));
  }, []);

  const clearRecents = useCallback(() => {
    setRecents([]);
  }, []);

  const addGroup = useCallback((group: SmartGroup) => {
    setGroups((current) => [group, ...current]);
  }, []);

  const updateGroup = useCallback((id: string, patch: Partial<SmartGroup>) => {
    setGroups((current) =>
      current.map((group) => (group.id === id ? { ...group, ...patch, id: group.id } : group)),
    );
  }, []);

  const removeGroup = useCallback((id: string) => {
    setGroups((current) => current.filter((group) => group.id !== id));
  }, []);

  const renameCluster = useCallback((id: string, name: string) => {
    setClusters((current) =>
      current.map((cluster) => (cluster.id === id ? { ...cluster, name } : cluster)),
    );
  }, []);

  const updateCluster = useCallback((id: string, patch: Partial<Cluster>) => {
    setClusters((current) =>
      current.map((cluster) => (cluster.id === id ? { ...cluster, ...patch, id: cluster.id } : cluster)),
    );
  }, []);

  const addExport = useCallback((job: ExportJob) => {
    setExports((current) => [job, ...current]);
  }, []);

  const updateExport = useCallback((id: string, patch: Partial<ExportJob>) => {
    setExports((current) =>
      current.map((job) => (job.id === id ? { ...job, ...patch, id: job.id } : job)),
    );
  }, []);

  const removeExport = useCallback((id: string) => {
    setExports((current) => current.filter((job) => job.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      images,
      recents,
      groups,
      clusters,
      exports,
      preferences,
      theme,
      setTheme,
      setPreference,
      addImages,
      removeImages,
      removeImage,
      updateImage,
      addRecent,
      removeRecent,
      clearRecents,
      addGroup,
      updateGroup,
      removeGroup,
      renameCluster,
      updateCluster,
      addExport,
      updateExport,
      removeExport,
      toasts,
      toast,
      dismissToast,
    }),
    [
      images,
      recents,
      groups,
      clusters,
      exports,
      preferences,
      theme,
      setTheme,
      setPreference,
      addImages,
      removeImages,
      removeImage,
      updateImage,
      addRecent,
      removeRecent,
      clearRecents,
      addGroup,
      updateGroup,
      removeGroup,
      renameCluster,
      updateCluster,
      addExport,
      updateExport,
      removeExport,
      toasts,
      toast,
      dismissToast,
    ],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used inside DashboardProvider');
  }
  return context;
}
