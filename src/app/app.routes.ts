import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/article-list/article-list.component')
      .then(m => m.ArticleListComponent)
  },
  {
    path: 'editor/:id',
    loadComponent: () => import('./components/article-editor/article-editor.component')
      .then(m => m.ArticleEditorComponent)
  },
  {
    path: 'viewer/:id',
    loadComponent: () => import('./components/article-viewer/article-viewer.component')
      .then(m => m.ArticleViewerComponent)
  },
  { path: '**', redirectTo: '' }
];
