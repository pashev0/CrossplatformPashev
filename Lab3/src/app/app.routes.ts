import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { authGuard } from './guards/auth.guard';
import { WorkspaceComponent } from './pages/workspace/workspace.component';
import { ReportsComponent } from './pages/reports/reports.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: '',
    canActivateChild: [authGuard],
    children: [
      { path: 'map', component: WorkspaceComponent, data: { page: 'Map' } },
      { path: 'robots', component: WorkspaceComponent, data: { page: 'Robots' } },
      { path: 'nodes', component: WorkspaceComponent, data: { page: 'MapNodes' } },
      { path: 'routes', component: WorkspaceComponent, data: { page: 'Routes' } },
      { path: 'reports', component: ReportsComponent },
      { path: '**', redirectTo: 'map' },
    ],
  },
];
