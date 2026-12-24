import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly router = inject(Router);
  get active() {
    return sessionStorage.getItem('operator') === 'demo';
  }
  login(name: string, password: string) {
    if (name !== 'operator' || password !== 'robot123') return false;
    sessionStorage.setItem('operator', 'demo');
    void this.router.navigateByUrl('/map');
    return true;
  }
  logout() {
    sessionStorage.removeItem('operator');
    void this.router.navigateByUrl('/login');
  }
}
