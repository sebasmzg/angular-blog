import { TestBed } from '@angular/core/testing';

import { Api } from './api';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { environment } from '../../../environments/enviroment';

describe('Api', () => {
  let service: Api;
  let httpMock: HttpTestingController;
  interface TestPost {
    id: number;
    title: string;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [Api],
    });
    service = TestBed.inject(Api);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('GET requests', () => {
    it('should make GET request to correct URL', () => {
      const mockData = { id: 1, name: 'Test' };
      const endpoint = '/posts';
      service.get(endpoint).subscribe((data) => {
        expect(data).toEqual(mockData);
      });
      const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockData);
    });
    it('should propagate HTTP error on GET', () => {
      const endpoint = '/posts';

      service.get(endpoint).subscribe({
        next: () => { throw new Error('should have failed'); },
        error: (error) => {
          expect(error.status).toBe(500);
        },
      });

      const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
      req.flush('Server error', {
        status: 500,
        statusText: 'Server Error',
      });
    });
    it('should return typed response array', () => {
      const endpoint = '/posts';
      const mockPosts: TestPost[] = [{ id: 1, title: 'Hello' }];

      service.get<TestPost[]>(endpoint).subscribe((data) => {
        expect(data[0].id).toBe(1);
        expect(data[0].title).toBe('Hello');
      });

      const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
      req.flush(mockPosts);
    });
    it('should call base apiUrl if endpoint is empty', () => {
      service.get('').subscribe();

      const req = httpMock.expectOne(environment.apiUrl);
      expect(req.request.method).toBe('GET');
    });
  });

  describe('POST requests', () => {
    it('should make POST request with body', () => {
      const mockResponse = { id: 1, success: true };
      const endpoint = '/register';
      const body = { email: 'test@test.com', password: '123456' };
      service.post(endpoint, body).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });
      const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(body);
      req.flush(mockResponse);
    });
  });

  describe('PUT requests', () => {
    it('should make PUT request with body', () => {
      const mockResponse = { id: 1, updated: true };
      const endpoint = '/posts/1';
      const body = { title: 'Updated Title' };
      service.put(endpoint, body).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });
      const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(body);
      req.flush(mockResponse);
    });
  });

  describe('PATCH requests', () => {
    it('should make PATCH request with body', () => {
      const mockResponse = { id: 1, patched: true };
      const endpoint = '/posts/1';
      const body = { title: 'Patched Title' };
      service.patch(endpoint, body).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });
      const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(body);
      req.flush(mockResponse);
    });
  });

  describe('DELETE requests', () => {
    it('should make DELETE request', () => {
      const endpoint = '/posts/1';
      service.delete(endpoint).subscribe((data) => {
        expect(data).toBeNull();
      });
      const req = httpMock.expectOne(`${environment.apiUrl}${endpoint}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
});
