import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../state/auth';
import { useWorkspace } from '../state/workspace';
import { displayName } from '../types';
import { Avatar } from './Meta';
import { PasswordModal } from './PasswordModal';

const navClass = ({ isActive }: { isActive: boolean }) => `nav-item${isActive ? ' active' : ''}`;

export function Sidebar() {
  const { projects, pages, createProject, createPage } = useWorkspace();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [changingPassword, setChangingPassword] = useState(false);

  const newProject = async () => {
    const name = window.prompt('Nombre del proyecto');
    if (!name?.trim()) return;
    try {
      const project = await createProject(name.trim());
      navigate(`/p/${project.id}/board`);
    } catch (e) {
      alert((e as Error).message);
    }
  };

  const newPage = async () => {
    const page = await createPage(null);
    navigate(`/pages/${page.id}`);
  };

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="logo" />
        Track
      </div>

      <div className="section-label">
        Proyectos
        <button className="icon-btn" title="Nuevo proyecto" onClick={newProject}>
          +
        </button>
      </div>
      {projects.map((p) => (
        <div key={p.id}>
          <Link to={`/p/${p.id}/board`} className="nav-item">
            <span className="nav-icon" style={{ background: p.color }} />
            {p.name}
          </Link>
          <NavLink to={`/p/${p.id}/backlog`} className={(s) => `${navClass(s)} indent`}>
            <span className="nav-icon" />
            Backlog
          </NavLink>
          <NavLink to={`/p/${p.id}/board`} className={(s) => `${navClass(s)} indent`}>
            <span className="nav-icon" />
            Tablero
          </NavLink>
          <NavLink to={`/p/${p.id}/pages`} className={(s) => `${navClass(s)} indent`}>
            <span className="nav-icon" />
            Páginas
          </NavLink>
        </div>
      ))}

      <div className="section-label">
        Páginas
        <button className="icon-btn" title="Nueva página" onClick={newPage}>
          +
        </button>
      </div>
      {pages.map((p) => (
        <NavLink key={p.id} to={`/pages/${p.id}`} className={navClass}>
          <span className="nav-icon" />
          <span className="truncate">{p.title || 'Sin título'}</span>
        </NavLink>
      ))}

      <div className="spacer" />
      <div className="user">
        <Avatar user={user ?? undefined} size={24} />
        <span>{user ? displayName(user) : ''}</span>
        <button className="link muted" onClick={logout}>
          Salir
        </button>
      </div>
      <button className="link muted user-action" onClick={() => setChangingPassword(true)}>
        Cambiar contraseña
      </button>
      {changingPassword && <PasswordModal onClose={() => setChangingPassword(false)} />}
    </aside>
  );
}
