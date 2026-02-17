import { TestBed } from '@angular/core/testing';
import { LikeService } from './likes';
import { of, throwError } from 'rxjs';
import { createMockLikeListResponse } from '../../../testing/fixtures';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Api } from '../../../core/services';
import { environment } from '../../../../environments/enviroment';

let service: LikeService;
let httpMock: HttpTestingController;
beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [LikeService, Api],
  });
  service = TestBed.inject(LikeService);
  httpMock = TestBed.inject(HttpTestingController);
});
afterEach(() => {
  httpMock.verify();
});
it('should be created', () => {
  expect(service).toBeTruthy();
});
describe('toggleLike', () => {
  it('should call API with correct endpoint when toggling like', () => {
    const postId = 5;
    const mockResponse = { liked: true };
    service.toggleLike(postId).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });
    const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/like/`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});
    req.flush(mockResponse);
  });
  it('should return liked: true when user likes a post', () => {
    const postId = 3;
    const mockResponse = { liked: true };

    service.toggleLike(postId).subscribe((response) => {
      expect(response.liked).toBe(true);
    });
    const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/like/`);
    req.flush(mockResponse);
  });
  it('should return liked: false when user unlikes a post', () => {
    const postId = 3;
    const mockResponse = { liked: false };

    service.toggleLike(postId).subscribe((response) => {
      expect(response.liked).toBe(false);
    });
    const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/like/`);
    req.flush(mockResponse);
  });
  it('should handle API errors when toggling like', () => {
    expect.assertions(1);

    const postId = 5;

    service.toggleLike(postId).subscribe({
      next: () => {
        throw new Error('should fail');
      },
      error: (error) => {
        expect(error.status).toBe(500);
      },
    });
    const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/like/`);
    req.flush({}, { status: 500, statusText: 'Server error' });
  });
});
describe('getLikes', () => {
  it('should call API with correct endpoint and default params', () => {
    const postId = 7;
    const mockResponse = createMockLikeListResponse();

    service.getLikes(postId).subscribe((response) => {
      expect(response).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(
      `${environment.apiUrl}/posts/${postId}/likes/?page=1&page_size=15`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });
  it('should call API with custom page and pageSize params', () => {
    const postId = 10;
    const page = 2;
    const pageSize = 20;
    const mockResponse = createMockLikeListResponse({
      total_count: 40,
      results: [],
    });

    service.getLikes(postId, page, pageSize).subscribe(() => {
    });
    const req = httpMock.expectOne(
      `${environment.apiUrl}/posts/${postId}/likes/?page=2&page_size=20`,
    );
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });
  it('should return paginated list of likes', () => {
    const postId = 3;
    const mockResponse = createMockLikeListResponse({
      total_count: 5,
      results: [],
    });

    service.getLikes(postId).subscribe((response) => {
      expect(response.total_count).toBe(5);
      expect(response.results).toBeDefined();
      expect(Array.isArray(response.results)).toBe(true);
    });
    const req = httpMock.expectOne(
      `${environment.apiUrl}/posts/${postId}/likes/?page=1&page_size=15`,
    );
    req.flush(mockResponse);
  });
  it('should handle pagination metadata correctly', () => {
    const postId = 1;
    const mockResponse = createMockLikeListResponse({
      total_count: 30,
      next: 'http://localhost:8000/api/posts/1/likes/?page=2',
      previous: null,
    });

    service.getLikes(postId).subscribe((response) => {
      expect(response.next).toBeTruthy();
      expect(response.previous).toBeNull();
    });
    const req = httpMock.expectOne(
      `${environment.apiUrl}/posts/${postId}/likes/?page=1&page_size=15`,
    );
    req.flush(mockResponse);
  });
  it('should handle API errors when getting likes', () => {
    expect.assertions(1);

    const postId = 5;

    service.getLikes(postId).subscribe({
      next: () => {
        throw new Error('should fail');
      },
      error: (error) => {
        expect(error.status).toBe(404);
      },
    });
    const req = httpMock.expectOne(
      `${environment.apiUrl}/posts/${postId}/likes/?page=1&page_size=15`,
    );
    req.flush({}, { status: 404, statusText: 'Post not found' });
  });
});
