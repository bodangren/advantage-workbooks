import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DigitalExportControl } from '@/components/digital-export-control';

/**
 * Phase 4 fix round, W-TOOLBAR and Review A gaps F1 to F3.
 *
 * The Select stand-in keeps the value / onValueChange contract and replaces
 * only Radix pointer internals, which jsdom lacks. It does not replace the
 * POST, the Blob byte sink or the anchor download.
 *
 * W-TOOLBAR is a class-based guard. It does not start a browser: the UX
 * re-review at 820x1180 and 375x667 measures the real rendered control bounds.
 * All fixtures are synthetic English and no lesson data file is read.
 */

vi.mock('@/components/ui/select', async () => {
  const React = await import('react');
  type ValueSetter = (value: string) => void;
  const ValueContext = React.createContext<ValueSetter>(() => {});

  return {
    Select: ({
      value,
      onValueChange,
      disabled,
      children,
    }: {
      value?: string;
      onValueChange?: ValueSetter;
      disabled?: boolean;
      children?: React.ReactNode;
    }) =>
      React.createElement(
        ValueContext.Provider,
        { value: onValueChange ?? (() => {}) },
        React.createElement(
          'div',
          {
            'data-testid': 'export-select',
            'data-value': value ?? '',
            'data-disabled': disabled ? 'true' : 'false',
          },
          children
        )
      ),
    SelectTrigger: ({ children }: { children?: React.ReactNode }) =>
      React.createElement('div', null, children),
    SelectValue: ({ placeholder }: { placeholder?: string }) =>
      React.createElement('span', null, placeholder),
    SelectContent: ({ children }: { children?: React.ReactNode }) =>
      React.createElement('div', null, children),
    SelectItem: ({
      value,
      children,
      disabled,
    }: {
      value: string;
      children?: React.ReactNode;
      disabled?: boolean;
    }) => {
      const setValue = React.useContext(ValueContext);
      return React.createElement(
        'button',
        { type: 'button', 'data-value': value, disabled, onClick: () => setValue(value) },
        children
      );
    },
  };
});

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({ projectId: 'test-project' }),
}));

const OBJECT_URL = 'blob:http://localhost/export-fix';
type ClickRecord = { download: string; href: string };
const clicks: ClickRecord[] = [];
const seenBlobs: Blob[] = [];

/** A minimal ok Response stand-in carrying a named header and a chosen Blob. */
function okResponse(disposition: string | null, blob: Blob): Response {
  return {
    ok: true,
    status: 200,
    blob: vi.fn().mockResolvedValue(blob),
    headers: {
      get: (name: string) =>
        name.toLowerCase() === 'content-disposition' ? disposition : null,
    },
  } as unknown as Response;
}

/** Select a format through the stand-in option button. */
function chooseFormat(format: string) {
  const label = format === 'scorm' ? 'SCORM 1.2 Package' : 'Standalone HTML';
  fireEvent.click(screen.getByRole('button', { name: label }));
}

/** Read a Blob's bytes. The jsdom Blob here has no arrayBuffer method. */
function readBytes(blob: Blob): Promise<Uint8Array> {
  return new Promise<Uint8Array>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error ?? new Error('FileReader failed'));
    reader.readAsArrayBuffer(blob);
  });
}

describe('Phase 4 fix round: toolbar, wiring, button action and download bytes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clicks.length = 0;
    seenBlobs.length = 0;
    URL.createObjectURL = vi.fn((object: Blob | MediaSource) => {
      if (!(object instanceof Blob)) throw new Error('createObjectURL did not receive a Blob');
      seenBlobs.push(object);
      return OBJECT_URL;
    }) as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn(() => {}) as typeof URL.revokeObjectURL;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicks.push({ download: this.download, href: this.href });
    });
    global.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('W-TOOLBAR: the toolbar wraps or scrolls and the export root stays shrinkable', () => {
    const page = readFileSync(
      path.join(process.cwd(), 'app/projects/[projectId]/compile/page.tsx'),
      'utf8'
    );
    const control = readFileSync(
      path.join(process.cwd(), 'components/digital-export-control.tsx'),
      'utf8'
    );
    const printAt = page.indexOf('<Button onClick={handlePrint}');
    expect(printAt, 'Print button in the compile page').toBeGreaterThan(-1);
    const divTags = [...page.slice(0, printAt).matchAll(/<div className="([^"]*)">/g)];
    expect(divTags.length, 'a toolbar div before Print').toBeGreaterThan(0);
    const toolbarClass = divTags[divTags.length - 1][1];
    expect(toolbarClass, 'toolbar allows narrow widths').toMatch(/flex-wrap|overflow-x-auto/);
    const root = /<div className="([^"]*)">\s*<Select\b/.exec(control);
    expect(root, 'control root div').not.toBeNull();
    if (root === null) return;
    expect(root[1], 'control root is shrinkable').not.toMatch(/shrink-0|flex-none|w-\[|min-w-\[/);
  });

  it('GAP-WIRING: the compile page renders DigitalExportControl beside Print', () => {
    const page = readFileSync(
      path.join(process.cwd(), 'app/projects/[projectId]/compile/page.tsx'),
      'utf8'
    );
    expect(page).toMatch(
      /import\s*\{\s*DigitalExportControl\s*\}\s*from\s*'@\/components\/digital-export-control'/
    );
    const printAt = page.indexOf('<Button onClick={handlePrint}');
    const controlAt = page.indexOf('<DigitalExportControl projectId={projectId} />');
    const backAt = page.indexOf('Back to Project');
    expect(printAt, 'Print button').toBeGreaterThan(-1);
    expect(controlAt, 'DigitalExportControl line').toBeGreaterThan(-1);
    expect(controlAt, 'control rendered after Print').toBeGreaterThan(printAt);
    expect(backAt, 'Back to Project rendered after control').toBeGreaterThan(controlAt);
    expect(page.slice(printAt, controlAt), 'no toolbar close between Print and control').not.toContain(
      '</div>'
    );
  });

  it('GAP-ACTION: clicking Export Digital posts once with the chosen format and project id path', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      okResponse('attachment; filename="origins-3-1.html"', new Blob(['exported'], { type: 'text/html' }))
    );
    render(<DigitalExportControl projectId="test-project" />);
    chooseFormat('html');
    await waitFor(() => expect(clicks).toHaveLength(1));

    // The selection itself already posted once. Clear that call so the next
    // call can only come from the button's own onClick handler.
    (global.fetch as ReturnType<typeof vi.fn>).mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Export Digital' }));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    const [url, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/api/projects/test-project/export');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ format: 'html' });
    await waitFor(() => expect(clicks).toHaveLength(2));
  });

  it('GAP-BYTES: the download Blob holds the response bytes and the anchor name comes from the header', async () => {
    const bytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x0a, 0x2d, 0x46, 0x49, 0x58, 0x45, 0x44]);
    const bodyBlob = new Blob([bytes], { type: 'application/zip' });
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      okResponse('attachment; filename="origins-3-1.zip"', bodyBlob)
    );
    render(<DigitalExportControl projectId="test-project" />);
    chooseFormat('scorm');

    await waitFor(() => expect(clicks).toHaveLength(1));
    expect(seenBlobs).toHaveLength(1);
    const passed = await readBytes(seenBlobs[0]);
    expect(Array.from(passed)).toEqual(Array.from(bytes));
    expect(clicks[0].download).toBe('origins-3-1.zip');
    expect(clicks[0].href).toBe(OBJECT_URL);
  });
});
