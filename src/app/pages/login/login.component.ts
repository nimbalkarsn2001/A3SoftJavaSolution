import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthStateService } from './../../services/auth-state.service';
import { LoginResponse, loginService } from './../../services/login.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  emailFormControl = new FormControl('', [Validators.required, Validators.email]);
  passwordFormControl = new FormControl('', [Validators.required]);

  constructor(
    private readonly authService: loginService,
    private readonly authState: AuthStateService,
    private readonly snackBar: MatSnackBar,
    private readonly router: Router
  ) {}

  onSubmit(): void {
    if (!this.emailFormControl.valid || !this.passwordFormControl.valid) {
      this.emailFormControl.markAsTouched();
      this.passwordFormControl.markAsTouched();
      return;
    }

    const email = (this.emailFormControl.value ?? '').trim();
    const password = this.passwordFormControl.value ?? '';

    this.authService.login(email, password).subscribe({
      next: (response: LoginResponse) => {
        if (!response.success || !response.token) {
          this.snackBar.open('Invalid email or password', '', {
            duration: 3000,
            panelClass: ['snackbar-error']
          });
          return;
        }

        this.authState.setSession(
          response.token,
          {
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName,
            role: response.role
          },
          response.expiresIn
        );

        this.snackBar.open('Login successful', '', {
          duration: 3000,
          panelClass: ['snackbar-success']
        });
        this.router.navigate(['/home']);
      },
      error: (error: HttpErrorResponse) => {
        const message = this.extractLoginErrorMessage(error);
        this.snackBar.open(message, '', {
          duration: 4000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }

  signUpClick(): void {
    this.router.navigate(['/signUp']);
  }

  private extractLoginErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Unable to reach server. Please try again.';
    }
    if (error.status === 401) {
      return error.error?.error || 'Invalid email or password';
    }
    if (error.status === 403) {
      return error.error?.error || 'Account is disabled';
    }
    if (error.error?.fieldErrors) {
      const firstFieldError = Object.values(error.error.fieldErrors)[0];
      if (typeof firstFieldError === 'string' && firstFieldError.length > 0) {
        return firstFieldError;
      }
    }
    return error.error?.error || 'Login failed. Please try again.';
  }
}
