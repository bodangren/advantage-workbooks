import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/projects/[projectId]/export/route';
import type { WorkbookLesson } from '../lib/workbook-schema';
import {
  makeLesson,
  makeProjectMeta,
  fullLesson,
  secondLesson,
} from '../lib/exporters/__tests__/fixtures/digital-lessons';

/**
 * Hoisted state lets the mocked modules switch between sentinel answers and the
 * real exporters/filesystem. A sentinel makes an omitted call visible.
 */
const h = vi.hoisted(() => ({
  useReal: false,
  scorm: vi.fn(),
  html: vi.fn(),
  listLessons: vi.fn(),
  readLesson: vi.fn(),
  readProjectMetadata: vi.fn(),
}));

vi.mock('@/lib/exporters/scorm-exporter', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/exporters/scorm-exporter')>();
  return {
    ...actual,
    generateScormPackage: (...args: Parameters<typeof actual.generateScormPackage>) =>
      h.useReal ? actual.generateScormPackage(...args) : h.scorm(...args),
  };
});

vi.mock('@/lib/exporters/html-exporter', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/exporters/html-exporter')>();
  return {
    ...actual,
    generateStandaloneHtml: (...args: Parameters<typeof actual.generateStandaloneHtml>) =>
      h.useReal ? actual.generateStandaloneHtml(...args) : h.html(...args),
  };
});

vi.mock('@/lib/filesystem', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/filesystem')>();
  return {
    ...actual,
    listLessons: (...args: Parameters<typeof actual.listLessons>) =>
      h.useReal ? actual.listLessons(...args) : h.listLessons(...args),
    readLesson: (...args: Parameters<typeof actual.readLesson>) =>
      h.useReal ? actual.readLesson(...args) : h.readLesson(...args),
    readProjectMetadata: (...args: Parameters<typeof actual.readProjectMetadata>) =>
      h.useReal ? actual.readProjectMetadata(...args) : h.readProjectMetadata(...args),
  };
});

const SCORM_SENTINEL = Buffer.from('PK\x03\x04-sentinel-scorm');
const HTML_SENTINEL = '<!DOCTYPE html>\n<html><body>sentinel-html</body></html>';

const lessonFiles = [
  { id: 'l1', name: '01-First _workbook.json', path: '/virtual/l1.json' },
  { id: 'l2', name: '02-Second _workbook.json', path: '/virtual/l2.json' },
  { id: 'l3', name: '03-Third _workbook.json', path: '/virtual/l3.json' },
];

const thirdLesson = makeLesson({ lesson_title: 'A Sunny Day' });
const lessonsById: Record<string, WorkbookLesson> = {
  l1: fullLesson,
  l2: secondLesson,
  l3: thirdLesson,
};

/** Build a POST NextRequest with an optional raw JSON body. */
function makeRequest(body: string | undefined, projectId = 'proj-a'): NextRequest {
  return new NextRequest(`http://localhost/api/projects/${projectId}/export`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
  });
}

/** Next.js 16 passes dynamic params as a promise. */
function context(projectId = 'proj-a') {
  return { params: Promise.resolve({ projectId }) };
}

/** Parse the labeled filename from a Content-Disposition header value. */
function parsedFilename(header: string | null): string | null {
  if (header === null) return null;
  const match = /(?:^|;)\s*filename="([^"]*)"/.exec(header);
  return match === null ? null : match[1];
}

