import { Component, EventEmitter, Input, Output } from '@angular/core';
import { User } from '../../../core/models';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  @Input() user: User | null = null;
  @Output() logout = new EventEmitter<void>();

  get isAuthenticated(): boolean {
    return this.user !== null;
  }

  onLogout(): void {
    this.logout.emit();
  }
}
