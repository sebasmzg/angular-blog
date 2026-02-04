import { TestBed } from '@angular/core/testing';

import { Auth } from './auth';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { LoginResponse, RegisterRequest, User } from '../models';
import { Api } from './api';
import { environment } from '../../../environments/enviroment';
import { Storage } from './storage';

describe('Auth', () => {
  let service: Auth;
  let httpMock: HttpTestingController;
  let storageService: Storage;

  const mockUser: User = {
    id: 1,
    email: 'test@example.com',
    first_name: 'Test',
    last_name: 'User',
    team: {
      id: 1,
      name: 'Test Team',
      description: 'Test',
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
    },
    date_joined: '2026-01-01',
    is_superuser: false,
    is_staff: false,
  };

  const mockLoginResponse: LoginResponse = {
    token: 'test-token-123',
    user: mockUser,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [Auth, Api, Storage],
    });
    service = TestBed.inject(Auth);
    httpMock = TestBed.inject(HttpTestingController);
    storageService = TestBed.inject(Storage);

    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // REGISTER
  describe('register()', () => {
    it('should register user', () => {
      const data: RegisterRequest = {
        email: 'new@example.com',
        password: '123456',
        first_name: 'New',
        last_name: 'User',
      };

      service.register(data).subscribe(user => {
        expect(user).toEqual(mockUser);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/register/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(data);
      req.flush(mockUser);
    });

    it('should propagate register error', () => {
      expect.assertions(1);

      service.register({ email: 'x', password: 'x' }).subscribe({
        next: () => {
          throw new Error('should fail');
        },
        error: err => {
          expect(err.status).toBe(400);
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/register/`);
      req.flush({}, { status: 400, statusText: 'Bad Request' });
    });
  });

  // LOGIN
  describe('login()', () => {
    it('should login and save token & user', () => {
      const tokenSpy = vi.spyOn(storageService, 'saveToken');
      const userSpy = vi.spyOn(storageService, 'saveUser');

      service.login({ email: 'a', password: 'b' }).subscribe(res => {
        expect(res).toEqual(mockLoginResponse);
        expect(tokenSpy).toHaveBeenCalledWith(mockLoginResponse.token);
        expect(userSpy).toHaveBeenCalledWith(mockLoginResponse.user);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/login/`);
      expect(req.request.method).toBe('POST');
      req.flush(mockLoginResponse);
    });

    it('should propagate login error', () => {
      expect.assertions(1);

      service.login({ email: 'x', password: 'y' }).subscribe({
        next: () => {
          throw new Error('should fail');
        },
        error: err => {
          expect(err.status).toBe(400);
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/login/`);
      req.flush({}, { status: 400, statusText: 'Bad Request' });
    });
  });

  // LOGOUT
  describe('logout()', () => {
    it('should clear storage on success', () => {
      const clearSpy = vi.spyOn(storageService, 'clear');

      service.logout().subscribe(() => {
        expect(clearSpy).toHaveBeenCalled();
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/logout/`);
      expect(req.request.method).toBe('POST');
      req.flush({});
    });

    it('should clear storage even on error', () => {
      const clearSpy = vi.spyOn(storageService, 'clear');

      service.logout().subscribe({
        next: () => {},
        error: () => {
          expect(clearSpy).toHaveBeenCalled();
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/logout/`);
      req.flush({}, { status: 500, statusText: 'Server Error' });
    });
  });

  // STORAGE PROXIES
  it('isAuthenticated()', () => {
    vi.spyOn(storageService, 'getToken').mockReturnValue('token');
    expect(service.isAuthenticated()).toBe(true);
  });

  it('getCurrentUser()', () => {
    vi.spyOn(storageService, 'getUser').mockReturnValue(mockUser);
    expect(service.getCurrentUser()).toEqual(mockUser);
  });

  it('getToken()', () => {
    vi.spyOn(storageService, 'getToken').mockReturnValue('token');
    expect(service.getToken()).toBe('token');
  });
});
