import { Injectable } from '@angular/core';

export type RolUsuario = 'cliente' | 'empleado' | 'admin';

export interface UsuarioActual {
  nombre: string;
  correo: string;
  rol: RolUsuario;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private key = 'usuarioActual';

  private usuarios: (UsuarioActual & { password: string })[] = [];

  private existeLocalStorage(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  login(correo: string, password: string, rol: RolUsuario): boolean {
    const user = this.usuarios.find(
      u => u.correo === correo && u.password === password && u.rol === rol
    );

    if (!user) {
      return false;
    }

    if (this.existeLocalStorage()) {
      localStorage.setItem(
        this.key,
        JSON.stringify({
          nombre: user.nombre,
          correo: user.correo,
          rol: user.rol
        })
      );
    }

    return true;
  }

  registrarCliente(nombre: string, correo: string, password: string) {
    const cliente = {
      nombre,
      correo,
      password,
      rol: 'cliente' as RolUsuario
    };

    this.usuarios.push(cliente);

    if (this.existeLocalStorage()) {
      localStorage.setItem(
        this.key,
        JSON.stringify({
          nombre,
          correo,
          rol: 'cliente'
        })
      );
    }
  }

  obtenerUsuario(): UsuarioActual | null {
    if (!this.existeLocalStorage()) {
      return null;
    }

    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : null;
  }

  cerrarSesion() {
    if (this.existeLocalStorage()) {
      localStorage.removeItem(this.key);
    }
  }

  esCliente() {
    return this.obtenerUsuario()?.rol === 'cliente';
  }

  esEmpleado() {
    return this.obtenerUsuario()?.rol === 'empleado';
  }

  esAdmin() {
    return this.obtenerUsuario()?.rol === 'admin';
  }
}