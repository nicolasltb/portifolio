import { useEffect, useRef, useState } from 'react';
import FileTree from './components/FileTree';
import MarkdownView from './components/MarkdownView';
import Terminal from './components/Terminal';
import { useShell } from './terminal/useShell';

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(t);
  }, []);
  const date = now.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });
  const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return (
    <span className="clock">
      {date} {time}
    </span>
  );
}

const GitHubIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

export default function App() {
  const shell = useShell();
  const heroRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  // Mostra o botão "voltar ao terminal" quando o usuário rola para o conteúdo
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const obs = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { threshold: 0.15 });
    obs.observe(hero);
    return () => obs.disconnect();
  }, []);

  const scrollTo = (el: HTMLElement | null) => el?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <div className="backdrop" aria-hidden="true" />

      <header className="topbar">
        <a className="brand" href={import.meta.env.BASE_URL}>
          <span className="status-dot" />
          nicolastostes
        </a>
        <div className="topbar-right">
          <Clock />
          <a href="https://github.com/nicolasltb" target="_blank" rel="noopener noreferrer">
            <GitHubIcon />
            GitHub
          </a>
        </div>
      </header>

      <section className="hero" ref={heroRef}>
        <div className="intro">
          <h1>
            Nicolas Tostes <span>— backend &amp; dados</span>
          </h1>
          <p>
            Explore o portfólio pelo terminal ou clicando nos arquivos.{' '}
            <span className="desktop-only">
              Use <kbd>Tab</kbd> para autocompletar.
            </span>
          </p>
        </div>

        <div className="workspace">
          <Terminal shell={shell} />
          <FileTree cwd={shell.cwd} view={shell.view} onRun={shell.run} />
        </div>

        {shell.view && (
          <button type="button" className="scroll-hint" onClick={() => scrollTo(contentRef.current)}>
            Ler {shell.view.split('/').pop()}
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3.5 6l4.5 4.5L12.5 6" />
            </svg>
          </button>
        )}
      </section>

      {shell.view && (
        <div className="content" ref={contentRef}>
          <MarkdownView key={shell.view} path={shell.view} onRun={shell.run} />
        </div>
      )}

      <button
        type="button"
        className={`back-to-top ${heroVisible ? '' : 'visible'}`}
        onClick={() => scrollTo(heroRef.current)}
        aria-label="Voltar ao terminal"
        tabIndex={heroVisible ? -1 : 0}
      >
        <span className="mono">&gt;_</span> terminal
      </button>
    </>
  );
}
