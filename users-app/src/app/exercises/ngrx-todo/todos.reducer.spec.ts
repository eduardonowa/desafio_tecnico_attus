import { todosReducer } from './todos.reducer';
import { TodosActions } from './todos.actions';
import { initialTodosState, Todo } from './todos.models';
import { selectAllTodos, selectPendingTodos } from './todos.selectors';

describe('todosReducer', () => {
  const sample: Todo[] = [
    { id: 1, title: 'A', completed: false },
    { id: 2, title: 'B', completed: true },
  ];

  it('marca loading ao disparar loadTodos', () => {
    const state = todosReducer(initialTodosState, TodosActions.loadTodos());
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
  });

  it('guarda itens no success', () => {
    const state = todosReducer(
      { ...initialTodosState, loading: true },
      TodosActions.loadTodosSuccess({ todos: sample })
    );
    expect(state.loading).toBe(false);
    expect(state.items).toEqual(sample);
  });

  it('guarda erro no failure', () => {
    const state = todosReducer(
      { ...initialTodosState, loading: true },
      TodosActions.loadTodosError({ error: 'boom' })
    );
    expect(state.error).toBe('boom');
    expect(state.loading).toBe(false);
  });

  it('alterna completed', () => {
    const loaded = todosReducer(
      initialTodosState,
      TodosActions.loadTodosSuccess({ todos: sample })
    );
    const toggled = todosReducer(
      loaded,
      TodosActions.toggleTodoComplete({ id: 1 })
    );
    expect(toggled.items[0].completed).toBe(true);
  });
});

describe('todos selectors', () => {
  it('seleciona todos e pendentes', () => {
    const state = {
      todos: {
        items: [
          { id: 1, title: 'A', completed: false },
          { id: 2, title: 'B', completed: true },
        ],
        loading: false,
        error: null,
      },
    };

    expect(selectAllTodos(state).length).toBe(2);
    expect(selectPendingTodos(state)).toEqual([
      { id: 1, title: 'A', completed: false },
    ]);
  });
});
