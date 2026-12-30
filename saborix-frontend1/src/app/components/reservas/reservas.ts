import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Menu } from '../menu/menu';
import { AuthService } from '../../services/auth.service';
import { ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-reservas',
  standalone: true,
  imports: [RouterModule, Menu],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css'
})
export class Reservas {
  usuario: any;

  constructor(
    public auth: AuthService,
    public reservaService: ReservaService
  ) {
    this.usuario = this.auth.obtenerUsuario();
  }

  get reservasVisibles() {
    if (this.auth.esCliente()) {
      return this.reservaService.reservas.filter(
        r => r.correo === this.usuario?.correo
      );
    }

    return this.reservaService.reservas;
  }
}