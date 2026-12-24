import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'login-page',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private session = inject(SessionService);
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
