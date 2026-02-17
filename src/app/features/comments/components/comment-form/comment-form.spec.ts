import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CommentForm } from './comment-form';
import { DynamicForm } from '../../../../shared/components/dynamic-form/dynamic-form';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

describe('CommentForm', () => {
  let component: CommentForm;
  let fixture: ComponentFixture<CommentForm>;
  let compiled: HTMLElement;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CommentForm, DynamicForm],
      imports: [
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule,
        NoopAnimationsModule,
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(CommentForm);
    component = fixture.componentInstance;
    compiled = fixture.nativeElement;
  });
  it('should create', () => {
    expect(component).toBeTruthy();
  });
  describe('Inputs - Default Values', () => {
    it('should have default isAuthenticated of false', () => {
      expect(component.isAuthenticated).toBe(false);
    });
    it('should have default isSubmitting of false', () => {
      expect(component.isSubmitting).toBe(false);
    });
    it('should require postId input', () => {
      expect(component.postId).toBeUndefined();
    });
    it('should accept postId input', () => {
      component.postId = 123;
      expect(component.postId).toBe(123);
    });
  });
  describe('Rendering - Auth Message', () => {
    it('should show auth message when NOT authenticated', () => {
      component.isAuthenticated = false;
      fixture.detectChanges();
      const authMessage = compiled.querySelector('.comment-form__auth-message');
      expect(authMessage).toBeTruthy();
      expect(authMessage?.textContent).toContain('You must be logged in to post a comment');
    });
    it('should show mat-icon in auth message', () => {
      component.isAuthenticated = false;
      fixture.detectChanges();
      const icon = compiled.querySelector('.comment-form__auth-message mat-icon');
      expect(icon?.textContent?.trim()).toBe('info');
    });
    it('should still show auth message when authenticated (always visible)', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const authMessage = compiled.querySelector('.comment-form__auth-message');
      expect(authMessage).toBeTruthy();
    });
  });
  describe('Rendering - Dynamic Form', () => {
    it('should NOT render dynamic form when NOT authenticated', () => {
      component.isAuthenticated = false;
      fixture.detectChanges();
      const form = compiled.querySelector('app-dynamic-form');
      expect(form).toBeNull();
    });
    it('should render dynamic form when authenticated', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const form = compiled.querySelector('app-dynamic-form');
      expect(form).toBeTruthy();
    });
    it('should pass commentFormFields to dynamic form', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const formDebug: DebugElement = fixture.debugElement.query(By.directive(DynamicForm));
      const formComponent = formDebug?.componentInstance as DynamicForm;
      expect(formComponent.fields).toBe(component.commentFormFields);
    });
    it('should pass "Post Comment" as submit button text', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const formDebug: DebugElement = fixture.debugElement.query(By.directive(DynamicForm));
      const formComponent = formDebug?.componentInstance as DynamicForm;
      expect(formComponent.submitButtonText).toBe('Post Comment');
    });
    it('should pass isSubmitting to dynamic form', () => {
      component.isAuthenticated = true;
      component.isSubmitting = true;
      fixture.detectChanges();
      const formDebug: DebugElement = fixture.debugElement.query(By.directive(DynamicForm));
      const formComponent = formDebug?.componentInstance as DynamicForm;
      expect(formComponent.isSubmitting).toBe(true);
    });
  });
  describe('Form Submission', () => {
    it('should emit commentSubmitted with trimmed content on valid submission', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.commentSubmitted, 'emit');
      const formValue = { content: '  This is a test comment  ' };
      component.onCommentSubmit(formValue);
      expect(emitSpy).toHaveBeenCalledWith('This is a test comment');
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
    it('should NOT emit when content is only whitespace', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.commentSubmitted, 'emit');
      const formValue = { content: '     ' };
      component.onCommentSubmit(formValue);
      expect(emitSpy).not.toHaveBeenCalled();
    });
    it('should NOT emit when content is empty string', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.commentSubmitted, 'emit');
      const formValue = { content: '' };
      component.onCommentSubmit(formValue);
      expect(emitSpy).not.toHaveBeenCalled();
    });
    it('should NOT emit when content is undefined', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.commentSubmitted, 'emit');
      const formValue = { content: undefined };
      component.onCommentSubmit(formValue);
      expect(emitSpy).not.toHaveBeenCalled();
    });
    it('should emit commentSubmitted when form is submitted via template', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const emitSpy = vi.spyOn(component.commentSubmitted, 'emit');
      const formDebug: DebugElement = fixture.debugElement.query(By.directive(DynamicForm));
      const formComponent = formDebug?.componentInstance as DynamicForm;
      // Simulate form submission from DynamicForm
      formComponent.formSubmit.emit({ content: 'Great post!' });
      expect(emitSpy).toHaveBeenCalledWith('Great post!');
    });
  });
  describe('Reset Form Method', () => {
    it('should call resetForm on dynamicForm when resetForm is called', () => {
      component.isAuthenticated = true;
      fixture.detectChanges();
      const formDebug: DebugElement = fixture.debugElement.query(By.directive(DynamicForm));
      const formComponent = formDebug?.componentInstance as DynamicForm;
      const resetSpy = vi.spyOn(formComponent, 'resetForm');
      component.dynamicForm = formComponent;
      component.resetForm();
      expect(resetSpy).toHaveBeenCalledTimes(1);
    });
  });
  describe('CommentForm Fields Configuration', () => {
    it('should have commentFormFields defined', () => {
      expect(component.commentFormFields).toBeDefined();
      expect(Array.isArray(component.commentFormFields)).toBe(true);
    });
    it('should have content field in commentFormFields', () => {
      const contentField = component.commentFormFields.find(field => field.name === 'content');
      expect(contentField).toBeDefined();
      expect(contentField?.type).toBe('textarea');
      expect(contentField?.required).toBe(true);
    });
  });
});
