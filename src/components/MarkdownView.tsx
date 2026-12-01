import { useMemo, type MouseEvent } from 'react';
import { marked } from 'marked';
import { displayPath, getNode, resolvePath } from '../terminal/filesystem';
import './MarkdownView.css';

interface Props {
  path: string;
  onRun: (cmd: string) => void;
}

/** Renderiza um arquivo .md do sistema de arquivos virtual como conteúdo da página. */
export default function MarkdownView({ path, onRun }: Props) {
  const node = getNode(path);
  const content = node?.type === 'file' ? node.content : '';

  // O conteúdo vem do próprio filesystem.ts (escrito pelo dono do site), não de usuários.
  const html = useMemo(
    () =>
      (marked.parse(content, { async: false }) as string).replace(
        /<a href="(https?:)/g,
        '<a target="_blank" rel="noopener noreferrer" href="$1',
      ),
    [content],
  );

  // Links relativos (ex: [projetos](projetos/x.md)) navegam pelo terminal.
  function onClick(e: MouseEvent<HTMLElement>) {
    const a = (e.target as HTMLElement).closest('a');
    const href = a?.getAttribute('href');
    if (!href || /^[a-z]+:/i.test(href) || href.startsWith('#')) return;
    e.preventDefault();
    const dir = path.slice(0, path.lastIndexOf('/')) || '/';
    const target = resolvePath(dir, href);
    const kind = getNode(target)?.type;
    if (kind) onRun(`${kind === 'dir' ? 'cd' : 'cat'} ${displayPath(target)}`);
  }

  if (!node) return null;

  return (
    <article className="page">
      <div className="page-path">{displayPath(path)}</div>
      <div className="markdown" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
