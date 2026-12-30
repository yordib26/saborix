import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Menu } from '../menu/menu';

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [RouterModule, Menu],
  templateUrl: './estadisticas.html',
  styleUrl: './estadisticas.css'
})
export class Estadisticas {
  reservasPorDia = [18, 30, 22, 28, 24];
  ingresosPorDia = [1200, 2450, 1800, 1600, 1950];
}