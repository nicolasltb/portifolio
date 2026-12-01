import { describe, expect, it } from 'vitest';
import { complete, execute, parse } from './commands';
import { HOME, displayPath, resolvePath } from './filesystem';

const ctx = { cwd: HOME, history: [] };
const textOf = (r: ReturnType<typeof execute>) => r.lines.map((l) => l.map((s) => s.text).join('')).join('\n');

describe('resolvePath', () => {
  it('resolve ~, .., . e caminhos absolutos', () => {
    expect(resolvePath(HOME, '~')).toBe(HOME);
    expect(resolvePath(HOME, 'projetos')).toBe(`${HOME}/projetos`);
    expect(resolvePath(`${HOME}/projetos`, '..')).toBe(HOME);
    expect(resolvePath(HOME, './projetos/../projetos')).toBe(`${HOME}/projetos`);
    expect(resolvePath(HOME, '/')).toBe('/');
    expect(resolvePath('/', '..')).toBe('/');
    expect(resolvePath('/', '~/projetos')).toBe(`${HOME}/projetos`);
  });

  it('exibe HOME como ~', () => {
    expect(displayPath(HOME)).toBe('~');
    expect(displayPath(`${HOME}/projetos`)).toBe('~/projetos');
    expect(displayPath('/Users')).toBe('/Users');
  });
});

describe('comandos', () => {
  it('ls lista pastas com / e esconde ocultos', () => {
    const out = textOf(execute('ls', ctx));
    expect(out).toContain('projetos/');
    expect(out).toContain('resume.md');
    expect(out).not.toContain('.segredo');
    expect(textOf(execute('ls -a', ctx))).toContain('.segredo');
  });

  it('ls torna itens clicáveis', () => {
    const segs = execute('ls', ctx).lines[0];
    expect(segs.find((s) => s.text === 'projetos/')?.run).toBe('cd ~/projetos');
    expect(segs.find((s) => s.text === 'resume.md')?.run).toBe('cat ~/resume.md');
  });

  it('cd muda de pasta e trata erros', () => {
    expect(execute('cd projetos', ctx).cwd).toBe(`${HOME}/projetos`);
    expect(execute('cd', { ...ctx, cwd: '/' }).cwd).toBe(HOME);
    expect(textOf(execute('cd nada', ctx))).toContain('no such file or directory');
    expect(textOf(execute('cd resume.md', ctx))).toContain('not a directory');
  });

  it('cat mostra conteúdo e trata erros', () => {
    expect(textOf(execute('cat resume.md', ctx))).toContain('Experiência');
    expect(textOf(execute('cat projetos', ctx))).toContain('É um diretório');
    expect(textOf(execute('cat', ctx))).toContain('informe um arquivo');
  });

  it('comando desconhecido', () => {
    expect(textOf(execute('foo', ctx))).toContain('command not found: foo');
  });

  it('open normaliza a URL', () => {
    expect(execute('open github.com', ctx).open).toBe('https://github.com');
  });

  it('parse respeita aspas', () => {
    expect(parse(`echo "a b" 'c d' e`)).toEqual(['echo', 'a b', 'c d', 'e']);
  });
});

describe('autocompletar', () => {
  it('completa comandos e caminhos', () => {
    expect(complete('he', HOME).value).toBe('help ');
    expect(complete('cd pro', HOME).value).toBe('cd projetos/');
    expect(complete('cat projetos/port', HOME).value).toBe('cat projetos/portfolio-terminal.md ');
  });

  it('lista opções quando ambíguo', () => {
    const r = complete('c', HOME);
    expect(r.options).toEqual(['cat', 'cd', 'clear']);
    expect(r.value).toBe('c');
  });
});

describe('visualização de markdown', () => {
  it('cat em .md retorna o caminho para renderizar', () => {
    expect(execute('cat resume.md', ctx).view).toBe(`${HOME}/resume.md`);
    expect(execute('cat .segredo', ctx).view).toBeUndefined();
    expect(execute('cat nada.md', ctx).view).toBeUndefined();
  });
});
