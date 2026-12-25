import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useWorkspace } from '../state/workspace';
import type { Block, BlockType, Page } from '../types';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const newBlock = (type: BlockType = 'p', text = ''): Block => ({ id: uid(), type, text });

// Atajos tipo Notion/Markdown al principio de un bloque de texto.
const SHORTCUTS: [string, BlockType][] = [
  ['## ', 'h2'],
  ['# ', 'h1'],
  ['- ', 'bullet'],
  ['* ', 'bullet'],
  ['[] ', 'todo'],
  ['[ ] ', 'todo'],
];

const TYPE_NAMES: Record<BlockType, string> = {
  p: 'Texto',
  h1: 'Título',
  h2: 'Subtítulo',
  bullet: 'Lista',
  todo: 'Casilla',
};

type SaveState = 'saved' | 'dirty' | 'saving';

export function PageEditor() {
  const { pageId = '' } = useParams();
  const navigate = useNavigate();
  const { projects, patchPageLocal, removePageLocal } = useWorkspace();

  const [page, setPage] = useState<Page | null>(null);
  const [title, setTitle] = useState('');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [error, setError] = useState('');
  const [focus, setFocus] = useState<{ id: string; pos: number } | null>(null);

  const refs = useRef(new Map<string, HTMLTextAreaElement>());
  const pending = useRef<{ id: string; title: string; blocks: Block[] } | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const flush = useCallback(async () => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    setSaveState('saving');
    try {
      await api.pages.update(p.id, { title: p.title, blocks: p.blocks });
      if (!pending.current) setSaveState('saved');
    } catch (e) {
      setError((e as Error).message);
      setSaveState('dirty');
    }
  }, []);

  // Carga la página; al salir (o cambiar de página) guarda lo pendiente.
  useEffect(() => {
    setPage(null);
    setError('');
    api.pages
      .get(pageId)
      .then((p) => {
        setPage(p);
        setTitle(p.title);
        setBlocks(p.blocks.length ? p.blocks : [newBlock()]);
        setSaveState('saved');
      })
      .catch((e: Error) => setError(e.message));
    return () => {
      window.clearTimeout(timer.current);
      flush();
    };
  }, [pageId, flush]);

  useEffect(() => {
    if (!focus) return;
    const el = refs.current.get(focus.id);
    if (el) {
      el.focus();
      el.setSelectionRange(focus.pos, focus.pos);
    }
    setFocus(null);
  }, [focus]);

  if (error && !page) return <div className="view-pad error">{error}</div>;
  if (!page) return <div className="view-pad muted">Cargando…</div>;

  const schedule = (nextTitle: string, nextBlocks: Block[]) => {
    pending.current = { id: page.id, title: nextTitle, blocks: nextBlocks };
    setSaveState('dirty');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(flush, 600);
  };

  const updateTitle = (t: string) => {
    setTitle(t);
    patchPageLocal(page.id, { title: t });
    schedule(t, blocks);
  };

  const commit = (next: Block[]) => {
    setBlocks(next);
    schedule(title, next);
  };

  const patchBlock = (id: string, patch: Partial<Block>) =>
    commit(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const onChange = (block: Block, value: string) => {
    if (block.type === 'p') {
      const hit = SHORTCUTS.find(([prefix]) => value.startsWith(prefix));
      if (hit) return patchBlock(block.id, { type: hit[1], text: value.slice(hit[0].length), checked: false });
    }
    patchBlock(block.id, { text: value });
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>, block: Block, index: number) => {
    const el = e.currentTarget;
    const atStart = el.selectionStart === 0 && el.selectionEnd === 0;

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Enter en una lista vacía la convierte en texto (como en Notion).
      if (!block.text && (block.type === 'bullet' || block.type === 'todo')) {
        return patchBlock(block.id, { type: 'p' });
      }
      const before = block.text.slice(0, el.selectionStart);
      const after = block.text.slice(el.selectionEnd);
      const type: BlockType = block.type === 'bullet' || block.type === 'todo' ? block.type : 'p';
      const created = newBlock(type, after);
      const next = [...blocks];
      next.splice(index, 1, { ...block, text: before }, created);
      commit(next);
      setFocus({ id: created.id, pos: 0 });
      return;
    }

    if (e.key === 'Backspace' && atStart) {
      if (block.type !== 'p') {
        e.preventDefault();
        return patchBlock(block.id, { type: 'p' });
      }
      if (index > 0) {
        e.preventDefault();
        const prev = blocks[index - 1];
        const next = blocks
          .map((b) => (b.id === prev.id ? { ...prev, text: prev.text + block.text } : b))
          .filter((b) => b.id !== block.id);
        commit(next);
        setFocus({ id: prev.id, pos: prev.text.length });
      }
      return;
    }

    if (e.key === 'ArrowUp' && atStart && index > 0) {
      e.preventDefault();
      const prev = blocks[index - 1];
      setFocus({ id: prev.id, pos: prev.text.length });
    }
    if (e.key === 'ArrowDown' && el.selectionStart === block.text.length && index < blocks.length - 1) {
      e.preventDefault();
      setFocus({ id: blocks[index + 1].id, pos: 0 });
    }
  };

  const changeProject = async (projectId: string | null) => {
    try {
      const updated = await api.pages.update(page.id, { projectId });
      setPage(updated);
      patchPageLocal(page.id, { projectId });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const remove = async () => {
    if (!confirm('¿Borrar esta página? No se puede deshacer.')) return;
    pending.current = null;
    window.clearTimeout(timer.current);
    await api.pages.remove(page.id);
    removePageLocal(page.id);
    navigate('/');
  };

  const project = projects.find((p) => p.id === page.projectId);

  return (
    <div className="doc-wrap">
      <div className="doc-toolbar">
        <span className="muted small">
          {saveState === 'saved' ? 'Guardado' : saveState === 'saving' ? 'Guardando…' : 'Cambios sin guardar'}
        </span>
        <select
          className="input small"
          value={page.projectId ?? ''}
          onChange={(e) => changeProject(e.target.value || null)}
        >
          <option value="">Sin proyecto</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button className="btn danger small" onClick={remove}>
          Borrar
        </button>
      </div>

      <article className="doc">
        <div className="crumb">{project ? `${project.name} / Páginas` : 'Páginas'}</div>
        {error && <div className="error banner">{error}</div>}
        <AutoTextarea
          className="doc-title"
          placeholder="Sin título"
          value={title}
          onChange={updateTitle}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (blocks[0]) setFocus({ id: blocks[0].id, pos: 0 });
            }
          }}
        />

        {blocks.map((block, index) => (
          <div key={block.id} className={`block block-${block.type}${block.checked ? ' checked' : ''}`}>
            <select
              className="block-type"
              title="Tipo de bloque"
              value={block.type}
              onChange={(e) => patchBlock(block.id, { type: e.target.value as BlockType })}
            >
              {Object.entries(TYPE_NAMES).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            {block.type === 'bullet' && <span className="bullet-dot" />}
            {block.type === 'todo' && (
              <input
                type="checkbox"
                checked={!!block.checked}
                onChange={(e) => patchBlock(block.id, { checked: e.target.checked })}
              />
            )}
            <AutoTextarea
              inputRef={(el) => (el ? refs.current.set(block.id, el) : refs.current.delete(block.id))}
              placeholder={
                block.type === 'h1' ? 'Título' : block.type === 'h2' ? 'Subtítulo' : 'Escribe algo… (# título, - lista, [] casilla)'
              }
              value={block.text}
              onChange={(v) => onChange(block, v)}
              onKeyDown={(e) => onKeyDown(e, block, index)}
            />
          </div>
        ))}

        <button
          className="add-btn"
          onClick={() => {
            const created = newBlock();
            commit([...blocks, created]);
            setFocus({ id: created.id, pos: 0 });
          }}
        >
          + Añadir bloque
        </button>
      </article>
    </div>
  );
}

function AutoTextarea(props: {
  value: string;
  onChange: (value: string) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  className?: string;
  inputRef?: (el: HTMLTextAreaElement | null) => void;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);

  return (
    <textarea
      rows={1}
      ref={(el) => {
        ref.current = el;
        props.inputRef?.(el);
      }}
      className={props.className}
      placeholder={props.placeholder}
      value={props.value}
      onChange={(e) => props.onChange(e.target.value)}
      onKeyDown={props.onKeyDown}
    />
  );
}
