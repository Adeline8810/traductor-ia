import { AfterViewInit, Component, ElementRef, EventEmitter, Output, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { loadGoogleIdentityScript } from '../../services/google-identity';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login implements AfterViewInit {
  private readonly authService = inject(AuthService);

  @Output() volver = new EventEmitter<void>();
  @Output() loginExitoso = new EventEmitter<void>();
  @Output() register = new EventEmitter<void>();
  @ViewChild('googleBtnContainer') private googleBtnContainer?: ElementRef<HTMLDivElement>;

  private readonly googleClientId = '46493183293-6pd0485l7f2tq02r8poaljboal33g6um.apps.googleusercontent.com';

  email = '';
  password = '';
  mostrarPassword = false;
  recordar = true;
  aviso = '';
  cargando = false;

  ngAfterViewInit(): void {
    loadGoogleIdentityScript(() => {
      const container = this.googleBtnContainer?.nativeElement;
      if (!container || !window.google?.accounts.id) return;
      window.google.accounts.id.initialize({
        client_id: this.googleClientId,
        callback: ({ credential }) => {
          if (!credential) {
            this.aviso = 'Google no devolvió el token de sesión.';
            return;
          }
          this.cargando = true;
          this.aviso = '';
          this.authService.loginWithGoogle({ idToken: credential, recordar: this.recordar }).subscribe({
            next: () => { this.cargando = false; this.loginExitoso.emit(); },
            error: (err) => {
              this.cargando = false;
              this.aviso = err?.error?.message || 'No se pudo iniciar sesión con Google.';
            },
          });
        },
      });
      container.replaceChildren();
      window.google.accounts.id.renderButton(container, {
        theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', width: 320,
      });
    });
  }

  iniciarSesion(): void {
    this.aviso = '';

    if (!this.email.trim() || !this.password) {
      this.aviso = 'Por favor, completa tu correo y contraseña.';
      return;
    }

    this.cargando = true;
    this.authService.login({
      email: this.email.trim(),
      password: this.password,
      recordar: this.recordar
    }).subscribe({
      next: () => {
        this.cargando = false;
        this.loginExitoso.emit();
      },
      error: () => {
        this.cargando = false;
        this.aviso = 'Correo o contraseña incorrectos.';
      }
    });
  }
}
