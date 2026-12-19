import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="bottom-nav" aria-label="Main navigation">
      @for (link of links; track link.path) {
        <a [routerLink]="link.path" routerLinkActive="active" class="bottom-nav-link">
          <span class="bottom-nav-icon" aria-hidden="true">{{ link.icon }}</span>
          <span>{{ link.label }}</span>
        </a>
      }
    </nav>
  `,
})
export class NavComponent {
  readonly links = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/menu', label: 'Menu', icon: '🍽️' },
    { path: '/orders', label: 'Orders', icon: '🛵' },
    { path: '/stock', label: 'Stock', icon: '📦' },
    { path: '/prep', label: 'Prep', icon: '🥣' },
  ];
}
