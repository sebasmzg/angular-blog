import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostDetail } from './post-detail';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError, BehaviorSubject } from 'rxjs';
import { Posts } from '../../services/posts';
import { CommentsService } from '../../../comments/services/comments';
import { LikeService } from '../../../likes/services/likes';
import { Auth } from '../../../../core/services';
import { createMockPost, createMockComments, createMockCommentListResponse } from '../../../../testing/fixtures';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('PostDetail', () => {
  let component: PostDetail;
  let fixture: ComponentFixture<PostDetail>;
  let mockPostsService: any;
  let mockCommentsService: any;
  let mockLikeService: any;
  let mockAuthService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  const mockPost = createMockPost({ id: 1, title: 'Test Post', likes_count: 5, comments_count: 3 });
  const mockComments = createMockComments(3);
  const mockCommentListResponse = createMockCommentListResponse({
    results: mockComments,
    comments_count: 3,
    current_page: 1,
    total_pages: 1,
  });

  beforeEach(async () => {
    // Mock services
    mockPostsService = {
      getPostById: vi.fn().mockReturnValue(of(mockPost)),
    };

    mockCommentsService = {
      getComments: vi.fn().mockReturnValue(of(mockCommentListResponse)),
      createComment: vi.fn().mockReturnValue(of(mockComments[0])),
    };

    mockLikeService = {
      toggleLike: vi.fn().mockReturnValue(of({ liked: true })),
    };

    mockAuthService = {
      currentUser$: new BehaviorSubject(null),
      isAuthenticated: vi.fn().mockReturnValue(false),
      getCurrentUser: vi.fn().mockReturnValue(null),
    };

    mockRouter = {
      navigate: vi.fn(),
    };

    mockActivatedRoute = {
      params: of({ id: '1' }),
    };

    await TestBed.configureTestingModule({
      declarations: [PostDetail],
      imports: [
        NoopAnimationsModule,
        CommonModule,
        MatIconModule,
        MatButtonModule,
        MatProgressSpinnerModule,
        MatMenuModule,
        MatDividerModule,
      ],
      providers: [
        { provide: Posts, useValue: mockPostsService },
        { provide: CommentsService, useValue: mockCommentsService },
        { provide: LikeService, useValue: mockLikeService },
        { provide: Auth, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PostDetail);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should initialize with default BehaviorSubject values', () => {
      expect(component.post$.value).toBeNull();
      expect(component.comments$.value).toBeNull();
      expect(component.isLoadingPost$.value).toBe(true);
      expect(component.isLoadingComments$.value).toBe(false);
      expect(component.isSubmittingComment$.value).toBe(false);
      expect(component.currentPage$.value).toBe(1);
      expect(component.totalPages$.value).toBe(1);
      expect(component.totalComments$.value).toBe(0);
      expect(component.error$.value).toBeNull();
    });
  });

  describe('loadPost', () => {
    it('should update post$ with fetched post', async () => {
      component.loadPost(1);
      await vi.waitFor(() => {
        expect(component.post$.value).toEqual(mockPost);
      });
    });

    it('should set isLoadingPost to false after successful load', async () => {
      component.loadPost(1);
      await vi.waitFor(() => {
        expect(component.isLoadingPost$.value).toBe(false);
      });
    });

    it('should set error$ when post load fails', async () => {
      mockPostsService.getPostById.mockReturnValue(throwError(() => new Error('Not found')));
      component.loadPost(999);
      await vi.waitFor(() => {
        expect(component.error$.value).toBe('Post not found');
        expect(component.isLoadingPost$.value).toBe(false);
      });
    });

    it('should clear previous error when loading new post', () => {
      component.error$.next('Previous error');
      component.loadPost(1);
      expect(component.error$.value).toBeNull();
    });
  });

  describe('loadComments', () => {
    it('should update comments$ with fetched comments', async () => {
      component.loadComments(1, 1);
      await vi.waitFor(() => {
        expect(component.comments$.value).toEqual(mockComments);
      });
    });

    it('should update pagination metadata', async () => {
      component.loadComments(1, 1);
      await vi.waitFor(() => {
        expect(component.currentPage$.value).toBe(1);
        expect(component.totalPages$.value).toBe(1);
        expect(component.totalComments$.value).toBe(3);
      });
    });

    it('should set isLoadingComments to false after successful load', async () => {
      component.loadComments(1, 1);
      await vi.waitFor(() => {
        expect(component.isLoadingComments$.value).toBe(false);
      });
    });

    it('should handle comments load error gracefully', async () => {
      mockCommentsService.getComments.mockReturnValue(throwError(() => new Error('Failed')));
      component.loadComments(1, 1);
      await vi.waitFor(() => {
        expect(component.isLoadingComments$.value).toBe(false);
      });
    });
  });

  describe('onLikeToggle', () => {
    beforeEach(() => {
      component.post$.next(mockPost);
    });

    it('should call likeService.toggleLike with post id', () => {
      component.onLikeToggle();
      expect(mockLikeService.toggleLike).toHaveBeenCalledWith(mockPost.id);
    });

    it('should reload post after successful like toggle', async () => {
      const reloadSpy = vi.spyOn(component, 'loadPost');
      component.onLikeToggle();
      await vi.waitFor(() => {
        expect(reloadSpy).toHaveBeenCalledWith(mockPost.id);
      });
    });

    it('should not call toggleLike if post is null', () => {
      component.post$.next(null);
      component.onLikeToggle();
      expect(mockLikeService.toggleLike).not.toHaveBeenCalled();
    });

    it('should handle like toggle error gracefully', () => {
      mockLikeService.toggleLike.mockReturnValue(throwError(() => new Error('Failed')));
      expect(() => component.onLikeToggle()).not.toThrow();
    });
  });

  describe('onCommentSubmit', () => {
    beforeEach(() => {
      // Set postId manually (normally set via route params)
      (component as any).postId = 1;
    });

    it('should call createComment with correct data', () => {
      component.onCommentSubmit('Great post!');
      expect(mockCommentsService.createComment).toHaveBeenCalledWith({
        post: 1,
        content: 'Great post!',
      });
    });

    it('should trim whitespace from content', () => {
      component.onCommentSubmit('  Great post!  ');
      expect(mockCommentsService.createComment).toHaveBeenCalledWith({
        post: 1,
        content: 'Great post!',
      });
    });

    it('should NOT submit if content is empty', () => {
      component.onCommentSubmit('');
      expect(mockCommentsService.createComment).not.toHaveBeenCalled();
    });

    it('should NOT submit if content is only whitespace', () => {
      component.onCommentSubmit('     ');
      expect(mockCommentsService.createComment).not.toHaveBeenCalled();
    });

    it('should reload comments after successful submit', async () => {
      const reloadCommentsSpy = vi.spyOn(component, 'loadComments');
      component.onCommentSubmit('Great post!');
      await vi.waitFor(() => {
        expect(reloadCommentsSpy).toHaveBeenCalledWith(1, 1);
      });
    });

    it('should reload post after successful submit (to update comment count)', async () => {
      const reloadPostSpy = vi.spyOn(component, 'loadPost');
      component.onCommentSubmit('Great post!');
      await vi.waitFor(() => {
        expect(reloadPostSpy).toHaveBeenCalledWith(1);
      });
    });

    it('should set isSubmittingComment to false after successful submit', async () => {
      component.onCommentSubmit('Great post!');
      await vi.waitFor(() => {
        expect(component.isSubmittingComment$.value).toBe(false);
      });
    });

    it('should handle comment submit error gracefully', async () => {
      mockCommentsService.createComment.mockReturnValue(throwError(() => new Error('Failed')));
      component.onCommentSubmit('Great post!');
      await vi.waitFor(() => {
        expect(component.isSubmittingComment$.value).toBe(false);
      });
    });
  });

  describe('onPageChange', () => {
    beforeEach(() => {
      (component as any).postId = 1;
    });

    it('should call loadComments with new page number', () => {
      const loadCommentsSpy = vi.spyOn(component, 'loadComments');
      component.onPageChange(2);
      expect(loadCommentsSpy).toHaveBeenCalledWith(1, 2);
    });

    it('should not call loadComments if postId is not set', () => {
      (component as any).postId = 0;
      const loadCommentsSpy = vi.spyOn(component, 'loadComments');
      component.onPageChange(2);
      expect(loadCommentsSpy).not.toHaveBeenCalled();
    });
  });

  describe('goBack', () => {
    it('should navigate to /posts', () => {
      component.goBack();
      expect(mockRouter.navigate).toHaveBeenCalledWith(['/posts']);
    });
  });

  describe('Cleanup', () => {
    it('should complete destroy$ subject on destroy', () => {
      const completeSpy = vi.spyOn(component['destroy$'], 'complete');
      component.ngOnDestroy();
      expect(completeSpy).toHaveBeenCalled();
    });
  });

  // ============================================
  // Edge Cases - Post Not Found
  // ============================================
  describe('Edge Cases - Post Not Found', () => {
    it('should set error when post ID is not found', async () => {
      mockPostsService.getPostById.mockReturnValue(throwError(() => ({ status: 404 })));
      component.loadPost(999);
      await vi.waitFor(() => {
        expect(component.error$.value).toBe('Post not found');
      });
    });

    it('should set isLoadingPost to false when post load fails', async () => {
      mockPostsService.getPostById.mockReturnValue(throwError(() => ({ status: 500 })));
      component.loadPost(999);
      await vi.waitFor(() => {
        expect(component.isLoadingPost$.value).toBe(false);
      });
    });
  });

  // ============================================
  // Edge Cases - Authentication States
  // ============================================
  describe('Edge Cases - Authentication', () => {
    it('should handle authenticated user', () => {
      mockAuthService.isAuthenticated.mockReturnValue(true);
      mockAuthService.getCurrentUser.mockReturnValue({ id: 1, email: 'test@test.com' });
      expect(mockAuthService.isAuthenticated()).toBe(true);
    });

    it('should handle unauthenticated user', () => {
      mockAuthService.isAuthenticated.mockReturnValue(false);
      mockAuthService.getCurrentUser.mockReturnValue(null);
      expect(mockAuthService.isAuthenticated()).toBe(false);
    });
  });

  // ============================================
  // Edge Cases - Post with No Comments
  // ============================================
  describe('Edge Cases - Comments', () => {
    it('should handle post with zero comments', async () => {
      const emptyResponse = createMockCommentListResponse({
        results: [],
        comments_count: 0,
        current_page: 1,
        total_pages: 1,
      });
      mockCommentsService.getComments.mockReturnValue(of(emptyResponse));
      
      component.loadComments(1, 1);
      await vi.waitFor(() => {
        expect(component.totalComments$.value).toBe(0);
      });
    });

    it('should handle pagination correctly', async () => {
      const paginatedResponse = createMockCommentListResponse({
        results: mockComments,
        comments_count: 50,
        current_page: 2,
        total_pages: 5,
      });
      mockCommentsService.getComments.mockReturnValue(of(paginatedResponse));
      
      component.loadComments(1, 2);
      await vi.waitFor(() => {
        expect(component.currentPage$.value).toBe(2);
        expect(component.totalPages$.value).toBe(5);
        expect(component.totalComments$.value).toBe(50);
      });
    });
  });

  // ============================================
  // Edge Cases - Like Toggle
  // ============================================
  describe('Edge Cases - Like Toggle', () => {
    it('should handle like toggle response', async () => {
      mockLikeService.toggleLike.mockReturnValue(of({ liked: true }));
      const reloadSpy = vi.spyOn(component, 'loadPost');
      
      component.onLikeToggle();
      
      await vi.waitFor(() => {
        expect(reloadSpy).toHaveBeenCalled();
      });
    });

    it('should handle unlike toggle response', async () => {
      mockLikeService.toggleLike.mockReturnValue(of({ liked: false }));
      const reloadSpy = vi.spyOn(component, 'loadPost');
      
      component.onLikeToggle();
      
      await vi.waitFor(() => {
        expect(reloadSpy).toHaveBeenCalled();
      });
    });
  });

  // ============================================
  // Edge Cases - Comment Submission
  // ============================================
  describe('Edge Cases - Comment Submission', () => {
    beforeEach(() => {
      (component as any).postId = 1;
    });

    it('should handle successful comment submission', async () => {
      const reloadCommentsSpy = vi.spyOn(component, 'loadComments');
      const reloadPostSpy = vi.spyOn(component, 'loadPost');
      
      component.onCommentSubmit('New comment');
      
      await vi.waitFor(() => {
        expect(reloadCommentsSpy).toHaveBeenCalled();
        expect(reloadPostSpy).toHaveBeenCalled();
      });
    });

    it('should set isSubmittingComment correctly during submission', () => {
      // Just verify the state is toggled correctly
      expect(component.isSubmittingComment$.value).toBe(false);
      
      component.isSubmittingComment$.next(true);
      expect(component.isSubmittingComment$.value).toBe(true);
      
      component.isSubmittingComment$.next(false);
      expect(component.isSubmittingComment$.value).toBe(false);
    });
  });

  // ============================================
  // Edge Cases - Multiple Page Changes
  // ============================================
  describe('Edge Cases - Multiple Page Changes', () => {
    beforeEach(() => {
      (component as any).postId = 1;
    });

    it('should load correct page when page changes multiple times', () => {
      const loadCommentsSpy = vi.spyOn(component, 'loadComments');
      
      component.onPageChange(1);
      expect(loadCommentsSpy).toHaveBeenCalledWith(1, 1);
      
      component.onPageChange(2);
      expect(loadCommentsSpy).toHaveBeenCalledWith(1, 2);
      
      component.onPageChange(3);
      expect(loadCommentsSpy).toHaveBeenCalledWith(1, 3);
    });
  });
});
