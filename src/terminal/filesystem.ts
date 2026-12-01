/**
 * Sistema de arquivos virtual do portfólio.
 * Edite este arquivo para mudar o conteúdo do site: cada pasta é um
 * `dir({...})` e cada arquivo é um `file('conteúdo')`.
 */

export interface FileNode {
  type: 'file';
  content: string;
}

export interface DirNode {
  type: 'dir';
  children: Record<string, FsNode>;
}

export type FsNode = FileNode | DirNode;

const file = (content: string): FileNode => ({ type: 'file', content: content.trim() });
const dir = (children: Record<string, FsNode>): DirNode => ({ type: 'dir', children });

export const USER = 'nicolas';
export const HOST = 'macbook';
export const HOME = `/Users/${USER}`;

export const root: DirNode = dir({
  Users: dir({
    [USER]: dir({
      'README.md': file(`
# Bem-vindo(a)! 👋

Este é o portfólio do **Nicolas Tostes**, desenvolvedor backend e analista de dados. Navegue como faria em um shell de verdade:

- \`ls\` — lista os arquivos
- \`cd projetos\` — entra em uma pasta
- \`cat resume.md\` — mostra um arquivo (e renderiza aqui embaixo)

Você também pode clicar nos arquivos do **Finder**. Digite \`help\` para ver todos os comandos.

> Comece pelo [resume.md](resume.md), veja os [projetos](projetos/tracer.md) ou entre em [contato](contato.md).
`),
      'resume.md': file(`
# Nicolas Lopes Tostes Barbosa

**Desenvolvedor Backend & Analista de Dados** na [SEK — Security Ecosystem Knowledge](https://sek.io), onde trabalho desde 2021.

Gosto de automatizar o que é repetitivo, construir pipelines de dados confiáveis e cuidar de toda a jornada de uma aplicação: do código ao deploy, passando pela monitoria em produção.

## Em números

- **10+** projetos em Python entregues na SEK
- **65.000+** horas por ano economizadas com automação
- **Employee of the Year 2022** na SEK

## Experiência

### SEK — Security Ecosystem Knowledge
**Desenvolvedor Backend & Analista de Dados** · jul 2021 – atual

- Desenvolvi mais de **10 projetos em Python** que economizam mais de **65.000 horas por ano**.
- Desenvolvi e implementei o processo **ETL de gestão de vulnerabilidades** de grandes clientes.
- Mantenho um **Data Lake escalável** que agrega todo o arcabouço de dados da organização.
- Implementei **pipelines CI/CD** com testes automatizados, GitHub Actions e Argo CD.
- Implementei a **monitoria das aplicações** com Grafana Loki e Zabbix.
- Faço o **deploy de aplicações e microsserviços** com Docker e Kubernetes.
- Atuo como **plantonista**, dando manutenção em nível de aplicação e infraestrutura quando solicitado.

### Iniciação Científica — CEFET-MG
**Desenvolvedor** · abr 2020 – jul 2021

- Participei do desenvolvimento de uma **inteligência artificial** para monitorar e relacionar atividades econômicas e produtos a partir dos dados abertos do **CNAE** e **NCM**.
- Desenvolvi scripts de **web scraping** e normalização de dados com Python e Node.js.

## Formação

### Universidade Federal de Lavras (UFLA)
**Bacharelado em Sistemas de Informação** · jul 2021 – atual

### CEFET-MG — Belo Horizonte
**Técnico em Redes de Computadores** · 2018 – 2020

## Prêmios e certificações

| Título | Emissor | Data |
| ------ | ------- | ---- |
| **Employee of the Year (2022)** | PROOF by SEK | mar 2023 |
| Microsoft Certified: Power Platform Fundamentals | Microsoft | abr 2022 |
| Secure Coding and DevSecOps | GoHacking | out 2021 |

## Habilidades

- **Linguagens:** Python, JavaScript
- **Backend:** Django, Express, FastAPI
- **Dados:** Apache Spark, ETL, Data Lake, RabbitMQ
- **Infra & DevOps:** Linux, Docker, Kubernetes, Argo CD, GitHub Actions
- **Observabilidade:** Grafana Loki, Zabbix
- **Cloud:** AWS, Azure
- **Outros:** gestão ágil de projetos, inglês avançado

Veja também: [projetos](projetos/tracer.md) · [contato](contato.md)
`),
      'contato.md': file(`
# Contato

Quer conversar sobre um projeto, uma vaga ou só trocar uma ideia? Me encontre por aqui:

| Onde     | Link                                    |
| -------- | --------------------------------------- |
| Email    | [nicolasltb123@gmail.com](mailto:nicolasltb123@gmail.com) |
| LinkedIn | https://linkedin.com/in/nicolasltb      |
| GitHub   | https://github.com/nicolasltb           |

Dica: no terminal, \`open linkedin.com/in/nicolasltb\` abre o perfil em uma nova aba.
`),
      projetos: dir({
        'tracer.md': file(`
# Tracer

**Rastreabilidade ponta a ponta para a cadeia de produção do café**, apoiada por uma blockchain privada **Hyperledger Besu**.

Cada lote de café é registrado on-chain na colheita e, a partir daí, acumula uma trilha de auditoria **imutável** de eventos — processamento, torra, transporte, entrega e certificação. Produtores, processadores, transportadores, auditores e administradores trabalham sobre a mesma fonte de verdade, e qualquer consumidor pode verificar o histórico de um lote **escaneando um QR code**.

\`\`\`
HARVESTED → PROCESSING → ROASTING → IN_TRANSIT → DELIVERED → CERTIFIED
\`\`\`

## Destaques

- **Blockchain como sistema de registro:** um smart contract em Solidity (\`CoffeeTrace.sol\`) guarda lotes e eventos; o PostgreSQL mantém só metadados operacionais e índices para consultas rápidas.
- **Rede privada QBFT** (Proof-of-Authority) com Hyperledger Besu.
- **Carteiras custodiais:** cada usuário recebe uma carteira Ethereum, com a chave privada criptografada em repouso (Fernet) e nunca exposta pela API.
- **Controle de acesso por papéis (RBAC)** em todas as rotas protegidas.
- **App mobile** com leitura de QR code pela câmera.
- Toda a stack sobe com um único \`docker compose up\`, incluindo o deploy automático do contrato.

## Arquitetura

![Diagrama de arquitetura do Tracer](https://raw.githubusercontent.com/nicolasltb/tracer/master/docs/Arch_Tracer.png)

## Screenshots

| Login | Home | Lote |
| ----- | ---- | ---- |
| ![Tela de login](https://raw.githubusercontent.com/nicolasltb/tracer/master/docs/Screenshot_Login.png) | ![Tela inicial](https://raw.githubusercontent.com/nicolasltb/tracer/master/docs/Screenshot_Home.png) | ![Detalhe do lote](https://raw.githubusercontent.com/nicolasltb/tracer/master/docs/Screenshot_Batch.png) |

## Stack

- **Backend:** Python 3.13, FastAPI, SQLAlchemy 2 (async), Alembic, PostgreSQL 17, web3.py, JWT
- **Blockchain:** Hyperledger Besu (QBFT), Solidity 0.8.20
- **Mobile:** Expo, React Native, TypeScript, TanStack Query, Zustand
- **Infra:** Docker Compose

[Ver repositório no GitHub](https://github.com/nicolasltb/tracer)
`),
        'tp-lfa.md': file(`
# Simulador de Máquina de Turing

Trabalho prático da disciplina de **Linguagens Formais e Autômatos** (UFLA), escrito em **Rust**.

O programa lê a definição formal de uma Máquina de Turing a partir de um arquivo — estados, alfabeto, alfabeto da fita, transições, estado inicial e estados de aceitação — e simula a execução sobre uma palavra de entrada, registrando **cada passo da fita** até a máquina aceitar ou rejeitar.

## Exemplo de definição

\`\`\`
(
   {q0,q1,q2,q3,q4},
   {a,b},
   {a,b,Y,B},
   {
      (q0,B)->(q1,B,D),
      (q1,a)->(q2,X,D),
      (q2,b)->(q3,Y,E),
      ...
   },
   q0,
   {q4}
)
\`\`\`

## Como usar

\`\`\`bash
cargo build --release
./tp-lfa maquina.txt aabb saida.txt
\`\`\`

O arquivo de saída mostra a fita a cada transição, com o estado atual marcado na posição da cabeça de leitura, e termina com \`aceita\` ou \`rejeita\`.

**Stack:** Rust (sem dependências externas)

[Ver repositório no GitHub](https://github.com/nicolasltb/tp-lfa)
`),
        'estaciona-meta.md': file(`
# EstacionaMETA

**Sistema automatizado de gestão de vagas de estacionamento**, desenvolvido como projeto científico em grupo no curso técnico de **Redes de Computadores do CEFET-MG**, para a mostra **META**.

A ideia era unir hardware e web: sensores nas vagas e leitores **RFID** na entrada enviam dados para um servidor, e uma aplicação web mostra tudo em tempo real.

## Funcionalidades

- **Mapa de vagas** com a disponibilidade de cada vaga em tempo real.
- **Controle de acesso** por cartão RFID, registrando entrada e saída de cada usuário.
- **Prioridade para vagas acessíveis.**
- **Diário de bordo** documentando cada etapa do projeto.

## Pilares

Praticidade, segurança, acessibilidade e conforto para o motorista.

**Stack:** C/C++ (microcontroladores e sensores), PHP, MySQL, HTML/CSS, JavaScript, Android

[Ver repositório no GitHub](https://github.com/nicolasltb/EstacionaMETA)
`),
        'portfolio-terminal.md': file(`
# Portfólio Terminal

O site que você está usando agora! Um terminal estilo macOS em que cada arquivo \`.md\` vira uma página.

## Destaques

- Sistema de arquivos virtual navegável com \`ls\`, \`cd\`, \`cat\`, \`tree\` e outros comandos.
- Autocompletar com \`Tab\` e histórico com \`↑\`/\`↓\`.
- Finder lateral sincronizado com a pasta atual.
- Markdown renderizado como página, com links que navegam pelo próprio terminal.

**Stack:** React · TypeScript · Vite · marked

[Ver repositório no GitHub](https://github.com/nicolasltb/portifolio)
`),
      }),
      '.segredo': file(`
Você achou um arquivo oculto! 🕵️
Curiosidade: 'ls -a' mostra arquivos que começam com ponto.
`),
    }),
  }),
});

/** Resolve um caminho (absoluto, relativo, com ~, . e ..) para um caminho absoluto normalizado. */
export function resolvePath(cwd: string, input: string): string {
  let path = input.trim();
  if (path === '' || path === '~') return HOME;
  if (path.startsWith('~/')) path = HOME + path.slice(1);
  const base = path.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
  for (const part of path.split('/')) {
    if (part === '' || part === '.') continue;
    if (part === '..') base.pop();
    else base.push(part);
  }
  return '/' + base.join('/');
}

/** Retorna o nó no caminho absoluto, ou null se não existir. */
export function getNode(absPath: string): FsNode | null {
  let node: FsNode = root;
  for (const part of absPath.split('/').filter(Boolean)) {
    if (node.type !== 'dir' || !(part in node.children)) return null;
    node = node.children[part];
  }
  return node;
}

/** Exibe o caminho trocando o HOME por ~ (como o zsh faz). */
export function displayPath(absPath: string): string {
  if (absPath === HOME) return '~';
  if (absPath.startsWith(HOME + '/')) return '~' + absPath.slice(HOME.length);
  return absPath;
}
