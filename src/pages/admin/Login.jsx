import { useState } from 'react';
import { repo } from '../../lib/repo/index.js';

export default function Login({ onSignedIn }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await repo.signIn(data.get('email'), data.get('password'));
      await onSignedIn();
    } catch (cause) {
      setError(
        cause.code === 'invalid_credentials'
          ? 'Correo o contraseña incorrectos.'
          : 'No se pudo iniciar sesión. Inténtalo de nuevo.',
      );
      setBusy(false);
    }
  }

  return (
    <form className="panel login" onSubmit={handleSubmit}>
      <h1>Administrar tienda</h1>
      <label>
        Correo
        <input type="email" name="email" required autoComplete="username" />
      </label>
      <label>
        Contraseña
        <input type="password" name="password" required autoComplete="current-password" />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button-block" disabled={busy}>
        {busy ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
