import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { PROMPT_USER, complete, displayPath, type Seg } from '../terminal/commands';
import type { Shell } from '../terminal/useShell';
import './Terminal.css';

const URL_RE = /(https?:\/\/[^\s]+)/g;

function renderText(text: string): ReactNode {
  const parts = text.split(URL_RE);
  if (parts.length === 1) return text;
  return parts.map((p, i) =>
    i % 2 === 1 ? (
      <a key={i} href={p} target="_blank" rel="noopener noreferrer">
        {p}
      </a>
    ) : (
      p
    ),
  );
}

function Prompt({ cwd }: { cwd: string }) {
  return (
    <span className="prompt">
      <span className="prompt-user">{PROMPT_USER}</span> <span className="prompt-path">{displayPath(cwd)}</span>{' '}
      <span className="prompt-symbol">%</span>{' '}
    </span>
  );
}

export default function Terminal({ shell }: { shell: Shell }) {
  const { entries, cwd, history, run, append, clear } = shell;
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [entries]);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  function submit(cmd: string) {
    run(cmd);
    setInput('');
    setHistoryIndex(null);
    inputRef.current?.focus({ preventScroll: true });
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case 'Enter':
        submit(input);
        break;
      case 'Tab': {
        e.preventDefault();
        const { value, options } = complete(input, cwd);
        setInput(value);
        if (options.length > 0) {
          append(input, [
            options.flatMap((o, i): Seg[] => [
              ...(i ? [{ text: '  ' }] : []),
              { text: o, cls: o.endsWith('/') ? 'dir' : undefined },
            ]),
          ]);
        }
        break;
      }
      case 'ArrowUp': {
        e.preventDefault();
        if (history.length === 0) break;
        const i = historyIndex === null ? history.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(i);
        setInput(history[i]);
        break;
      }
      case 'ArrowDown': {
        e.preventDefault();
        if (historyIndex === null) break;
        const i = historyIndex + 1;
        if (i >= history.length) {
          setHistoryIndex(null);
          setInput('');
        } else {
          setHistoryIndex(i);
          setInput(history[i]);
        }
        break;
      }
      case 'l':
        if (e.ctrlKey) {
          e.preventDefault();
          clear();
        }
        break;
      case 'c':
        if (e.ctrlKey && !window.getSelection()?.toString()) {
          e.preventDefault();
          append(input + '^C', []);
          setInput('');
        }
        break;
    }
  }

  function focusInput() {
    // Não rouba o foco se o usuário estiver selecionando texto
    if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
  }

  function renderSeg(seg: Seg, i: number) {
    const className = seg.cls ? `seg-${seg.cls}` : undefined;
    if (seg.run) {
      const cmd = seg.run;
      return (
        <button key={i} type="button" className={`seg-link ${className ?? ''}`} onClick={() => submit(cmd)}>
          {seg.text}
        </button>
      );
    }
    return (
      <span key={i} className={className}>
        {renderText(seg.text)}
      </span>
    );
  }

  return (
    <div className="window terminal">
      <div className="titlebar">
        <div className="traffic-lights">
          <button type="button" className="light red" aria-label="Limpar terminal" onClick={clear} />
          <span className="light yellow" />
          <span className="light green" />
        </div>
        <div className="title">{PROMPT_USER.split('@')[0]} — -zsh — 80×24</div>
      </div>

      <div className="body" ref={bodyRef} onClick={focusInput}>
        {entries.map((entry) => (
          <div key={entry.id} className="entry">
            {entry.input !== null && (
              <div className="line">
                <Prompt cwd={entry.cwd} />
                <span>{entry.input}</span>
              </div>
            )}
            {entry.lines.map((line, i) => (
              <div key={i} className="line">
                {line.length === 0 ? ' ' : line.map(renderSeg)}
              </div>
            ))}
          </div>
        ))}

        <div className="line input-line">
          <Prompt cwd={cwd} />
          <input
            ref={inputRef}
            className="input"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setHistoryIndex(null);
            }}
            onKeyDown={onKeyDown}
            aria-label="Comando do terminal"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </div>
      </div>
    </div>
  );
}
