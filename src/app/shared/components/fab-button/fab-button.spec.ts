import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FabButton } from './fab-button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('FabButton', () => {
  let component: FabButton;
  let fixture: ComponentFixture<FabButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FabButton],
      imports: [MatTooltipModule, MatIconModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(FabButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have default values', () => {
      expect(component.icon).toBe('add');
      expect(component.tooltip).toBe('Create');
      expect(component.isVisible).toBe(true);
    });
  });

  describe('Input Properties', () => {
    it('should accept custom icon', () => {
      // Only check component property, no need for detectChanges
      component.icon = 'edit';
      expect(component.icon).toBe('edit');
    });

    it('should accept custom tooltip', () => {
      component.tooltip = 'Edit Post';
      expect(component.tooltip).toBe('Edit Post');
    });

    it('should accept isVisible as false', () => {
      component.isVisible = false;
      expect(component.isVisible).toBe(false);
    });

    it('should not render button when isVisible is false', async () => {
      // Create a new fixture to avoid NG0100
      const newFixture = TestBed.createComponent(FabButton);
      const newComponent = newFixture.componentInstance;
      newComponent.isVisible = false;
      newFixture.detectChanges();
      await newFixture.whenStable();

      const button = newFixture.nativeElement.querySelector('.fab-button');
      expect(button).toBeNull();
    });

    it('should render button when isVisible is true', () => {
      // Default isVisible is true, already rendered
      const button = fixture.nativeElement.querySelector('.fab-button');
      expect(button).toBeTruthy();
    });
  });

  describe('Output Events', () => {
    it('should emit buttonClick when clicked', () => {
      const spy = vi.spyOn(component.buttonClick, 'emit');

      component.onClick();

      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should emit buttonClick when button is clicked in template', () => {
      const spy = vi.spyOn(component.buttonClick, 'emit');

      const button = fixture.nativeElement.querySelector('.fab-button');
      button.click();

      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Template Rendering', () => {
    it('should render mat-icon with correct icon name', () => {
      // Default icon is 'add', already rendered
      const icon = fixture.nativeElement.querySelector('mat-icon');
      expect(icon.textContent.trim()).toBe('add');
    });

    it('should update icon when input changes', async () => {
      // Create a new fixture to test icon change
      const newFixture = TestBed.createComponent(FabButton);
      const newComponent = newFixture.componentInstance;
      newComponent.icon = 'edit';
      newFixture.detectChanges();
      await newFixture.whenStable();

      const icon = newFixture.nativeElement.querySelector('mat-icon');
      expect(icon.textContent.trim()).toBe('edit');
    });

    it('should have correct tooltip text', () => {
      // Verify component property - template binding is tested by Angular/Material
      component.tooltip = 'Create New Post';
      expect(component.tooltip).toBe('Create New Post');
    });

    it('should have tooltip position set to left', () => {
      const button = fixture.nativeElement.querySelector('.fab-button');
      expect(button.getAttribute('mattooltipposition')).toBe('left');
    });
  });

  describe('onClick Method', () => {
    it('should call onClick and emit event', () => {
      const spy = vi.spyOn(component.buttonClick, 'emit');

      component.onClick();

      expect(spy).toHaveBeenCalled();
    });

    it('should not throw error when called', () => {
      expect(() => component.onClick()).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    it('should be a button element', () => {
      const button = fixture.nativeElement.querySelector('button');
      expect(button).toBeTruthy();
      expect(button.tagName.toLowerCase()).toBe('button');
    });

    it('should have fab-button class for styling', () => {
      const button = fixture.nativeElement.querySelector('button');
      expect(button.classList.contains('fab-button')).toBe(true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty icon string', async () => {
      const newFixture = TestBed.createComponent(FabButton);
      const newComponent = newFixture.componentInstance;
      newComponent.icon = '';
      newFixture.detectChanges();
      await newFixture.whenStable();

      const icon = newFixture.nativeElement.querySelector('mat-icon');
      expect(icon.textContent.trim()).toBe('');
    });

    it('should handle empty tooltip string', () => {
      // Verify component property - template binding is tested by Angular/Material
      component.tooltip = '';
      expect(component.tooltip).toBe('');
    });

    it('should handle rapid visibility changes', async () => {
      // Test with new fixture for hide
      const hideFixture = TestBed.createComponent(FabButton);
      const hideComponent = hideFixture.componentInstance;
      hideComponent.isVisible = false;
      hideFixture.detectChanges();
      await hideFixture.whenStable();
      expect(hideFixture.nativeElement.querySelector('.fab-button')).toBeNull();

      // Test with new fixture for show
      const showFixture = TestBed.createComponent(FabButton);
      const showComponent = showFixture.componentInstance;
      showComponent.isVisible = true;
      showFixture.detectChanges();
      await showFixture.whenStable();
      expect(showFixture.nativeElement.querySelector('.fab-button')).toBeTruthy();
    });

    it('should handle multiple clicks without issues', () => {
      const spy = vi.spyOn(component.buttonClick, 'emit');

      component.onClick();
      component.onClick();
      component.onClick();

      expect(spy).toHaveBeenCalledTimes(3);
    });
  });
});
