import { Injectable, signal } from '@angular/core';
import { uid } from '../utils/id.utils';

export interface Toast {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  icon: string;
  action?: { label: string; run: () => void };
}

const ICONS: Record<Toast['tone'], string> = {
  success: 'bi-check-circle-fill',
  info: 'bi-info-circle-fill',
  warning: 'bi-exclamation-triangle-fill',
  error: 'bi-x-circle-fill',
};

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);

  show(message: string, tone: Toast['tone'] = 'success', action?: Toast['action'], durationMs = 3800): void {
    const toast: Toast = { id: uid('t'), message, tone, icon: ICONS[tone], action };
    this.toasts.update((list) => [...list.slice(-3), toast]);
    setTimeout(() => this.dismiss(toast.id), durationMs);
  }

  success(message: string, action?: Toast['action']): void {
    this.show(message, 'success', action);
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  dismiss(id: string): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
