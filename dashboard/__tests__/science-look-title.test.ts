/**
 * Green test for the printed size of the Science step title.
 *
 * Track: science_p3_book1_lessons_2_14 (lessons 2 to 14).
 * Review finding C-F1: the visible text of a step title printed at 14 pt,
 * because the rules .bl-th and .bl-en set 14 pt on the two visible spans
 * inside the step heading. The acceptance set of spec.md holds 18 pt for the
 * step title, so the two spans need their own rule.
 *
 * The test renders a synthetic lesson, reads the real markup of a step
 * heading, and computes the effective font size of each visible title span
 * from the CSS of getScienceStyles(). It uses cascade order and specificity.
 * The body text outside a heading stays at 14 pt, and the badge stays at 14 pt.
 *
 * Synthetic fixtures only, imported from the existing fixture module. No real
 * node id, no lesson text, no Thai.
 */
import { describe, expect, it } from 'vitest';
import { renderScienceLesson } from '../lib/science/render';
import { getScienceStyles } from '../lib/science/styles';
import { buildScienceLesson } from './fixtures/science-fixtures';

type ElementContext = {
    tag: string;
    classes: string[];
    attributes: Record<string, string>;
};

type CssRule = {
    selector: string;
    specificity: number[];
    order: number;
    fontSizePt: number | null;
};

type FontSize = {
    pt: number | null;
    selector: string | null;
};

const TITLE_PT = 18;
const BODY_PT = 14;
const BADGE_PT = 14;

/**
 * Parses an HTML string into a document.
 * @param html The HTML text.
 * @returns The parsed document.
 */
function parse(html: string): Document {
    return new DOMParser().parseFromString(html, 'text/html');
}

/**
 * Reads the visible text of an element.
 * @param element The element, or null.
 * @returns The text with the white space collapsed.
 */
function textOf(element: Element | null): string {
    return (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Counts the parts of a selector that set its specificity.
 * @param selector One selector of one rule.
 * @returns The id, class and type counts.
 */
function specificityOf(selector: string): number[] {
    const ids = (selector.match(/#[A-Za-z0-9_-]+/g) ?? []).length;
    const attributes = (selector.match(/\[[^\]]*\]/g) ?? []).length;
    const pseudoClasses = (selector.match(/:[A-Za-z-]+/g) ?? []).length;
    const withoutAttributes = selector.replace(/\[[^\]]*\]/g, '');
    const classes = (withoutAttributes.match(/\.[A-Za-z0-9_-]+/g) ?? []).length;
    const types = (withoutAttributes.replace(/\.[A-Za-z0-9_-]+/g, ' ').match(/\b[A-Za-z][A-Za-z0-9-]*/g) ?? []).length;
    return [ids, classes + attributes + pseudoClasses, types];
}

/**
 * Compares two specificity counts.
 * @param a The first count.
 * @param b The second count.
 * @returns A positive number when the first count wins.
 */
function compareSpecificity(a: number[], b: number[]): number {
    for (let index = 0; index < 3; index += 1) {
        if (a[index] !== b[index]) return a[index] - b[index];
    }
    return 0;
}

/**
 * Parses the CSS text into one rule per selector, in source order.
 * @param css The CSS text.
 * @returns The rules with their specificity and their font size.
 */
function parseRules(css: string): CssRule[] {
    const rules: CssRule[] = [];
    const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
    let order = 0;
    let index = 0;
    while (index < text.length) {
        const open = text.indexOf('{', index);
        if (open < 0) break;
        const close = text.indexOf('}', open);
        if (close < 0) break;
        const selectorText = text.slice(index, open).trim();
        const body = text.slice(open + 1, close);
        const sizeMatch = /font-size:\s*([\d.]+)pt/.exec(body);
        const fontSizePt = sizeMatch ? Number(sizeMatch[1]) : null;
        if (selectorText.length > 0 && !selectorText.startsWith('@')) {
            for (const part of selectorText.split(',')) {
                const selector = part.trim();
                if (selector.length === 0) continue;
                rules.push({ selector, specificity: specificityOf(selector), order, fontSizePt });
                order += 1;
            }
        }
        index = close + 1;
    }
    return rules;
}

/**
 * Reads one element of a selector, such as a tag, a class or an attribute.
 * @param compound One compound selector, without a combinator.
 * @param element The element to test.
 * @returns True when the element matches the compound.
 */
function matchesCompound(compound: string, element: ElementContext): boolean {
    const typeMatch = /^([A-Za-z][A-Za-z0-9-]*)/.exec(compound);
    if (typeMatch && typeMatch[1].toLowerCase() !== element.tag) return false;
    const withoutAttributes = compound.replace(/\[[^\]]*\]/g, '');
    const classes = withoutAttributes.match(/\.([A-Za-z0-9_-]+)/g) ?? [];
    for (const name of classes) {
        if (!element.classes.includes(name.slice(1))) return false;
    }
    const attributes = compound.match(/\[[^\]]*\]/g) ?? [];
    for (const raw of attributes) {
        const body = raw.slice(1, -1);
        const pair = /^([^=]+)=["']?([^"']*)["']?$/.exec(body);
        if (pair) {
            if (element.attributes[pair[1].trim()] !== pair[2].trim()) return false;
        } else if (!(body.trim() in element.attributes)) {
            return false;
        }
    }
    return true;
}

