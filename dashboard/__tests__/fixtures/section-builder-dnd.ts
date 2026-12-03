import { fireEvent } from '@testing-library/react';
import { WorkbookLessonSchema } from '@/lib/workbook-schema';

/**
 * Drag-and-drop helpers of the Phase 4 Section Builder tests
 * (track advanced_layout_component_customization_20260408). All text is
 * English and synthetic. This file holds no test.
 */

/** The stub payload that the tests hand to `fireEvent` for a drag. */
export interface StubTransfer {
  effectAllowed: string;
  dropEffect: string;
  setData: (type: string, value: string) => void;
  getData: (type: string) => string;
}

/**
 * Makes an empty drag payload. `setData` stores by type and `getData` reads
 * the stored value back, or `''` when the type was never stored.
 * @returns The empty payload.
 */
export function makeTransfer(): StubTransfer {
  const data = new Map<string, string>();
  return {
    effectAllowed: '',
    dropEffect: '',
    setData(type: string, value: string) {
      data.set(type, String(value));
    },
    getData(type: string) {
      return data.get(type) ?? '';
    },
  };
}

/**
 * Makes a payload that answers `value` for every type. Foreign drops use it,
 * so the component under test cannot read a known id from any type name.
 * @param value The answer for every `getData` call.
 * @returns The foreign payload.
 */
export function garbageTransfer(value: unknown): StubTransfer {
  return {
    effectAllowed: '',
    dropEffect: '',
    setData() {},
    getData() {
      return value as string;
    },
  };
}

/** Which of the two events ran its `preventDefault` handler. */
export interface DragFlags {
  overPrevented: boolean;
  dropPrevented: boolean;
}

/** `fireEvent` returns false when the event was canceled. */
function wasPrevented(result: boolean): boolean {
  return result === false;
}

/**
 * Fires `dragstart` on the source, `dragover` and `drop` on the target, and
 * `dragend` on the source, all with one transfer object.
 * @param source The dragged card or palette item.
 * @param target The drop target.
 * @param transfer The shared payload; a fresh one when absent.
 * @returns Which events the component prevented.
 */
export function drag(source: Element, target: Element, transfer?: StubTransfer): DragFlags {
  const shared = transfer ?? makeTransfer();
  fireEvent.dragStart(source, { dataTransfer: shared });
  const overPrevented = wasPrevented(fireEvent.dragOver(target, { dataTransfer: shared }));
  const dropPrevented = wasPrevented(fireEvent.drop(target, { dataTransfer: shared }));
  fireEvent.dragEnd(source, { dataTransfer: shared });
  return { overPrevented, dropPrevented };
}

/**
 * Fires `dragover` and `drop` on the target with no preceding `dragstart`,
 * as a foreign drop does.
 * @param target The drop target.
 * @param transfer The foreign payload; a fresh empty one when absent.
 * @returns Which events the component prevented.
 */
export function dropOnly(target: Element, transfer?: StubTransfer): DragFlags {
  const shared = transfer ?? makeTransfer();
  const overPrevented = wasPrevented(fireEvent.dragOver(target, { dataTransfer: shared }));
  const dropPrevented = wasPrevented(fireEvent.drop(target, { dataTransfer: shared }));
  return { overPrevented, dropPrevented };
}

/**
 * Whether a value is a valid `section_order`: the schema check itself,
 * never a digit or a word in a message.
 * @param value The emitted value.
 * @returns True when the schema accepts it.
 */
export function isValidOrder(value: unknown): boolean {
  return WorkbookLessonSchema.shape.section_order.safeParse(value).success;
}
