import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService, mensajeError } from '../../services/auth.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, RouterModule],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  nombre = '';
  correo = '';
  password = '';
  readonly error = signal('');
  readonly enviando = signal(false);

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  async registrar() {
    this.error.set('');
    this.enviando.set(true);
    try {
      await this.auth.registrarCliente(this.nombre, this.correo, this.password);
      await this.auth.login(this.correo, this.password);
      await this.router.navigate(['/disponibilidad-mesas']);
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      this.enviando.set(false);
    }
  }
}
