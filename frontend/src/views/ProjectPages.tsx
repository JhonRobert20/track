import { Link, useNavigate, useParams } from 'react-router-dom';
import { Header } from '../components/Header';
import { useWorkspace } from '../state/workspace';

export function ProjectPages() {
  const { projectId = '' } = useParams();
  const { projects, pages, createPage } = useWorkspace();
  const navigate = useNavigate();
  const project = projects.find((p) => p.id === projectId);
  const own = pages.filter((p) => p.projectId === projectId);

  const add = async () => {
    const page = await createPage(projectId);
    navigate(`/pages/${page.id}`);
  };

  return (
    <div className="view">
      <Header
        crumb={`${project?.name ?? ''} / Páginas`}
        title="Páginas"
        actions={
          <button className="btn primary" onClick={add}>
            + Nueva página
          </button>
        }
      />
      <div className="page-list">
        {own.map((p) => (
          <Link key={p.id} to={`/pages/${p.id}`} className="page-item">
            <span className="page-icon" />
            <span className="page-item-title">{p.title || 'Sin título'}</span>
            <span className="muted small">Editada {new Date(p.updatedAt).toLocaleDateString('es-ES')}</span>
          </Link>
        ))}
        {own.length === 0 && <p className="muted">Este proyecto todavía no tiene páginas.</p>}
      </div>
    </div>
  );
}
