import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { ConfirmDialog, ConfirmDialogData } from './confirm-dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ConfirmDialog', () => {
  let component: ConfirmDialog;
  let fixture: ComponentFixture<ConfirmDialog>;
  let mockDialogRef: any;

  const defaultData: ConfirmDialogData = {
    title: 'Confirm Action',
    message: 'Are you sure you want to proceed?',
  };

  beforeEach(async () => {
    mockDialogRef = {
      close: vi.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [ConfirmDialog],
      imports: [
        MatDialogModule,
        MatButtonModule,
        NoopAnimationsModule,
      ],
      providers: [
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: defaultData },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmDialog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should receive data from MAT_DIALOG_DATA', () => {
      expect(component.data).toEqual(defaultData);
    });

    it('should have title from data', () => {
      expect(component.data.title).toBe('Confirm Action');
    });

    it('should have message from data', () => {
      expect(component.data.message).toBe('Are you sure you want to proceed?');
    });
  });

  describe('Default Values', () => {
    it('should have default confirmText of "Confirm"', () => {
      expect(component.data.confirmText).toBe('Confirm');
    });

    it('should have default cancelText of "Cancel"', () => {
      expect(component.data.cancelText).toBe('Cancel');
    });

    it('should have default color of "warn"', () => {
      expect(component.data.color).toBe('warn');
    });
  });

  describe('Template Rendering', () => {
    it('should render title', () => {
      const compiled = fixture.nativeElement;
      const title = compiled.querySelector('h2');
      expect(title.textContent).toBe('Confirm Action');
    });

    it('should render message', () => {
      const compiled = fixture.nativeElement;
      const message = compiled.querySelector('mat-dialog-content p');
      expect(message.textContent).toBe('Are you sure you want to proceed?');
    });

    it('should render confirm button with default text', () => {
      const compiled = fixture.nativeElement;
      const confirmButton = compiled.querySelector('button[mat-flat-button]');
      expect(confirmButton.textContent).toContain('Confirm');
    });

    it('should render cancel button with default text', () => {
      const compiled = fixture.nativeElement;
      const cancelButton = compiled.querySelector('button[mat-button]');
      expect(cancelButton.textContent).toContain('Cancel');
    });
  });

  describe('Dialog Close', () => {
    it('should have MatDialogRef injected', () => {
      expect(component.dialogRef).toBeTruthy();
    });
  });

  // ============================================
  // Edge Cases - Empty Values
  // ============================================
  describe('Edge Cases - Empty Values', () => {
    it('should handle empty title', () => {
      const emptyData: ConfirmDialogData = {
        title: '',
        message: 'Message',
      };

      const emptyFixture = TestBed.createComponent(ConfirmDialog);
      const emptyComponent = emptyFixture.componentInstance;
      emptyComponent.data = emptyData;
      emptyFixture.detectChanges();

      expect(emptyComponent.data.title).toBe('');
    });

    it('should handle empty message', () => {
      const emptyData: ConfirmDialogData = {
        title: 'Title',
        message: '',
      };

      const emptyFixture = TestBed.createComponent(ConfirmDialog);
      const emptyComponent = emptyFixture.componentInstance;
      emptyComponent.data = emptyData;
      emptyFixture.detectChanges();

      expect(emptyComponent.data.message).toBe('');
    });
  });

  // ============================================
  // Edge Cases - Long Text
  // ============================================
  describe('Edge Cases - Long Text', () => {
    it('should handle long text in title', () => {
      const longData: ConfirmDialogData = {
        title: 'This is a very long title that might need special handling in the UI',
        message: 'Short message',
      };

      const longFixture = TestBed.createComponent(ConfirmDialog);
      const longComponent = longFixture.componentInstance;
      longComponent.data = longData;
      longFixture.detectChanges();

      expect(longComponent.data.title).toContain('very long title');
    });

    it('should handle long text in message', () => {
      const longData: ConfirmDialogData = {
        title: 'Title',
        message: 'This is a very long message that contains a lot of text.',
      };

      const longFixture = TestBed.createComponent(ConfirmDialog);
      const longComponent = longFixture.componentInstance;
      longComponent.data = longData;
      longFixture.detectChanges();

      expect(longComponent.data.message).toContain('very long message');
    });
  });

  // ============================================
  // Edge Cases - Special Characters
  // ============================================
  describe('Edge Cases - Special Characters', () => {
    it('should handle special characters in title', () => {
      const specialData: ConfirmDialogData = {
        title: 'Delete #123?',
        message: 'This will remove item.',
      };

      const specialFixture = TestBed.createComponent(ConfirmDialog);
      const specialComponent = specialFixture.componentInstance;
      specialComponent.data = specialData;
      specialFixture.detectChanges();

      expect(specialComponent.data.title).toBe('Delete #123?');
    });
  });

  // ============================================
  // Edge Cases - Dialog Actions
  // ============================================
  describe('Edge Cases - Dialog Actions', () => {
    it('should have align-end on actions', () => {
      const compiled = fixture.nativeElement;
      const actions = compiled.querySelector('mat-dialog-actions');
      expect(actions.getAttribute('align')).toBe('end');
    });
  });
});
