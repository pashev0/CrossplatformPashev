import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { SessionService } from '../services/session.service';

export const authGuard: CanActivateFn = () =>
  inject(SessionService).active || inject(Router).parseUrl('/login');
