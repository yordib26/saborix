import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { AuthService } from './services/auth.service';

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

function requiereSesion() {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;
  return Boolean(inject(AuthService).obtenerUsuario()) || inject(Router).parseUrl('/login');
}

function requierePersonal() {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;
  const auth = inject(AuthService);
  return auth.esEmpleado() || auth.esAdmin() || inject(Router).parseUrl('/login');
}

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'disponibilidad-mesas', component: DisponibilidadMesas, canActivate: [requiereSesion] },
  { path: 'reservas', component: Reservas, canActivate: [requiereSesion] },
  { path: 'pagos', component: Pagos, canActivate: [requiereSesion] },
  { path: 'historial', component: Historial, canActivate: [requierePersonal] },
  { path: 'gestion-mesas', component: GestionMesas, canActivate: [requierePersonal] },
  { path: 'usuarios', component: Usuarios, canActivate: [requiereSesion] },
  { path: 'estadisticas', component: Estadisticas, canActivate: [requierePersonal] },
  { path: 'menu', component: Menu, canActivate: [requiereSesion] },

  { path: '**', redirectTo: 'login' }
];
