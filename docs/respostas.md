# Respostas — Avaliação Técnica Frontend (Angular)

Documento complementar ao código em `users-app/`. Tom objetivo: o que eu mudaria em produção e por quê.

---

## 1. TypeScript e Qualidade de Código

### 1.1 Refatoração

O código original sofre de três problemas reais: tipagem fraca (`any`), busca linear duplicada e ausência de tratamento quando o produto não existe (o `return produto.id + ...` estoura em runtime).

```ts
class Produto {
  constructor(
    readonly id: number,
    readonly descricao: string,
    public quantidadeEstoque: number
  ) {}
}

class Verdureira {
  private readonly produtos: Produto[] = [
    new Produto(1, 'Maçã', 20),
    new Produto(2, 'Laranja', 0),
    new Produto(3, 'Limão', 20),
  ];

  getDescricaoProduto(produtoId: number): string {
    const produto = this.findProduto(produtoId);
    return `${produto.id} - ${produto.descricao} (${produto.quantidadeEstoque}x)`;
  }

  hasEstoqueProduto(produtoId: number): boolean {
    return this.findProduto(produtoId).quantidadeEstoque > 0;
  }

  private findProduto(produtoId: number): Produto {
    const produto = this.produtos.find((item) => item.id === produtoId);
    if (!produto) {
      throw new Error(`Produto ${produtoId} não encontrado`);
    }
    return produto;
  }
}
```

Pontos que importam: tipagem explícita, `find` no lugar do `for`, early fail legível e uma única fonte de lookup. Em um domínio maior eu extrairia `Produto` para um type/interface e manteria a classe só se houvesse comportamento de verdade.

### 1.2 Generics e tipos utilitários

```ts
interface PaginaParams {
  pagina: number; // 1-based
  tamanho: number;
}

interface Pagina<T> {
  items: T[];
  total: number;
}

function filtrarEPaginar<T>(
  data: T[],
  filterFn: (item: T) => boolean,
  params: PaginaParams
): Pagina<T> {
  const filtered = data.filter(filterFn);
  const start = (params.pagina - 1) * params.tamanho;

  return {
    items: filtered.slice(start, start + params.tamanho),
    total: filtered.length,
  };
}

interface Usuario {
  id: number;
  nome: string;
}

const usuarios: Usuario[] = [
  { id: 1, nome: 'Ana' },
  { id: 2, nome: 'Bruno' },
  { id: 3, nome: 'Carla' },
];

const pagina = filtrarEPaginar(
  usuarios,
  (u) => u.nome.toLowerCase().includes('a'),
  { pagina: 1, tamanho: 2 }
);
// { items: [Ana, Carla], total: 2 }
```

Generics aqui pagam o preço sozinho: a função fica reutilizável sem `any` e o contrato de retorno deixa claro que `total` é o total **filtrado**, não o tamanho bruto do array.

---

## 2. Angular — Fundamentos e Reatividade

### 2.1 Change Detection e OnPush

O OnPush não é o vilão. O subscribe do `buscarPorId` roda de forma assíncrona e muta `texto`, mas nada marca a view para verificação — e o `setInterval` só incrementa `contador`, que **não** está no template, então nem esse tick “salva” o CD.

Correção mantendo OnPush, o service e o `setInterval`:

```ts
constructor(
  private readonly pessoaService: PessoaService,
  private readonly cdr: ChangeDetectorRef
) {}

private intervalId?: ReturnType<typeof setInterval>;

ngOnInit(): void {
  this.subscriptionBuscarPessoa = this.pessoaService.buscarPorId(1).subscribe((pessoa) => {
    this.texto = `Nome: ${pessoa.nome}`;
    this.cdr.markForCheck();
  });

  this.intervalId = setInterval(() => this.contador++, 1000);
}

ngOnDestroy(): void {
  this.subscriptionBuscarPessoa.unsubscribe();
  if (this.intervalId) {
    clearInterval(this.intervalId);
  }
}
```

Em código novo eu preferiria `texto$` + `async` pipe e eliminar o subscribe manual. `markForCheck` é o caminho literal pedido pelo enunciado.

