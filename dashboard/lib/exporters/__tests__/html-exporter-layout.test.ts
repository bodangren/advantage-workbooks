// @vitest-environment node
/**
 * Phase 2 W2 wrong-output exception: a real-Chrome layout contract for the
 * standalone HTML export. Every assertion uses rendered bounds, hit testing or
 * an ordinary click. No assertion reads CSS text. All content is English and
 * synthetic; no lesson file is opened.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { chromium, type Browser, type Page } from 'playwright-core';
import { generateStandaloneHtml } from '../html-exporter';
import { fullLesson, makeProjectMeta } from './fixtures/digital-lessons';

interface Rect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface Exposure {
  exposed: boolean;
  coveredByNav: boolean;
  visible: boolean;
  hit: string;
  top: number;
  bottom: number;
}

const CHROME_PATH = '/usr/bin/google-chrome';
const WIDE = { width: 1280, height: 720 };
const NARROW = { width: 820, height: 1180 };
const SMALL = { width: 720, height: 960 };

let browser: Browser;

beforeAll(async () => {
  browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
});

afterAll(async () => {
  if (browser) {
    await browser.close();
  }
});

/** Build an offline export with distinct English lesson titles. */
function render(count: number): string {
  const lessons = Array.from({ length: count }, (_, index) => ({
    ...fullLesson,
    lesson_title: `Lesson ${index + 1} at the Park`,
  }));
  return generateStandaloneHtml(lessons, makeProjectMeta());
}

/** Open the export in a fresh offline browser context at the given viewport. */
async function openPage(html: string, viewport: { width: number; height: number }): Promise<Page> {
  const context = await browser.newContext({ viewport });
  await context.route('**/*', route => { void route.abort(); });
  const page = await context.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  return page;
}

