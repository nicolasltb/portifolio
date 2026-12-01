import { displayPath, getNode, type DirNode } from '../terminal/filesystem';
import './FileTree.css';

interface Props {
  cwd: string;
  view: string | null;
  onRun: (cmd: string) => void;
}

const FolderIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="icon icon-folder">
    <path d="M1.5 3.5A1.5 1.5 0 0 1 3 2h3.2l1.5 1.5H13a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 13 13.5H3A1.5 1.5 0 0 1 1.5 12z" />
  </svg>
);

const FileIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="icon icon-file">
    <path d="M4 1.5h5.5L13 5v9a.5.5 0 0 1-.5.5h-8.5A.5.5 0 0 1 3.5 14V2a.5.5 0 0 1 .5-.5z" />
    <path d="M9.5 1.5V5H13" className="fold" />
  </svg>
);

/** Quote para caminhos com espaço, para o comando ser parseado corretamente. */
const q = (path: string) => (path.includes(' ') ? `"${path}"` : path);

function Branch({ node, path, view, onRun }: { node: DirNode; path: string; view: string | null; onRun: Props['onRun'] }) {
  const entries = Object.entries(node.children)
    .filter(([name]) => !name.startsWith('.'))
    .sort(([a, x], [b, y]) => (x.type === y.type ? a.localeCompare(b) : x.type === 'dir' ? -1 : 1));

  return (
    <ul className="tree-list">
      {entries.map(([name, child]) => {
        const childPath = `${path === '/' ? '' : path}/${name}`;
        const isDir = child.type === 'dir';
        const active = childPath === view;
        return (
          <li key={name}>
            <button
              type="button"
              className={`tree-item ${isDir ? 'is-dir' : 'is-file'} ${active ? 'active' : ''}`}
              onClick={() => onRun(`${isDir ? 'cd' : 'cat'} ${q(displayPath(childPath))}`)}
              title={isDir ? `cd ${name}` : `cat ${name}`}
            >
              {isDir ? <FolderIcon /> : <FileIcon />}
              <span className="tree-name">{name}</span>
            </button>
            {child.type === 'dir' && <Branch node={child} path={childPath} view={view} onRun={onRun} />}
          </li>
        );
      })}
    </ul>
  );
}

/** Painel lateral estilo Finder mostrando a árvore da pasta atual. */
export default function FileTree({ cwd, view, onRun }: Props) {
  const node = getNode(cwd);
  if (!node || node.type !== 'dir') return null;

  return (
    <aside className="window finder">
      <div className="titlebar">
        <div className="traffic-lights">
          <span className="light red" />
          <span className="light yellow" />
          <span className="light green" />
        </div>
        <div className="title">Finder</div>
      </div>
      <div className="finder-body">
        <div className="finder-label">Pasta atual</div>
        <div className="finder-cwd">
          <FolderIcon />
          <span>{displayPath(cwd)}</span>
        </div>
        {cwd !== '/' && (
          <button type="button" className="tree-item is-dir tree-up" onClick={() => onRun('cd ..')} title="cd ..">
            <span className="tree-name">..</span>
          </button>
        )}
        <Branch node={node} path={cwd} view={view} onRun={onRun} />
      </div>
    </aside>
  );
}
