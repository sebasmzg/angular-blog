import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, viewChild } from '@angular/core';
import { FieldConfig } from '../../../../shared/models';
import { commentForm } from '../../../../shared/components/dynamic-form/form.config';
import { DynamicForm } from '../../../../shared/components/dynamic-form/dynamic-form';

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
  @Input() userEmail: string = '';

  @Output() commentSubmitted = new EventEmitter<string>();

  @ViewChild(DynamicForm) dynamicForm!: DynamicForm;

  commentFormFields = commentForm;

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
