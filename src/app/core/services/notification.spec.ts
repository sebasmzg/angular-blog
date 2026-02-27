import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarRef } from '@angular/material/snack-bar';
import { of } from 'rxjs';

import { Notification } from './notification';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';

describe('Notification', () => {
  let service: Notification;
  let snackBarSpy: ReturnType<typeof vi.fn>;
  let dialogSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    const snackBarRefMock = {
      onAction: vi.fn(),
      afterDismissed: vi.fn(),
      dismissWithAction: vi.fn(),
    };

    snackBarSpy = vi.fn().mockReturnValue(snackBarRefMock);
    dialogSpy = vi.fn();

    TestBed.configureTestingModule({
      providers: [
        Notification,
        { provide: MatSnackBar, useValue: { open: snackBarSpy } },
        { provide: MatDialog, useValue: { open: dialogSpy } },
      ],
    });

    service = TestBed.inject(Notification);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  // SHOW METHOD
  describe('show()', () => {
    it('should show snackbar with default success type', () => {
      service.show('Operation successful');

      expect(snackBarSpy).toHaveBeenCalledWith(
        'Operation successful',
        'Close',
        {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['snackbar-success'],
        }
      );
    });

    it('should show snackbar with error type', () => {
      service.show('Error occurred', 'error');

      expect(snackBarSpy).toHaveBeenCalledWith(
        'Error occurred',
        'Close',
        {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['snackbar-error'],
        }
      );
    });

    it('should show snackbar with info type', () => {
      service.show('Some information', 'info');

      expect(snackBarSpy).toHaveBeenCalledWith(
        'Some information',
        'Close',
        {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          panelClass: ['snackbar-info'],
        }
      );
    });

    it('should use correct snackbar configuration', () => {
      service.show('Test message', 'success');

      const callArgs = snackBarSpy.mock.calls[0];
      const config = callArgs[2] as any;

      expect(config.duration).toBe(4000);
      expect(config.horizontalPosition).toBe('center');
      expect(config.verticalPosition).toBe('top');
    });

    it('should handle empty message', () => {
      service.show('');

      expect(snackBarSpy).toHaveBeenCalled();
    });

    it('should handle long messages', () => {
      const longMessage = 'A'.repeat(500);
      service.show(longMessage);

      expect(snackBarSpy).toHaveBeenCalledWith(longMessage, 'Close', expect.any(Object));
    });
  });

  // CONFIRM METHOD
  describe('confirm()', () => {
    let mockDialogRef: any;

    beforeEach(() => {
      mockDialogRef = {
        afterClosed: vi.fn().mockReturnValue(of(true)),
        close: vi.fn(),
      };
      dialogSpy.mockReturnValue(mockDialogRef);
    });

    it('should open confirmation dialog with correct data', () => {
      service.confirm('Delete Post', 'Are you sure you want to delete this post?');

      expect(dialogSpy).toHaveBeenCalledWith(ConfirmDialog, {
        width: '350px',
        data: {
          title: 'Delete Post',
          message: 'Are you sure you want to delete this post?',
        },
        autoFocus: false,
        panelClass: 'custom-dialog-container',
      });
    });

    it('should return observable from dialog afterClosed', () => {
      const result = service.confirm('Title', 'Message');

      expect(mockDialogRef.afterClosed).toHaveBeenCalled();
    });

    it('should emit true when user confirms', () => {
      mockDialogRef.afterClosed.mockReturnValue(of(true));

      service.confirm('Confirm', 'Are you sure?').subscribe(result => {
        expect(result).toBe(true);
      });
    });

    it('should emit false when user cancels', () => {
      mockDialogRef.afterClosed.mockReturnValue(of(false));

      service.confirm('Confirm', 'Are you sure?').subscribe(result => {
        expect(result).toBe(false);
      });
    });

    it('should emit undefined when dialog is closed without action', () => {
      mockDialogRef.afterClosed.mockReturnValue(of(undefined));

      service.confirm('Confirm', 'Are you sure?').subscribe(result => {
        expect(result).toBeUndefined();
      });
    });

    it('should pass custom dialog options', () => {
      service.confirm('Custom Title', 'Custom Message');

      const dialogCall = dialogSpy.mock.calls[0];
      const config = dialogCall[1] as any;

      expect(config.width).toBe('350px');
      expect(config.autoFocus).toBe(false);
      expect(config.panelClass).toBe('custom-dialog-container');
    });

    it('should handle confirm dialog with empty title and message', () => {
      service.confirm('', '');

      expect(dialogSpy).toHaveBeenCalledWith(ConfirmDialog, expect.objectContaining({
        data: { title: '', message: '' },
      }));
    });

    it('should allow multiple confirm dialogs at once', () => {
      service.confirm('First', 'First message');
      service.confirm('Second', 'Second message');

      expect(dialogSpy).toHaveBeenCalledTimes(2);
    });
  });
});
