import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CreatePostDTO, PermissionLevel, WritePermission } from '../../../../core/models';
import { DynamicForm } from '../../../../shared/components/dynamic-form/dynamic-form';
import { postForm } from '../../../../shared/components/dynamic-form/form.config';
import { Router } from '@angular/router';
import { Notification } from '../../../../core/services/notification';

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

  @Output() cancel = new EventEmitter<void>();
  @Output() formSubmit = new EventEmitter<CreatePostDTO>();
  @Output() formReset = new EventEmitter<void>();

  @ViewChild(DynamicForm) dynamicForm!: DynamicForm;

  postFormFields = postForm;
  submitButtonText = 'Publish';

  constructor(
    private router: Router,
    private notification: Notification,
  ) {}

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
    this.notification
      .confirm('Reset Form', 'Are you sure you want to reset the form? All changes will be lost.')
      .subscribe((confirmed) => {
        if (confirmed) {
          this.dynamicForm.resetForm();
        }
      });
  }
  onCancelEdit(): void {
    this.notification
      .confirm('Cancel Edit', 'Are you sure you want to cancel? All changes will be lost.')
      .subscribe((confirmed) => {
        if (confirmed) {
          this.cancel.emit();
        }
      });
  }
}
