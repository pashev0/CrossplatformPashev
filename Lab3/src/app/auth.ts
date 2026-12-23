import { Component, inject, Injectable } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, CanActivateFn } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class Session {
  private router = inject(Router);
  get active() {
    return sessionStorage.getItem('operator') === 'demo';
  }
  login(name: string, password: string) {
    if (name !== 'operator' || password !== 'robot123') return false;
    sessionStorage.setItem('operator', 'demo');
    this.router.navigateByUrl('/map');
    return true;
  }
  logout() {
    sessionStorage.removeItem('operator');
    this.router.navigateByUrl('/login');
  }
}
export const guard: CanActivateFn = () => inject(Session).active || inject(Router).parseUrl('/login');
@Component({
  selector: 'login-page',
  imports: [ReactiveFormsModule],
  template: ` <section class="login">
    <div class="poster">
      <svg viewBox="0 0 400 320" aria-label="Маршрут мобильного робота">
        <defs>
          <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="1.8" fill="#809e99" />
          </pattern>
        </defs>
        <rect width="400" height="320" fill="url(#dots)" />
        <path
          d="M50 250H150V130H250V70H350"
          fill="none"
          stroke="#adf4c9"
          stroke-width="7"
          stroke-linejoin="round"
        />
        <g fill="#41635f">
          <rect x="21" y="61" width="77" height="118" rx="10" />
          <rect x="201" y="184" width="77" height="96" rx="10" />
          <rect x="305" y="124" width="73" height="96" rx="10" />
        </g>
        <circle cx="350" cy="70" r="17" stroke="white" fill="#ff8956" stroke-width="5" />
        <g transform="translate(50 250)">
          <rect x="-32" y="-25" width="64" height="50" rx="13" fill="white" />
          <rect x="-21" y="-14" width="42" height="27" rx="10" fill="#153d39" />
          <path d="M-9 -4v8M9 -4v8" stroke="#adf4c9" stroke-width="5" stroke-linecap="round" />
        </g>
      </svg>
      <h2>Планирование маршрутов</h2>
      <p>Мобильные роботы · Алгоритм A*</p>
    </div>
    <form [formGroup]="form" (ngSubmit)="submit()" class="stack">
      <small>ПАНЕЛЬ ОПЕРАТОРА</small>
      <h1>Вход в систему</h1>
      <label
        >Логин<input formControlName="name" autocomplete="username" placeholder="Логин оператора"
      /></label>
      @if (form.controls.name.touched && form.controls.name.invalid) {
        <em>Введите минимум 3 символа.</em>
      }
      <label
        >Пароль<input
          formControlName="password"
          type="password"
          autocomplete="current-password"
          placeholder="Минимум 6 символов"
      /></label>
      @if (form.controls.password.touched && form.controls.password.invalid) {
        <em>Введите минимум 6 символов.</em>
      }
      @if (error) {
        <em role="alert">Неверный логин или пароль.</em>
      }
      <button class="primary">Войти →</button>
      <div class="hint">Учебный вход · operator / robot123</div>
    </form>
  </section>`,
})
export class Login {
  private session = inject(Session);
  form = inject(FormBuilder).nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  error = false;
  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { name, password } = this.form.getRawValue();
    this.error = !this.session.login(name.trim(), password);
  }
}
