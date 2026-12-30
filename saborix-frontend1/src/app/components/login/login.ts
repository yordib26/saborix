import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService, mensajeError } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  correo = '';
  password = '';
  readonly error = signal('');
  readonly enviando = signal(false);

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  async ingresar() {
    this.error.set('');
    this.enviando.set(true);
    try {
      const rol = await this.auth.login(this.correo, this.password);
      await this.router.navigate([rol === 'cliente' ? '/disponibilidad-mesas' : '/reservas']);
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      this.enviando.set(false);
    }
  }
}
