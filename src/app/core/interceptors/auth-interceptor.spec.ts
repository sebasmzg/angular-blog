import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, HttpRequest, HttpHeaders } from '@angular/common/http';
import { authInterceptor } from './auth-interceptor';
import { Auth } from '../services/auth';
import { of } from 'rxjs';

describe('authInterceptor', () => {
  let authService: Auth;

  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, next));

  beforeEach(() => {
    const authServiceMock = {
      getToken: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [{ provide: Auth, useValue: authServiceMock }],
    });

    authService = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should add Authorization header when token exists', () => {
    const token = 'test-token-123';
    vi.spyOn(authService, 'getToken').mockReturnValue(token);

    const mockRequest = new HttpRequest('GET', '/api/posts');
    const mockNext = vi.fn((req: HttpRequest<any>) => of({} as any));

    TestBed.runInInjectionContext(() => {
      authInterceptor(mockRequest, mockNext);
    });

    expect(mockNext).toHaveBeenCalled();
    const modifiedRequest = mockNext.mock.calls[0][0];
    expect(modifiedRequest.headers.get('Authorization')).toBe(`Token ${token}`);
  });

  it('should not add Authorization header when token is null', () => {
    vi.spyOn(authService, 'getToken').mockReturnValue(null);

    const mockRequest = new HttpRequest('GET', '/api/posts');
    const mockNext = vi.fn((req: HttpRequest<any>) => of({} as any));

    TestBed.runInInjectionContext(() => {
      authInterceptor(mockRequest, mockNext);
    });

    expect(mockNext).toHaveBeenCalled();
    const modifiedRequest = mockNext.mock.calls[0][0];
    expect(modifiedRequest.headers.has('Authorization')).toBe(false);
  });

  it('should preserve existing headers when adding Authorization', () => {
    const token = 'test-token-123';
    vi.spyOn(authService, 'getToken').mockReturnValue(token);

    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const mockRequest = new HttpRequest('POST', '/api/posts', {}, { headers });
    const mockNext = vi.fn((req: HttpRequest<any>) => of({} as any));

    TestBed.runInInjectionContext(() => {
      authInterceptor(mockRequest, mockNext);
    });

    const modifiedRequest = mockNext.mock.calls[0][0];
    expect(modifiedRequest.headers.get('Content-Type')).toBe('application/json');
    expect(modifiedRequest.headers.get('Authorization')).toBe(`Token ${token}`);
  });

  it('should pass request unchanged when no token', () => {
    vi.spyOn(authService, 'getToken').mockReturnValue(null);

    const mockRequest = new HttpRequest('DELETE', '/api/posts/1');
    const mockNext = vi.fn((req: HttpRequest<any>) => of({} as any));

    TestBed.runInInjectionContext(() => {
      authInterceptor(mockRequest, mockNext);
    });

    expect(mockNext).toHaveBeenCalled();
    const modifiedRequest = mockNext.mock.calls[0][0];
    expect(modifiedRequest).toBe(mockRequest);
  });
});
