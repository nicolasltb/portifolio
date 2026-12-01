import { HOME, HOST, USER, displayPath, getNode, resolvePath, type DirNode } from './filesystem';

/** Um trecho de texto com estilo opcional. Uma linha é uma lista de trechos. */
export interface Seg {
  text: string;
  cls?: 'dir' | 'file' | 'hidden' | 'error' | 'accent' | 'muted' | 'heading';
  /** Comando executado ao clicar no trecho (ex: clicar numa pasta do ls). */
  run?: string;
}
export type Line = Seg[];

export interface Context {
  cwd: string;
  history: string[];
}

export interface Result {
  lines: Line[];
  cwd?: string;
  clear?: boolean;
  /** URL para abrir em nova aba (comando `open`). */
  open?: string;
  /** Caminho absoluto de um .md para renderizar abaixo do terminal (comando `cat`). */
  view?: string;
}

type Command = {
  description: string;
  usage?: string;
  run: (args: string[], ctx: Context) => Result;
};

const s = (text: string, cls?: Seg['cls']): Seg => ({ text, cls });
const line = (...segs: Seg[]): Line => segs;
const text = (str: string): Line[] => str.split('\n').map((l) => [s(l)]);
const error = (msg: string): Result => ({ lines: [[s(msg, 'error')]] });

function sortedEntries(node: DirNode, showHidden: boolean) {
  return Object.entries(node.children)
    .filter(([name]) => showHidden || !name.startsWith('.'))
    .sort(([a], [b]) => a.localeCompare(b));
}

function entrySeg(name: string, isDir: boolean, absPath?: string): Seg {
  const seg = isDir ? s(name + '/', 'dir') : s(name, name.startsWith('.') ? 'hidden' : 'file');
  if (absPath) {
    const shown = displayPath(absPath);
    const p = shown.includes(' ') ? `"${shown}"` : shown;
    seg.run = isDir ? `cd ${p}` : `cat ${p}`;
  }
  return seg;
}

function renderFile(content: string): Line[] {
  return content.split('\n').map((l) => (l.startsWith('#') ? [s(l, 'heading')] : [s(l)]));
}

function tree(node: DirNode, prefix = ''): Line[] {
  const entries = sortedEntries(node, false);
  return entries.flatMap(([name, child], i) => {
    const last = i === entries.length - 1;
    const branch = s(prefix + (last ? '└── ' : '├── '), 'muted');
    const out: Line[] = [line(branch, entrySeg(name, child.type === 'dir'))];
    if (child.type === 'dir') out.push(...tree(child, prefix + (last ? '    ' : '│   ')));
    return out;
  });
}

