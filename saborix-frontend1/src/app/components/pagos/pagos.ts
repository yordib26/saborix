import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Menu } from '../menu/menu';
import { AuthService, mensajeError } from '../../services/auth.service';
import { Pago, ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-pagos',
  imports: [FormsModule, Menu],
  templateUrl: './pagos.html',
  styleUrl: './pagos.css'
})
export class Pagos implements OnInit {
  readonly pagos = signal<Pago[]>([]);
  readonly seleccionado = signal<Pago | null>(null);
  readonly error = signal('');
  readonly enviando = signal(false);
  metodo = 'Tarjeta';

  constructor(public auth: AuthService, private servicio: ReservaService) {}

  ngOnInit() {
    if (this.auth.obtenerUsuario()) void this.cargar();
  }

  async cargar() {
    try {
      this.pagos.set(await this.servicio.pagos());
    } catch (error) {
      this.error.set(mensajeError(error));
    }
  }

  async pagar(pago: Pago) {
    this.error.set('');
    this.enviando.set(true);
    try {
      await this.servicio.pagar(pago.id_reserva, this.metodo);
      this.seleccionado.set(null);
      await this.cargar();
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      this.enviando.set(false);
    }
  }
}
