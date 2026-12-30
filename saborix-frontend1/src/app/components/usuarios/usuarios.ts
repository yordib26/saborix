import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Menu } from '../menu/menu';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [RouterModule, FormsModule, Menu],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css'
})
export class Usuarios {
  usuarioActual: any;

  editandoPerfil = false;

  perfilEditado = {
    nombre: '',
    correo: '',
    telefono: '',
    direccion: ''
  };

  usuarios = [
    {
      nombre: 'Usuario de prueba 1',
      correo: 'usuario1@example.test',
      rol: 'Administrador',
      estado: 'Activo',
      telefono: '',
      direccion: ''
    },
    {
      nombre: 'Usuario de prueba 2',
      correo: 'usuario2@example.test',
      rol: 'Empleado',
      estado: 'Activo',
      telefono: '',
      direccion: ''
    },
    {
      nombre: 'Usuario de prueba 3',
      correo: 'usuario3@example.test',
      rol: 'Empleado',
      estado: 'Activo',
      telefono: '',
      direccion: ''
    },
    {
      nombre: 'Usuario de prueba 4',
      correo: 'usuario4@example.test',
      rol: 'Cliente',
      estado: 'Activo',
      telefono: '',
      direccion: ''
    },
    {
      nombre: 'Usuario de prueba 5',
      correo: 'usuario5@example.test',
      rol: 'Cliente',
      estado: 'Activo',
      telefono: '',
      direccion: ''
    }
  ];

  nuevoUsuario = {
    nombre: '',
    correo: '',
    password: '',
    rol: 'Empleado',
    estado: 'Activo',
    telefono: '',
    direccion: ''
  };

  constructor(public auth: AuthService) {
    this.usuarioActual = this.auth.obtenerUsuario();

    this.perfilEditado = {
      nombre: this.usuarioActual?.nombre || '',
      correo: this.usuarioActual?.correo || '',
      telefono: this.buscarUsuarioActual()?.telefono || '',
      direccion: this.buscarUsuarioActual()?.direccion || ''
    };
  }

  buscarUsuarioActual() {
    return this.usuarios.find(
      u => u.correo === this.usuarioActual?.correo
    );
  }

  get usuariosVisibles() {
    if (this.auth.esAdmin()) {
      return this.usuarios;
    }

    return this.usuarios.filter(
      u => u.correo === this.usuarioActual?.correo
    );
  }

  get empleados() {
    return this.usuarios.filter(
      u => u.rol === 'Empleado' || u.rol === 'Administrador'
    );
  }

  get clientes() {
    return this.usuarios.filter(
      u => u.rol === 'Cliente'
    );
  }

  activarEdicionPerfil() {
    this.editandoPerfil = true;

    const usuario = this.buscarUsuarioActual();

    this.perfilEditado = {
      nombre: this.usuarioActual?.nombre || '',
      correo: this.usuarioActual?.correo || '',
      telefono: usuario?.telefono || '',
      direccion: usuario?.direccion || ''
    };
  }

  cancelarEdicionPerfil() {
    this.editandoPerfil = false;
  }

  guardarPerfil() {
    if (!this.perfilEditado.nombre || !this.perfilEditado.correo) {
      alert('Nombre y correo son obligatorios');
      return;
    }

    const usuario = this.buscarUsuarioActual();

    if (usuario) {
      usuario.nombre = this.perfilEditado.nombre;
      usuario.correo = this.perfilEditado.correo;
      usuario.telefono = this.perfilEditado.telefono;
      usuario.direccion = this.perfilEditado.direccion;
    }

    this.usuarioActual.nombre = this.perfilEditado.nombre;
    this.usuarioActual.correo = this.perfilEditado.correo;

    localStorage.setItem('usuarioActual', JSON.stringify(this.usuarioActual));

    this.editandoPerfil = false;

    alert('Perfil actualizado correctamente');
  }

  agregarUsuario() {
    if (!this.auth.esAdmin()) {
      alert('Solo el administrador puede crear usuarios');
      return;
    }

    if (!this.nuevoUsuario.nombre || !this.nuevoUsuario.correo || !this.nuevoUsuario.password) {
      alert('Completa nombre, correo y contraseña');
      return;
    }

    this.usuarios.push({
      nombre: this.nuevoUsuario.nombre,
      correo: this.nuevoUsuario.correo,
      rol: this.nuevoUsuario.rol,
      estado: this.nuevoUsuario.estado,
      telefono: this.nuevoUsuario.telefono,
      direccion: this.nuevoUsuario.direccion
    });

    this.nuevoUsuario = {
      nombre: '',
      correo: '',
      password: '',
      rol: 'Empleado',
      estado: 'Activo',
      telefono: '',
      direccion: ''
    };
  }
}