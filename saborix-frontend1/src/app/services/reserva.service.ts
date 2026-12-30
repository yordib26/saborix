import { Injectable } from '@angular/core';

export interface Reserva {
  id: string;
  cliente: string;
  correo: string;
  fecha: string;
  hora: string;
  personas: number;
  mesa: string;
  estado: string;
}

export interface Pago {
  id: string;
  cliente: string;
  correo: string;
  reserva: string;
  monto: string;
  metodo: string;
  estado: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReservaService {
  reservas: Reserva[] = [
    {
      id: 'R-0001',
      cliente: 'Usuario de prueba 4',
      correo: 'usuario4@example.test',
      fecha: '2026-05-20',
      hora: '19:00',
      personas: 4,
      mesa: 'Mesa 1',
      estado: 'Confirmada'
    }
  ];

  pagos: Pago[] = [
    {
      id: 'P-0001',
      cliente: 'Usuario de prueba 4',
      correo: 'usuario4@example.test',
      reserva: 'R-0001',
      monto: '$25.00',
      metodo: 'Tarjeta',
      estado: 'Pagado'
    }
  ];

  crearReserva(data: Omit<Reserva, 'id' | 'estado'>) {
    const idReserva = 'R-' + String(this.reservas.length + 1).padStart(4, '0');

    const nuevaReserva: Reserva = {
      id: idReserva,
      ...data,
      estado: 'Pendiente'
    };

    this.reservas.unshift(nuevaReserva);

    const nuevoPago: Pago = {
      id: 'P-' + String(this.pagos.length + 1).padStart(4, '0'),
      cliente: data.cliente,
      correo: data.correo,
      reserva: idReserva,
      monto: this.calcularMonto(data.personas),
      metodo: 'Pendiente',
      estado: 'Pendiente'
    };

    this.pagos.unshift(nuevoPago);

    return nuevaReserva;
  }

  calcularMonto(personas: number): string {
    const valor = personas * 8;
    return `$${valor.toFixed(2)}`;
  }

 pagar(idPago: string, metodo: string) {
  const pago = this.pagos.find(
    p => p.id === idPago
  );

  if (pago) {
    pago.estado = 'Pagado';
    pago.metodo = metodo;
  }
}}