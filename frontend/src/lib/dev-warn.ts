/** `console.warn` in development only. */
export function devWarn(...args: unknown[]) {
  // local: Vite's own flag, this project has no `process`
  if (import.meta.env.DEV) console.warn(...args);
}
