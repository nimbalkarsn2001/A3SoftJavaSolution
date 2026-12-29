import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { SignupRequest, SignupResponse, SignupService } from 'src/app/services/signup.service';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  constructor(
    private readonly signUpService: SignupService,
    private readonly snackBar: MatSnackBar,
    private readonly router: Router
  ) {}

  signupForm = new FormGroup({
    firstName: new FormControl('', [Validators.required]),
    lastName: new FormControl('', [Validators.required]),
    mobileNumber: new FormControl(''),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    confirmpassword: new FormControl('', [Validators.required, Validators.minLength(6)]),
    addressLineOne: new FormControl(''),
    addressLineTwo: new FormControl(''),
    city: new FormControl(''),
    state: new FormControl(''),
    country: new FormControl(''),
    postalCode: new FormControl('')
  });

  onSubmit(): void {
    if (!this.signupForm.valid) {
      this.signupForm.markAllAsTouched();
      this.snackBar.open('Please complete all required fields.', '', {
        duration: 3000,
        panelClass: ['snackbar-error']
      });
      return;
    }

    const raw = this.signupForm.getRawValue();
    const payload: SignupRequest = {
      firstName: (raw.firstName ?? '').trim(),
      lastName: (raw.lastName ?? '').trim(),
      mobileNumber: (raw.mobileNumber ?? '').trim(),
      email: (raw.email ?? '').trim(),
      password: raw.password ?? '',
      confirmpassword: raw.confirmpassword ?? '',
      addressLineOne: (raw.addressLineOne ?? '').trim(),
      addressLineTwo: (raw.addressLineTwo ?? '').trim(),
      city: (raw.city ?? '').trim(),
      state: (raw.state ?? '').trim(),
      country: (raw.country ?? '').trim(),
      postalCode: (raw.postalCode ?? '').trim()
    };

    if (payload.password !== payload.confirmpassword) {
      this.snackBar.open('Password and confirm password do not match', '', {
        duration: 3500,
        panelClass: ['snackbar-error']
      });
      return;
    }

    this.signUpService.signUp(payload).subscribe({
      next: (response: SignupResponse) => {
        if (!response.success) {
          this.snackBar.open(response.message || 'Signup failed. Please try again.', '', {
            duration: 3500,
            panelClass: ['snackbar-error']
          });
          return;
        }

        this.snackBar.open(response.message || 'Signup successful. Please log in.', '', {
          duration: 3000,
          panelClass: ['snackbar-success']
        });
        this.router.navigate(['/login']);
      },
      error: (error: HttpErrorResponse) => {
        const message = this.extractSignupErrorMessage(error);
        this.snackBar.open(message, '', {
          duration: 4500,
          panelClass: ['snackbar-error']
        });
      }
    });
  }

  loginClick(): void {
    this.router.navigate(['/login']);
  }

  private extractSignupErrorMessage(error: HttpErrorResponse): string {
    if (error.status === 0) {
      return 'Unable to reach server. Please try again.';
    }
    if (error.status === 409) {
      return error.error?.error || 'An account with this email already exists';
    }
    if (error.status === 400) {
      const fieldErrors = error.error?.fieldErrors as Record<string, string> | undefined;
      if (fieldErrors) {
        const messages = Object.values(fieldErrors).filter(
          (msg): msg is string => typeof msg === 'string' && msg.length > 0
        );
        if (messages.length > 0) {
          return messages.join(' | ');
        }
      }
      return error.error?.error || 'Please check your signup details and try again.';
    }
    return error.error?.error || 'Signup failed. Please try again.';
  }
}
