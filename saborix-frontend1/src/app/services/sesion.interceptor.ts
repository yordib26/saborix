import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const sesionInterceptor: HttpInterceptorFn = (request, next) => {
  const autorizacion = request.headers.get('Authorization');
  if (!autorizacion || !request.url.startsWith('/api/')) return next(request);
  const auth = inject(AuthService);
  const router = inject(Router);
  return next(request).pipe(catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && error.status === 401 && auth.invalidarSesion(autorizacion)) {
      void router.navigate(['/login']);
    }
    return throwError(() => error);
  }));
};
