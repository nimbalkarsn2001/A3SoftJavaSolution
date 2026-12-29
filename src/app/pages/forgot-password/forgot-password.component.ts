import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthStateService } from '../../services/auth-state.service';
import { PasswordResetService } from '../../services/password-reset.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent implements OnInit {
  newPasswordControl = new FormControl('', [
    Validators.required,
    Validators.minLength(6),
    Validators.maxLength(100)
  ]);
  confirmPasswordControl = new FormControl('', [
    Validators.required,
    Validators.minLength(6),
    Validators.maxLength(100)
  ]);

  isSubmitting = false;

  constructor(
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
    private readonly authState: AuthStateService,
    private readonly passwordResetService: PasswordResetService
  ) {}

  ngOnInit(): void {
    const resetState = this.authState.getPasswordResetState();
    if (!resetState?.email || !resetState.resetToken) {
      this.snackBar.open('Please verify your email with an OTP first.', '', {
        duration: 3500,
        panelClass: ['snackbar-error']
      });
      this.router.navigate(['/otp-verification']);
    }
  }

  onSubmit(): void {
    if (this.isSubmitting) {
      return;
    }

    if (!this.newPasswordControl.valid || !this.confirmPasswordControl.valid) {
      this.newPasswordControl.markAsTouched();
      this.confirmPasswordControl.markAsTouched();
      return;
    }

    const newPassword = this.newPasswordControl.value ?? '';
    const confirmPassword = this.confirmPasswordControl.value ?? '';

    if (newPassword !== confirmPassword) {
      this.snackBar.open('New password and confirm password do not match.', '', {
        duration: 3500,
        panelClass: ['snackbar-error']
      });
      return;
    }

    const resetState = this.authState.getPasswordResetState();
    if (!resetState?.email || !resetState.resetToken) {
      this.authState.clearPasswordResetState();
      this.snackBar.open('Password reset session expired. Please verify your email again.', '', {
        duration: 4000,
        panelClass: ['snackbar-error']
      });
      this.router.navigate(['/otp-verification']);
      return;
    }

    this.isSubmitting = true;
    this.passwordResetService
      .resetPassword({
        email: resetState.email,
        resetToken: resetState.resetToken,
        newPassword,
        confirmPassword
      })
      .subscribe({
        next: (response) => {
          this.isSubmitting = false;
          this.authState.clearPasswordResetState();
          this.snackBar.open(response.message || 'Password reset successfully. Please log in.', '', {
            duration: 3500,
            panelClass: ['snackbar-success']
          });
          this.router.navigate(['/login']);
        },
        error: (error: HttpErrorResponse) => {
          this.isSubmitting = false;
          const message = this.extractErrorMessage(error);
          this.snackBar.open(message, '', {
            duration: 4500,
            panelClass: ['snackbar-error']
          });

          if (error.status === 400 && message.toLowerCase().includes('reset')) {
            this.authState.clearPasswordResetState();
            this.router.navigate(['/otp-verification']);
          }
        }
      });
  }

  private extractErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Unable to reach server. Please try again.';
    }
    const fieldErrors = error.error?.fieldErrors as Record<string, string> | undefined;
    if (fieldErrors) {
      const messages = Object.values(fieldErrors).filter(
        (msg): msg is string => typeof msg === 'string' && msg.length > 0
      );
      if (messages.length > 0) {
        return messages.join(' | ');
      }
    }
    return error.error?.error || 'Failed to reset password. Please try again.';
  }
}
