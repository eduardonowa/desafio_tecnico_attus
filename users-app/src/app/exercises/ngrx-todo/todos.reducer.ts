import { createReducer, on } from '@ngrx/store';
import { TodosActions } from './todos.actions';
import { initialTodosState } from './todos.models';

export const todosReducer = createReducer(
  initialTodosState,
  on(TodosActions.loadTodos, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(TodosActions.loadTodosSuccess, (state, { todos }) => ({
    ...state,
    loading: false,
    items: todos,
  })),
  on(TodosActions.loadTodosError, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(TodosActions.toggleTodoComplete, (state, { id }) => ({
    ...state,
    items: state.items.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ),
  }))
);