/** Let hash scrolling and sticky reflow settle after a click or wheel event. */
async function settle(page: Page): Promise<void> {
  await page.evaluate(() => new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
}

/** Perform an ordinary click on a lesson anchor and wait for the scroll. */
async function clickNavAnchor(page: Page, lessonNumber: number): Promise<void> {
  await page.click(`#lesson-nav a[href="#lesson-${lessonNumber}"]`);
  await settle(page);
}

async function rectOf(page: Page, selector: string): Promise<Rect> {
  return page.evaluate((sel: string) => {
    const el = document.querySelector(sel);
    if (!el) {
      throw new Error(`Missing element: ${sel}`);
    }
    const r = el.getBoundingClientRect();
    return {
      top: r.top,
      left: r.left,
      right: r.right,
      bottom: r.bottom,
      width: r.width,
      height: r.height,
    };
  }, selector);
}

/** Hit-test the middle of a target lesson heading in viewport coordinates. */
async function headingExposure(page: Page, lessonNumber: number): Promise<Exposure> {
  return page.evaluate((n: number) => {
    const heading = document.querySelector(`#lesson-${n} h1`);
    if (!heading) {
      throw new Error(`Missing heading for lesson ${n}`);
    }
    const r = heading.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const nav = document.getElementById('lesson-nav');
    const hitName = !hit ? 'null' : `${hit.tagName.toLowerCase()}${hit.id ? `#${hit.id}` : ''}`;
    return {
      exposed: !!hit && (hit === heading || heading.contains(hit)),
      coveredByNav: !!nav && !!hit && (hit === nav || nav.contains(hit)),
      visible: r.bottom > 0 && r.top < window.innerHeight,
      hit: hitName,
      top: r.top,
      bottom: r.bottom,
    };
  }, lessonNumber);
}

/** Hit-test a point inside the article of a target lesson after scrolling. */
async function articleExposure(page: Page, lessonNumber: number): Promise<Exposure> {
  return page.evaluate((n: number) => {
    const article = document.querySelector(`#lesson-${n} .article-text`);
    if (!article) {
      throw new Error(`Missing article for lesson ${n}`);
    }
    const r = article.getBoundingClientRect();
    const x = Math.max(2, Math.min(window.innerWidth - 2, r.left + Math.min(r.width / 2, 120)));
    const y = Math.max(2, Math.min(window.innerHeight - 2, r.top + Math.min(r.height / 2, 40)));
    const hit = document.elementFromPoint(x, y);
    const nav = document.getElementById('lesson-nav');
    const hitName = !hit ? 'null' : `${hit.tagName.toLowerCase()}${hit.id ? `#${hit.id}` : ''}`;
    return {
      exposed: !!hit && (hit === article || article.contains(hit)),
      coveredByNav: !!nav && !!hit && (hit === nav || nav.contains(hit)),
      visible: r.bottom > 0 && r.top < window.innerHeight,
      hit: hitName,
      top: r.top,
      bottom: r.bottom,
    };
  }, lessonNumber);
}

async function navScroll(page: Page): Promise<{
  height: number;
  scrollHeight: number;
  clientHeight: number;
  overflowY: string;
}> {
  return page.evaluate(() => {
    const nav = document.getElementById('lesson-nav');
    if (!nav) {
      throw new Error('Missing #lesson-nav');
    }
    return {
      height: nav.getBoundingClientRect().height,
      scrollHeight: nav.scrollHeight,
      clientHeight: nav.clientHeight,
      overflowY: getComputedStyle(nav).overflowY,
    };
  });
}

async function minLinkHeight(page: Page): Promise<number> {
  return page.evaluate(() => {
    const nav = document.getElementById('lesson-nav');
    if (!nav) {
      throw new Error('Missing #lesson-nav');
    }
    const links = Array.from(nav.querySelectorAll('a[href^="#lesson-"]'));
    if (links.length === 0) {
      throw new Error('Nav has no lesson links');
    }
    return Math.min(...links.map(link => link.getBoundingClientRect().height));
  });
}

async function backLinks(page: Page, lessonCount: number): Promise<{
  count: number;
  allTargetNav: boolean;
}> {
  return page.evaluate((n: number) => {
    const links: Element[] = [];
    for (let i = 1; i <= n; i += 1) {
      const section = document.getElementById(`lesson-${i}`);
      if (section) {
        section.querySelectorAll('a[href="#lesson-nav"]').forEach(link => links.push(link));
      }
    }
    return {
      count: links.length,
      allTargetNav: links.length > 0 && links.every(link => link.getAttribute('href') === '#lesson-nav'),
    };
  }, lessonCount);
}

async function navLinkCount(page: Page): Promise<number> {
  return page.evaluate(() => {
    const nav = document.getElementById('lesson-nav');
    return nav ? nav.querySelectorAll('a[href^="#lesson-"]').length : 0;
  });
}

describe('Phase 2 W2 browser layout contract (real Chrome, offline English fixtures)', () => {
  it('R1: at 1280x720 a 30-lesson nav is a bounded sidebar beside main', async () => {
    const page = await openPage(render(30), WIDE);
    try {
      const nav = await rectOf(page, '#lesson-nav');
      const main = await rectOf(page, 'main');
      const scroll = await navScroll(page);
      expect(
        nav.right,
        'wide nav must end beside main instead of spanning the viewport above it',
      ).toBeLessThanOrEqual(main.left + 1);
      const bounded = scroll.height <= WIDE.height / 2
        || scroll.scrollHeight > scroll.clientHeight + 8
        || scroll.overflowY === 'auto'
        || scroll.overflowY === 'scroll';
      expect(bounded, 'wide nav must bound its height or scroll its own list').toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it('R2: at 820x1180 a click on lesson 3 exposes its heading (5 lessons)', async () => {
    const page = await openPage(render(5), NARROW);
    try {
      await clickNavAnchor(page, 3);
      const exposure = await headingExposure(page, 3);
      expect(exposure.visible, 'lesson 3 heading must be inside the viewport').toBe(true);
      expect(exposure.coveredByNav, 'nav must not cover the clicked lesson heading').toBe(false);
      expect(exposure.exposed, `heading must be the topmost element at its center; hit ${exposure.hit}`).toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it('R3: at 1280x720 a click on lesson 30 exposes its heading (30 lessons)', async () => {
    const page = await openPage(render(30), WIDE);
    try {
      await clickNavAnchor(page, 30);
      const exposure = await headingExposure(page, 30);
      expect(exposure.visible, 'lesson 30 heading must be inside the viewport').toBe(true);
      expect(exposure.coveredByNav, 'nav must not cover the clicked lesson heading').toBe(false);
      expect(exposure.exposed, `heading must be the topmost element at its center; hit ${exposure.hit}`).toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it('R4: at 720x960 ordinary scrolling exposes lesson content (30 lessons)', async () => {
    const page = await openPage(render(30), SMALL);
    try {
      await clickNavAnchor(page, 2);
      await page.mouse.wheel(0, 100);
      await settle(page);
      const exposure = await articleExposure(page, 2);
      expect(exposure.visible, 'lesson 2 article must intersect the viewport after scrolling').toBe(true);
      expect(exposure.coveredByNav, 'nav must not cover the lesson article after scrolling').toBe(false);
      expect(exposure.exposed, `article must be the topmost element at its point; hit ${exposure.hit}`).toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it('G1 guard: two lessons at 1280x720 keep the clicked heading visible', async () => {
    const page = await openPage(render(2), WIDE);
    try {
      await clickNavAnchor(page, 2);
      const exposure = await headingExposure(page, 2);
      expect(exposure.exposed, `hit ${exposure.hit}`).toBe(true);
      expect(exposure.coveredByNav).toBe(false);
    } finally {
      await page.context().close();
    }
  });

  it('G2 guard: nav anchors keep at least 44 px of rendered height at 820x1180', async () => {
    const page = await openPage(render(5), NARROW);
    try {
      expect(await minLinkHeight(page), 'rendered nav link height').toBeGreaterThanOrEqual(44);
    } finally {
      await page.context().close();
    }
  });

  it('G3 guard: each lesson of a five-lesson export keeps a back link to the nav id', async () => {
    const page = await openPage(render(5), NARROW);
    try {
      const links = await backLinks(page, 5);
      expect(links.count, 'one back link per lesson').toBe(5);
      expect(links.allTargetNav, 'every back link targets #lesson-nav').toBe(true);
    } finally {
      await page.context().close();
    }
  });

  it('G4 guard: a one-lesson export has no lesson navigation', async () => {
    const page = await openPage(render(1), NARROW);
    try {
      expect(await navLinkCount(page), 'one lesson has no nav links').toBe(0);
      expect(await rectOf(page, 'main'), 'one lesson still has main content').toBeTruthy();
    } finally {
      await page.context().close();
    }
  });
});
