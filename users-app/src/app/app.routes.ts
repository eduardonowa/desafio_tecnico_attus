import { Routes } from '@angular/router';
import { UsersListComponent } from './features/users/users-list.component';

export const routes: Routes = [
  { path: '', component: UsersListComponent },
  { path: '**', redirectTo: '' },
];
