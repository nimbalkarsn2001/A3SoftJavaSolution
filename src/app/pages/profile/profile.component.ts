import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthStateService } from '../../services/auth-state.service';
import { UpdateProfileRequest, UserProfile, UserProfileService } from '../../services/user-profile.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  isLoading = false;
  isSaving = false;
  loadError: string | null = null;
  userEmail = '';
  userRole = '';

  profileForm = new FormGroup({
    firstName: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    lastName: new FormControl('', [Validators.required, Validators.maxLength(100)]),
    mobileNumber: new FormControl('', [Validators.maxLength(20)]),
    addressLineOne: new FormControl('', [Validators.maxLength(255)]),
    addressLineTwo: new FormControl('', [Validators.maxLength(255)]),
    city: new FormControl('', [Validators.maxLength(100)]),
    state: new FormControl('', [Validators.maxLength(100)]),
    country: new FormControl('', [Validators.maxLength(100)]),
    postalCode: new FormControl('', [Validators.maxLength(20)])
  });

  constructor(
    private readonly userProfileService: UserProfileService,
    private readonly authState: AuthStateService,
    private readonly snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.loadError = null;

    this.userProfileService.getProfile().subscribe({
      next: (profile: UserProfile) => {
        this.isLoading = false;
        this.applyProfile(profile);
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        if (error.status !== 401) {
          this.loadError = this.extractErrorMessage(error, 'Failed to load profile.');
          this.snackBar.open(this.loadError, '', {
            duration: 4000,
            panelClass: ['snackbar-error']
          });
        }
      }
    });
  }

  onSubmit(): void {
    if (this.isSaving || this.isLoading) {
      return;
    }

    if (!this.profileForm.valid) {
      this.profileForm.markAllAsTouched();
      this.snackBar.open('Please complete all required fields.', '', {
        duration: 3000,
        panelClass: ['snackbar-error']
      });
      return;
    }

    const raw = this.profileForm.getRawValue();
    const payload: UpdateProfileRequest = {
      firstName: (raw.firstName ?? '').trim(),
      lastName: (raw.lastName ?? '').trim(),
      mobileNumber: (raw.mobileNumber ?? '').trim(),
      addressLineOne: (raw.addressLineOne ?? '').trim(),
      addressLineTwo: (raw.addressLineTwo ?? '').trim(),
      city: (raw.city ?? '').trim(),
      state: (raw.state ?? '').trim(),
      country: (raw.country ?? '').trim(),
      postalCode: (raw.postalCode ?? '').trim()
    };

    this.isSaving = true;
    this.userProfileService.updateProfile(payload).subscribe({
      next: (updated: UserProfile) => {
        this.isSaving = false;
        this.applyProfile(updated);

        this.authState.updateUser({
          email: updated.email,
          firstName: updated.firstName,
          lastName: updated.lastName,
          role: updated.role
        });

        this.snackBar.open('Profile updated successfully.', '', {
          duration: 3000,
          panelClass: ['snackbar-success']
        });
      },
      error: (error: HttpErrorResponse) => {
        this.isSaving = false;
        if (error.status !== 401) {
          const message = this.extractErrorMessage(error, 'Failed to update profile.');
          this.snackBar.open(message, '', {
            duration: 4500,
            panelClass: ['snackbar-error']
          });
        }
      }
    });
  }

  private applyProfile(profile: UserProfile): void {
    this.userEmail = profile.email;
    this.userRole = profile.role;
    this.profileForm.patchValue({
      firstName: profile.firstName ?? '',
      lastName: profile.lastName ?? '',
      mobileNumber: profile.mobileNumber ?? '',
      addressLineOne: profile.addressLineOne ?? '',
      addressLineTwo: profile.addressLineTwo ?? '',
      city: profile.city ?? '',
      state: profile.state ?? '',
      country: profile.country ?? '',
      postalCode: profile.postalCode ?? ''
    });
  }

  private extractErrorMessage(error: HttpErrorResponse, fallback: string): string {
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
    return error.error?.error || fallback;
  }
}
