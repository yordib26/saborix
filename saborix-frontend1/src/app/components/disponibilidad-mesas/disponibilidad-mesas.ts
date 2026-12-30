import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Menu } from '../menu/menu';
import { AuthService, mensajeError } from '../../services/auth.service';
import { Franja, Mesa, ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-disponibilidad-mesas',
  imports: [FormsModule, Menu],
  templateUrl: './disponibilidad-mesas.html',
  styleUrl: './disponibilidad-mesas.css'
})
export class DisponibilidadMesas {
  filtro: Franja = { fecha: '', hora: '19:00', hora_fin: '', cantidad_personas: 2 };
  correoCliente = '';
  readonly seleccion = signal<Mesa | null>(null);
  readonly mesas = signal<Mesa[]>([]);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly ocupado = signal(false);
  private clave?: string;

  constructor(public auth: AuthService, private reservas: ReservaService, private router: Router) {}

  limpiarBusqueda() {
    this.seleccion.set(null);
    this.mesas.set([]);
    this.mensaje.set('');
    this.error.set('');
    this.clave = undefined;
  }

  async buscarDisponibilidad() {
    this.limpiarBusqueda();
    this.ocupado.set(true);
    try {
      const mesas = await this.reservas.disponibles(this.filtro);
      this.mesas.set(mesas);
      this.mensaje.set(mesas.length ? `${mesas.length} mesas disponibles.` : 'No hay mesas para ese intervalo y capacidad.');
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      this.ocupado.set(false);
    }
  }

  seleccionarMesa(mesa: Mesa) {
    this.seleccion.set(mesa);
    this.clave = undefined;
  }

  async reservarMesa() {
    const mesa = this.seleccion();
    if (!mesa || this.ocupado()) return;
    this.error.set('');
    this.ocupado.set(true);
    this.clave ??= crypto.randomUUID();
    try {
      await this.reservas.crear({
        ...this.filtro, id_mesa: mesa.id_mesa, correo_cliente: this.correoCliente
      }, this.clave);
      await this.router.navigate(['/reservas']);
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      this.ocupado.set(false);
    }
  }
}
