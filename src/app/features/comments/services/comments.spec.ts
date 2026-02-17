import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CommentsService } from './comments';
import { Api } from '../../../core/services/api';
import {
  createMockComment,
  createMockCommentListResponse,
  createMockCreateCommentDTO,
  createMockUpdateCommentDTO,
} from '../../../testing/fixtures';
import { environment } from '../../../../environments/enviroment';
describe('CommentsService', () => {
  let service: CommentsService;
  let httpMock: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CommentsService, Api],
    });
    service = TestBed.inject(CommentsService);
    httpMock = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    httpMock.verify();
  });
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
  describe('getComments', () => {
    it('should call API with correct endpoint and default params', () => {
      const postId = 5;
      const mockResponse = createMockCommentListResponse();

      service.getComments(postId).subscribe((response) => {

        expect(response).toEqual(mockResponse);
      });
      const req = httpMock.expectOne(
        `${environment.apiUrl}/posts/${postId}/comments/?page=1&page_size=5`,
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
    it('should call API with custom page and pageSize params', () => {
      const postId = 10;
      const page = 3;
      const pageSize = 10;
      const mockResponse = createMockCommentListResponse();

      service.getComments(postId, page, pageSize).subscribe(() => {
      });

      const req = httpMock.expectOne(
        `${environment.apiUrl}/posts/${postId}/comments/?page=3&page_size=10`,
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
    it('should return paginated list of comments', () => {
      const postId = 7;
      const mockResponse = createMockCommentListResponse({
        count: 3,
        comments_count: 15,
        total_pages: 3,
        current_page: 1,
      });

      service.getComments(postId).subscribe((response) => {

        expect(response.count).toBe(3);
        expect(response.comments_count).toBe(15);
        expect(response.total_pages).toBe(3);
        expect(response.current_page).toBe(1);
        expect(Array.isArray(response.results)).toBe(true);
      });
      const req = httpMock.expectOne(
        `${environment.apiUrl}/posts/${postId}/comments/?page=1&page_size=5`,
      );
      req.flush(mockResponse);
    });
    it('should handle API errors when getting comments', () => {
      expect.assertions(1);

      const postId = 5;

      service.getComments(postId).subscribe({
        next: () => {
          throw new Error('should fail');
        },
        error: (error) => {

          expect(error.status).toBe(404);
        },
      });
      const req = httpMock.expectOne(
        `${environment.apiUrl}/posts/${postId}/comments/?page=1&page_size=5`,
      );
      req.flush({}, { status: 404, statusText: 'Post not found' });
    });
  });
  describe('createComment', () => {
    it('should call API with correct endpoint and data', () => {
      const commentData = createMockCreateCommentDTO({ post: 5, content: 'New comment' });
      const mockResponse = createMockComment({ id: 10, content: 'New comment' });

      service.createComment(commentData).subscribe((response) => {

        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${commentData.post}/comments/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ content: commentData.content });
      req.flush(mockResponse);
    });
    it('should return created comment', () => {
      const commentData = createMockCreateCommentDTO();
      const mockResponse = createMockComment({ id: 999 });

      service.createComment(commentData).subscribe((response) => {

        expect(response.id).toBe(999);
        expect(response.content).toBeDefined();
      });
      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${commentData.post}/comments/`);
      req.flush(mockResponse);
    });
    it('should handle API errors when creating comment', () => {
      expect.assertions(1);

      const commentData = createMockCreateCommentDTO();

      service.createComment(commentData).subscribe({
        next: () => {
          throw new Error('should fail');
        },
        error: (error) => {

          expect(error.status).toBe(400);
        },
      });
      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${commentData.post}/comments/`);
      req.flush({}, { status: 400, statusText: 'Validation error' });
    });
  });
  describe('updateComment', () => {
    it('should call API with correct endpoint and data', () => {
      const postId = 5;
      const commentId = 10;
      const updateData = createMockUpdateCommentDTO({ content: 'Updated content' });
      const mockResponse = createMockComment({ id: commentId, content: 'Updated content' });

      service.updateComment(postId, commentId, updateData).subscribe((response) => {

        expect(response).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/comments/${commentId}/`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updateData);
      req.flush(mockResponse);
    });
    it('should return updated comment', () => {
      const postId = 3;
      const commentId = 7;
      const updateData = createMockUpdateCommentDTO();
      const mockResponse = createMockComment({ id: commentId });

      service.updateComment(postId, commentId, updateData).subscribe((response) => {

        expect(response.id).toBe(commentId);
      });
      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/comments/${commentId}/`);
      req.flush(mockResponse);
    });
    it('should handle API errors when updating comment', () => {
      expect.assertions(1);

      const postId = 5;
      const commentId = 10;
      const updateData = createMockUpdateCommentDTO();

      service.updateComment(postId, commentId, updateData).subscribe({
        next: () => {
          throw new Error('should fail');
        },
        error: (error) => {

          expect(error.status).toBe(403);
        },
      });
      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/comments/${commentId}/`);
      req.flush({}, { status: 403, statusText: 'Permission denied' });
    });
  });
  describe('deleteComment', () => {
    it('should call API with correct endpoint', () => {
      const postId = 8;
      const commentId = 15;

      service.deleteComment(postId, commentId).subscribe((response) => {

        expect(response).toBeUndefined();
      });
      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/comments/${commentId}/`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
    it('should return void on successful deletion', () => {
      const postId = 3;
      const commentId = 7;

      service.deleteComment(postId, commentId).subscribe((response) => {

        expect(response).toBeUndefined();
      });
      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/comments/${commentId}/`);
      req.flush(null);
    });
    it('should handle API errors when deleting comment', () => {
      expect.assertions(1);

      const postId = 5;
      const commentId = 10;

      service.deleteComment(postId, commentId).subscribe({
        next: () => {
          throw new Error('should fail');
        },
        error: (error) => {

          expect(error.status).toBe(404);
        },
      });
      const req = httpMock.expectOne(`${environment.apiUrl}/posts/${postId}/comments/${commentId}/`);
      req.flush({}, { status: 404, statusText: 'Comment not found' });
    });
  });
});
