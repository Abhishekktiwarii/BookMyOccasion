import { Injectable } from '@angular/core';

const KEY = 'bmo.compare';

@Injectable({ providedIn: 'root' })
export class CompareStore {
  ids(): number[] {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) as number[] : [];
  }

  toggle(id: number): number[] {
    const current = this.ids();
    const exists = current.includes(id);
    const next = exists ? current.filter(item => item !== id) : [...current, id].slice(-3);
    localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  }

  has(id: number): boolean {
    return this.ids().includes(id);
  }

  clear(): void {
    localStorage.removeItem(KEY);
  }
}
