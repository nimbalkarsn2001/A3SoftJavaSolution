import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable } from 'rxjs';
import { AngularMaterialModule } from '../../../angularMaterial.module';
import { AuthStateService, AuthUser } from '../../services/auth-state.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, AngularMaterialModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  badgevisible = false;
  isDrawerOpen = false;

  readonly isLoggedIn$: Observable<boolean>;
  readonly currentUser$: Observable<AuthUser | null>;

  constructor(
    private readonly router: Router,
    private readonly authState: AuthStateService
  ) {
    this.isLoggedIn$ = this.authState.isLoggedIn$;
    this.currentUser$ = this.authState.currentUser$;
  }

  isActive(route: string): boolean {
    return this.router.url === route;
  }

  badgevisibility(): void {
    this.badgevisible = true;
  }

  logout(): void {
    this.authState.logout();
    this.router.navigate(['/home']);
  }
}
