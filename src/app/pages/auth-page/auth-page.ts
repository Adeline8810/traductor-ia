import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { loadGoogleIdentityScript } from '../../services/google-identity';
import { Capacitor } from '@capacitor/core';
import { SocialLogin } from '@capgo/capacitor-social-login';
import { I18nService } from '../../services/i18n.service';

type AuthTab = 'login' | 'register';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './auth-page.html',
  styleUrl: './auth-page.scss',
})
export class AuthPage implements OnInit, AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly googleClientId = '46493183293-6pd0485l7f2tq02r8poaljboal33g6um.apps.googleusercontent.com';

  @Input() initialTab: AuthTab = 'login';
  @Output() authenticated = new EventEmitter<void>();
  @Output() back = new EventEmitter<void>();
  @ViewChild('googleButton') private googleButton?: ElementRef<HTMLDivElement>;

  tab: AuthTab = 'login';
  loading = false;
  error = '';
  googleReady = false;
  readonly nativeApp = Capacitor.isNativePlatform();
  private nativeGoogleInit?: Promise<void>;

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    recordar: [true],
  });

  readonly registerForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmar: ['', Validators.required],
    recordar: [true],
  });

  ngOnInit(): void {
    this.tab = this.initialTab;
  }

  ngAfterViewInit(): void {
    if (this.nativeApp) {
      this.nativeGoogleInit = SocialLogin.initialize({
        google: { webClientId: this.googleClientId, mode: 'online' },
      });
      this.nativeGoogleInit.then(() => { this.googleReady = true; }).catch(() => {
        this.error = 'No se pudo preparar el acceso nativo de Google. Revisa los IDs OAuth y SHA-1 de Android.';
      });
      return;
    }
    loadGoogleIdentityScript(() => {
      if (!window.google?.accounts.id || !this.googleButton?.nativeElement) return;
      window.google.accounts.id.initialize({
        client_id: this.googleClientId,
        use_fedcm_for_button: true,
        callback: ({ credential }) => {
          if (!credential) {
            this.error = 'Google no devolvió el token de sesión.';
            return;
          }
          this.error = '';
          this.loading = true;
          const recordar = this.tab === 'login'
            ? this.loginForm.controls.recordar.value
            : this.registerForm.controls.recordar.value;
          this.auth.loginWithGoogle({ idToken: credential, recordar }).subscribe({
            next: () => { this.loading = false; this.authenticated.emit(); },
            error: (err) => {
              this.loading = false;
              this.error = err?.error?.message || 'No se pudo iniciar sesión con Google.';
            },
          });
        },
      });
      this.googleReady = true;
      this.renderGoogleButton();
    });
  }

  selectTab(tab: AuthTab): void {
    this.tab = tab;
    this.error = '';
    this.renderGoogleButton();
  }

  async signInWithNativeGoogle(): Promise<void> {
    if (this.loading || !this.googleReady) return;
    this.loading = true;
    this.error = '';
    try {
      await this.nativeGoogleInit;
      const { result } = await SocialLogin.login({ provider: 'google', options: { scopes: ['email', 'profile'] } });
      if (result.responseType !== 'online' || !result.idToken) {
        throw new Error('Google no devolvió un ID token.');
      }
      const recordar = this.tab === 'login'
        ? this.loginForm.controls.recordar.value
        : this.registerForm.controls.recordar.value;
      this.auth.loginWithGoogle({ idToken: result.idToken, recordar }).subscribe({
        next: () => { this.loading = false; this.authenticated.emit(); },
        error: (err) => {
          this.loading = false;
          this.error = err?.error?.message || 'El backend no aceptó el acceso de Google.';
        },
      });
    } catch (err) {
      this.loading = false;
      if ((err as { code?: string })?.code !== 'USER_CANCELLED') {
        this.error = err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google en Android.';
      }
    }
  }

  submitLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.login(this.loginForm.getRawValue()).subscribe({
      next: () => { this.loading = false; this.authenticated.emit(); },
      error: () => {
        this.loading = false;
        this.error = 'Correo o contraseña incorrectos.';
      },
    });
  }

  submitRegister(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    const values = this.registerForm.getRawValue();
    if (values.password !== values.confirmar) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.register({
      nombre: values.nombre,
      email: values.email,
      password: values.password,
      recordar: values.recordar,
    }).subscribe({
      next: () => { this.loading = false; this.authenticated.emit(); },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || (err?.status === 409
          ? 'Ese correo ya está registrado. Inicia sesión o usa Google.'
          : 'No se pudo crear la cuenta.');
      },
    });
  }

  isInvalid(form: 'login' | 'register', field: string, issue: string): boolean {
    const control = form === 'login'
      ? this.loginForm.get(field)
      : this.registerForm.get(field);
    return Boolean(control?.touched && control.hasError(issue));
  }

  private renderGoogleButton(): void {
    const identity = window.google?.accounts.id;
    const container = this.googleButton?.nativeElement;
    if (!this.googleReady || !identity || !container) return;
    container.replaceChildren();
    identity.renderButton(container, {
      theme: 'outline',
      size: 'large',
      text: this.tab === 'login' ? 'signin_with' : 'signup_with',
      shape: 'rectangular',
      width: 320,
    });
  }
}
