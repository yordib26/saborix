import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Login } from './login';

describe('Inicio de sesión', () => {
  it('envía credenciales sin un rol elegido en el navegador', async () => {
    sessionStorage.clear();
    const fixture = TestBed.createComponent(Login);
    const login = fixture.componentInstance;
    login.correo = 'cliente@example.test';
    login.password = crypto.randomUUID();
    const ingreso = login.ingresar();
    const http = TestBed.inject(HttpTestingController);
    const peticion = http.expectOne('/api/auth/login');
    expect(peticion.request.body).toEqual({ correo: login.correo, password: login.password });
    peticion.flush({ message: 'Credenciales inválidas' }, { status: 401, statusText: 'Unauthorized' });
    await ingreso;
    expect(login.error()).toBe('Credenciales inválidas');
    expect(sessionStorage.getItem('saborix.sesion')).toBeNull();
    http.verify();
  });
});
