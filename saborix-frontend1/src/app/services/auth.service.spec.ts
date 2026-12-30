import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('Cierre de sesión en el servidor', () => {
  afterEach(() => sessionStorage.clear());

  it('conserva la sesión tras un fallo y la elimina cuando la API confirma', async () => {
    const token = crypto.randomUUID();
    sessionStorage.setItem('saborix.sesion', JSON.stringify({
      token,
      expira_en: new Date(Date.now() + 60000).toISOString(),
      usuario: { id_usuario: 1, nombre: 'Prueba', correo: 'prueba@example.test', rol: 'cliente' }
    }));
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpTestingController);
    const fallida = auth.cerrarSesion();
    const error = expect(fallida).rejects.toMatchObject({ status: 503 });
    const primera = http.expectOne({ method: 'POST', url: '/api/auth/logout' });
    expect(primera.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
    primera.flush({}, { status: 503, statusText: 'Servicio no disponible' });
    await error;
    expect(auth.obtenerUsuario()?.id_usuario).toBe(1);
    const salida = auth.cerrarSesion();
    http.expectOne({ method: 'POST', url: '/api/auth/logout' }).flush(null, { status: 204, statusText: 'No Content' });
    await salida;
    expect(auth.obtenerUsuario()).toBeNull();
    expect(sessionStorage.getItem('saborix.sesion')).toBeNull();
    http.verify();
  });
});
