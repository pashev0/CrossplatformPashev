import { Component, inject } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';
import { Login, Session, guard } from './app/auth';
import { Workspace } from './app/workspace';
import { Reports } from './app/reports';

const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    canActivateChild: [guard],
    children: [
      { path: 'map', component: Workspace, data: { page: 'Map' } },
      { path: 'robots', component: Workspace, data: { page: 'Robots' } },
      { path: 'nodes', component: Workspace, data: { page: 'MapNodes' } },
      { path: 'routes', component: Workspace, data: { page: 'Routes' } },
      { path: 'reports', component: Reports },
      { path: '**', redirectTo: 'map' },
    ],
  },
];

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: ` <header>
      <div class="wrap bar">
        <a class="brand" routerLink="/map"
          ><svg width="37" height="37" viewBox="0 0 40 40">
            <rect width="40" height="40" rx="11" fill="#126451" />
            <path
              d="M10 28L18 12L23 25L31 10"
              stroke="#bafbd5"
              stroke-width="3.5"
              fill="none"
              stroke-linejoin="round"
            />
            <circle cx="10" cy="28" r="4" fill="white" />
            <circle cx="31" cy="10" r="4" fill="#ff9567" /></svg
          >Вектор</a
        >
        @if (session.active) {
          <nav>
            <a routerLink="/map" routerLinkActive="active">Карта</a
            ><a routerLink="/robots" routerLinkActive="active">Роботы</a
            ><a routerLink="/nodes" routerLinkActive="active">Узлы</a
            ><a routerLink="/routes" routerLinkActive="active">Маршруты</a
            ><a routerLink="/reports" routerLinkActive="active">Аналитика</a>
          </nav>
          <button class="logout" (click)="session.logout()">Выйти ↗</button>
        }
      </div>
    </header>
    <main class="wrap"><router-outlet /></main>
    <footer class="wrap">
      <span>Вектор · Лабораторная работа № 3</span><span>Пашев А. А. · АС-23-04</span>
    </footer>`,
})
class App {
  session = inject(Session);
}
bootstrapApplication(App, { providers: [provideHttpClient(), provideRouter(routes)] }).catch(
  console.error,
);
