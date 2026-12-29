import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface SignupRequest {
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  password: string;
  confirmpassword: string;
  addressLineOne: string;
  addressLineTwo: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface SignupResponse {
  success: boolean;
  message: string;
  email?: string;
}

@Injectable({
  providedIn: 'root'
})
export class SignupService {
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  constructor(private readonly http: HttpClient) {}

  signUp(signUpBody: SignupRequest): Observable<SignupResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http
      .post<SignupResponse>(`${this.baseUrl}/signup`, signUpBody, { headers })
      .pipe(catchError((error: HttpErrorResponse) => throwError(() => error)));
  }
}
