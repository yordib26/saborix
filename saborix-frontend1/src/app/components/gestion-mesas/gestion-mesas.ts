import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { Menu } from '../menu/menu';
import { AuthService, mensajeError } from '../../services/auth.service';
import { Mesa, ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-gestion-mesas',
  imports: [FormsModule, Menu],
  templateUrl: './gestion-mesas.html',
  styleUrl: './gestion-mesas.css'
})
export class GestionMesas implements OnInit {
  readonly auth = inject(AuthService);
  readonly mesas = signal<Mesa[]>([]);
  readonly error = signal('');
  readonly ocupado = signal(false);
  readonly estados: Mesa['estado'][] = ['Disponible', 'Reservada', 'Ocupada'];
  private readonly http = inject(HttpClient);
  private readonly reservas = inject(ReservaService);
  editando: number | null = null;
  formulario: Omit<Mesa, 'id_mesa'> = { numero_mesa: 1, capacidad: 4, area: 'Salón', estado: 'Disponible' };

  ngOnInit() {
    if (this.auth.obtenerUsuario()) void this.cargar();
  }

  editar(mesa: Mesa) {
    const { id_mesa, ...datos } = mesa;
    this.editando = id_mesa;
    this.formulario = datos;
  }

  limpiar() {
    this.editando = null;
    this.formulario = {
      numero_mesa: Math.max(0, ...this.mesas().map(mesa => mesa.numero_mesa)) + 1,
      capacidad: 4, area: 'Salón', estado: 'Disponible'
    };
  }

  async guardar() {
    const id = this.editando;
    await this.operar(() => id
      ? firstValueFrom(this.http.put(`/api/mesas/${id}`, this.formulario, this.opciones()))
      : firstValueFrom(this.http.post('/api/mesas', this.formulario, this.opciones())));
  }

  async cambiarEstado(mesa: Mesa, estado: Mesa['estado']) {
    await this.operar(() => firstValueFrom(this.http.put(`/api/mesas/${mesa.id_mesa}/estado`, { estado }, this.opciones())));
  }

  async eliminar(mesa: Mesa) {
    if (!confirm(`¿Eliminar la mesa ${mesa.numero_mesa}?`)) return;
    await this.operar(() => firstValueFrom(this.http.delete(`/api/mesas/${mesa.id_mesa}`, this.opciones())));
  }

  private async cargar() {
    try {
      this.mesas.set(await this.reservas.mesas());
      this.limpiar();
    } catch (error) {
      this.error.set(mensajeError(error));
    }
  }

  private opciones() { return { headers: this.auth.encabezados() }; }

  private async operar(operacion: () => Promise<unknown>) {
    this.error.set('');
    this.ocupado.set(true);
    try {
      await operacion();
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      await this.cargar();
      this.ocupado.set(false);
    }
  }
}
