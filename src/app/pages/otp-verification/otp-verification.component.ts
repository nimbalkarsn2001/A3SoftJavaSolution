import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthStateService } from '../../services/auth-state.service';
import { PasswordResetService } from '../../services/password-reset.service';

@Component({
  selector: 'app-otp-verification',
  templateUrl: './otp-verification.component.html',
  styleUrls: ['./otp-verification.component.css']
})
export class OtpVerificationComponent {
  otpForm: FormGroup;
  showOTPInput = false;
  isSendingOtp = false;
  isVerifyingOtp = false;

  emailFormControl = new FormControl('', [Validators.required, Validators.email]);

  constructor(
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly snackBar: MatSnackBar,
    private readonly authState: AuthStateService,
    private readonly passwordResetService: PasswordResetService
  ) {
    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  sendOTP(): void {
    if (this.isSendingOtp) {
      return;
    }

    if (!this.emailFormControl.valid) {
      this.emailFormControl.markAsTouched();
      this.snackBar.open('Please enter a valid email address.', '', {
        duration: 3000,
        panelClass: ['snackbar-error']
      });
      return;
    }

    const email = (this.emailFormControl.value ?? '').trim();
    this.isSendingOtp = true;

    this.passwordResetService.forgotPassword(email).subscribe({
      next: (response) => {
        this.isSendingOtp = false;
        this.authState.setPasswordResetEmail(email);
        this.showOTPInput = true;
        this.snackBar.open(
          response.message || 'If an account exists for this email, an OTP has been sent.',
          '',
          {
            duration: 4000,
            panelClass: ['snackbar-success']
          }
        );
      },
      error: (error: HttpErrorResponse) => {
        this.isSendingOtp = false;
        this.snackBar.open(this.extractErrorMessage(error, 'Failed to send OTP. Please try again.'), '', {
          duration: 4000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }

  verifyOTP(): void {
    if (this.isVerifyingOtp) {
      return;
    }

    if (!this.emailFormControl.valid) {
      this.emailFormControl.markAsTouched();
      this.snackBar.open('Please enter a valid email address.', '', {
        duration: 3000,
        panelClass: ['snackbar-error']
      });
      return;
    }

    if (!this.otpForm.valid) {
      this.otpForm.markAllAsTouched();
      this.snackBar.open('Please enter the 6-digit OTP.', '', {
        duration: 3000,
        panelClass: ['snackbar-error']
      });
      return;
    }

    const email = (this.emailFormControl.value ?? '').trim();
    const otp = String(this.otpForm.get('otp')?.value ?? '').trim();
    this.isVerifyingOtp = true;

    this.passwordResetService.verifyOtp(email, otp).subscribe({
      next: (response) => {
        this.isVerifyingOtp = false;
        if (!response.success || !response.resetToken) {
          this.snackBar.open(response.message || 'OTP verification failed.', '', {
            duration: 3500,
            panelClass: ['snackbar-error']
          });
          return;
        }

        this.authState.setPasswordResetEmail(email);
        this.authState.setPasswordResetToken(response.resetToken);
        this.snackBar.open(response.message || 'OTP verified successfully', '', {
          duration: 3000,
          panelClass: ['snackbar-success']
        });
        this.router.navigate(['/forgot-password']);
      },
      error: (error: HttpErrorResponse) => {
        this.isVerifyingOtp = false;
        this.snackBar.open(this.extractErrorMessage(error, 'Invalid or expired OTP.'), '', {
          duration: 4000,
          panelClass: ['snackbar-error']
        });
      }
    });
  }

  private extractErrorMessage(error: HttpErrorResponse, fallback: string): string {
    if (error.status === 0) {
      return 'Unable to reach server. Please try again.';
    }
    const fieldErrors = error.error?.fieldErrors as Record<string, string> | undefined;
    if (fieldErrors) {
      const firstError = Object.values(fieldErrors).find(
        (msg): msg is string => typeof msg === 'string' && msg.length > 0
      );
      if (firstError) {
        return firstError;
      }
    }
    return error.error?.error || fallback;
  }
}
