import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DigitalExportControl } from '@/components/digital-export-control';

/** A narrow Select stand-in: real Radix pointer internals are absent in jsdom. */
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

const OBJECT_URL = 'blob:http://localhost/export-1';

const createObjectURL = vi.fn((object: Blob | MediaSource) => {
  if (!(object instanceof Blob)) throw new Error('createObjectURL did not receive a Blob');
  return OBJECT_URL;
});
const revokeObjectURL = vi.fn((url: string) => {
  if (url !== OBJECT_URL) throw new Error('revokeObjectURL received an unexpected url');
});
const clicks: Array<{ download: string; href: string }> = [];

/** A minimal ok Response stand-in with the header names the control reads. */
function okResponse(disposition: string | null): Response {
  return {
    ok: true,
    status: 200,
    blob: vi.fn().mockResolvedValue(new Blob(['exported'], { type: 'text/plain' })),
    headers: {
      get: (name: string) =>
        name.toLowerCase() === 'content-disposition' ? disposition : null,
    },
  } as unknown as Response;
}

/** A minimal error Response stand-in carrying the server error text. */
function errorResponse(message: string): Response {
  return {
    ok: false,
    status: 500,
    json: vi.fn().mockResolvedValue({ error: message }),
    headers: { get: () => null },
  } as unknown as Response;
}

/** Select a format through the stand-in option button. */
function chooseFormat(format: string) {
  const label = format === 'scorm' ? 'SCORM 1.2 Package' : 'Standalone HTML';
  fireEvent.click(screen.getByRole('button', { name: label }));
}

describe('Export Digital control', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clicks.length = 0;
    URL.createObjectURL = createObjectURL as typeof URL.createObjectURL;
    URL.revokeObjectURL = revokeObjectURL as typeof URL.revokeObjectURL;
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

  it('U1 renders the Export Digital control with both format labels and a value flow', async () => {
    render(<DigitalExportControl projectId="test-project" />);
    expect(screen.getAllByRole('button', { name: /export digital/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'SCORM 1.2 Package' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Standalone HTML' })).toBeInTheDocument();

    chooseFormat('html');
    await waitFor(() =>
      expect(screen.getByTestId('export-select')).toHaveAttribute('data-value', 'html')
    );
  });

  it('U2 posts scorm once and downloads one zip with a revoke', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      okResponse('attachment; filename="origins-3-1.zip"')
    );
    render(<DigitalExportControl projectId="test-project" />);
    chooseFormat('scorm');

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    const [url, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/api/projects/test-project/export');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ format: 'scorm' });

    await waitFor(() => expect(createObjectURL).toHaveBeenCalledTimes(1));
    expect(createObjectURL.mock.calls[0][0]).toBeInstanceOf(Blob);
    expect(clicks).toHaveLength(1);
    expect(clicks[0].download).toBe('origins-3-1.zip');
    expect(clicks[0].href).toBe(OBJECT_URL);
    expect(document.querySelectorAll('a[download]')).toHaveLength(0);
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith(OBJECT_URL);
  });

  it('U3 posts html once and downloads one html file', async () => {
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue(
      okResponse('attachment; filename="origins-3-1.html"')
    );
    render(<DigitalExportControl projectId="test-project" />);
    chooseFormat('html');

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    const [url, init] = (global.fetch as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/api/projects/test-project/export');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ format: 'html' });
    await waitFor(() => expect(clicks).toHaveLength(1));
    expect(clicks[0].download).toBe('origins-3-1.html');
    expect(revokeObjectURL).toHaveBeenCalledWith(OBJECT_URL);
  });

  it('U4 shows a spinner while the fetch is pending and posts once for two rapid clicks', async () => {
    let resolveFetch: (response: Response) => void = () => {};
    const pending = new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    });
    (global.fetch as ReturnType<typeof vi.fn>).mockResolvedValue(pending);
    render(<DigitalExportControl projectId="test-project" />);

    chooseFormat('scorm');
    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument());
    chooseFormat('scorm');
    expect(global.fetch).toHaveBeenCalledTimes(1);

    resolveFetch(okResponse('attachment; filename="origins-3-1.zip"'));
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
    expect(clicks).toHaveLength(1);
  });

  it('U5 shows the error text for a bad response and a rejected fetch, then retries', async () => {
    (global.fetch as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce(errorResponse('Export failed for this project'))
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(okResponse('attachment; filename="origins-3-1.zip"'));
    render(<DigitalExportControl projectId="test-project" />);

    chooseFormat('scorm');
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Export failed for this project')
    );
    expect(clicks).toHaveLength(0);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    chooseFormat('html');
    await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument());
    expect(clicks).toHaveLength(0);

    chooseFormat('html');
    await waitFor(() => expect(clicks).toHaveLength(1));
    expect(global.fetch).toHaveBeenCalledTimes(3);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('U6 sanitizes a hostile header filename and falls back safely when absent', async () => {
    (global.fetch as ReturnType<typeof vi.fn>)
      .mockResolvedValueOnce(okResponse('attachment; filename="Bad\r\n/Origins\\3.1.zip"'))
      .mockResolvedValueOnce(okResponse(null));
    render(<DigitalExportControl projectId="test-project" />);

    chooseFormat('scorm');
    await waitFor(() => expect(clicks).toHaveLength(1));
    expect(clicks[0].download).not.toMatch(/["\r\n/\\]|\.\./);
    expect(clicks[0].download).toMatch(/\.zip$/);
    expect(/^[\x20-\x7E]+$/.test(clicks[0].download)).toBe(true);

    chooseFormat('html');
    await waitFor(() => expect(clicks).toHaveLength(2));
    expect(clicks[1].download).toMatch(/^[A-Za-z0-9._-]+\.html$/);
  });
});
