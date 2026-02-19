import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { CreatePostDTO, PermissionLevel, WritePermission } from '../../../../core/models';
import { DynamicForm } from '../../../../shared/components/dynamic-form/dynamic-form';
import { postForm } from '../../../../shared/components/dynamic-form/form.config';

@Component({
  selector: 'app-post-form',
  standalone: false,
  templateUrl: './post-form.html',
  styleUrl: './post-form.scss',
})
export class PostForm implements OnChanges {
  @Input() initialData: CreatePostDTO | null = null;
  @Input() isAuthenticated: boolean = false;
  @Input() isSubmitting: boolean = false;

  @Output() formSubmit = new EventEmitter<CreatePostDTO>();

  @ViewChild(DynamicForm) dynamicForm!: DynamicForm;

  postFormFields = postForm;
  submitButtonText = 'Publish';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      this.submitButtonText = 'Update Post';
    } else {
      this.submitButtonText = 'Publish';
    }
  }

  onSubmit(formValue: any): void {
    const post: CreatePostDTO = {
      title: formValue.title?.trim() || '',
      content: formValue.content?.trim() || '',
      read_permission: formValue.read_permission as PermissionLevel,
      write_permission: formValue.write_permission as WritePermission,
    };

    if (post.title && post.content) {
      this.formSubmit.emit(post);
    }
  }

  resetForm(): void {
    this.dynamicForm.resetForm();
  }
}
