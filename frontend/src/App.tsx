import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Backlog } from './views/Backlog';
import { Board } from './views/Board';
import { Login } from './views/Login';
import { PageEditor } from './views/PageEditor';
import { ProjectPages } from './views/ProjectPages';
import { AuthProvider, RequireAuth } from './state/auth';
import { useWorkspace, WorkspaceProvider } from './state/workspace';

function Home() {
  const { projects, loaded } = useWorkspace();
  if (!loaded) return null;
  if (projects.length) return <Navigate to={`/p/${projects[0].id}/board`} replace />;
  return (
    <div className="empty">
      <h2>Bienvenida a Track</h2>
      <p className="muted">Crea tu primer proyecto desde la barra lateral.</p>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <RequireAuth>
                <WorkspaceProvider>
                  <Layout />
                </WorkspaceProvider>
              </RequireAuth>
            }
          >
            <Route index element={<Home />} />
            <Route path="p/:projectId/board" element={<Board />} />
            <Route path="p/:projectId/backlog" element={<Backlog />} />
            <Route path="p/:projectId/pages" element={<ProjectPages />} />
            <Route path="pages/:pageId" element={<PageEditor />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
