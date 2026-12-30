import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

const roles = { Cliente: 'cliente', Empleado: 'empleado', Administrador: 'admin' } as const;
export type RolUsuario = typeof roles[keyof typeof roles];

export interface UsuarioActual {
  id_usuario: number;
  nombre: string | null;
  correo: string;
  rol: RolUsuario;
  estado: string;
  telefono: string | null;
  direccion: string | null;
}

export type PerfilApi = Omit<UsuarioActual, 'rol'> & { rol: keyof typeof roles };
export type DatosPerfil = Pick<UsuarioActual, 'nombre' | 'correo' | 'telefono' | 'direccion'>;

interface Sesion {
  usuario: UsuarioActual;
  token: string;
  expira_en: string;
}

export function mensajeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    return error.error?.message || (error.status === 0 ? 'No se pudo conectar al servidor.' : 'No se pudo completar la operación.');
  }
  return 'No se pudo completar la operación.';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly key = 'saborix.sesion';
  private readonly sesion = signal(this.leerSesion());

  private leerSesion(): Sesion | null {
    if (typeof sessionStorage === 'undefined') return null;
    try {
      const sesion = JSON.parse(sessionStorage.getItem(this.key) ?? 'null') as Sesion | null;
      if (sesion?.token && sesion.usuario && Date.parse(sesion.expira_en) > Date.now()) return sesion;
      sessionStorage.removeItem(this.key);
      return null;
    } catch {
      return null;
    }
  }

  async login(correo: string, password: string): Promise<RolUsuario> {
    const respuesta = await firstValueFrom(this.http.post<{
      token: string;
      usuario: PerfilApi;
      expira_en: string;
    }>('/api/auth/login', { correo, password }));
    const rol = roles[respuesta.usuario.rol];
    const sesion = { token: respuesta.token, usuario: { ...respuesta.usuario, rol }, expira_en: respuesta.expira_en };
    this.guardarSesion(sesion);
    return rol;
  }

  async registrarCliente(nombre: string, correo: string, password: string): Promise<void> {
    await firstValueFrom(this.http.post('/api/auth/register', { nombre, correo, password }));
  }

  async perfil(): Promise<PerfilApi> {
    const { data } = await firstValueFrom(this.http.get<{ data: PerfilApi }>('/api/auth/profile', { headers: this.encabezados() }));
    return data;
  }

  async editarPerfil(datos: DatosPerfil): Promise<PerfilApi> {
    const { data } = await firstValueFrom(this.http.put<{ data: PerfilApi }>('/api/auth/profile', datos, { headers: this.encabezados() }));
    const actual = this.sesion();
    if (actual) this.guardarSesion({ ...actual, usuario: { ...data, rol: roles[data.rol] } });
    return data;
  }

  private guardarSesion(sesion: Sesion) {
    sessionStorage.setItem(this.key, JSON.stringify(sesion));
    this.sesion.set(sesion);
  }

  obtenerUsuario(): UsuarioActual | null {
    return this.sesion()?.usuario ?? null;
  }

  encabezados(): Record<string, string> {
    const token = this.sesion()?.token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  invalidarSesion(autorizacion: string): boolean {
    if (this.encabezados()['Authorization'] !== autorizacion) return false;
    sessionStorage.removeItem(this.key);
    this.sesion.set(null);
    return true;
  }

  async cerrarSesion(): Promise<void> {
    const headers = this.encabezados();
    const autorizacion = headers['Authorization'];
    if (!autorizacion) return;
    try {
      await firstValueFrom(this.http.post('/api/auth/logout', null, { headers }));
    } catch (error) {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401) throw error;
    }
    this.invalidarSesion(autorizacion);
  }

  esCliente() { return this.obtenerUsuario()?.rol === 'cliente'; }
  esEmpleado() { return this.obtenerUsuario()?.rol === 'empleado'; }
  esAdmin() { return this.obtenerUsuario()?.rol === 'admin'; }
}
