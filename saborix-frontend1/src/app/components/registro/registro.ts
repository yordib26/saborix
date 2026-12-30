import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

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

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  registrar() {
    if (!this.nombre || !this.correo || !this.password) {
      alert('Completa todos los campos');
      return;
    }

    this.auth.registrarCliente(this.nombre, this.correo, this.password);
    this.router.navigate(['/disponibilidad-mesas']);
  }
}