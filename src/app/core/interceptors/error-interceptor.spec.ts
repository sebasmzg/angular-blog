import { TestBed } from '@angular/core/testing';
import { HttpInterceptorFn, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { errorInterceptor } from './error-interceptor';
import { Storage } from '../services/storage';
import { throwError, of } from 'rxjs';

describe('errorInterceptor', () => {
  let router: Router;
  let storageService: Storage;

  const interceptor: HttpInterceptorFn = (req, next) =>
    TestBed.runInInjectionContext(() => errorInterceptor(req, next));

  beforeEach(() => {
    const routerMock = {
      navigate: vi.fn(),
    };

    const storageMock = {
      clear: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: routerMock },
        { provide: Storage, useValue: storageMock },
      ],
    });

    router = TestBed.inject(Router);
    storageService = TestBed.inject(Storage);
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should clear storage and redirect to /auth/login on 401 error', () => {
    expect.assertions(3);
    const mockRequest = new HttpRequest('GET', '/api/posts');
    const error401 = new HttpErrorResponse({
      status: 401,
      statusText: 'Unauthorized',
    });

    const mockNext = vi.fn(() => throwError(() => error401));

    return TestBed.runInInjectionContext(() => {
      return new Promise((resolve, reject) => {
        errorInterceptor(mockRequest, mockNext).subscribe({
          error: (err) => {
            try {
              expect(err.status).toBe(401);
              expect(storageService.clear).toHaveBeenCalled();
              expect(router.navigate).toHaveBeenCalledWith(['/auth/login']);
              resolve(true);
            } catch (e) {
              reject(e);
            }
          },
        });
      });
    });
  });

  it('should pass through 403 error without clearing storage', () => {
    expect.assertions(3);
    const mockRequest = new HttpRequest('GET', '/api/posts');
    const error403 = new HttpErrorResponse({
      status: 403,
      statusText: 'Forbidden',
    });

    const mockNext = vi.fn(() => throwError(() => error403));

    return TestBed.runInInjectionContext(() => {
      return new Promise((resolve, reject) => {
        errorInterceptor(mockRequest, mockNext).subscribe({
          error: (err) => {
            try {
              expect(err.status).toBe(403);
              expect(storageService.clear).not.toHaveBeenCalled();
              expect(router.navigate).not.toHaveBeenCalled();
              resolve(true);
            } catch (e) {
              reject(e);
            }
          },
        });
      });
    });
  });

  it('should pass through 404 error without clearing storage', () => {
    expect.assertions(3);
    const mockRequest = new HttpRequest('GET', '/api/posts/999');
    const error404 = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
    });

    const mockNext = vi.fn(() => throwError(() => error404));

    return TestBed.runInInjectionContext(() => {
      return new Promise((resolve, reject) => {
        errorInterceptor(mockRequest, mockNext).subscribe({
          error: (err) => {
            try {
              expect(err.status).toBe(404);
              expect(storageService.clear).not.toHaveBeenCalled();
              expect(router.navigate).not.toHaveBeenCalled();
              resolve(true);
            } catch (e) {
              reject(e);
            }
          },
        });
      });
    });
  });

  it('should pass through 400 error without clearing storage', () => {
    expect.assertions(3);
    const mockRequest = new HttpRequest('POST', '/api/posts', {});
    const error400 = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
    });

    const mockNext = vi.fn(() => throwError(() => error400));

    return TestBed.runInInjectionContext(() => {
      return new Promise((resolve, reject) => {
        errorInterceptor(mockRequest, mockNext).subscribe({
          error: (err) => {
            try {
              expect(err.status).toBe(400);
              expect(storageService.clear).not.toHaveBeenCalled();
              expect(router.navigate).not.toHaveBeenCalled();
              resolve(true);
            } catch (e) {
              reject(e);
            }
          },
        });
      });
    });
  });

  it('should pass through 500 error without clearing storage', () => {
    expect.assertions(3);
    const mockRequest = new HttpRequest('GET', '/api/posts');
    const error500 = new HttpErrorResponse({
      status: 500,
      statusText: 'Internal Server Error',
    });

    const mockNext = vi.fn(() => throwError(() => error500));

    return TestBed.runInInjectionContext(() => {
      return new Promise((resolve, reject) => {
        errorInterceptor(mockRequest, mockNext).subscribe({
          error: (err) => {
            try {
              expect(err.status).toBe(500);
              expect(storageService.clear).not.toHaveBeenCalled();
              expect(router.navigate).not.toHaveBeenCalled();
              resolve(true);
            } catch (e) {
              reject(e);
            }
          },
        });
      });
    });
  });

  it('should not interfere with successful requests', () => {
    expect.assertions(3);
    const mockRequest = new HttpRequest('GET', '/api/posts');
    const mockResponse = { data: 'success' };
    const mockNext = vi.fn(() => of(mockResponse as any));

    return TestBed.runInInjectionContext(() => {
      return new Promise((resolve, reject) => {
        errorInterceptor(mockRequest, mockNext).subscribe({
          next: (response) => {
            try {
              expect(response).toEqual(mockResponse);
              expect(storageService.clear).not.toHaveBeenCalled();
              expect(router.navigate).not.toHaveBeenCalled();
              resolve(true);
            } catch (e) {
              reject(e);
            }
          },
        });
      });
    });
  });
});