describe('export route', () => {
  beforeEach(() => {
    h.useReal = false;
    h.scorm.mockReset().mockResolvedValue(SCORM_SENTINEL);
    h.html.mockReset().mockReturnValue(HTML_SENTINEL);
    h.listLessons.mockReset().mockResolvedValue(lessonFiles);
    h.readLesson.mockReset().mockImplementation(async (_projectId: string, id: string) => {
      const lesson = lessonsById[id];
      if (lesson === undefined) throw new Error(`Lesson '${id}' not found`);
      return lesson;
    });
    h.readProjectMetadata.mockReset().mockResolvedValue(makeProjectMeta());
  });

  it('R1 resolves the async params and loads lessons for that distinct project id', async () => {
    const res = await POST(
      makeRequest(JSON.stringify({ format: 'html' }), 'alpha-project'),
      context('alpha-project')
    );
    expect(res.status).toBe(200);
    expect(h.listLessons).toHaveBeenCalledTimes(1);
    expect(h.listLessons).toHaveBeenCalledWith('alpha-project');
  });

  it('R2 returns the SCORM zip bytes with a zip content type and a .zip filename', async () => {
    const res = await POST(makeRequest(JSON.stringify({ format: 'scorm' })), context());
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('application/zip');
    expect(res.headers.get('content-disposition')).toMatch(/^attachment; filename="[^"]+\.zip"$/);
    expect(Buffer.from(await res.arrayBuffer())).toEqual(SCORM_SENTINEL);
    expect(h.scorm).toHaveBeenCalledTimes(1);
    expect(h.scorm).toHaveBeenCalledWith([fullLesson, secondLesson, thirdLesson], makeProjectMeta());
    expect(h.html).not.toHaveBeenCalled();
  });

  it('R3 returns the HTML string with an html content type and no SCORM call', async () => {
    const res = await POST(makeRequest(JSON.stringify({ format: 'html' })), context());
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    expect(res.headers.get('content-disposition')).toMatch(/^attachment; filename="[^"]+\.html"$/);
    expect(await res.text()).toBe(HTML_SENTINEL);
    expect(h.html).toHaveBeenCalledTimes(1);
    expect(h.html).toHaveBeenCalledWith([fullLesson, secondLesson, thirdLesson], makeProjectMeta());
    expect(h.scorm).not.toHaveBeenCalled();
  });

  it('R4 rejects a missing body, an unknown format, a non-string format and malformed JSON with 400', async () => {
    const bodies = [undefined, '{"format":"pdf"}', '{"format":1}', '{ not json'];
    for (const body of bodies) {
      const res = await POST(makeRequest(body), context());
      expect(res.status).toBe(400);
    }
    expect(h.scorm).not.toHaveBeenCalled();
    expect(h.html).not.toHaveBeenCalled();
  });

  it('R5 returns 404 with no absolute path for an unknown project or an empty lesson list', async () => {
    h.listLessons.mockRejectedValueOnce(new Error("Project 'missing' not found"));
    const unknown = await POST(makeRequest(JSON.stringify({ format: 'html' }), 'missing'), context('missing'));
    expect(unknown.status).toBe(404);
    expect(await unknown.text()).not.toMatch(/\/home\/|[A-Za-z]:\\/);

    h.listLessons.mockResolvedValueOnce([]);
    const empty = await POST(makeRequest(JSON.stringify({ format: 'html' })), context());
    expect(empty.status).toBe(404);
    expect(await empty.text()).not.toMatch(/\/home\/|[A-Za-z]:\\/);
    expect(h.html).not.toHaveBeenCalled();
  });

  it('R6 filters lesson ids in request order and rejects an unknown id without calling an exporter', async () => {
    const subset = await POST(
      makeRequest(JSON.stringify({ format: 'html', lesson_ids: ['l2', 'l1'] })),
      context()
    );
    expect(subset.status).toBe(200);
    expect(h.html).toHaveBeenCalledWith([secondLesson, fullLesson], makeProjectMeta());

    const omitted = await POST(makeRequest(JSON.stringify({ format: 'html' })), context());
    expect(omitted.status).toBe(200);
    expect(h.html).toHaveBeenLastCalledWith([fullLesson, secondLesson, thirdLesson], makeProjectMeta());

    const emptyArray = await POST(
      makeRequest(JSON.stringify({ format: 'html', lesson_ids: [] })),
      context()
    );
    expect(emptyArray.status).toBe(200);
    expect(h.html).toHaveBeenLastCalledWith([fullLesson, secondLesson, thirdLesson], makeProjectMeta());

    const duplicate = await POST(
      makeRequest(JSON.stringify({ format: 'html', lesson_ids: ['l1', 'l1'] })),
      context()
    );
    expect(duplicate.status).toBe(200);
    expect(h.html).toHaveBeenLastCalledWith([fullLesson], makeProjectMeta());

    const unknown = await POST(
      makeRequest(JSON.stringify({ format: 'html', lesson_ids: ['no-such-lesson'] })),
      context()
    );
    expect(unknown.status).toBe(400);
    expect(h.html).toHaveBeenCalledTimes(4);
    expect(h.scorm).not.toHaveBeenCalled();
  });

  it('R7 reads only through the filesystem module and product files hold no forbidden path', async () => {
    const res = await POST(
      makeRequest(JSON.stringify({ format: 'html', lesson_ids: ['l1', 'l2'] })),
      context()
    );
    expect(res.status).toBe(200);
    expect(h.readLesson).toHaveBeenCalledTimes(2);
    expect(h.readLesson).toHaveBeenCalledWith('proj-a', 'l1');
    expect(h.readLesson).toHaveBeenCalledWith('proj-a', 'l2');

    const productPaths = [
      path.join(process.cwd(), 'app/api/projects/[projectId]/export/route.ts'),
      path.join(process.cwd(), 'components/digital-export-control.tsx'),
      path.join(process.cwd(), 'app/projects/[projectId]/compile/page.tsx'),
    ];
    for (const productPath of productPaths) {
      const source = await fs.readFile(productPath, 'utf8');
      expect(source).not.toMatch(/fs\.readFile|level-tests|measure\/tracks|~\/Desktop/);
    }
  });

  it('R8 builds a safe attachment filename from hostile project id and metadata', async () => {
    h.readProjectMetadata.mockResolvedValueOnce(
      makeProjectMeta({ seriesName: 'Origins "3"../odd', levelNumber: 'A\r\n1' })
    );
    const res = await POST(
      makeRequest(JSON.stringify({ format: 'scorm' }), 'weird/../proj'),
      context('weird/../proj')
    );
    expect(res.status).toBe(200);
    const name = parsedFilename(res.headers.get('content-disposition'));
    expect(name).not.toBeNull();
    if (name === null) return;
    expect(name).not.toMatch(/["\r\n/\\]|\.\./);
    expect(name).toMatch(/\.zip$/);
    expect(/^[\x20-\x7E]+$/.test(name)).toBe(true);
  });

  it('R9 exports real lesson content from a temporary WORKBOOKS_ROOT', async () => {
    const savedRoot = process.env.WORKBOOKS_ROOT;
    const root = await fs.mkdtemp(path.join(os.tmpdir(), 'export-route-'));
    try {
      const projectDir = path.join(root, 'primary', 'proj-live');
      await fs.mkdir(projectDir, { recursive: true });
      await fs.writeFile(
        path.join(projectDir, 'project.json'),
        JSON.stringify(makeProjectMeta())
      );
      await fs.writeFile(path.join(projectDir, '01-First _workbook.json'), JSON.stringify(fullLesson));
      await fs.writeFile(path.join(projectDir, '02-Second _workbook.json'), JSON.stringify(secondLesson));
      process.env.WORKBOOKS_ROOT = root;
      h.useReal = true;

      const zipRes = await POST(makeRequest(JSON.stringify({ format: 'scorm' }), 'proj-live'), context('proj-live'));
      expect(zipRes.status).toBe(200);
      const zip = Buffer.from(await zipRes.arrayBuffer());
      expect(zip.subarray(0, 4)).toEqual(Buffer.from('PK\x03\x04'));
      const zipText = zip.toString('latin1');
      expect(zipText).toContain('imsmanifest.xml');
      expect(zipText).toMatch(/lessons\/[a-z0-9-]+\/index\.html/);

      const htmlRes = await POST(makeRequest(JSON.stringify({ format: 'html' }), 'proj-live'), context('proj-live'));
      expect(htmlRes.status).toBe(200);
      const html = await htmlRes.text();
      expect(html).toContain('<!DOCTYPE html>');
      expect(html).toContain(fullLesson.lesson_title);
      expect(html).toContain(secondLesson.lesson_title);
    } finally {
      h.useReal = false;
      if (savedRoot === undefined) delete process.env.WORKBOOKS_ROOT;
      else process.env.WORKBOOKS_ROOT = savedRoot;
      await fs.rm(root, { recursive: true, force: true });
    }
  });

  it('R10 contains an exporter rejection as 500 with no path in the body', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const leakedPath = '/home/daniebo/Desktop/Workbooks/dashboard';
      h.scorm.mockRejectedValueOnce(new Error(`Exporter failed at ${leakedPath}`));
      const res = await POST(makeRequest(JSON.stringify({ format: 'scorm' })), context());
      expect(res.status).toBe(500);
      const body = await res.text();
      expect(body).not.toContain(leakedPath);
      expect(body).not.toMatch(/\/home\/|[A-Za-z]:\\/);
      expect(errorSpy).toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });
});
