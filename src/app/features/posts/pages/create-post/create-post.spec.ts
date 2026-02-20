import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreatePost } from './create-post';
import { Posts } from '../../services/posts';
import { Auth } from '../../../../core/services/auth';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { CreatePostDTO } from '../../../../core/models';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { mockUsers, createMockPost } from '../../../../testing/fixtures';
import { MatIconModule } from '@angular/material/icon';

// Mock del PostForm
@Component({
  selector: 'app-post-form',
  template: '<div class="mock-post-form"></div>',
  standalone: false,
})
class MockPostForm {
  @Input() initialData: any = null;
  @Input() isAuthenticated: boolean = false;
  @Input() isSubmitting: boolean = false;
  @Output() formSubmit = new EventEmitter<CreatePostDTO>();

  resetForm = vi.fn();
}

describe('CreatePost', () => {
  let component: CreatePost;
  let fixture: ComponentFixture<CreatePost>;
  let postsService: Posts;
  let router: Router;
  let snackBar: MatSnackBar;

  const mockPostDTO: CreatePostDTO = {
    title: 'Test Post',
    content: 'Test Content',
    read_permission: 'public',
    write_permission: 'author',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreatePost, MockPostForm],
      imports: [HttpClientTestingModule, MatSnackBarModule, NoopAnimationsModule, MatIconModule],
      providers: [Posts, Auth],
    }).compileComponents();

    fixture = TestBed.createComponent(CreatePost);
    component = fixture.componentInstance;
    postsService = TestBed.inject(Posts);
    router = TestBed.inject(Router);
    snackBar = TestBed.inject(MatSnackBar);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Inicialización', () => {
    it('should have isSubmitting$ as BehaviorSubject with false', () => {
      let isSubmitting: boolean = true;
      component.isSubmitting$.subscribe((value) => {
        isSubmitting = value;
      });
      expect(isSubmitting).toBe(false);
    });

    it('should have currentUser$ observable from authService', () => {
      expect(component.currentUser$).toBeDefined();
    });
  });

  describe('onSubmit', () => {
    it('should call postsService.createPost with correct data', () => {
      const createdPost = createMockPost({ ...mockPostDTO, author: mockUsers[0] });
      const createPostSpy = vi.spyOn(postsService, 'createPost').mockReturnValue(of(createdPost));
      vi.spyOn(router, 'navigate');

      component.onSubmit(mockPostDTO);

      expect(createPostSpy).toHaveBeenCalledWith(mockPostDTO);
    });

    it('should set isSubmitting$ to true during submission', () => {
      const createdPost = createMockPost();
      vi.spyOn(postsService, 'createPost').mockReturnValue(of(createdPost));

      const values: boolean[] = [];
      const subscription = component.isSubmitting$.subscribe((v) => values.push(v));

      component.onSubmit(mockPostDTO);

      expect(values).toContain(true);
      subscription.unsubscribe();
    });

    it('should navigate to /posts on successful creation', () => {
      const createdPost = createMockPost();
      vi.spyOn(postsService, 'createPost').mockReturnValue(of(createdPost));
      const routerSpy = vi.spyOn(router, 'navigate');

      component.onSubmit(mockPostDTO);

      expect(routerSpy).toHaveBeenCalledWith(['/posts']);
    });

    it('should show success snackbar on successful creation', () => {
      const createdPost = createMockPost();
      vi.spyOn(postsService, 'createPost').mockReturnValue(of(createdPost));
      const snackBarSpy = vi.spyOn(snackBar, 'open');

      component.onSubmit(mockPostDTO);

      expect(snackBarSpy).toHaveBeenCalledWith('Post created successfully!', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
      });
    });

    it('should set isSubmitting$ to false after successful creation', () => {
      const createdPost = createMockPost();
      vi.spyOn(postsService, 'createPost').mockReturnValue(of(createdPost));

      component.onSubmit(mockPostDTO);

      let isSubmitting: boolean = true;
      component.isSubmitting$.subscribe((v) => {
        isSubmitting = v;
      });
      expect(isSubmitting).toBe(false);
    });

    it('should set isSubmitting$ to false on error', () => {
      vi.spyOn(postsService, 'createPost').mockReturnValue(throwError(() => ({ error: { message: 'Server error' } })));

      component.onSubmit(mockPostDTO);

      let isSubmitting: boolean = true;
      component.isSubmitting$.subscribe((v) => {
        isSubmitting = v;
      });
      expect(isSubmitting).toBe(false);
    });

    it('should show error snackbar with error message on failure', () => {
      vi.spyOn(postsService, 'createPost').mockReturnValue(throwError(() => ({ error: { message: 'Custom error message' } })));
      const snackBarSpy = vi.spyOn(snackBar, 'open');

      component.onSubmit(mockPostDTO);

      expect(snackBarSpy).toHaveBeenCalledWith(
        'Custom error message',
        'Close',
        expect.objectContaining({
          duration: 5000,
        })
      );
    });

    it('should show default error message when no error message provided', () => {
      vi.spyOn(postsService, 'createPost').mockReturnValue(throwError(() => ({ error: {} })));
      const snackBarSpy = vi.spyOn(snackBar, 'open');

      component.onSubmit(mockPostDTO);

      expect(snackBarSpy).toHaveBeenCalledWith(
        'Failed to create post. Please try again.',
        'Close',
        expect.objectContaining({
          duration: 5000,
        })
      );
    });

    it('should not navigate on error', () => {
      vi.spyOn(postsService, 'createPost').mockReturnValue(throwError(() => ({ error: {} })));
      const routerSpy = vi.spyOn(router, 'navigate');

      component.onSubmit(mockPostDTO);

      expect(routerSpy).not.toHaveBeenCalled();
    });
  });

  describe('goBack', () => {
    it('should navigate to /posts', () => {
      const routerSpy = vi.spyOn(router, 'navigate');

      component.goBack();

      expect(routerSpy).toHaveBeenCalledWith(['/posts']);
    });
  });

  describe('onReset', () => {
    it('should call resetForm on postForm', () => {
      const mockPostForm = {
        resetForm: vi.fn(),
      };
      component.postForm = mockPostForm as any;

      component.onReset();

      expect(mockPostForm.resetForm).toHaveBeenCalled();
    });
  });
});
