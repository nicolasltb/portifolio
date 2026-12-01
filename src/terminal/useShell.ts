import { useCallback, useRef, useState } from 'react';
import { execute, type Line } from './commands';
import { HOME } from './filesystem';

export interface Entry {
  id: number;
  cwd: string;
  input: string | null; // null = saída sem prompt (ex: banner)
  lines: Line[];
}

let nextId = 0;

function initialState() {
  const lastLogin = new Date().toString().slice(0, 24);
  const readme = execute('cat README.md', { cwd: HOME, history: [] });
  const entries: Entry[] = [
    { id: nextId++, cwd: HOME, input: null, lines: [[{ text: `Last login: ${lastLogin} on ttys000`, cls: 'muted' }]] },
    { id: nextId++, cwd: HOME, input: 'cat README.md', lines: readme.lines },
  ];
  return { entries, view: readme.view ?? null };
}

/** Estado do shell compartilhado entre o terminal, a árvore lateral e a visualização de markdown. */
export function useShell() {
  const [initial] = useState(initialState);
  const [entries, setEntries] = useState<Entry[]>(initial.entries);
  const [cwd, setCwd] = useState(HOME);
  const [history, setHistory] = useState<string[]>([]);
  const [view, setView] = useState<string | null>(initial.view);

  // Refs para que `run` tenha sempre o estado atual mesmo sendo estável
  const cwdRef = useRef(cwd);
  cwdRef.current = cwd;
  const historyRef = useRef(history);
  historyRef.current = history;

  const append = useCallback((input: string | null, lines: Line[]) => {
    setEntries((prev) => [...prev, { id: nextId++, cwd: cwdRef.current, input, lines }]);
  }, []);

  const clear = useCallback(() => setEntries([]), []);

  const run = useCallback(
    (cmd: string) => {
      const trimmed = cmd.trim();
      const newHistory = trimmed ? [...historyRef.current, trimmed] : historyRef.current;
      const result = execute(trimmed, { cwd: cwdRef.current, history: newHistory });

      historyRef.current = newHistory;
      setHistory(newHistory);

      if (result.open) window.open(result.open, '_blank', 'noopener,noreferrer');
      if (result.clear) clear();
      else append(cmd, result.lines);
      if (result.view) setView(result.view);
      if (result.cwd) {
        cwdRef.current = result.cwd;
        setCwd(result.cwd);
      }
    },
    [append, clear],
  );

  return { entries, cwd, history, view, run, append, clear };
}

export type Shell = ReturnType<typeof useShell>;
