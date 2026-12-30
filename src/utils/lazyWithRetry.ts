import React, { ComponentType, LazyExoticComponent, lazy } from 'react';

const RELOAD_GUARD_KEY = 'ao_chunk_reload_guard_ts';
const RELOAD_COOLDOWN_MS = 15_000;

export function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
      ? error
      : String(error ?? '');

  return /dynamically imported module|importing a module script failed|failed to fetch|loading chunk|loading css chunk|outdated optimize dep/i.test(
    message
  );
}

/**
 * Detects duplicate React instance / null dispatcher errors caused when an open
 * browser tab dynamically imports a lazy route after Vite re-optimizes deps
 * with a new `?v=` hash while HMR is disabled.
 */
export function isStaleReactRuntimeError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
      ? error
      : String(error ?? '');
  const stack = error instanceof Error && typeof error.stack === 'string' ? error.stack : '';

  // Match Chrome, Firefox, and Safari error messages when React's hook dispatcher is null
  if (
    /invalid hook call|resolveDispatcher\(\)\s+is\s+null|cannot read properties of null \(reading 'use[A-Z]|can't access property "use[A-Z]|null is not an object \(evaluating '[^']*use[A-Z]/i.test(
      message
    )
  ) {
    return true;
  }

  // Firefox sometimes reports a terse null-dereference message with the React hook export in the stack
  if (
    /is null|cannot read propert/i.test(message) &&
    /require_react_development|resolveDispatcher|exports\.use[A-Z]/i.test(stack)
  ) {
    return true;
  }

  return false;
}

export function triggerGuardedChunkReload(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const now = Date.now();
    const lastReloadRaw = window.sessionStorage.getItem(RELOAD_GUARD_KEY);
    const lastReload = lastReloadRaw ? Number(lastReloadRaw) : 0;
    if (!Number.isFinite(lastReload) || now - lastReload > RELOAD_COOLDOWN_MS) {
      window.sessionStorage.setItem(RELOAD_GUARD_KEY, String(now));
      window.location.reload();
      return true;
    }
  } catch {
    // Ignore storage access restrictions inside sandboxed iframes
  }
  return false;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wraps React.lazy with automatic retry on transient dynamic import failures
 * (such as dev server restarts, Vite optimizeDeps re-bundling, or stale chunk hashes).
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  retries = 3
): LazyExoticComponent<T> {
  return lazy(async () => {
    let lastError: unknown;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const mod = await factory();
        return mod;
      } catch (err) {
        lastError = err;
        if (!isDynamicImportError(err) || attempt === retries) {
          break;
        }
        await wait(300 * (attempt + 1));
      }
    }

    if (isDynamicImportError(lastError)) {
      const reloaded = triggerGuardedChunkReload();
      if (reloaded) {
        // Keep Suspense fallback mounted while the page reloads cleanly
        return new Promise<{ default: T }>(() => {});
      }
    }

    throw lastError;
  });
}
