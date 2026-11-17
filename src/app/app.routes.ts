import { Routes, withComponentInputBinding } from '@angular/router';
import { APP_TITLE } from './app-title';

export const routes: Routes = [
  {
    path: '',
    title: APP_TITLE,
    loadComponent: () => import('./home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'places/:id',
    loadComponent: () => import('./place/place-page').then((m) => m.PlacePage),
  },
  { path: '**', redirectTo: '' },
];

// Path params only: a shared URL must not set inputs through the query string.
export const routeInputBinding = withComponentInputBinding({
  queryParams: false,
  unmatchedInputBehavior: 'undefinedIfStale',
});
