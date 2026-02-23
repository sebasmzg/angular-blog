import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, viewChild } from '@angular/core';
import { FieldConfig } from '../../../../shared/models';
import { commentForm } from '../../../../shared/components/dynamic-form/form.config';
import { DynamicForm } from '../../../../shared/components/dynamic-form/dynamic-form';
import { Observable } from 'rxjs';
import { User } from '../../../../core/models';
import { Auth } from '../../../../core/services';

@Component({
  selector: 'app-comment-form',
  standalone: false,
  templateUrl: './comment-form.html',
  styleUrl: './comment-form.scss',
})
export class CommentForm implements OnChanges{
  @Input() postId!: number;
  @Input() isAuthenticated: boolean = false;
  @Input() isSubmitting: boolean = false;
  currentUser$: Observable<User | null>;

  @Output() commentSubmitted = new EventEmitter<string>();

  @ViewChild(DynamicForm) dynamicForm!: DynamicForm;

  commentFormFields = commentForm;

  constructor(
    private authService: Auth,
  ) {
    this.currentUser$ = new Observable<User | null>();
  }

  get currentUser(): User | null {
    return this.authService.getCurrentUser();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isSubmitting'] && !changes['isSubmitting'].currentValue && changes['isSubmitting'].previousValue) {
      this.resetForm();
    }
  }

  onCommentSubmit(formValue: any): void {
    const content = formValue.content?.trim();
    if (content) {
      this.commentSubmitted.emit(content);
    }
  }

  resetForm(): void {
    this.dynamicForm.resetForm();
  }
}
