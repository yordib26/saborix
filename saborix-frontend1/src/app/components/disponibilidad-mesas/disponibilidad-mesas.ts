import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { Menu } from '../menu/menu';
import { AuthService } from '../../services/auth.service';
import { ReservaService } from '../../services/reserva.service';

@Component({
  selector: 'app-disponibilidad-mesas',
  standalone: true,
  imports: [RouterModule, FormsModule, Menu],
  templateUrl: './disponibilidad-mesas.html',
  styleUrl: './disponibilidad-mesas.css'
})
export class DisponibilidadMesas {
  usuario: any;

  clienteEmpleado = {
    nombre: '',
    correo: '',
    telefono: ''
  };

  filtro = {
    fecha: '',
    hora: '19:00',
    personas: 2
  };

  mesaSeleccionada: any = null;
  mensajeBusqueda = '';

  mesas = [
    { numero: 1, personas: 2, estado: 'Disponible', area: 'Salón Principal' },
    { numero: 2, personas: 4, estado: 'Disponible', area: 'Salón Principal' },
    { numero: 3, personas: 4, estado: 'Ocupada', area: 'Terraza' },
    { numero: 4, personas: 6, estado: 'Disponible', area: 'VIP' },
    { numero: 5, personas: 8, estado: 'Reservada', area: 'Familiar' },
    { numero: 6, personas: 4, estado: 'Disponible', area: 'Terraza' }
  ];

  mesasFiltradas = [...this.mesas];

  constructor(
    public auth: AuthService,
    private reservaService: ReservaService,
    private router: Router
  ) {
    this.usuario = this.auth.obtenerUsuario();
  }

  buscarDisponibilidad() {
    if (!this.filtro.fecha) {
      alert('Selecciona una fecha');
      return;
    }

    this.mesasFiltradas = this.mesas.filter(mesa =>
      mesa.estado === 'Disponible' &&
      mesa.personas >= this.filtro.personas
    );

    this.mesaSeleccionada = null;

    this.mensajeBusqueda =
      `Se encontraron ${this.mesasFiltradas.length} mesas disponibles para ${this.filtro.personas} personas.`;
  }

  seleccionarMesa(mesa: any) {
    this.mesaSeleccionada = mesa;
  }

  reservarMesa() {
    if (!this.usuario) {
      alert('Debes iniciar sesión');
      return;
    }

    if (!this.filtro.fecha) {
      alert('Selecciona una fecha');
      return;
    }

    if (!this.mesaSeleccionada) {
      alert('Selecciona una mesa disponible');
      return;
    }

    if (this.auth.esEmpleado()) {
      if (!this.clienteEmpleado.nombre || !this.clienteEmpleado.correo) {
        alert('Ingresa nombre y correo del cliente');
        return;
      }

      this.reservaService.crearReserva({
        cliente: this.clienteEmpleado.nombre,
        correo: this.clienteEmpleado.correo,
        fecha: this.filtro.fecha,
        hora: this.filtro.hora,
        personas: this.filtro.personas,
        mesa: 'Mesa ' + this.mesaSeleccionada.numero
      });
    } else {
      this.reservaService.crearReserva({
        cliente: this.usuario.nombre,
        correo: this.usuario.correo,
        fecha: this.filtro.fecha,
        hora: this.filtro.hora,
        personas: this.filtro.personas,
        mesa: 'Mesa ' + this.mesaSeleccionada.numero
      });
    }

    this.mesaSeleccionada.estado = 'Reservada';

    alert('Reserva creada correctamente. El pago pendiente ya fue generado.');

    this.router.navigate(['/reservas']);
  }
}