/**
 * Tests one selector against an element and its ancestors.
 * @param selector The selector of one rule.
 * @param element The element to test.
 * @param ancestors The ancestors, nearest first.
 * @returns True when the selector matches the element.
 */
function matchesSelector(selector: string, element: ElementContext, ancestors: ElementContext[]): boolean {
    if (/[>+~]/.test(selector)) return false;
    const compounds = selector.split(/\s+/).filter((part) => part.length > 0);
    if (compounds.length === 0) return false;
    if (!matchesCompound(compounds[compounds.length - 1], element)) return false;
    let cursor = 0;
    for (let index = compounds.length - 2; index >= 0; index -= 1) {
        let found = false;
        while (cursor < ancestors.length) {
            const candidate = ancestors[cursor];
            cursor += 1;
            if (matchesCompound(compounds[index], candidate)) {
                found = true;
                break;
            }
        }
        if (!found) return false;
    }
    return true;
}

/**
 * Reads the tag, the classes and the attributes of an element.
 * @param element The element.
 * @returns The context of the element.
 */
function contextOf(element: Element): ElementContext {
    const attributes: Record<string, string> = {};
    for (const attribute of Array.from(element.attributes)) {
        attributes[attribute.name] = attribute.value;
    }
    return { tag: element.tagName.toLowerCase(), classes: Array.from(element.classList), attributes };
}

/**
 * Reads the ancestors of an element, nearest first.
 * @param element The element.
 * @returns The contexts of the ancestors.
 */
function ancestorsOf(element: Element): ElementContext[] {
    const ancestors: ElementContext[] = [];
    let parent = element.parentElement;
    while (parent) {
        ancestors.push(contextOf(parent));
        parent = parent.parentElement;
    }
    return ancestors;
}

/**
 * Finds the rule that sets the font size of an element.
 * @param rules The rules of the CSS.
 * @param element The element to test.
 * @param ancestors The ancestors, nearest first.
 * @returns The winning rule, or null when no rule sets the size.
 */
function winningRule(rules: CssRule[], element: ElementContext, ancestors: ElementContext[]): CssRule | null {
    let winner: CssRule | null = null;
    for (const rule of rules) {
        if (rule.fontSizePt === null) continue;
        if (!matchesSelector(rule.selector, element, ancestors)) continue;
        if (winner === null) {
            winner = rule;
            continue;
        }
        const order = compareSpecificity(rule.specificity, winner.specificity);
        if (order > 0 || (order === 0 && rule.order > winner.order)) winner = rule;
    }
    return winner;
}

/**
 * Computes the effective font size of an element.
 * @param rules The rules of the CSS.
 * @param element The element to test.
 * @param ancestors The ancestors, nearest first.
 * @returns The size in points and the selector that set it.
 */
function effectiveFontSize(rules: CssRule[], element: ElementContext, ancestors: ElementContext[]): FontSize {
    const own = winningRule(rules, element, ancestors);
    if (own) return { pt: own.fontSizePt, selector: own.selector };
    const parent = ancestors[0];
    if (!parent) return { pt: null, selector: null };
    return effectiveFontSize(rules, parent, ancestors.slice(1));
}

/**
 * Computes the effective font size of an element of the document.
 * @param rules The rules of the CSS.
 * @param element The element, or null.
 * @returns The size in points and the selector that set it.
 */
function fontSizeOf(rules: CssRule[], element: Element | null): FontSize {
    if (!element) return { pt: null, selector: null };
    return effectiveFontSize(rules, contextOf(element), ancestorsOf(element));
}

describe('TL1 printed step title size', () => {
    it('prints the visible text of every step title at 18pt', async () => {
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const rules = parseRules(getScienceStyles());
        const headings = Array.from(doc.querySelectorAll('section.science-step h2'));
        expect(headings.length).toBe(12);
        for (const heading of headings) {
            const th = heading.querySelector('span.bl > span.bl-th');
            const en = heading.querySelector('span.bl > span.bl-en');
            expect(th, 'the Thai slot of the title is missing').not.toBeNull();
            expect(en, 'the English title is missing').not.toBeNull();
            expect(textOf(th)).not.toBe('');
            expect(textOf(en)).not.toBe('');
            expect(fontSizeOf(rules, th).pt, `the title slot of ${heading.textContent}`).toBe(TITLE_PT);
            expect(fontSizeOf(rules, en).pt, `the title text of ${heading.textContent}`).toBe(TITLE_PT);
        }
    });
});

describe('TL2 body type guard', () => {
    it('holds the body text outside a heading at 14pt', async () => {
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const rules = parseRules(getScienceStyles());
        const bodies = Array.from(doc.querySelectorAll('section.science-step p.frame span.bl-en'));
        expect(bodies.length).toBeGreaterThan(0);
        for (const body of bodies) {
            expect(fontSizeOf(rules, body).pt).toBe(BODY_PT);
        }
    });
    it('holds the step badge at 14pt', async () => {
        const html = await renderScienceLesson(buildScienceLesson() as never);
        const doc = parse(html);
        const rules = parseRules(getScienceStyles());
        const badges = Array.from(doc.querySelectorAll('section.science-step h2 [data-step-badge]'));
        expect(badges.length).toBe(12);
        for (const badge of badges) {
            expect(fontSizeOf(rules, badge).pt).toBe(BADGE_PT);
        }
    });
});
