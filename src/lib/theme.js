import { load, save } from './storage';

// Thème : « light » ou « dark » si l'utilisateur a choisi, sinon celui de l'appareil.
export const systemTheme = () => (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
export const currentTheme = () => document.documentElement.dataset.theme ?? systemTheme();

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f5f6fa' : '#0f1117');
  save('theme', theme);
}

export const savedTheme = () => load('theme', null, (v) => v === 'light' || v === 'dark');
