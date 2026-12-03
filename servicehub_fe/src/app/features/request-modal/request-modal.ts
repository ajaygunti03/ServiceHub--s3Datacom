import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-request-modal',
  imports: [],
  templateUrl: './request-modal.html',
  styleUrl: './request-modal.css',
})
export class RequestModal {
  title = input('Service Request');
  isVisible = signal(false);
  show(): void {
    this.isVisible.set(true);
  }
  hide(): void {
    this.isVisible.set(false);
  }
}