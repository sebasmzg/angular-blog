import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { CreatePostDTO } from '../../../../core/models';
import { DynamicForm } from '../../../../shared/components/dynamic-form/dynamic-form';
import { postForm } from '../../../../shared/components/dynamic-form/form.config';
import { Notification } from '../../../../core/services/notification';
import { Location } from '@angular/common';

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
    private notification: Notification,
    private location: Location
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && this.initialData) {
      this.submitButtonText = 'Update Post';
    } else {
      this.submitButtonText = 'Publish';
    }
  }

  onSubmit(formValue: any): void {
    const rawContent = formValue.content || '';
    const strippedContent = rawContent.replace(/<[^>]*>/g, '').trim();

    if (formValue.title?.trim() && strippedContent.length > 0) {
      const post: CreatePostDTO = {
        title: formValue.title.trim(),
        content: rawContent, // Aquí sí enviamos el HTML
        read_permission: formValue.read_permission,
        write_permission: formValue.write_permission,
      };
      this.formSubmit.emit(post);
    } else {
      this.dynamicForm.form.markAllAsTouched();
      // Opcional: mostrar un aviso rápido
      // this.notification.show('Please fill in all required fields', 'error');
    }
  }

  resetForm(): void {
    this.notification
      .confirm('Reset Form', 'Are you sure you want to reset the form? All changes will be lost.')
      .subscribe((confirmed) => {
        if (confirmed) {
          this.dynamicForm.resetForm();
          // this.router.navigate(['/posts']);
          this.location.back();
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
