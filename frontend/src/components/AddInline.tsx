import { useState } from 'react';

/** Campo para añadir tareas rápido: Enter crea y deja el campo abierto, Escape cierra. */
export function AddInline({
  placeholder,
  onAdd,
  onClose,
}: {
  placeholder: string;
  onAdd: (title: string) => Promise<void>;
  onClose: () => void;
}) {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const title = value.trim();
    if (!title || busy) return;
    setBusy(true);
    try {
      await onAdd(title);
      setValue('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <input
      className="add-input"
      autoFocus
      placeholder={placeholder}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') submit();
        if (e.key === 'Escape') onClose();
      }}
      onBlur={() => !value.trim() && onClose()}
    />
  );
}
