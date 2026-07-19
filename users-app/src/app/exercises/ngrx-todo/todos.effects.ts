import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { TodosActions } from './todos.actions';
import { Todo } from './todos.models';

@Injectable()
export class TodosEffects {
  private readonly actions$ = inject(Actions);
  private readonly http = inject(HttpClient);

  loadTodos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(TodosActions.loadTodos),
      switchMap(() =>
        this.http.get<Todo[]>('https://jsonplaceholder.typicode.com/todos?_limit=5').pipe(
          map((todos) => TodosActions.loadTodosSuccess({ todos })),
          catchError((error: Error) =>
            of(
              TodosActions.loadTodosError({
                error: error.message || 'Falha ao carregar tarefas',
              })
            )
          )
        )
      )
    )
  );
}
