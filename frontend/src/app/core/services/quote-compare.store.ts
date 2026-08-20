import { Injectable } from '@angular/core';

const KEY = 'manch.quoteCompare';
const MAX = 3;

@Injectable({ providedIn: 'root' })
export class QuoteCompareStore {
  ids(): number[] {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) as number[] : [];
  }

  has(id: number): boolean {
    return this.ids().includes(id);
  }

  count(): number {
    return this.ids().length;
  }

  toggle(id: number): { ids: number[]; error?: string } {
    const current = this.ids();
    if (current.includes(id)) {
      const next = current.filter(item => item !== id);
      this.save(next);
      return { ids: next };
    }
    if (current.length >= MAX) {
      return { ids: current, error: 'You can compare up to 3 quotes.' };
    }
    const next = [...current, id];
    this.save(next);
    return { ids: next };
  }

  set(ids: number[]): { ids: number[]; error?: string } {
    const unique = [...new Set(ids.filter(id => Number.isFinite(id) && id > 0))];
    if (unique.length > MAX) {
      const clipped = unique.slice(0, MAX);
      this.save(clipped);
      return { ids: clipped, error: 'You can compare up to 3 quotes.' };
    }
    this.save(unique);
    return { ids: unique };
  }

  clear(): void {
    sessionStorage.removeItem(KEY);
  }

  private save(ids: number[]): void {
    sessionStorage.setItem(KEY, JSON.stringify(ids));
  }
}