export const commands: Record<string, Command> = {
  help: {
    description: 'mostra esta ajuda',
    run: () => {
      const width = Math.max(...Object.keys(commands).map((c) => c.length)) + 2;
      return {
        lines: [
          [s('Comandos disponíveis:', 'heading')],
          [],
          ...Object.entries(commands).map(([name, cmd]) =>
            line(s('  ' + (cmd.usage ?? name).padEnd(width + 10), 'accent'), s(cmd.description)),
          ),
          [],
          [s('Dicas: use Tab para autocompletar e ↑/↓ para o histórico.', 'muted')],
        ],
      };
    },
  },

  ls: {
    usage: 'ls [-a] [pasta]',
    description: 'lista o conteúdo de uma pasta',
    run: (args, { cwd }) => {
      const showHidden = args.some((a) => /^-\w*a/.test(a));
      const target = args.find((a) => !a.startsWith('-')) ?? '.';
      const path = resolvePath(cwd, target);
      const node = getNode(path);
      if (!node) return error(`ls: ${target}: Arquivo ou diretório não encontrado`);
      if (node.type === 'file') return { lines: [[entrySeg(target, false, path)]] };
      const entries = sortedEntries(node, showHidden);
      if (entries.length === 0) return { lines: [] };
      const segs = entries.flatMap(([name, child], i) => {
        const seg = entrySeg(name, child.type === 'dir', `${path === '/' ? '' : path}/${name}`);
        return i === 0 ? [seg] : [s('  '), seg];
      });
      return { lines: [segs] };
    },
  },

  cd: {
    usage: 'cd [pasta]',
    description: 'entra em uma pasta (cd .. volta)',
    run: (args, { cwd }) => {
      const target = args[0] ?? '~';
      const path = resolvePath(cwd, target);
      const node = getNode(path);
      if (!node) return error(`cd: no such file or directory: ${target}`);
      if (node.type !== 'dir') return error(`cd: not a directory: ${target}`);
      return { lines: [], cwd: path };
    },
  },

  cat: {
    usage: 'cat <arquivo>',
    description: 'mostra o conteúdo de um arquivo',
    run: (args, { cwd }) => {
      if (args.length === 0) return error('cat: informe um arquivo. Ex: cat resume.md');
      const lines: Line[] = [];
      let view: string | undefined;
      for (const target of args) {
        const path = resolvePath(cwd, target);
        const node = getNode(path);
        if (!node) lines.push([s(`cat: ${target}: Arquivo ou diretório não encontrado`, 'error')]);
        else if (node.type === 'dir') lines.push([s(`cat: ${target}: É um diretório`, 'error')]);
        else {
          lines.push(...renderFile(node.content));
          if (path.endsWith('.md')) view = path;
        }
      }
      if (view) lines.push([], [s('↓ role a página para ler', 'muted')]);
      return { lines, view };
    },
  },

  pwd: {
    description: 'mostra a pasta atual',
    run: (_args, { cwd }) => ({ lines: [[s(cwd)]] }),
  },

  tree: {
    usage: 'tree [pasta]',
    description: 'mostra a árvore de pastas',
    run: (args, { cwd }) => {
      const target = args[0] ?? '.';
      const node = getNode(resolvePath(cwd, target));
      if (!node) return error(`tree: ${target}: Arquivo ou diretório não encontrado`);
      if (node.type === 'file') return { lines: [[entrySeg(target, false)]] };
      return { lines: [[s(target, 'dir')], ...tree(node)] };
    },
  },

  open: {
    usage: 'open <url>',
    description: 'abre um link em uma nova aba',
    run: (args) => {
      const target = args[0];
      if (!target) return error('open: informe uma URL. Ex: open https://github.com/nicolasltb');
      const url = /^https?:\/\//.test(target) ? target : `https://${target}`;
      return { lines: [[s('Abrindo '), s(url, 'accent'), s('...')]], open: url };
    },
  },

  whoami: {
    description: 'quem é você?',
    run: () => ({ lines: [[s('visitante — mas este portfólio é do '), s(USER, 'accent'), s('. Tente: cat ~/resume.md')]] }),
  },

  echo: {
    usage: 'echo <texto>',
    description: 'repete o texto',
    run: (args) => ({ lines: [[s(args.join(' '))]] }),
  },

  history: {
    description: 'lista os comandos digitados',
    run: (_args, { history }) => ({
      lines: history.map((cmd, i) => line(s(String(i + 1).padStart(4) + '  ', 'muted'), s(cmd))),
    }),
  },

  date: {
    description: 'mostra a data e hora',
    run: () => ({ lines: [[s(new Date().toLocaleString('pt-BR'))]] }),
  },

  clear: {
    description: 'limpa a tela (ou Ctrl+L)',
    run: () => ({ lines: [], clear: true }),
  },
};

/** Divide a linha em argumentos, respeitando aspas simples e duplas. */
export function parse(input: string): string[] {
  const args: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) args.push(m[1] ?? m[2] ?? m[3]);
  return args;
}

const easterEggs: Record<string, string> = {
  sudo: 'Boa tentativa 😄 — este incidente será reportado.',
  rm: 'rm: permissão negada. Este portfólio é somente leitura 🙂',
  vim: 'Você entrou no vim. Ninguém nunca saiu. (brincadeira, continue digitando)',
  exit: 'Não há saída. Mas você pode fechar a aba 😉',
};

export function execute(input: string, ctx: Context): Result {
  const [name, ...args] = parse(input);
  if (!name) return { lines: [] };
  const cmd = commands[name];
  if (cmd) return cmd.run(args, ctx);
  if (name in easterEggs) return { lines: text(easterEggs[name]) };
  return error(`zsh: command not found: ${name}. Digite 'help' para ver os comandos.`);
}

/** Autocompletar com Tab: completa comandos (1ª palavra) ou caminhos (demais). */
export function complete(input: string, cwd: string): { value: string; options: string[] } {
  const parts = input.split(' ');
  const current = parts[parts.length - 1];

  let candidates: string[];
  let prefix: string;
  let base: string;

  if (parts.length === 1) {
    candidates = Object.keys(commands);
    prefix = current;
    base = '';
  } else {
    const slash = current.lastIndexOf('/');
    base = slash >= 0 ? current.slice(0, slash + 1) : '';
    prefix = current.slice(slash + 1);
    const node = getNode(resolvePath(cwd, base || '.'));
    if (!node || node.type !== 'dir') return { value: input, options: [] };
    candidates = Object.entries(node.children)
      .filter(([n]) => prefix.startsWith('.') || !n.startsWith('.'))
      .map(([n, child]) => (child.type === 'dir' ? n + '/' : n));
  }

  const matches = candidates.filter((c) => c.startsWith(prefix)).sort();
  if (matches.length === 0) return { value: input, options: [] };

  // Prefixo comum entre todas as opções
  let common = matches[0];
  for (const m of matches) while (!m.startsWith(common)) common = common.slice(0, -1);

  const done = matches.length === 1 && !common.endsWith('/');
  parts[parts.length - 1] = base + common + (done ? ' ' : '');
  return { value: parts.join(' '), options: matches.length > 1 ? matches : [] };
}

export const PROMPT_USER = `${USER}@${HOST}`;
export { HOME, displayPath };
