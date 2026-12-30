import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Menu } from '../menu/menu';
import { AuthService, mensajeError } from '../../services/auth.service';

interface Evento {
  id_historial: number;
  cliente: string | null;
  actor: string | null;
  detalle: string;
  fecha: string;
  estado: string;
  resultado: string | null;
}

@Component({
  selector: 'app-historial',
  imports: [DatePipe, Menu],
  templateUrl: './historial.html',
  styleUrl: './historial.css'
})
export class Historial implements OnInit {
  readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  readonly historial = signal<Evento[]>([]);
  readonly error = signal('');

  ngOnInit() {
    if (!this.auth.esAdmin()) return;
    this.http.get<{ data: Evento[] }>('/api/historial', { headers: this.auth.encabezados() })
      .subscribe({
        next: ({ data }) => this.historial.set(data),
        error: (error) => this.error.set(mensajeError(error))
      });
  }
}
