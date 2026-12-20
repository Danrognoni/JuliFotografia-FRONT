import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent
  },
  {
    path: 'album/:id',
    loadComponent: () =>
      import('./pages/album-detail/album-detail.component').then(m => m.AlbumDetailComponent)
  },
  {
    path: 'portfolio/:id',
    loadComponent: () =>
      import('./pages/album-detail/album-detail.component').then(m => m.AlbumDetailComponent)
  },
  {
    path: 'admin',
    component: HomeComponent
  },
  {
    path: 'login',
    component: HomeComponent
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent)
  }
];
