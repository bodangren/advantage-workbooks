import { NextRequest, NextResponse } from 'next/server';
import { listLessons, readLesson, readProjectMetadata } from '@/lib/filesystem';
import type { ProjectMetadata } from '@/lib/filesystem';
import { generateScormPackage } from '@/lib/exporters/scorm-exporter';
import { generateStandaloneHtml } from '@/lib/exporters/html-exporter';
import type { WorkbookLesson } from '@/lib/workbook-schema';

type ExportFormat = 'scorm' | 'html';

/**
 * Build a header-safe attachment filename from project metadata or the project id.
 * Lowercases the base, replaces runs of unsafe characters with `-`, and trims
 * leading and trailing `-`, so the name holds no quote, CR, LF, `/`, `\`, or `..`.
 * @param metadata The project metadata, or null when the project has none.
 * @param decodedProjectId The decoded project id fallback.
 * @param extension The file extension without the dot.
 * @returns A safe ASCII filename with the requested extension.
 */
function buildExportFilename(
  metadata: { seriesName?: unknown; levelNumber?: unknown } | null,
  decodedProjectId: string,
  extension: 'zip' | 'html',
): string {
  const series = metadata !== null && typeof metadata.seriesName === 'string' ? metadata.seriesName : '';
  const level = metadata !== null && typeof metadata.levelNumber === 'string' ? metadata.levelNumber : '';
  const base = series.trim() !== '' ? `${series} ${level}`.trim() : decodedProjectId;
  let slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (slug === '') slug = 'export';
  return `${slug}.${extension}`;
}

/**
 * POST handler for the interactive digital export of one project.
 * Reads `{ format: 'scorm' | 'html', lesson_ids?: string[] }` from the JSON body,
 * loads lessons through `lib/filesystem.ts` only, and returns the exporter output
 * as a download with `Content-Type` and `Content-Disposition` headers.
 * Unknown projects and empty lesson lists give 404; bad input gives 400; an
 * exporter rejection gives a generic 500 with no path in the body.
 * @param request The incoming POST request with the export options as JSON.
 * @param params The route params promise holding the project id.
 * @returns The SCORM zip or standalone HTML as a download, or a JSON error.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ projectId: string }> },
) {
  let rawProjectId: string;
  try {
    ({ projectId: rawProjectId } = await params);
  } catch (error) {
    console.error('Failed to resolve export route params:', error);
    return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  }

  let decodedProjectId: string;
  try {
    decodedProjectId = decodeURIComponent(rawProjectId);
  } catch {
    return NextResponse.json({ error: 'Invalid project id' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
  const format: unknown =
    body !== null && typeof body === 'object'
      ? (body as { format?: unknown }).format
      : undefined;
  if (format !== 'scorm' && format !== 'html') {
    return NextResponse.json({ error: 'Unknown export format' }, { status: 400 });
  }
  const exportFormat: ExportFormat = format;

  let lessonFiles: Awaited<ReturnType<typeof listLessons>>;
  try {
    lessonFiles = await listLessons(decodedProjectId);
  } catch (error) {
    console.error('Failed to list lessons for digital export:', error);
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }
  if (lessonFiles.length === 0) {
    return NextResponse.json({ error: 'No lessons found in this project' }, { status: 404 });
  }

  const rawIds: unknown =
    body !== null && typeof body === 'object'
      ? (body as { lesson_ids?: unknown }).lesson_ids
      : undefined;
  let wantedIds: string[] | null = null;
  if (rawIds !== undefined && rawIds !== null) {
    if (!Array.isArray(rawIds) || rawIds.some((id) => typeof id !== 'string')) {
      return NextResponse.json({ error: 'Invalid lesson id list' }, { status: 400 });
    }
    if (rawIds.length > 0) {
      const uniqueIds: string[] = [];
      const seen = new Set<string>();
      for (const id of rawIds as string[]) {
        if (!seen.has(id)) {
          seen.add(id);
          uniqueIds.push(id);
        }
      }
      const knownIds = new Set(lessonFiles.map((file) => file.id));
      if (uniqueIds.some((id) => !knownIds.has(id))) {
        return NextResponse.json({ error: 'Unknown lesson id' }, { status: 400 });
      }
      wantedIds = uniqueIds;
    }
  }
  const selectedIds = wantedIds ?? lessonFiles.map((file) => file.id);

  let metadata: Awaited<ReturnType<typeof readProjectMetadata>>;
  try {
    metadata = await readProjectMetadata(decodedProjectId);
  } catch (error) {
    console.error('Failed to read project metadata for digital export:', error);
    metadata = null;
  }
  const rawMeta: { seriesName?: unknown; levelNumber?: unknown; cefrLevel?: unknown } | null =
    metadata !== null && typeof metadata === 'object' && !Array.isArray(metadata)
      ? (metadata as { seriesName?: unknown; levelNumber?: unknown; cefrLevel?: unknown })
      : null;
  // Per-field fallback, as the sibling compile route does: an incomplete or
  // wrong-typed project.json still exports with a named title, never 'undefined'.
  const seriesName =
    typeof rawMeta?.seriesName === 'string' && rawMeta.seriesName.trim() !== ''
      ? rawMeta.seriesName
      : 'Reading Advantage';
  const levelNumber = typeof rawMeta?.levelNumber === 'string' ? rawMeta.levelNumber : '';
  const cefrLevel = typeof rawMeta?.cefrLevel === 'string' ? rawMeta.cefrLevel : 'A1';
  const projectMeta: ProjectMetadata = { seriesName, levelNumber, cefrLevel };

  let lessons: WorkbookLesson[];
  try {
    lessons = [];
    for (const id of selectedIds) {
      lessons.push(await readLesson(decodedProjectId, id));
    }
  } catch (error) {
    console.error('Failed to read lessons for digital export:', error);
    return NextResponse.json({ error: 'Failed to load lessons' }, { status: 500 });
  }

  const extension = exportFormat === 'scorm' ? 'zip' : 'html';
  const filename = buildExportFilename(metadata, decodedProjectId, extension);
  const disposition = `attachment; filename="${filename}"`;

  try {
    if (exportFormat === 'scorm') {
      const buffer = await generateScormPackage(lessons, projectMeta);
      return new Response(new Uint8Array(buffer), {
        status: 200,
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': disposition,
        },
      });
    }
    const html = generateStandaloneHtml(lessons, projectMeta);
    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': disposition,
      },
    });
  } catch (error) {
    console.error('Failed to build digital export:', error);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
