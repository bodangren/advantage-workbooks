import * as jsdomModule from 'jsdom';

/**
 * Loads a whole exported document with its inline scripts running.
 * The Vitest jsdom environment does not execute inserted scripts, so Phase 2
 * uses the jsdom package directly. This helper is shared by Phases 3 and 4.
 */

/** The window members the exported inline script and the tests rely on. */
export interface PageWindow {
  document: Document;
  setTimeout: (fn: () => void, delay?: number) => number;
  clearTimeout: (id: number) => void;
  close: () => void;
  MouseEvent: new (type: string, init?: MouseEventInit) => MouseEvent;
  Event: new (type: string, init?: EventInit) => Event;
  [key: string]: unknown;
}

interface VirtualConsoleLike {
  on(event: string, listener: (arg: unknown) => void): void;
}

const jsdomLib = jsdomModule as unknown as {
  JSDOM: new (
    html: string,
    options: {
      runScripts: 'dangerously';
      pretendToBeVisual?: boolean;
      virtualConsole?: VirtualConsoleLike;
      beforeParse?: (window: PageWindow) => void;
    },
  ) => { window: PageWindow };
  VirtualConsole: new () => VirtualConsoleLike;
};

/** A recorded window.setTimeout call from the inline activity script. */
export interface TimerCall {
  fn: () => void;
  delay: number;
}

/** A loaded document, its script errors, and its recorded timers. */
export interface LoadedPage {
  window: PageWindow;
  document: Document;
  errors: string[];
  timers: TimerCall[];
  runTimers: () => void;
  close: () => void;
}

/**
 * Parse a full HTML document with script execution enabled.
 * @param html The complete exported document.
 * @param beforeParse Optional hook applied before inline scripts run.
 * @returns The window, document, script errors, timers, and a close function.
 */
export function loadPage(html: string, beforeParse?: (window: PageWindow) => void): LoadedPage {
  const errors: string[] = [];
  const timers: TimerCall[] = [];
  const virtualConsole = new jsdomLib.VirtualConsole();
  virtualConsole.on('jsdomError', event => {
    const detail = event as { message?: string } | null;
    errors.push(String(detail && detail.message ? detail.message : event));
  });
  const dom = new jsdomLib.JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse: window => {
      let nextId = 1;
      window.setTimeout = (fn: () => void, delay?: number) => {
        timers.push({ fn, delay: Number(delay) || 0 });
        return nextId++;
      };
      window.clearTimeout = () => {};
      if (beforeParse) { beforeParse(window); }
    },
  });
  const window = dom.window;
  return {
    window,
    document: window.document,
    errors,
    timers,
    runTimers: () => {
      const queued = timers.splice(0, timers.length);
      for (const timer of queued) { timer.fn(); }
    },
    close: () => window.close(),
  };
}

/**
 * Query an element and throw when it is absent, so an empty result never passes.
 * @param root The document or element to query.
 * @param selector A CSS selector that must match at least one element.
 * @returns The first matching element.
 */
export function must<T extends Element = Element>(root: Document | Element, selector: string): T {
  const element = root.querySelector(selector);
  if (!element) { throw new Error(`Expected element matching ${selector}`); }
  return element as unknown as T;
}
