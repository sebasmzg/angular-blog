import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-fab-button',
  standalone: false,
  templateUrl: './fab-button.html',
  styleUrl: './fab-button.scss',
})
export class FabButton {
  @Input() icon = 'add';
  @Input() tooltip = 'Create';
  @Input() isVisible = true;

  @Output() buttonClick = new EventEmitter<void>();

  onClick(): void {
    this.buttonClick.emit();
  }
}
