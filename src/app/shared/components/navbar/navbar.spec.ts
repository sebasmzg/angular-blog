import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Navbar } from './navbar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';
import { createMockUser } from '../../../testing/fixtures';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Navbar],
      imports: [
        MatToolbarModule,
        MatButtonModule,
        MatIconModule,
        RouterTestingModule
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Guest user (not authenticated)', () => {
    beforeEach(() => {
      component.user = null;
      fixture.detectChanges();
    });

    it('should show login and register links', () => {
      const loginLink = fixture.debugElement.query(By.css('a[href="/auth/login"]'));
      const registerLink = fixture.debugElement.query(By.css('a[href="/auth/register"]'));

      expect(loginLink).toBeTruthy();
      expect(registerLink).toBeTruthy();
      expect(loginLink.nativeElement.textContent.trim()).toBe('Login');
      expect(registerLink.nativeElement.textContent.trim()).toBe('Register');
    });

    it('should not show user email or logout button', () => {
      const userEmail = fixture.debugElement.query(By.css('.navbar__user'));
      const logoutButton = fixture.debugElement.query(By.css('.navbar__logout'));

      expect(userEmail).toBeNull();
      expect(logoutButton).toBeNull();
    });

    it('isAuthenticated should return false', () => {
      expect(component.isAuthenticated).toBe(false);
    });
  });

  describe('Authenticated user', () => {
    const mockUser = createMockUser({ email: 'test@example.com' });

    beforeEach(() => {
      component.user = mockUser;
      fixture.detectChanges();
    });

    it('should show user email', () => {
      const userEmail = fixture.debugElement.query(By.css('.navbar__user-email'));
      expect(userEmail).toBeTruthy();
      expect(userEmail.nativeElement.textContent.trim()).toBe('test@example.com');
    });

    it('should show logout button', () => {
      const logoutButton = fixture.debugElement.query(By.css('.navbar__logout'));
      expect(logoutButton).toBeTruthy();
    });

    it('should not show login/register links', () => {
      const loginLink = fixture.debugElement.query(By.css('a[href="/auth/login"]'));
      const registerLink = fixture.debugElement.query(By.css('a[href="/auth/register"]'));

      expect(loginLink).toBeNull();
      expect(registerLink).toBeNull();
    });

    it('isAuthenticated should return true', () => {
      expect(component.isAuthenticated).toBe(true);
    });

    it('should emit logout event when logout button clicked', () => {
      const logoutSpy = vi.spyOn(component.logout, 'emit');
      const logoutButton = fixture.debugElement.query(By.css('.navbar__logout'));

      logoutButton.nativeElement.click();

      expect(logoutSpy).toHaveBeenCalledOnce();
    });
  });

  describe('Brand link', () => {
    it('should show blog brand link', () => {
      fixture.detectChanges();
      const brandLink = fixture.debugElement.query(By.css('.navbar__brand'));

      expect(brandLink).toBeTruthy();
      expect(brandLink.nativeElement.textContent.trim()).toBe('terminalAvanzatechBlog');
      expect(brandLink.nativeElement.getAttribute('href')).toBe('/posts');
    });
  });
});
