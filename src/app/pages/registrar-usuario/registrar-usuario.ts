import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  Output,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { loadGoogleIdentityScript } from '../../services/google-identity';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  if (!password || !confirmPassword) {
    return null;
  }
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-registrar-usuario',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './registrar-usuario.html',
  styleUrl: './registrar-usuario.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegistrarUsuario implements AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  @Output() autenticado = new EventEmitter<void>();
  @Output() login = new EventEmitter<void>();

  private readonly googleClientId =
    '46493183293-6pd0485l7f2tq02r8poaljboal33g6um.apps.googleusercontent.com';

  @ViewChild('googleBtnContainer') private googleBtnContainer?: ElementRef<HTMLDivElement>;

  readonly loading = signal(false);
  readonly errorMsg = signal('');
  readonly mostrarFormulario = signal(false);

  readonly form = this.fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
      recordar: [true],
    },
    { validators: passwordsMatchValidator }
  );

  ngAfterViewInit(): void {
    this.loadGoogleButton();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { nombre, email, password, recordar } = this.form.getRawValue();
    this.loading.set(true);
    this.errorMsg.set('');

    this.authService.register({ nombre, email, password, recordar }).subscribe({
      next: () => {
        this.loading.set(false);
        this.autenticado.emit();
      },
      error: (err) => {
        this.errorMsg.set(
          err?.error?.message ||
            (err?.status === 409
              ? 'Ese correo ya está registrado. Intenta iniciar sesión o usar Google.'
              : 'No se pudo crear la cuenta.')
        );
        this.loading.set(false);
      },
    });
  }

  hasError(field: 'nombre' | 'email' | 'password' | 'confirmPassword', error: string): boolean {
    const ctrl = this.form.get(field);
    return Boolean(ctrl && ctrl.touched && ctrl.hasError(error));
  }

  private loadGoogleButton(): void {
    const render = () => {
      if (!window.google?.accounts?.id || !this.googleBtnContainer?.nativeElement) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: this.googleClientId,
        callback: (response) => {
          if (!response.credential) {
            this.errorMsg.set('Google no devolvió el token de sesión.');
            return;
          }
          this.loading.set(true);
          this.errorMsg.set('');
          const recordar = this.form.controls.recordar.value;

          this.authService.loginWithGoogle({ idToken: response.credential, recordar }).subscribe({
            next: () => {
              this.loading.set(false);
              this.autenticado.emit();
            },
            error: (err) => {
              this.errorMsg.set(err?.error?.message || 'Error al registrar/iniciar con Google.');
              this.loading.set(false);
            },
          });
        },
      });

      this.googleBtnContainer.nativeElement.innerHTML = '';
      window.google.accounts.id.renderButton(this.googleBtnContainer.nativeElement, {
        theme: 'outline',
        size: 'large',
        text: 'signup_with',
        shape: 'rectangular',
        width: 320,
      });
    };

    loadGoogleIdentityScript(render);
  }
}
