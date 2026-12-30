import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';

export interface Franja {
  fecha: string;
  hora: string;
  hora_fin: string;
  cantidad_personas: number;
}

export interface Mesa {
  id_mesa: number;
  numero_mesa: number;
  capacidad: number;
  area: string | null;
  estado: 'Disponible' | 'Reservada' | 'Ocupada';
}

export interface DatosReserva extends Franja {
  id_mesa: number;
  correo_cliente?: string;
  observacion?: string | null;
}

export interface Reserva extends Omit<DatosReserva, 'hora_fin'> {
  hora_fin: string | null;
  id_reserva: number;
  cliente: string;
  numero_mesa: number;
  estado: 'Pendiente' | 'Confirmada' | 'Cancelada' | 'Finalizada';
}

export interface Pago {
  id_pago: number;
  id_reserva: number;
  cliente: string;
  monto: string;
  metodo_pago: string | null;
  estado: string;
  estado_reserva: Reserva['estado'];
  simulado: boolean | null;
}

@Injectable({ providedIn: 'root' })
export class ReservaService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  disponibles(franja: Franja) {
    return firstValueFrom(this.http.get<Mesa[]>('/api/mesas/disponibles', {
      params: { ...franja }, headers: this.auth.encabezados()
    }));
  }

  mesas() {
    return firstValueFrom(this.http.get<Mesa[]>('/api/mesas', { headers: this.auth.encabezados() }));
  }

  async listar(): Promise<Reserva[]> {
    const respuesta = await firstValueFrom(this.http.get<{ data: Reserva[] }>('/api/reservas', {
      headers: this.auth.encabezados()
    }));
    return respuesta.data;
  }

  crear(datos: DatosReserva, clave: string) {
    return firstValueFrom(this.http.post('/api/reservas', datos, {
      headers: { ...this.auth.encabezados(), 'Idempotency-Key': clave }
    }));
  }

  actualizar(id: number, datos: DatosReserva) {
    return firstValueFrom(this.http.put(`/api/reservas/${id}`, datos, { headers: this.auth.encabezados() }));
  }

  transicion(id: number, accion: 'confirmar' | 'cancelar' | 'finalizar') {
    return firstValueFrom(this.http.put(`/api/reservas/${accion}/${id}`, {}, { headers: this.auth.encabezados() }));
  }

  async pagos(): Promise<Pago[]> {
    const respuesta = await firstValueFrom(this.http.get<{ data: Pago[] }>('/api/pagos', {
      headers: this.auth.encabezados()
    }));
    return respuesta.data;
  }

  pagar(id_reserva: number, metodo_pago: string) {
    return firstValueFrom(this.http.post('/api/pagos', { id_reserva, metodo_pago }, { headers: this.auth.encabezados() }));
  }
}
