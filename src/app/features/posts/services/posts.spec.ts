import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { Posts } from './posts';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CreatePostDTO, Post, PostListResponse, Team, UpdatePostDTO, User } from '../../../core/models';
import { HttpParams } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { Api } from '../../../core/services';
import {
  mockPosts,
  mockUsers,
  createMockPostListResponse,
  createMockPost,
} from '../../../testing/fixtures';

describe('Posts Service', () => {
  let service: Posts;
  let apiService: any;

  const mockPostListResponse = createMockPostListResponse(mockPosts);

  beforeEach(() => {
    apiService = {
      get: vi.fn(),
      getById: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [Posts, { provide: Api, useValue: apiService }],
    });

    service = TestBed.inject(Posts);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('getPosts', () => {
    it('should return posts with default pagination', async () => {
      apiService.get.mockReturnValue(of(mockPostListResponse));

      const response = await new Promise<PostListResponse>((resolve) => {
        service.getPosts().subscribe((data) => {
          resolve(data);
        });
      });

      expect(response).toEqual(mockPostListResponse);
      expect(apiService.get).toHaveBeenCalledWith('/posts/', expect.any(HttpParams));
    });

    it('should handle API errors', async () => {
      const error = { status: 500, message: 'Server error' };
      apiService.get.mockReturnValue(throwError(() => error));

      await expect(
        new Promise((_, reject) => {
          service.getPosts().subscribe({
            error: (err) => reject(err),
          });
        }),
      ).rejects.toEqual(error);
    });

    it('should include page and page_size params', async () => {
      apiService.get.mockReturnValue(of(mockPostListResponse));

      await new Promise<void>((resolve) => {
        service.getPosts(2, 20).subscribe(() => {
          const params = apiService.get.mock.calls[0][1] as HttpParams;
          expect(params.get('page')).toBe('2');
          expect(params.get('page_size')).toBe('20');
          resolve();
        });
      });
    });

    it('should trim and include search param', async () => {
      apiService.get.mockReturnValue(of(mockPostListResponse));

      await new Promise<void>((resolve) => {
        service.getPosts(1, 10, '  angular  ').subscribe(() => {
          const params = apiService.get.mock.calls[0][1] as HttpParams;
          expect(params.get('search')).toBe('angular');
          resolve();
        });
      });
    });

    it('should not include search param when empty string', async () => {
      apiService.get.mockReturnValue(of(mockPostListResponse));

      await new Promise<void>((resolve) => {
        service.getPosts(1, 10, '').subscribe(() => {
          const params = apiService.get.mock.calls[0][1] as HttpParams;
          expect(params.has('search')).toBe(false);
          resolve();
        });
      });
    });

    it('should not include search param when only whitespace', async () => {
      apiService.get.mockReturnValue(of(mockPostListResponse));

      await new Promise<void>((resolve) => {
        service.getPosts(1, 10, '   ').subscribe(() => {
          const params = apiService.get.mock.calls[0][1] as HttpParams;
          expect(params.has('search')).toBe(false);
          resolve();
        });
      });
    });
  });

  describe('getPostById', () => {
    it('should return single post by id', async () => {
      const singlePost = mockPosts[0];
      apiService.getById.mockReturnValue(of(singlePost));

      const post = await new Promise<Post>((resolve) => {
        service.getPostById(1).subscribe((data) => {
          resolve(data);
        });
      });

      expect(post).toEqual(singlePost);
      expect(apiService.getById).toHaveBeenCalledWith('/posts/', 1);
    });

    it('should handle 404 error', async () => {
      const error = { status: 404, message: 'Not found' };
      apiService.getById.mockReturnValue(throwError(() => error));

      await expect(
        new Promise((_, reject) => {
          service.getPostById(999).subscribe({
            error: (err) => reject(err),
          });
        }),
      ).rejects.toMatchObject({ status: 404 });
    });
  });

  describe('createPost', () => {
    it('should create new post', async () => {
      const newPost: CreatePostDTO = {
        title: 'New Post',
        content: 'Content',
        read_permission: 'public',
        write_permission: 'author',
      };
      const createdPost: Post = {
        ...newPost,
        id: 3,
        excerpt: 'Content',
        author: mockUsers[0],
        likes_count: 0,
        comments_count: 0,
        created_at: '2024-01-03T00:00:00Z',
        updated_at: '2024-01-03T00:00:00Z',
      };
      apiService.post.mockReturnValue(of(createdPost));

      const post = await new Promise<Post>((resolve) => {
        service.createPost(newPost).subscribe((data) => {
          resolve(data);
        });
      });

      expect(post.id).toBe(3);
      expect(apiService.post).toHaveBeenCalledWith('/posts/', newPost);
    });

    it('should handle validation errors', async () => {
      const invalidPost: CreatePostDTO = {
        title: '',
        content: '',
        read_permission: 'public',
        write_permission: 'author',
      };
      const error = { status: 400, message: 'Validation error' };
      apiService.post.mockReturnValue(throwError(() => error));

      await expect(
        new Promise((_, reject) => {
          service.createPost(invalidPost).subscribe({
            error: (err) => reject(err),
          });
        }),
      ).rejects.toMatchObject({ status: 400 });
    });
  });

  describe('updatePost', () => {
    it('should update existing post', async () => {
      const updates: UpdatePostDTO = { title: 'Updated Title' };
      const updatedPost = { ...mockPosts[0], ...updates };
      apiService.put.mockReturnValue(of(updatedPost));

      const post = await new Promise<Post>((resolve) => {
        service.updatePost(1, updates).subscribe((data) => {
          resolve(data);
        });
      });

      expect(post.title).toBe('Updated Title');
      expect(apiService.put).toHaveBeenCalledWith('/posts/1/', updates);
    });

    it('should handle unauthorized update', async () => {
      const updates: UpdatePostDTO = { title: 'Hacked' };
      const error = { status: 403, message: 'Forbidden' };
      apiService.put.mockReturnValue(throwError(() => error));

      await expect(
        new Promise((_, reject) => {
          service.updatePost(1, updates).subscribe({
            error: (err) => reject(err),
          });
        }),
      ).rejects.toMatchObject({ status: 403 });
    });
  });

  describe('deletePost', () => {
    it('should delete post', async () => {
      apiService.delete.mockReturnValue(of(undefined));

      await new Promise<void>((resolve) => {
        service.deletePost(1).subscribe(() => {
          expect(apiService.delete).toHaveBeenCalledWith('/posts/1/');
          resolve();
        });
      });
    });

    it('should handle delete error', async () => {
      const error = { status: 403, message: 'Cannot delete' };
      apiService.delete.mockReturnValue(throwError(() => error));

      await expect(
        new Promise((_, reject) => {
          service.deletePost(1).subscribe({
            error: (err) => reject(err),
          });
        }),
      ).rejects.toMatchObject({ status: 403 });
    });
  });

  describe('searchPosts', () => {
    it('should call getPosts with search query', async () => {
      apiService.get.mockReturnValue(of(mockPostListResponse));

      await new Promise<void>((resolve) => {
        service.searchPosts('typescript').subscribe(() => {
          const params = apiService.get.mock.calls[0][1] as HttpParams;
          expect(params.get('search')).toBe('typescript');
          expect(params.get('page')).toBe('1');
          expect(params.get('page_size')).toBe('10');
          resolve();
        });
      });
    });

    it('should return empty results when no matches', async () => {
      const emptyResponse = createMockPostListResponse([], 0);
      apiService.get.mockReturnValue(of(emptyResponse));

      const response = await new Promise<PostListResponse>((resolve) => {
        service.searchPosts('nonexistent').subscribe((data) => {
          resolve(data);
        });
      });

      expect(response.results).toEqual([]);
      expect(response.count).toBe(0);
    });
  });
});
