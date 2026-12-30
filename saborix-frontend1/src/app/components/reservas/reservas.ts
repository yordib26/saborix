import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Menu } from '../menu/menu';
import { AuthService, mensajeError } from '../../services/auth.service';
import { DatosReserva, Mesa, Reserva, ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-reservas',
  imports: [RouterModule, FormsModule, Menu],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css'
})
export class Reservas implements OnInit {
  readonly reservas = signal<Reserva[]>([]);
  readonly mesas = signal<Mesa[]>([]);
  readonly error = signal('');
  readonly ocupado = signal(false);
  editando?: number;
  cambios?: DatosReserva;

  constructor(public auth: AuthService, private servicio: ReservaService) {}

  get usuario() { return this.auth.obtenerUsuario(); }

  ngOnInit() {
    if (this.usuario) void this.cargar();
  }

  get reservasVisibles() { return this.reservas(); }
  get pendientes() { return this.reservas().filter(reserva => reserva.estado === 'Pendiente').length; }

  async cargar() {
    try {
      const [reservas, mesas] = await Promise.all([this.servicio.listar(), this.servicio.mesas()]);
      this.reservas.set(reservas);
      this.mesas.set(mesas);
    } catch (error) {
      this.error.set(mensajeError(error));
    }
  }

  editar(reserva: Reserva) {
    this.editando = reserva.id_reserva;
    this.cambios = {
      id_mesa: reserva.id_mesa, fecha: reserva.fecha, hora: reserva.hora.slice(0, 5),
      hora_fin: reserva.hora_fin?.slice(0, 5) ?? '', cantidad_personas: reserva.cantidad_personas,
      observacion: reserva.observacion
    };
  }

  async guardar(id: number, cambios: DatosReserva) {
    await this.operar(async () => {
      await this.servicio.actualizar(id, cambios);
      this.editando = undefined;
      this.cambios = undefined;
    });
  }

  async transicion(id: number, accion: 'confirmar' | 'cancelar' | 'finalizar') {
    await this.operar(() => this.servicio.transicion(id, accion));
  }

  private async operar(operacion: () => Promise<unknown>) {
    this.error.set('');
    this.ocupado.set(true);
    try {
      await operacion();
      await this.cargar();
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      this.ocupado.set(false);
    }
  }
}
