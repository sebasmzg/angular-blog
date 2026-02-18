import { Component, EventEmitter, Input, Output, ViewChild, viewChild } from '@angular/core';
import { FieldConfig } from '../../../../shared/models';
import { commentForm } from '../../../../shared/components/dynamic-form/form.config';
import { DynamicForm } from '../../../../shared/components/dynamic-form/dynamic-form';

@Component({
  selector: 'app-comment-form',
  standalone: false,
  templateUrl: './comment-form.html',
  styleUrl: './comment-form.scss',
})
export class CommentForm {
  @Input() postId!: number;
  @Input() isAuthenticated: boolean = false;
  @Input() isSubmitting: boolean = false;

  @Output() commentSubmitted = new EventEmitter<string>();

  @ViewChild(DynamicForm) dynamicForm!: DynamicForm;

  commentFormFields = commentForm;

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
