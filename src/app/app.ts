import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { AuthPage } from './pages/auth-page/auth-page';
import { Translator } from './pages/translator/translator';
import { AuthService } from './services/auth.service';
import { AppLocale, I18nService } from './services/i18n.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AuthPage, Translator],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  private readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  pantalla: 'inicio' | 'auth' | 'traductor' = this.auth.isAuthenticated() ? 'auth' : 'inicio';
  authTab: 'login' | 'register' = 'login';
  aviso = '';
  sessionNotice = '';
  private sessionCheckInFlight = false;
  private sessionHeartbeat?: ReturnType<typeof setInterval>;
  private idleTimer?: ReturnType<typeof setTimeout>;
  private readonly idleTimeoutMs = 6 * 60 * 1000;
  private readonly activityEvents = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'scroll'] as const;
  private readonly onActivity = () => this.resetIdleTimer();

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.sessionNotice = 'Comprobando la sesión con el servidor…';
      this.checkSession();
    }
    this.sessionHeartbeat = setInterval(() => {
      if (this.pantalla === 'traductor') this.checkSession();
    }, 10_000);
    for (const eventName of this.activityEvents) {
      window.addEventListener(eventName, this.onActivity, { passive: true });
    }
  }

  ngOnDestroy(): void {
    if (this.sessionHeartbeat) clearInterval(this.sessionHeartbeat);
    this.clearIdleTimer();
    for (const eventName of this.activityEvents) window.removeEventListener(eventName, this.onActivity);
  }

  private checkSession(): void {
    if (this.sessionCheckInFlight || !this.auth.isAuthenticated()) return;
    const checkedToken = this.auth.getToken();
    if (!checkedToken) return;
    this.sessionCheckInFlight = true;
    this.auth.validateSession().subscribe({
      next: (session) => {
        const currentToken = this.auth.getToken();
        // validateSession stores a renewed JWT before notifying subscribers.
        // Treat that expected rotation as the same session, not as a login race.
        if (currentToken !== checkedToken && currentToken !== session.token) {
          this.sessionCheckInFlight = false;
          this.checkSession();
          return;
        }
        if (session.token) this.auth.replaceToken(session.token);
        const cached = this.auth.getUser();
        if (cached && (cached.email !== session.email || cached.rol !== session.rol)) {
          this.auth.logout();
          this.clearIdleTimer();
          this.pantalla = 'auth';
          this.sessionNotice = 'La sesión guardada no coincide con la cuenta del servidor. Inicia sesión de nuevo.';
        } else {
          this.pantalla = 'traductor';
          this.sessionNotice = '';
          if (!this.idleTimer) this.resetIdleTimer();
        }
        this.sessionCheckInFlight = false;
        this.changeDetector.markForCheck();
      },
      error: (error) => {
        // A Google login may replace an old token while this request is in flight.
        // Never let a late 401 for the old token clear the new session.
        if (this.auth.getToken() !== checkedToken) {
          this.sessionCheckInFlight = false;
          this.checkSession();
          return;
        }
        console.error('[LinguaFlow auth] El backend rechazó la comprobación de sesión', {
          status: error?.status,
          url: error?.url,
          message: error?.error?.message ?? error?.message,
          bearerPresent: Boolean(this.auth.getToken()),
        });
        this.auth.logout();
        this.clearIdleTimer();
        this.pantalla = 'auth';
        this.authTab = 'login';
        this.sessionNotice = 'El backend no está disponible o la sesión venció. Inicia sesión de nuevo cuando el servidor esté encendido.';
        this.sessionCheckInFlight = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  comenzar(): void {
    this.iniciarSesion();
  }

  iniciarSesion(): void {
    this.clearIdleTimer();
    this.authTab = 'login';
    this.sessionNotice = '';
    this.pantalla = 'auth';
  }

  crearCuenta(): void {
    this.clearIdleTimer();
    this.authTab = 'register';
    this.sessionNotice = '';
    this.pantalla = 'auth';
  }


  mostrarTraductor(): void {
    this.sessionNotice = '';
    this.pantalla = 'traductor';
    this.resetIdleTimer();
    this.checkSession();
  }

  cerrarSesion(): void {
    this.clearIdleTimer();
    this.auth.logout();
    this.pantalla = 'inicio';
    this.sessionNotice = '';
  }

  sessionExpired(message: unknown = 'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.'): void {
    this.auth.logout();
    this.clearIdleTimer();
    this.pantalla = 'auth';
    this.authTab = 'login';
    this.sessionNotice = typeof message === 'string'
      ? message
      : 'El backend rechazó el token al comprobar la sesión. Inicia sesión de nuevo.';
  }

  changeLocale(event: Event): void {
    this.i18n.setLocale((event.target as HTMLSelectElement).value as AppLocale);
  }

  private resetIdleTimer(): void {
    if (this.pantalla !== 'traductor' || !this.auth.isAuthenticated()) return;
    this.clearIdleTimer();
    this.idleTimer = setTimeout(() => {
      this.auth.logout();
      this.pantalla = 'auth';
      this.authTab = 'login';
      this.sessionNotice = 'La sesión se cerró tras 6 minutos sin actividad. Inicia sesión para continuar.';
      this.changeDetector.markForCheck();
    }, this.idleTimeoutMs);
  }

  private clearIdleTimer(): void {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = undefined;
  }
}
