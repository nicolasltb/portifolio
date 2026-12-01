# Portfólio Terminal

Portfólio em forma de terminal estilo macOS. Navegue com `ls`, `cd`, `cat`, `tree`, `open`… (digite `help`).

## Rodando

```bash
npm install
npm run dev      # servidor local
npm test         # testes
npm run build    # gera ./dist
```

## Editando o conteúdo

Todo o conteúdo (pastas e arquivos) fica em [`src/terminal/filesystem.ts`](src/terminal/filesystem.ts).
Novos comandos são adicionados em [`src/terminal/commands.ts`](src/terminal/commands.ts).
