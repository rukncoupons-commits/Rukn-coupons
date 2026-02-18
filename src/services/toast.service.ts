import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  // Signal to store active toasts
  readonly toasts = signal<Toast[]>([]);
  private nextId = 0;

  /**
   * Show a toast message
   * @param message Text to display
   * @param type Type of toast (success, error, info)
   */
  show(message: string, type: ToastType = 'info') {
    const id = this.nextId++;
    const newToast: Toast = { id, message, type };
    
    this.toasts.update(current => [...current, newToast]);

    // Auto-remove after 3 seconds
    setTimeout(() => {
      this.remove(id);
    }, 3000);
  }

  /**
   * Remove a toast by ID
   * @param id Toast ID
   */
  remove(id: number) {
    this.toasts.update(current => current.filter(t => t.id !== id));
  }
}