'use client';

import { useState } from 'react';
import type { DragEvent } from 'react';
import { GripVertical, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { LESSON_SECTION_IDS } from '@/lib/workbook-schema';
import type { LessonSectionId, SectionBuilderProps } from './types';

/**
 * The drag payload type that holds the section id.
 */
const MIME_ID = 'application/x-lesson-section-id';

/**
 * The drag payload type that holds the drag kind: a card or a palette item.
 */
const MIME_KIND = 'application/x-lesson-section-kind';

/**
 * The 13 ids of the default order: the first 13 ids of the schema list.
 */
const DEFAULT_IDS: readonly LessonSectionId[] = LESSON_SECTION_IDS.slice(0, 13);

/**
 * The 15 known ids, in canonical order.
 */
const KNOWN_IDS: readonly LessonSectionId[] = LESSON_SECTION_IDS;

/**
 * The known ids as a set. A set never answers `constructor` or `__proto__`.
 */
const KNOWN_ID_SET: ReadonlySet<string> = new Set<string>(KNOWN_IDS);

/**
 * The card label of every known id: the secondary print title of the section.
 */
const SECTION_LABELS: Record<LessonSectionId, string> = {
  'before-you-read': 'Before You Read',
  'key-vocabulary': 'Key Vocabulary',
  'read-the-article': 'Read the Article',
  'collect-vocabulary': 'Collect Vocabulary',
  'deep-reading-notes': 'Deep Reading Notes',
  'collect-sentences': 'Collect Sentences',
  'comprehension-check': 'Comprehension Check',
  'short-answer': 'Short Answer Question',
  'vocabulary-practice': 'Vocabulary Practice',
  'sentence-practice': 'Sentence Practice',
  'writing-practice': 'Writing Practice',
  'language-questions': 'Language Questions',
  'lesson-reflection': 'Lesson Reflection',
  crossword: 'Crossword Puzzle',
  'word-search': 'Word Search',
};

/**
 * Whether two prop values hold the same ids in the same order. The stored value
 * can be any JSON value, because the GET route returns unvalidated data, so a
 * value that is not an array equals only itself.
 * @param a The first value.
 * @param b The second value.
 * @returns True when both values hold the same ids in the same order.
 */
function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  const aIsArray = Array.isArray(a);
  const bIsArray = Array.isArray(b);
  if (aIsArray !== bIsArray) return false;
  if (!aIsArray) return false;
  const left = a as readonly unknown[];
  const right = b as readonly unknown[];
  if (left.length !== right.length) return false;
  return left.every((entry, index) => entry === right[index]);
}

/**
 * Whether two lists hold the same ids in the same order.
 * @param a The first list.
 * @param b The second list.
 * @returns True when both lists hold the same ids in the same order.
 */
function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((entry, index) => entry === b[index]);
}

/**
 * The known, unique ids of a prop value, in prop order. An empty list gives the
 * 13 default ids, so a hand-edited lesson never shows an empty column.
 * @param value The prop value.
 * @returns The ids to show.
 */
function normalize(value: unknown): LessonSectionId[] {
  const seen = new Set<string>();
  const known: LessonSectionId[] = [];
  if (Array.isArray(value)) {
    for (const entry of value) {
      if (typeof entry !== 'string') continue;
      if (!KNOWN_ID_SET.has(entry)) continue;
      if (seen.has(entry)) continue;
      seen.add(entry);
      known.push(entry as LessonSectionId);
    }
  }
  return known.length > 0 ? known : [...DEFAULT_IDS];
}

/**
 * Edits the order of the lesson sections of one lesson. The author drags a
 * card to move it, drags a palette item to add it, and uses the trash button
 * to remove it. The component never changes the order on its own: it calls
 * `onChange` only after a user action.
 *
 * @param props - The current order plus an onChange callback; see SectionBuilderProps.
 * @returns The Section Builder card.
 */
