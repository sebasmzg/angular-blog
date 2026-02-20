import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostForm } from './post-form';
import { CreatePostDTO, PermissionLevel, WritePermission } from '../../../../core/models';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

// Mock del DynamicForm
@Component({
  selector: 'app-dynamic-form',
  template: '<div class="mock-dynamic-form"></div>',
  standalone: false,
})
class MockDynamicForm {
  @Input() fields: any[] = [];
  @Input() initialData: any = null;
  @Input() submitButtonText: string = 'Submit';
  @Input() isSubmitting: boolean = false;
  @Output() formSubmit = new EventEmitter<any>();

  resetForm = vi.fn();
}

describe('PostForm', () => {
  let component: PostForm;
  let fixture: ComponentFixture<PostForm>;

  const mockInitialData: CreatePostDTO = {
    title: 'Existing Post',
    content: 'Existing content',
    read_permission: 'public' as PermissionLevel,
    write_permission: 'author' as WritePermission,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PostForm, MockDynamicForm],
      imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule, NoopAnimationsModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PostForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Inicialización', () => {
    it('should have default values', () => {
      expect(component.initialData).toBeNull();
      expect(component.isAuthenticated).toBe(false);
      expect(component.isSubmitting).toBe(false);
      expect(component.submitButtonText).toBe('Publish');
    });

    it('should have postFormFields defined', () => {
      expect(component.postFormFields).toBeDefined();
      expect(component.postFormFields.length).toBeGreaterThan(0);
    });
  });

  describe('ngOnChanges', () => {
    it('should set submitButtonText to "Update Post" when initialData is provided', () => {
      component.initialData = mockInitialData;
      component.ngOnChanges({
        initialData: {
          currentValue: mockInitialData,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      });

      expect(component.submitButtonText).toBe('Update Post');
    });

    it('should set submitButtonText to "Publish" when initialData is null', () => {
      component.initialData = null;
      component.ngOnChanges({
        initialData: {
          currentValue: null,
          previousValue: mockInitialData,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      expect(component.submitButtonText).toBe('Publish');
    });

    it('should set submitButtonText to "Publish" when initialData changes to null', () => {
      component.initialData = mockInitialData;
      component.ngOnChanges({
        initialData: {
          currentValue: mockInitialData,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      });
      expect(component.submitButtonText).toBe('Update Post');

      component.initialData = null;
      component.ngOnChanges({
        initialData: {
          currentValue: null,
          previousValue: mockInitialData,
          firstChange: false,
          isFirstChange: () => false,
        },
      });
      expect(component.submitButtonText).toBe('Publish');
    });

    it('should reset to "Publish" when other inputs change (no initialData change)', () => {
      // First set initialData to get 'Update Post'
      component.initialData = mockInitialData;
      component.ngOnChanges({
        initialData: {
          currentValue: mockInitialData,
          previousValue: null,
          firstChange: true,
          isFirstChange: () => true,
        },
      });
      expect(component.submitButtonText).toBe('Update Post');

      // When only isSubmitting changes (no initialData in changes), it resets to 'Publish'
      component.ngOnChanges({
        isSubmitting: {
          currentValue: true,
          previousValue: false,
          firstChange: false,
          isFirstChange: () => false,
        },
      });

      // This is the current behavior: if initialData is not in changes, it resets to 'Publish'
      expect(component.submitButtonText).toBe('Publish');
    });
  });

  describe('onSubmit', () => {
    it('should emit formSubmit with trimmed values', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');

      const formValue = {
        title: '  Test Title  ',
        content: '  Test Content  ',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).toHaveBeenCalledWith({
        title: 'Test Title',
        content: 'Test Content',
        read_permission: 'public',
        write_permission: 'author',
      });
    });

    it('should NOT emit when title is empty', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');

      const formValue = {
        title: '   ',
        content: 'Test Content',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should NOT emit when content is empty', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');

      const formValue = {
        title: 'Test Title',
        content: '',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should NOT emit when both title and content are empty', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');

      const formValue = {
        title: '',
        content: '   ',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit with correct permission types', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');

      const formValue = {
        title: 'Test',
        content: 'Content',
        read_permission: 'team' as PermissionLevel,
        write_permission: 'team' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          read_permission: 'team',
          write_permission: 'team',
        })
      );
    });
  });

  describe('resetForm', () => {
    it('should call resetForm on dynamicForm', () => {
      const mockDynamicForm = {
        resetForm: vi.fn(),
      };
      component.dynamicForm = mockDynamicForm as any;

      component.resetForm();

      expect(mockDynamicForm.resetForm).toHaveBeenCalled();
    });
  });

  describe('Output formSubmit', () => {
    it('should be able to subscribe to formSubmit', () => {
      const emittedValue: CreatePostDTO[] = [];

      component.formSubmit.subscribe((value) => {
        emittedValue.push(value);
      });

      const formValue: CreatePostDTO = {
        title: 'New Post',
        content: 'New Content',
        read_permission: 'authenticated' as PermissionLevel,
        write_permission: 'team' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emittedValue.length).toBe(1);
      expect(emittedValue[0]).toEqual(formValue);
    });
  });
});
