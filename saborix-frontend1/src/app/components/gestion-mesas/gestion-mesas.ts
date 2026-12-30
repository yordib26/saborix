import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Menu } from '../menu/menu';

@Component({
  selector: 'app-gestion-mesas',
  standalone: true,
  imports: [RouterModule, FormsModule, Menu],
  templateUrl: './gestion-mesas.html',
  styleUrl: './gestion-mesas.css'
})
export class GestionMesas {
  mesas = [
    { numero: 1, capacidad: 4, area: 'Salón Principal', estado: 'Disponible' },
    { numero: 2, capacidad: 4, area: 'Terraza', estado: 'Reservada' },
    { numero: 3, capacidad: 2, area: 'VIP', estado: 'Ocupada' }
  ];

  nuevaMesa = {
    numero: 4,
    capacidad: 4,
    area: 'Salón Principal',
    estado: 'Disponible'
  };

  agregarMesa() {
    this.mesas.push({ ...this.nuevaMesa });

    this.nuevaMesa = {
      numero: this.mesas.length + 1,
      capacidad: 4,
      area: 'Salón Principal',
      estado: 'Disponible'
    };
  }
}