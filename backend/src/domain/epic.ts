/** Agrupa tareas de un proyecto por área (como las épicas de Jira). */
export interface Epic {
  id: string;
  projectId: string;
  name: string;
  color: string;
  /** Orden en filtros y selectores */
  position: number;
  createdAt: Date;
}

export const EPIC_COLORS = ['#E8C07D', '#C9A6E0', '#8FB3E8', '#9AC7A8', '#F2A97E', '#E89BA7', '#7FC4C0', '#B8B3E8'];
