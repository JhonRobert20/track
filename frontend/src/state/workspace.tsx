import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../api';
import type { Page, Project, User } from '../types';

interface WorkspaceContextValue {
  projects: Project[];
  pages: Page[];
  users: User[];
  loaded: boolean;
  reload: () => Promise<void>;
  createProject: (name: string) => Promise<Project>;
  createPage: (projectId?: string | null) => Promise<Page>;
  patchPageLocal: (id: string, patch: Partial<Page>) => void;
  removePageLocal: (id: string) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

/** Proyectos y páginas que se muestran en la barra lateral. */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [pages, setPages] = useState<Page[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    const [p, pg, us] = await Promise.all([api.projects.list(), api.pages.list(), api.users()]);
    setProjects(p);
    setPages(pg);
    setUsers(us);
    setLoaded(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const createProject = async (name: string) => {
    const project = await api.projects.create(name);
    setProjects((prev) => [...prev, project]);
    return project;
  };

  const createPage = async (projectId: string | null = null) => {
    const page = await api.pages.create({ projectId, title: 'Sin título' });
    setPages((prev) => [...prev, page]);
    return page;
  };

  const patchPageLocal = (id: string, patch: Partial<Page>) =>
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const removePageLocal = (id: string) => setPages((prev) => prev.filter((p) => p.id !== id));

  return (
    <WorkspaceContext.Provider
      value={{ projects, pages, users, loaded, reload, createProject, createPage, patchPageLocal, removePageLocal }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error('useWorkspace fuera de WorkspaceProvider');
  return ctx;
}
