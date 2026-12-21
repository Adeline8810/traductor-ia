
import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-auth-choice',
  standalone: true,
  imports: [],
  templateUrl: './auth-choice.html',
  styleUrl: './auth-choice.scss'
})
export class AuthChoice {

  @Output() login = new EventEmitter<void>();
  @Output() volver = new EventEmitter<void>();
  @Output() register = new EventEmitter<void>();

  iniciarSesion(): void {
    this.login.emit();
  }

  crearCuenta(): void {
    this.register.emit();
  }

  volverInicio(): void {
    this.volver.emit();
  }
}
