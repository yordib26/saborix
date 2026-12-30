import { Routes } from '@angular/router';

import { Login } from './components/login/login';
import { Registro } from './components/registro/registro';
import { DisponibilidadMesas } from './components/disponibilidad-mesas/disponibilidad-mesas';
import { Reservas } from './components/reservas/reservas';
import { Pagos } from './components/pagos/pagos';
import { Historial } from './components/historial/historial';
import { GestionMesas } from './components/gestion-mesas/gestion-mesas';
import { Usuarios } from './components/usuarios/usuarios';
import { Estadisticas } from './components/estadisticas/estadisticas';
import { Menu } from './components/menu/menu';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'disponibilidad-mesas', component: DisponibilidadMesas },
  { path: 'reservas', component: Reservas },
  { path: 'pagos', component: Pagos },
  { path: 'historial', component: Historial },
  { path: 'gestion-mesas', component: GestionMesas },
  { path: 'usuarios', component: Usuarios },
  { path: 'estadisticas', component: Estadisticas },
  { path: 'menu', component: Menu },

  { path: '**', redirectTo: 'login' }
];