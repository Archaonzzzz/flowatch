import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly STORAGE_KEY = 'flowatch-theme';
  isDarkMode = signal<boolean>(false);

  constructor() {
    // Load saved preference
    const saved = localStorage.getItem(this.STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.isDarkMode.set(saved ? saved === 'dark' : prefersDark);

    // Apply effect
    effect(() => {
      const isDark = this.isDarkMode();
      document.body.classList.toggle('dark-mode', isDark);
      localStorage.setItem(this.STORAGE_KEY, isDark ? 'dark' : 'light');
    });
  }

  toggleDarkMode(): void {
    this.isDarkMode.update(v => !v);
  }
}