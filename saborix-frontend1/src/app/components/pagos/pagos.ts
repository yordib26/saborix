import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Menu } from '../menu/menu';
import { AuthService } from '../../services/auth.service';
import { ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [RouterModule, FormsModule, Menu],
  templateUrl: './pagos.html',
  styleUrl: './pagos.css'
})
export class Pagos {
  usuario: any;
  pagoSeleccionado: any = null;
  mostrarFormulario = false;

  datosPago = {
    titular: '',
    numeroTarjeta: '',
    vencimiento: '',
    cvv: '',
    metodo: 'Tarjeta'
  };

  constructor(
    public auth: AuthService,
    public reservaService: ReservaService
  ) {
    this.usuario = this.auth.obtenerUsuario();
  }

  get pagosVisibles() {
    if (this.auth.esCliente()) {
      return this.reservaService.pagos.filter(
        p => p.correo === this.usuario?.correo
      );
    }

    return this.reservaService.pagos;
  }

  abrirFormulario(pago: any) {
    this.pagoSeleccionado = pago;
    this.mostrarFormulario = true;
    this.datosPago = {
      titular: this.usuario?.nombre || '',
      numeroTarjeta: '',
      vencimiento: '',
      cvv: '',
      metodo: 'Tarjeta'
    };
  }

  cancelarPago() {
    this.mostrarFormulario = false;
    this.pagoSeleccionado = null;
  }

  confirmarPago() {
  if (!this.pagoSeleccionado) {
    alert('Selecciona un pago');
    return;
  }

  if (this.datosPago.metodo === 'Tarjeta') {
    if (
      !this.datosPago.titular ||
      !this.datosPago.numeroTarjeta ||
      !this.datosPago.vencimiento ||
      !this.datosPago.cvv
    ) {
      alert('Completa todos los datos de la tarjeta');
      return;
    }

    if (this.datosPago.numeroTarjeta.length < 12) {
      alert('Número de tarjeta inválido');
      return;
    }

    if (this.datosPago.cvv.length < 3) {
      alert('CVV inválido');
      return;
    }
  }

  this.reservaService.pagar(this.pagoSeleccionado.id, this.datosPago.metodo);

  this.pagoSeleccionado.metodo = this.datosPago.metodo;

  alert('Pago realizado correctamente con ' + this.datosPago.metodo);

  this.mostrarFormulario = false;
  this.pagoSeleccionado = null;
} }
