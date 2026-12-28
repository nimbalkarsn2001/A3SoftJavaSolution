import { Injectable } from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthStateService } from '../services/auth-state.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private readonly publicAuthPaths = [
    '/auth/login',
    '/auth/signup',
    '/auth/forgot-password',
    '/auth/verify-otp',
    '/auth/reset-password'
  ];

  constructor(
    private readonly authState: AuthStateService,
    private readonly router: Router
  ) {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const isApiRequest = this.isBackendApiRequest(request.url);
    const isPublicAuthRequest = isApiRequest && this.isPublicAuthEndpoint(request.url);

    let outgoingRequest = request;
    if (isApiRequest && !isPublicAuthRequest) {
      const token = this.authState.getToken();
      if (token) {
        outgoingRequest = request.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
      }
    }

    return next.handle(outgoingRequest).pipe(
      catchError((error: unknown) => {
        if (
          error instanceof HttpErrorResponse &&
          error.status === 401 &&
          isApiRequest &&
          !isPublicAuthRequest
        ) {
          this.authState.logout();
          if (!this.router.url.startsWith('/login')) {
            this.router.navigate(['/login']);
          }
        }
        return throwError(() => error);
      })
    );
  }

  private isBackendApiRequest(url: string): boolean {
    const baseUrl = environment.apiBaseUrl.replace(/\/+$/, '');
    const normalizedUrl = url.split('?')[0];
    return normalizedUrl === baseUrl || normalizedUrl.startsWith(`${baseUrl}/`);
  }

  private isPublicAuthEndpoint(url: string): boolean {
    const baseUrl = environment.apiBaseUrl.replace(/\/+$/, '');
    const normalizedUrl = url.split('?')[0].replace(/\/+$/, '');
    return this.publicAuthPaths.some(path => normalizedUrl === `${baseUrl}${path}`);
  }
}
