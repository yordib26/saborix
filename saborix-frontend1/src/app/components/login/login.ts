import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService, RolUsuario } from '../../services/auth.service';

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
  rol: RolUsuario = 'cliente';

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  ingresar() {
    const ok = this.auth.login(this.correo, this.password, this.rol);

    if (!ok) {
      alert('Correo, contraseña o rol incorrecto');
      return;
    }

    if (this.rol === 'cliente') {
      this.router.navigate(['/disponibilidad-mesas']);
    }

    if (this.rol === 'empleado') {
      this.router.navigate(['/reservas']);
    }

    if (this.rol === 'admin') {
      this.router.navigate(['/usuarios']);
    }
  }
}