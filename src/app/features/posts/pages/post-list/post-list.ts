import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import {
  BehaviorSubject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  of,
  Subject,
  takeUntil,
  tap,
} from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

import { Router } from '@angular/router';
import { Post, PostListResponse } from '../../../../core/models';
import { Posts } from '../../services/posts';
import { Auth } from '../../../../core/services';

@Component({
  selector: 'app-post-list',
  standalone: false,
  templateUrl: './post-list.html',
  styleUrl: './post-list.scss',
})
export class PostList implements OnInit, OnDestroy {
  posts$ = new BehaviorSubject<Post[]>([]);
  loading$ = new BehaviorSubject<boolean>(false);
  currentPage$ = new BehaviorSubject<number>(1);
  totalPosts$ = new BehaviorSubject<number>(0);
  pageSize = 10;
  error$ = new BehaviorSubject<string | null>(null);

  searchControl = new FormControl('');
  private destroy$ = new Subject<void>();

  constructor(
    private cdr: ChangeDetectorRef,

    private postsService: Posts,
    private authService: Auth,
    private router: Router,

    private snackBar: MatSnackBar,
  ) {}

  ngOnInit(): void {
    this.setupSearch();
    this.loadPosts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((query) => {
        this.currentPage$.next(1);
        this.loadPosts(query || undefined);
      });
  }

  loadPosts(search?: string): void {
    this.loading$.next(true);
    this.error$.next(null);

    this.postsService.getPosts(this.currentPage$.value, this.pageSize, search).pipe(
      takeUntil(this.destroy$))
      .subscribe({
        next: (response: PostListResponse)=>{
          this.posts$.next(response.results);
          this.totalPosts$.next(response.count);
          this.loading$.next(false);
        },
        error: (err) => {
          this.error$.next('Error loading posts. Please try again.');
          this.loading$.next(false);
          console.error('Error loading posts:', err);
        }
      })
  }

  onPageChange(page: number): void {
    this.currentPage$.next(page);
    this.loadPosts(this.searchControl.value || undefined);
  }

  onLike(postId: number): void {
    if (!this.authService.isAuthenticated()) {
      this.snackBar
        .open('You must be logged in to like posts.', 'Close', {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
        })
        .onAction()
        .subscribe(() => {
          this.router.navigate(['/auth/login/']);
        });
      return;
    }
    console.log('Like post:', postId);
  }

  onComment(postId: number): void {
    this.router.navigate(['/posts', postId]);
  }

  onEdit(postId: number): void {
    this.router.navigate(['/posts', postId, 'edit']);
  }

  onDelete(postId: number): void {
    if (confirm('¿Are you sure you want to delete this post?')) {
      this.postsService
        .deletePost(postId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadPosts(this.searchControl.value || undefined);
          },
          error: (err) => {
            this.error$.next('Error deleting post. Please try again.');
            console.error('Error deleting post:', err);
          },
        });
    }
  }

  canEditPost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    return post.author.id === currentUser.id || currentUser.is_staff;
  }

  canDeletePost(post: Post): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;

    return post.author.id === currentUser.id || currentUser.is_staff;
  }

  get totalPages(): number {
    return Math.ceil(this.totalPosts$.getValue() / this.pageSize);
  }

  get pages(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }
}
