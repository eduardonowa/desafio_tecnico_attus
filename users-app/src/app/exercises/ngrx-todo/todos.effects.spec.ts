import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { TodosActions } from './todos.actions';
import { TodosEffects } from './todos.effects';

describe('TodosEffects', () => {
  let actions$: Observable<Action>;
  let effects: TodosEffects;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TodosEffects, provideMockActions(() => actions$)],
    });

    effects = TestBed.inject(TodosEffects);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('despacha success ao carregar todos', () => {
    const todos = [{ id: 1, title: 'Teste', completed: false }];
    actions$ = of(TodosActions.loadTodos());

    effects.loadTodos$.subscribe((action) => {
      expect(action).toEqual(TodosActions.loadTodosSuccess({ todos }));
    });

    const req = httpMock.expectOne(
      'https://jsonplaceholder.typicode.com/todos?_limit=5'
    );
    expect(req.request.method).toBe('GET');
    req.flush(todos);
  });

  it('despacha error quando a API falha', () => {
    actions$ = of(TodosActions.loadTodos());

    effects.loadTodos$.subscribe((action) => {
      expect(action.type).toBe(TodosActions.loadTodosError.type);
    });

    const req = httpMock.expectOne(
      'https://jsonplaceholder.typicode.com/todos?_limit=5'
    );
    req.flush('erro', { status: 500, statusText: 'Server Error' });
  });
});
