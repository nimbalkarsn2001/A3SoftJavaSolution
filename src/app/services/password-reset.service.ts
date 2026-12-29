import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface ForgotPasswordRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface ResetPasswordRequest {
  email: string;
  resetToken: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ApiMessageResponse {
  success: boolean;
  message: string;
  email?: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message: string;
  resetToken: string;
}

@Injectable({
  providedIn: 'root'
})
export class PasswordResetService {
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;
  private readonly jsonHeaders = new HttpHeaders({ 'Content-Type': 'application/json' });

  constructor(private readonly http: HttpClient) {}

  forgotPassword(email: string): Observable<ApiMessageResponse> {
    const body: ForgotPasswordRequest = { email };
    return this.http
      .post<ApiMessageResponse>(`${this.baseUrl}/forgot-password`, body, { headers: this.jsonHeaders })
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => error)));
  }

  verifyOtp(email: string, otp: string): Observable<VerifyOtpResponse> {
    const body: VerifyOtpRequest = { email, otp };
    return this.http
      .post<VerifyOtpResponse>(`${this.baseUrl}/verify-otp`, body, { headers: this.jsonHeaders })
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => error)));
  }

  resetPassword(payload: ResetPasswordRequest): Observable<ApiMessageResponse> {
    return this.http
      .post<ApiMessageResponse>(`${this.baseUrl}/reset-password`, payload, { headers: this.jsonHeaders })
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => error)));
  }
}