export function SectionBuilder({ section_order, onChange }: SectionBuilderProps) {
  const [local, setLocal] = useState<LessonSectionId[]>(() => normalize(section_order));
  const [previousProp, setPreviousProp] = useState<unknown>(section_order);

  // Resync the local copy when the prop value changes. The comparison happens
  // during render, so no effect copies the prop into the state.
  if (!sameValue(previousProp, section_order)) {
    setPreviousProp(section_order);
    setLocal(normalize(section_order));
  }

  const active = local;
  const activeSet = new Set<string>(active);
  const palette = KNOWN_IDS.filter((id) => !activeSet.has(id));

  const handleDragStart = (event: DragEvent<HTMLElement>, id: LessonSectionId, kind: 'card' | 'palette') => {
    const transfer = event.dataTransfer;
    if (!transfer) return;
    transfer.effectAllowed = 'move';
    transfer.setData(MIME_ID, id);
    transfer.setData(MIME_KIND, kind);
  };

  const readDrag = (event: DragEvent<HTMLElement>): { id: LessonSectionId; kind: 'card' | 'palette' } | null => {
    const transfer = event.dataTransfer;
    if (!transfer) return null;
    const kind = transfer.getData(MIME_KIND);
    if (kind !== 'card' && kind !== 'palette') return null;
    const id = transfer.getData(MIME_ID);
    if (!KNOWN_ID_SET.has(id)) return null;
    return { id: id as LessonSectionId, kind };
  };

  const applyDrop = (event: DragEvent<HTMLElement>, target: LessonSectionId | null) => {
    const drag = readDrag(event);
    if (!drag) return;
    const current = active;
    const currentSet = new Set<string>(current);
    if (drag.kind === 'card') {
      if (!currentSet.has(drag.id)) return;
    } else if (currentSet.has(drag.id)) {
      return;
    }
    const withoutDragged = current.filter((id) => id !== drag.id);
    const at = target === null ? withoutDragged.length : withoutDragged.indexOf(target);
    if (at < 0) return;
    const next = [...withoutDragged.slice(0, at), drag.id, ...withoutDragged.slice(at)];
    if (sameList(next, current)) return;
    setLocal(next);
    onChange(next);
  };

  const handleCardDrop = (event: DragEvent<HTMLDivElement>, id: LessonSectionId) => {
    event.preventDefault();
    event.stopPropagation();
    applyDrop(event, id);
  };

  const handleEndDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    applyDrop(event, null);
  };

  const handleColumnDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    applyDrop(event, null);
  };

  const handleDragOver = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
  };

  const handleRemove = (id: LessonSectionId) => {
    if (active.length <= 1) return;
    const next = active.filter((entry) => entry !== id);
    if (next.length === active.length) return;
    setLocal(next);
    onChange(next);
  };

  const handleReset = () => {
    setLocal([...DEFAULT_IDS]);
    onChange(undefined);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lesson Sections</CardTitle>
        <CardDescription>
          Drag a section to change the order of the lesson. The order is saved with the lesson.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Sections in this lesson</p>
          <div
            data-testid="active-sections"
            className="space-y-2"
            onDragOver={handleDragOver}
            onDrop={handleColumnDrop}
          >
            {active.map((id) => (
              <div
                key={id}
                data-testid="section-card"
                data-section-id={id}
                draggable
                onDragStart={(event) => handleDragStart(event, id, 'card')}
                onDragOver={handleDragOver}
                onDrop={(event) => handleCardDrop(event, id)}
                className="flex items-center gap-2 rounded-md border bg-muted/40 px-3 py-2"
              >
                <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span className="flex-1 text-sm">{SECTION_LABELS[id]}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${SECTION_LABELS[id]}`}
                  disabled={active.length <= 1}
                  onClick={() => handleRemove(id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
            <div
              data-testid="active-drop-end"
              className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground"
              onDragOver={handleDragOver}
              onDrop={handleEndDrop}
            >
              Drop a section here to put it at the end.
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset to default
          </Button>
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground uppercase tracking-wide">Available sections</p>
          <div data-testid="available-sections" className="space-y-2">
            {palette.map((id) => (
              <div
                key={id}
                data-testid="palette-item"
                data-section-id={id}
                draggable
                onDragStart={(event) => handleDragStart(event, id, 'palette')}
                className="flex items-center gap-2 rounded-md border border-dashed px-3 py-2 text-sm"
              >
                <Plus className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <span>{SECTION_LABELS[id]}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
