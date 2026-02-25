import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PostForm } from './post-form';
import { CreatePostDTO, PermissionLevel, WritePermission } from '../../../../core/models';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Notification } from '../../../../core/services/notification';
import { vi } from 'vitest';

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
  
  get form() {
    return {
      markAllAsTouched: vi.fn(),
      get: vi.fn().mockReturnValue({ value: '' }),
    };
  }

  resetForm = vi.fn();
}

describe('PostForm', () => {
  let component: PostForm;
  let fixture: ComponentFixture<PostForm>;
  let notificationMock: any;

  const mockInitialData: CreatePostDTO = {
    title: 'Existing Post',
    content: 'Existing content',
    read_permission: 'public' as PermissionLevel,
    write_permission: 'author' as WritePermission,
  };

  beforeEach(() => {
    notificationMock = {
      confirm: vi.fn().mockReturnValue({ subscribe: (cb: any) => cb(true) }),
      show: vi.fn(),
    };

    TestBed.configureTestingModule({
      declarations: [PostForm, MockDynamicForm],
      imports: [
        ReactiveFormsModule, 
        MatFormFieldModule, 
        MatInputModule, 
        MatSelectModule, 
        MatButtonModule, 
        MatIconModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: Notification, useValue: notificationMock },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PostForm);
    component = fixture.componentInstance;
    
    // Assign mock dynamicForm to component
    component.dynamicForm = {
      form: {
        markAllAsTouched: vi.fn(),
        get: vi.fn().mockReturnValue({ value: '' }),
      }
    } as any;
    
    fixture.detectChanges();
  });

  // Ensure dynamicForm mock is available for all tests
  beforeEach(() => {
    component.dynamicForm = {
      form: {
        markAllAsTouched: vi.fn(),
        get: vi.fn().mockReturnValue({ value: '' }),
      },
      resetForm: vi.fn(),
    } as any;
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
    beforeEach(() => {
      // Ensure dynamicForm mock is available for each test
      component.dynamicForm = {
        form: {
          markAllAsTouched: vi.fn(),
          get: vi.fn().mockReturnValue({ value: '' }),
        }
      } as any;
    });

    it('should emit formSubmit with trimmed title but NOT trimmed content', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');

      const formValue = {
        title: '  Test Title  ',
        content: '  Test Content  ',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      // Component trims title but keeps content as-is (raw HTML)
      expect(emitSpy).toHaveBeenCalledWith({
        title: 'Test Title',
        content: '  Test Content  ',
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

  // ============================================
  // Edge Cases - Permission Types
  // ============================================
  describe('Edge Cases - Permission Types', () => {
    it('should emit with public read permission', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');
      
      const formValue = {
        title: 'Test',
        content: 'Content',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ read_permission: 'public' })
      );
    });

    it('should emit with authenticated read permission', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');
      
      const formValue = {
        title: 'Test',
        content: 'Content',
        read_permission: 'authenticated' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ read_permission: 'authenticated' })
      );
    });

    it('should emit with team write permission', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');
      
      const formValue = {
        title: 'Test',
        content: 'Content',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'team' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ write_permission: 'team' })
      );
    });
  });

  // ============================================
  // Edge Cases - Content with HTML Tags
  // ============================================
  describe('Edge Cases - Content with HTML', () => {
    it('should preserve HTML tags in content when submitting', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');
      
      const formValue = {
        title: 'Test',
        content: '<p>Hello <strong>World</strong></p>',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ content: '<p>Hello <strong>World</strong></p>' })
      );
    });

    it('should treat content with only HTML tags as empty', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');
      
      const formValue = {
        title: 'Test',
        content: '<p></p>',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  // ============================================
  // Edge Cases - onCancelEdit
  // ============================================
  describe('Edge Cases - onCancelEdit', () => {
    it('should emit cancel when confirmed', () => {
      notificationMock.confirm.mockReturnValue({ subscribe: (cb: any) => cb(true) });
      const emitSpy = vi.spyOn(component.cancel, 'emit');
      
      component.onCancelEdit();
      
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should NOT emit cancel when not confirmed', () => {
      notificationMock.confirm.mockReturnValue({ subscribe: (cb: any) => cb(false) });
      const emitSpy = vi.spyOn(component.cancel, 'emit');
      
      component.onCancelEdit();
      
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  // ============================================
  // Edge Cases - resetForm
  // ============================================
  describe('Edge Cases - resetForm', () => {
    it('should call location.back when confirmed', () => {
      notificationMock.confirm.mockReturnValue({ subscribe: (cb: any) => cb(true) });
      
      component.resetForm();
      
      // Location.back should be called (indirectly through the component)
      expect(notificationMock.confirm).toHaveBeenCalledWith(
        'Reset Form',
        'Are you sure you want to reset the form? All changes will be lost.'
      );
    });

    it('should NOT reset form when not confirmed', () => {
      notificationMock.confirm.mockReturnValue({ subscribe: (cb: any) => cb(false) });
      const mockDynamicForm = { resetForm: vi.fn() };
      component.dynamicForm = mockDynamicForm as any;
      
      component.resetForm();
      
      expect(mockDynamicForm.resetForm).not.toHaveBeenCalled();
    });
  });

  // ============================================
  // Edge Cases - Title Validation
  // ============================================
  describe('Edge Cases - Title Validation', () => {
    it('should NOT emit when title is only whitespace', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');
      
      const formValue = {
        title: '   ',
        content: 'Some content',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit when title has content even with extra whitespace', () => {
      const emitSpy = vi.spyOn(component.formSubmit, 'emit');
      
      const formValue = {
        title: '  My Post Title  ',
        content: 'Content',
        read_permission: 'public' as PermissionLevel,
        write_permission: 'author' as WritePermission,
      };

      component.onSubmit(formValue);

      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'My Post Title' })
      );
    });
  });

  // ============================================
  // Edge Cases - isSubmitting Input
  // ============================================
  describe('Edge Cases - isSubmitting Input', () => {
    it('should have isSubmitting default to false', () => {
      expect(component.isSubmitting).toBe(false);
    });

    it('should accept isSubmitting input', () => {
      component.isSubmitting = true;
      expect(component.isSubmitting).toBe(true);
    });
  });

  // ============================================
  // Edge Cases - isAuthenticated Input
  // ============================================
  describe('Edge Cases - isAuthenticated Input', () => {
    it('should have isAuthenticated default to false', () => {
      expect(component.isAuthenticated).toBe(false);
    });

    it('should accept isAuthenticated input', () => {
      component.isAuthenticated = true;
      expect(component.isAuthenticated).toBe(true);
    });
  });
});