### 2.2 Eliminando subscriptions aninhadas

As duas chamadas dependem do mesmo `pessoaId` e são independentes entre si — encaixe clássico de `forkJoin`. `switchMap` faria sentido se a segunda precisasse do resultado da primeira.

```ts
ngOnInit(): void {
  const pessoaId = 1;

  forkJoin({
    pessoa: this.pessoaService.buscarPorId(pessoaId),
    qtd: this.pessoaService.buscarQuantidadeFamiliares(pessoaId),
  })
    .pipe(takeUntilDestroyed())
    .subscribe(({ pessoa, qtd }) => {
      this.texto = `Nome: ${pessoa.nome} | familiares: ${qtd}`;
    });
}
```

`takeUntilDestroyed` resolve o leak sem boilerplate de `Subject` + `ngOnDestroy`.

### 2.3 Busca com debounce

```ts
// busca.service.ts
@Injectable({ providedIn: 'root' })
export class BuscaService {
  constructor(private readonly http: HttpClient) {}

  buscar(termo: string): Observable<string[]> {
    return this.http.get<string[]>(`/api/busca`, { params: { q: termo } });
  }
}

// busca.component.ts
readonly termo = new FormControl('', { nonNullable: true });
readonly loading = signal(false);

readonly resultados$ = this.termo.valueChanges.pipe(
  debounceTime(500),
  distinctUntilChanged(),
  tap(() => this.loading.set(true)),
  switchMap((value) =>
    this.buscaService.buscar(value).pipe(
      catchError(() => of([] as string[])),
      finalize(() => this.loading.set(false))
    )
  )
);
```

```html
<input [formControl]="termo" />
@if (loading()) { <span>Buscando...</span> }
<ul>
  @for (item of resultados$ | async; track item) {
    <li>{{ item }}</li>
  }
</ul>
```

`debounceTime` evita request a cada tecla, `switchMap` cancela a anterior (race condition), `async` pipe gerencia a subscription.

### 2.4 Performance — trackBy e OnPush

- **trackBy / `track`**: sem identidade estável, o Angular tende a destruir/recriar DOM quando a referência do array muda. Com `track user.id` (ou `trackBy` no `*ngFor`), ele reusa nós e só atualiza o que mudou — diferença gritante em listas grandes.
- **OnPush**: o componente só entra no ciclo quando inputs mudam por referência, eventos do próprio template disparam, ou alguém chama `markForCheck`/`async` pipe. Em lista com centenas de cards, isso corta uma quantidade absurda de checks.
- **Default**: cada ciclo sobe a árvore inteira. Com lista grande e pai “barulhento” (timers, eventos globais), o custo aparece rápido em frame drops.

```html
@for (user of users; track user.id) {
  <app-user-card [user]="user" />
}
```

---

## 3. Gerenciamento de Estado

### 3.1 Angular Signals — carrinho

Implementação no repo: [`users-app/src/app/exercises/cart/cart-counter.component.ts`](../users-app/src/app/exercises/cart/cart-counter.component.ts).

Resumo da API:

- `items = signal<CartItem[]>([])`
- `total = computed(() => …)`
- `addItem` / `removeItem`
- `totalChanged = output<number>()`, emitido nos mutators (mais previsível em teste do que `effect` escondido)

### 3.2 NgRx — feature To-do

Implementação compilável em [`users-app/src/app/exercises/ngrx-todo/`](../users-app/src/app/exercises/ngrx-todo/):

| Artefato | Arquivo |
|----------|---------|
| Actions | `todos.actions.ts` (`loadTodos`, `loadTodosSuccess`, `loadTodosError`, `toggleTodoComplete`) |
| Reducer | `todos.reducer.ts` |
| Selectors | `selectAllTodos`, `selectPendingTodos` |
| Effect | `todos.effects.ts` — `HttpClient` em URL fictícia (`jsonplaceholder`) |

O feature está registrado em `app.config.ts` via `provideStore` / `provideEffects`.

---

## 4. App prática

Ver README na raiz do repositório. Stack: Angular 19 standalone, Material, Signals + RxJS na listagem, Vitest, validações de CPF/e-mail/telefone e paginação.
