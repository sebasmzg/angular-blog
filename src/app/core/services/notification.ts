import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { ConfirmDialog } from '../../shared/components/confirm-dialog/confirm-dialog';

@Injectable({
  providedIn: 'root',
})
export class Notification {
  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  show(message: string, type: 'success' | 'error' | 'info' = 'success') {
    this.snackBar.open(message, 'Close', {
      duration: 4000,
      horizontalPosition: 'end',
      verticalPosition: 'bottom',
      panelClass: [`snackbar-${type}`]
    });
  }

  confirm(title: string, message: string): Observable<boolean> {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '350px',
      data: { title, message },
      autoFocus: false,
      panelClass: 'custom-dialog-container'
    });

    return dialogRef.afterClosed();
  }
}
