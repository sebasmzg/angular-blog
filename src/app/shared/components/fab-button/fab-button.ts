import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-fab-button',
  standalone: false,
  templateUrl: './fab-button.html',
  styleUrl: './fab-button.scss',
})
export class FabButton {
  @Input() icon: string = 'add';
  @Input() tooltip: string = 'Create';
  @Input() isVisible: boolean = true;

  @Output() buttonClick = new EventEmitter<void>();

  onClick(): void {
    this.buttonClick.emit();
  }
}
