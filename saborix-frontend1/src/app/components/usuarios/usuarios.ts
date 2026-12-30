import { HttpClient } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Menu } from '../menu/menu';
import { AuthService, DatosPerfil, mensajeError, PerfilApi } from '../../services/auth.service';

@Component({
  selector: 'app-usuarios',
  imports: [RouterModule, FormsModule, Menu],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios implements OnInit {
  readonly auth = inject(AuthService);
  readonly error = signal('');
  readonly ocupado = signal(false);
  private readonly http = inject(HttpClient);
  private readonly usuarios = signal<PerfilApi[]>([]);
  private readonly perfil = signal<PerfilApi | null>(null);
  editandoPerfil = false;
  perfilEditado: DatosPerfil = { nombre: '', correo: '', telefono: '', direccion: '' };
  nuevoUsuario = this.formularioNuevo();

  ngOnInit() {
    if (this.usuarioActual) void this.cargar();
  }

  get usuarioActual() { return this.auth.obtenerUsuario(); }
  get empleados() { return this.usuarios().filter(usuario => usuario.rol !== 'Cliente'); }
  get clientes() { return this.usuarios().filter(usuario => usuario.rol === 'Cliente'); }

  buscarUsuarioActual() { return this.perfil(); }

  activarEdicionPerfil() {
    const usuario = this.perfil();
    if (!usuario) return;
    const { nombre, correo, telefono, direccion } = usuario;
    this.perfilEditado = { nombre, correo, telefono, direccion };
    this.editandoPerfil = true;
  }

  cancelarEdicionPerfil() { this.editandoPerfil = false; }

  async guardarPerfil() {
    await this.operar(async () => {
      this.perfil.set(await this.auth.editarPerfil(this.perfilEditado));
      this.editandoPerfil = false;
    });
  }

  async agregarUsuario() {
    await this.operar(async () => {
      await firstValueFrom(this.http.post('/api/auth/usuarios', this.nuevoUsuario, { headers: this.auth.encabezados() }));
      this.nuevoUsuario = this.formularioNuevo();
      await this.cargar();
    });
  }

  private formularioNuevo() {
    return { nombre: '', correo: '', password: '', rol: 'Empleado', estado: 'Activo', telefono: '', direccion: '' };
  }

  private async cargar() {
    try {
      this.perfil.set(await this.auth.perfil());
      if (this.auth.esAdmin()) {
        const { data } = await firstValueFrom(this.http.get<{ data: PerfilApi[] }>('/api/auth/usuarios', { headers: this.auth.encabezados() }));
        this.usuarios.set(data);
      }
    } catch (error) {
      this.error.set(mensajeError(error));
    }
  }

  private async operar(operacion: () => Promise<void>) {
    this.error.set('');
    this.ocupado.set(true);
    try {
      await operacion();
    } catch (error) {
      this.error.set(mensajeError(error));
    } finally {
      this.ocupado.set(false);
    }
  }
}
