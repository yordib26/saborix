import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './menu.html',
  styleUrl: './menu.css'
})
export class Menu {
  usuario: any;

  constructor(
    public auth: AuthService,
    private router: Router
  ) {
    this.usuario = this.auth.obtenerUsuario();
  }

  salir() {
    this.auth.cerrarSesion();
    this.router.navigate(['/login']);
  }
}