import { Component, CUSTOM_ELEMENTS_SCHEMA, EventEmitter, Input, Output } from '@angular/core';
import { User } from '../../../core/models';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss',
})
export class Navbar {
  @Input() user: User | null = null;
  @Input() isLoggingOut = false;
  @Output() logout = new EventEmitter<void>();



  get isAuthenticated(): boolean {
    return this.user !== null;
  }

  onLogout(): void {
    if(this.isLoggingOut) return;

    this.logout.emit();
  }
}
