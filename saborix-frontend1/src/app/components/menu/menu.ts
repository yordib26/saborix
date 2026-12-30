import { Component, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService, mensajeError } from '../../services/auth.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css'
})
export class Menu {
  usuario: any;
  readonly cerrando = signal(false);
  readonly errorSalida = signal('');

  constructor(
    public auth: AuthService,
    private router: Router
  ) {
    this.usuario = this.auth.obtenerUsuario();
  }

  async salir() {
    this.cerrando.set(true);
    this.errorSalida.set('');
    try {
      await this.auth.cerrarSesion();
      await this.router.navigate(['/login']);
    } catch (error) {
      this.errorSalida.set(`No se pudo cerrar la sesión. ${mensajeError(error)}`);
    } finally {
      this.cerrando.set(false);
    }
  }
}
