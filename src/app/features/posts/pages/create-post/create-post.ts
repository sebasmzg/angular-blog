import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Posts } from '../../services/posts';
import { Auth } from '../../../../core/services';
import { CreatePostDTO, User } from '../../../../core/models';
import { BehaviorSubject, Observable } from 'rxjs';
import { PostForm } from '../../components/post-form/post-form';
import { Notification } from '../../../../core/services/notification';
import { mapServerErrors } from '../../../../shared/utils/form-errors.util';

@Component({
  selector: 'app-create-post',
  standalone: false,
  templateUrl: './create-post.html',
  styleUrl: './create-post.scss',
})
export class CreatePost {
  isSubmitting$ = new BehaviorSubject<boolean>(false);
  currentUser$: Observable<User | null>;

  @ViewChild(PostForm) postForm!: PostForm;

  constructor(
    private postsService: Posts,
    private router: Router,
    private notification: Notification,
    private authService: Auth
  ) {
    this.currentUser$ = this.authService.currentUser$;
  }

  onSubmit(post: CreatePostDTO): void {

    this.isSubmitting$.next(true);

    this.postsService.createPost(post).subscribe({
      next: (createdPost) => {
        this.isSubmitting$.next(false);
        this.notification.show('Post created successfully!', 'success');
        this.router.navigate(['/posts']);
      },
      error: (error) => {
        this.isSubmitting$.next(false);
        console.error('Error creating post:', error);
        if (error.status === 400 && typeof error.error === 'object') {
          mapServerErrors(error.error, this.postForm.dynamicForm.form);
        }
      },
    });
  }



  goBack(): void {
    this.router.navigate(['/posts']);
  }

  onReset(): void {
    this.postForm.resetForm();
    this.router.navigate(['/posts']);
  }
}
