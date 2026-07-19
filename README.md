# Desafio Técnico Attus — Frontend Angular

Avaliação prática de Angular 17+ (entregue em **Angular 19**), RxJS, Signals/NgRx, Angular Material e testes.

## Estrutura

```
├── docs/respostas.md          # respostas das seções 1–3
├── users-app/                 # aplicação da seção 4
└── desafio_frontend_attus.pdf
```

## Como rodar

```bash
cd users-app
npm install
npm start
```

Abre em `http://localhost:4200/`.

### Testes

```bash
cd users-app
npm test
npm run test:coverage
```

Cobertura alvo: **> 60%**.

### Build

```bash
cd users-app
npm run build
```

## O que a app faz

- Listagem de usuários em cards (nome, e-mail, editar)
- Filtro por nome com `debounceTime(300)` + `switchMap`
- Loading e mensagem de erro
- Modal de criar/editar com Reactive Forms (nome, e-mail, CPF, telefone, tipo)
- Validação por campo; salvar desabilitado se inválido
- Paginação (`mat-paginator`)
- FAB vermelho para novo usuário

## Decisões técnicas

- **Signals + serviço RxJS** na feature de usuários (estado local/UI sem boilerplate)
- **NgRx** isolado no exercício To-do (`src/app/exercises/ngrx-todo`)
- Mock in-memory com `delay` — sobe sem JSON Server
- Operadores em uso real: `debounceTime`, `distinctUntilChanged`, `switchMap`, `catchError`, `finalize`
- Subscriptions com `takeUntilDestroyed`

## Respostas teóricas

Ver [docs/respostas.md](docs/respostas.md).
