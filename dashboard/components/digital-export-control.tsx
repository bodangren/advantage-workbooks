'use client';

import { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type ExportFormat = 'scorm' | 'html';

/**
 * Parse the labeled filename out of a Content-Disposition header value.
 * @param header The raw header value, or null when the header is absent.
 * @returns The quoted filename, or null when the header holds none.
 */
function parseHeaderFilename(header: string | null): string | null {
  if (header === null) return null;
  const match = /(?:^|;)\s*filename="([^"]*)"/.exec(header);
  return match === null ? null : match[1];
}

/**
 * Sanitize a download filename with the same rule as the export route.
 * Lowercases the stem, replaces runs of unsafe characters with `-`, keeps a
 * safe extension, and falls back to a local name when the header is absent.
 * @param raw The filename parsed from the response header, or null.
 * @param format The export format used for the fallback extension.
 * @returns A safe ASCII filename with the right extension.
 */
function sanitizeDownloadFilename(raw: string | null, format: ExportFormat): string {
  const fallbackExtension = format === 'html' ? 'html' : 'zip';
  if (raw === null || raw === '') return `export.${fallbackExtension}`;
  let stem = raw;
  let extension = fallbackExtension;
  const dot = raw.lastIndexOf('.');
  if (dot > 0) {
    stem = raw.slice(0, dot);
    const cleanedExtension = raw
      .slice(dot + 1)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '');
    if (cleanedExtension !== '') extension = cleanedExtension;
  }
  let clean = stem
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (clean === '') clean = 'export';
  return `${clean}.${extension}`;
}

/**
 * Interactive digital export control with a format dropdown, a loading spinner,
 * and an error state. Selecting a format POSTs once to the project export route
 * and downloads the returned file through a temporary anchor.
 * @param props The component props.
 * @param props.projectId The project id used in the export request URL.
 * @returns The export control element.
 */
export function DigitalExportControl({ projectId }: { projectId: string }) {
  const [format, setFormat] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef(false);

  /**
   * POST the selected format and download the returned file.
   * A second call while a request is pending returns at once, so two rapid
   * selections give one POST.
   * @param selected The export format to request.
   */
  async function runExport(selected: ExportFormat): Promise<void> {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/projects/${projectId}/export`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ format: selected }),
      });
      if (!response.ok) {
        let message = 'Export failed';
        try {
          const data = (await response.json()) as { error?: unknown };
          if (data !== null && typeof data.error === 'string' && data.error !== '') {
            message = data.error;
          }
        } catch {
          // Keep the default message when the error body is not JSON.
        }
        setError(message);
        return;
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = sanitizeDownloadFilename(
        parseHeaderFilename(response.headers.get('content-disposition')),
        selected,
      );
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Export failed');
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  /**
   * Handle a format selection from the dropdown.
   * @param value The selected format value.
   */
  function handleValueChange(value: string): void {
    if (value !== 'scorm' && value !== 'html') return;
    setFormat(value);
    void runExport(value);
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={format} onValueChange={handleValueChange} disabled={pending}>
        <SelectTrigger aria-label="Export format">
          <SelectValue placeholder="Export Digital" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="scorm">SCORM 1.2 Package</SelectItem>
          <SelectItem value="html">Standalone HTML</SelectItem>
        </SelectContent>
      </Select>
      <Button
        onClick={() => {
          if (format === 'scorm' || format === 'html') void runExport(format);
        }}
        disabled={pending || (format !== 'scorm' && format !== 'html')}
      >
        {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Export Digital
      </Button>
      {pending ? <span role="status">Exporting…</span> : null}
      {error !== null ? <span role="alert">{error}</span> : null}
    </div>
  );
}
