import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface AuthUser {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface PasswordResetState {
  email: string;
  resetToken: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private readonly tokenKey = 'a3soft_token';
  private readonly userKey = 'a3soft_user';
  private readonly expiresAtKey = 'a3soft_token_expires_at';

  private readonly authUserSubject: BehaviorSubject<AuthUser | null>;
  private readonly isLoggedInSubject: BehaviorSubject<boolean>;

  readonly currentUser$: Observable<AuthUser | null>;
  readonly isLoggedIn$: Observable<boolean>;

  // Password reset state is kept strictly in memory (never stored in Web Storage).
  private passwordResetEmail: string | null = null;
  private passwordResetToken: string | null = null;

  constructor() {
    const initialToken = this.readValidToken();
    const initialUser = initialToken ? this.readStoredUser() : null;

    if (!initialToken) {
      this.clearAuthStorage();
    }

    this.authUserSubject = new BehaviorSubject<AuthUser | null>(initialUser);
    this.isLoggedInSubject = new BehaviorSubject<boolean>(initialToken !== null);
    this.currentUser$ = this.authUserSubject.asObservable();
    this.isLoggedIn$ = this.isLoggedInSubject.asObservable();
  }

  setSession(token: string, user: AuthUser, expiresInSeconds?: number): void {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userKey, JSON.stringify(user));

    if (typeof expiresInSeconds === 'number' && expiresInSeconds > 0) {
      const expiresAt = Date.now() + expiresInSeconds * 1000;
      localStorage.setItem(this.expiresAtKey, String(expiresAt));
    } else {
      localStorage.removeItem(this.expiresAtKey);
    }

    this.authUserSubject.next(user);
    this.isLoggedInSubject.next(true);
  }

  updateUser(user: AuthUser): void {
    if (!this.getToken()) {
      return;
    }
    localStorage.setItem(this.userKey, JSON.stringify(user));
    this.authUserSubject.next(user);
  }

  getToken(): string | null {
    const token = this.readValidToken();
    if (!token && this.isLoggedInSubject.value) {
      this.logout();
    }
    return token;
  }

  getCurrentUser(): AuthUser | null {
    if (!this.getToken()) {
      return null;
    }
    return this.authUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  logout(): void {
    this.clearAuthStorage();
    this.clearPasswordResetState();
    this.authUserSubject.next(null);
    this.isLoggedInSubject.next(false);
  }

  setPasswordResetEmail(email: string): void {
    this.passwordResetEmail = email.trim();
    this.passwordResetToken = null;
  }

  setPasswordResetToken(resetToken: string): void {
    this.passwordResetToken = resetToken;
  }

  getPasswordResetState(): PasswordResetState | null {
    if (!this.passwordResetEmail) {
      return null;
    }
    return {
      email: this.passwordResetEmail,
      resetToken: this.passwordResetToken
    };
  }

  clearPasswordResetState(): void {
    this.passwordResetEmail = null;
    this.passwordResetToken = null;
  }

  private readValidToken(): string | null {
    const token = localStorage.getItem(this.tokenKey);
    if (!token) {
      return null;
    }

    const expiresAtRaw = localStorage.getItem(this.expiresAtKey);
    if (expiresAtRaw) {
      const expiresAt = Number(expiresAtRaw);
      if (Number.isNaN(expiresAt) || Date.now() >= expiresAt) {
        return null;
      }
    }

    return token;
  }

  private readStoredUser(): AuthUser | null {
    const rawUser = localStorage.getItem(this.userKey);
    if (!rawUser) {
      return null;
    }

    try {
      const parsed = JSON.parse(rawUser) as Partial<AuthUser>;
      if (
        typeof parsed.email === 'string' &&
        typeof parsed.firstName === 'string' &&
        typeof parsed.lastName === 'string' &&
        typeof parsed.role === 'string'
      ) {
        return {
          email: parsed.email,
          firstName: parsed.firstName,
          lastName: parsed.lastName,
          role: parsed.role
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  private clearAuthStorage(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    localStorage.removeItem(this.expiresAtKey);
  }
}
