import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { repo } from '../../lib/repo/index.js';
import { useSeo } from '../../lib/useSeo.js';
import Dashboard from './Dashboard.jsx';
import Login from './Login.jsx';
import '../../styles/admin.css';

export default function Admin() {
  useSeo({ path: '/admin', title: 'Administrar tienda | Chilling', description: 'Panel privado de Chilling.', noindex: true });
  const [session, setSession] = useState({ status: 'checking' });

  async function check() {
    try {
      const user = await repo.getUser();
      if (!user) return setSession({ status: 'out' });
      const admin = await repo.isAdmin();
      return setSession({ status: admin ? 'in' : 'forbidden', user });
    } catch (error) {
      console.error(error);
      return setSession({ status: 'error' });
    }
  }

  useEffect(() => {
    check();
  }, []);

  async function signOut() {
    await repo.signOut().catch(console.error);
    setSession({ status: 'out' });
  }

  return (
    <div className="admin">
      <header className="admin-header">
        <Link to="/" className="wordmark logo">
          chilling
        </Link>
        {session.status === 'in' && (
          <button type="button" className="link-button" onClick={signOut}>
            Cerrar sesión
          </button>
        )}
      </header>

      {repo.isDemo && (
        <p className="demo-banner">
          Modo demo: los cambios quedan solo en este navegador y cualquier contraseña funciona.
        </p>
      )}

      <main className="admin-main">
        {session.status === 'checking' && <p role="status">Cargando…</p>}
        {session.status === 'out' && <Login onSignedIn={check} />}
        {session.status === 'in' && <Dashboard />}
        {session.status === 'forbidden' && (
          <div className="empty">
            <p>La cuenta {session.user.email} no tiene permiso para administrar la tienda.</p>
            <button type="button" className="button" onClick={signOut}>
              Usar otra cuenta
            </button>
          </div>
        )}
        {session.status === 'error' && (
          <div className="empty" role="alert">
            <p>No pudimos verificar tu sesión. Revisa tu conexión.</p>
            <button type="button" className="button" onClick={check}>
              Reintentar
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
