import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';

export function PasswordModal({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (next.length < 6) return setError('La nueva contraseña debe tener al menos 6 caracteres');
    if (next !== repeat) return setError('Las contraseñas nuevas no coinciden');
    setSaving(true);
    setError('');
    try {
      await api.changePassword(current, next);
      setDone(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form className="modal narrow" onMouseDown={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-top">
          <strong>Cambiar contraseña</strong>
          <button type="button" className="icon-btn" onClick={onClose} title="Cerrar">
            ✕
          </button>
        </div>
        {done ? (
          <>
            <p>Contraseña cambiada. La próxima vez entra con la nueva.</p>
            <div className="modal-actions">
              <span className="spacer" />
              <button type="button" className="btn primary" onClick={onClose}>
                Cerrar
              </button>
            </div>
          </>
        ) : (
          <>
            <label className="field">
              Contraseña actual
              <input
                className="input"
                type="password"
                autoFocus
                autoComplete="current-password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </label>
            <label className="field">
              Nueva contraseña
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
              />
            </label>
            <label className="field">
              Repite la nueva contraseña
              <input
                className="input"
                type="password"
                autoComplete="new-password"
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
              />
            </label>
            {error && <div className="error">{error}</div>}
            <div className="modal-actions">
              <span className="spacer" />
              <button type="button" className="btn" onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className="btn primary" disabled={saving || !current || !next}>
                Guardar
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
