import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Menu } from '../menu/menu';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [RouterModule, Menu],
  templateUrl: './historial.html',
  styleUrl: './historial.css'
})
export class Historial {
  constructor(public auth: AuthService) {}

  historial = [
    { cliente: 'Usuario de prueba 4', detalle: 'Reservó Mesa 1', fecha: '20/05/2026', estado: 'Confirmada' },
    { cliente: 'Usuario de prueba 4', detalle: 'Pagó reserva R-0001', fecha: '20/05/2026', estado: 'Pagado' },
    { cliente: 'Usuario de prueba 5', detalle: 'Reservó Mesa 3', fecha: '21/05/2026', estado: 'Pendiente' }
  ];
}