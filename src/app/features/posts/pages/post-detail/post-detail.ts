import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Post, Comment, User } from '../../../../core/models';
import { Posts } from '../../services/posts';
import { CommentsService } from '../../../comments/services/comments';
import { LikeService } from '../../../likes/services/likes';
import { Auth } from '../../../../core/services';
import { CommentForm } from '../../../comments/components/comment-form/comment-form';
import { Notification } from '../../../../core/services/notification';

@Component({
  selector: 'app-post-detail',
  standalone: false,
  templateUrl: './post-detail.html',
  styleUrl: './post-detail.scss',
})
export class PostDetail implements OnInit, OnDestroy {
  post$ = new BehaviorSubject<Post | null>(null);
  comments$ = new BehaviorSubject<Comment[] | null>(null);
  isLoadingPost$ = new BehaviorSubject<boolean>(true);
  isLoadingComments$ = new BehaviorSubject<boolean>(false);
  isSubmittingComment$ = new BehaviorSubject<boolean>(false);
  currentPage$ = new BehaviorSubject<number>(1);
  totalPages$ = new BehaviorSubject<number>(1);
  totalComments$ = new BehaviorSubject<number>(0);
  error$ = new BehaviorSubject<string | null>(null);
  currentUser$: Observable<User | null>;

  private destroy$ = new Subject<void>();
  private postId: number = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private postsService: Posts,
    private commentsService: CommentsService,
    private likeService: LikeService,
    public authService: Auth,
    private notification: Notification,
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  @ViewChild(CommentForm) commentForm!: CommentForm;

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = +params['id'];
      if (id) {
        this.postId = id;
        this.loadPost(id);
        this.loadComments(id, 1);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onEdit(postId: number): void {
    this.router.navigate(['/posts', postId, 'edit']);
  }

  canEditPost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    if (post.author.id === currentUser.id || currentUser.is_staff) return true;

    if (post.write_permission === 'team' && post.author.team?.id === currentUser.team?.id)
      return true;

    return false;
  }

  canDeletePost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    if (post.author.id === currentUser.id || currentUser.is_staff) return true;

    if (post.write_permission === 'team' && post.author.team?.id === currentUser.team?.id)
      return true;

    return false;
  }

  onDelete(postId: number): void {
    this.notification
      .confirm('Are you sure you want to delete this post?', 'This action cannot be undone.')
      .subscribe((confirmed) => {
        if (confirmed) {
          this.postsService
            .deletePost(postId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.router.navigate(['/posts']);
              },
              error: (err) => {
                this.error$.next('Error deleting post. Please try again.');
                console.error('Error deleting post:', err);
              },
            });
        }
      });
  }

  loadPost(id: number): void {
    this.isLoadingPost$.next(true);
    this.error$.next(null);
    setTimeout(() => {
      this.postsService
        .getPostById(id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (post) => {
            this.post$.next(post);

            this.isLoadingPost$.next(false);
          },
          error: (error) => {
            console.error('Error loading post:', error);
            this.error$.next('Post not found');
            this.isLoadingPost$.next(false);
          },
        });
    }, 250);
  }

  loadComments(postId: number, page: number): void {
    this.isLoadingComments$.next(true);

    this.commentsService
      .getComments(postId, page)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.comments$.next(response.results);
          this.currentPage$.next(response.current_page);
          this.totalPages$.next(response.total_pages);
          this.totalComments$.next(response.comments_count);
          this.isLoadingComments$.next(false);
        },
        error: (error) => {
          console.error('Error loading comments:', error);
          this.isLoadingComments$.next(false);
        },
      });
  }

  private scrollToBottom(): void {
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: 'smooth',
    });
  }

  onLikeToggle(): void {
    const post = this.post$.value;
    if (!post) return;

    this.likeService
      .toggleLike(post.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          const currentPost = this.post$.value;
          if (currentPost) {
            this.post$.next({
              ...currentPost,
              is_liked: !currentPost.is_liked,
              likes_count: currentPost.is_liked
                ? currentPost.likes_count - 1
                : currentPost.likes_count + 1,
            });
          }
        },
        error: (error) => {
          this.notification.show(`${error}`, 'error');
        },
      });
  }

  onCommentSubmit(content: string): void {
    if (!this.postId || !content.trim()) return;

    this.isSubmittingComment$.next(true);

    this.commentsService
      .createComment({ post: this.postId, content: content.trim() })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (newComment: Comment) => {
          this.isSubmittingComment$.next(false);

          const currentTotal = this.totalComments$.value;
          const newTotal = currentTotal + 1;
          const pageSize = 5;
          const lastPage = Math.ceil(newTotal / pageSize) || 1;

          this.totalComments$.next(newTotal);
          this.totalPages$.next(lastPage);

          if (this.currentPage$.value === lastPage) {
            const currentComments = this.comments$.value || [];
            if (currentComments.length >= pageSize) {
              this.loadComments(this.postId, lastPage);
            } else {
              this.comments$.next([...currentComments, newComment]);
            }
          } else {
            this.loadComments(this.postId, lastPage);
          }

          const currentPost = this.post$.value;
          if (currentPost) {
            this.post$.next({
              ...currentPost,
              comments_count: currentPost.comments_count + 1,
            });
          }

          this.totalComments$.next(this.totalComments$.value + 1);

          if (this.commentForm) {
            this.commentForm.resetForm();
          }
        },
        error: (error) => {
          console.error('Error creating comment:', error);
          this.isSubmittingComment$.next(false);
        },
      });
  }

  onPageChange(page: number): void {
    if (this.postId) {
      this.loadComments(this.postId, page);
    }
    const commentSection = document.getElementById('comments-start');
    commentSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  goBack(): void {
    this.router.navigate(['/posts']);
  }
}
