import { fontFaceCss, PRINT_FONT_FACES } from '../document-wrapper/print-fonts';
import type { ThemeColors } from '../document-wrapper/types';
import { wrapTeacherManualDocument } from '../teacher-manual/document-wrapper';
import { getTranslations, type SupportedLanguage } from '../teacher-manual/i18n';
import type { TeacherManualPaper } from '../teacher-manual/types';
import { storytimeLabels, type StorytimeLabels } from './i18n';
import type { BiText, StorytimeCheckItem, StorytimeNote, StorytimeStep, StorytimeWeek } from './schema';
import { STORYTIME_READER_PAGE_OFFSET, storytimeStepEntry } from './print/step-map';
import { storytimeReviewSoundRows } from './print/review-rows';
import { storytimeStepPage, type StorytimeBookPage, type StorytimeStepPage } from './print/step-pages';

/**
 * The Storytime template of the teacher manual generator (track storytime_week_package_20261022,
 * design §3 and §8): a title page, then per week a header page and one section per day. A day
 * section starts on a new page, so the teacher takes the page of the day. It uses the print wrapper
 * of the Primary manual (paper, fonts, the four note headings), not its Primary front matter.
 */

/** A garden green; it prints as a dark gray on the school's black-and-white printer. */
const THEME: ThemeColors = { primary: '#2e6b30', secondary: '#6b4f10', gradient: 'none' };

/** The step badge of the print teacher book (A-48 U8): a grey chip with the code of the step. The approved template has no badge. */
const BADGE_CSS = `
    .st-step-badge { display: inline-block; background: #ddd; color: #000; font-size: 8.5pt; font-weight: 700; padding: 0 4px; margin-right: 4px; border-radius: 2px; }`;

const CSS = `
    .st-week, .st-day { break-before: page; }
    .st-week-title { font-size: 18pt; color: ${THEME.primary}; margin: 0 0 10px 0; }
    .st-facts { width: 100%; border-collapse: collapse; font-size: 10pt; }
    .st-facts th, .st-facts td { border: 1px solid #999; padding: 4px 8px; text-align: left; vertical-align: top; }
    .st-facts th { width: 32%; }
    .st-day-title { font-size: 15pt; color: ${THEME.primary}; border-bottom: 2px solid ${THEME.primary}; padding-bottom: 4px; margin: 0 0 10px 0; }
    .st-min { font-weight: 600; color: #333; white-space: nowrap; }
    .st-opening { border: 1px solid #999; padding: 6px 10px; margin-bottom: 12px; font-size: 9.5pt; break-inside: avoid; }
    .st-opening h4, .st-opening h5 { margin: 4px 0; }
    .st-opening ol { margin: 0 0 4px 0; padding-left: 18px; }
    .st-card { display: inline-block; border: 1px solid #000; padding: 1px 6px; margin: 1px 3px 1px 0; }
    /* A step stays on one page: the teacher reads it while teaching. */
    .st-step { margin-bottom: 10px; break-inside: avoid; }
    .st-step .tm-teaching-notes { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; padding: 4px 0; }
    .st-title-series { font-size: 32pt; word-break: keep-all; overflow-wrap: normal; }
    .st-step-title { font-size: 11.5pt; margin: 8px 0 2px 0; color: ${THEME.primary}; }
    .st-en { font-weight: 400; color: #444; }
    .st-gloss { margin: 0 0 4px 12px; font-size: 9.5pt; }
    .st-variants { border-top: 1px dashed #999; padding: 4px 12px 0 12px; font-size: 9.5pt; break-inside: avoid; }
    .st-variants p { margin: 2px 0; }
    .st-moved { border-left: 4px solid #000; padding-left: 8px; }
    /* The heading of the moved steps stays with the first of them (Paged.js keeps a heading only inside one avoid block). */
    .st-moved-group { break-inside: avoid; }
    .st-prep { border: 2px solid #000; padding: 4px 10px; margin-bottom: 8px; font-size: 9.5pt; break-inside: avoid; }
    .st-prep h4 { margin: 2px 0; }
    .st-prep ul { margin: 0; padding-left: 18px; }
    .st-song { break-before: page; }
    .st-song table { width: 100%; border-collapse: collapse; font-size: 10pt; }
    .st-song th, .st-song td { border: 1px solid #999; padding: 3px 8px; text-align: left; vertical-align: top; }
    .st-song .st-part td { font-weight: 700; background: #eee; }
    /* Review weeks: the benchmark page, the class record sheet, and the reading record forms. */
    .st-bench, .st-record { break-before: page; }
    .st-bench h4 { margin: 10px 0 4px 0; color: ${THEME.primary}; }
    .st-bench ol { margin: 0 0 4px 0; padding-left: 20px; font-size: 10pt; }
    .st-strip { display: flex; flex-wrap: wrap; gap: 4px; margin: 4px 0 8px 0; }
    .st-strip span { display: inline-block; min-width: 26px; text-align: center; border: 1px solid #000; font-size: 20pt; padding: 2px 4px; }
    .st-record table { width: 100%; border-collapse: collapse; font-size: 9pt; }
    .st-record th, .st-record td { border: 1px solid #000; padding: 2px 4px; text-align: left; vertical-align: top; }
    .st-record td { height: 18px; }
    /* The name column takes the space: a child's full name fits on one line. */
    .st-record th:first-child { width: 4%; }
    .st-record th:nth-child(2) { width: 30%; }
    .st-form { break-inside: avoid; border: 1px solid #000; padding: 6px 10px; margin-bottom: 10px; font-size: 10pt; }
    .st-form h4 { margin: 0 0 4px 0; }
    .st-form p { margin: 3px 0; }
    .st-word { display: inline-block; border-bottom: 1px solid #000; padding: 0 2px 12px 2px; margin: 0 4px 6px 0; font-size: 12pt; }
`;

function escapeHtml(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

/**
 * The inline icon of a parent-share moment (FR-14, D22): a camera for a photo and a video camera for a
 * video, in black only, about 4 mm high. The element itself holds `data-share-media`, so the reader
 * finds the media of the shot.
 */
const SHARE_ICON: Record<'photo' | 'video', string> = {
    photo: '<svg class="st-share-icon" data-share-media="photo" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h3l2-2h8l2 2h3v11H3z"></path><circle cx="12" cy="13" r="3.5"></circle></svg>',
    video: '<svg class="st-share-icon" data-share-media="video" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="7" width="13" height="11" rx="2"></rect><path d="M15 11l6-3v10l-6-3z"></path></svg>',
};

/** The share texts of the teacher book (FR-14, D20, D22): the icon, the label, and the caption of a shot. */
const SHARE_CSS = `
    .st-share { border-left: 3px solid #000; padding-left: 6px; margin: 4px 0; font-size: 9.5pt; break-inside: avoid; }
    .st-share-icon { height: 4mm; width: auto; vertical-align: middle; margin-right: 4px; }
    .st-share-label { font-weight: 700; }
    .st-share-caption { margin: 2px 0; }
    .st-share-consent { border: 1px solid #000; padding: 2px 6px; margin: 4px 0; font-size: 9pt; break-inside: avoid; }
    .st-share-consent p { margin: 2px 0; }`;

/**
 * Keep the day heading, the lesson-start box, and the start of the opening box
 * on one page (Task 5.0). The heading and the box stay with the next box, and
 * a tall opening box may break so its first lines stay on the heading page.
 * Only later units take the rule, so the approved unit 1 HTML stays byte-equal
 * (FR-6.7).
 */
const KEEP_WITH_NEXT_CSS = `
    .st-day-title, .st-prep { break-after: avoid; }
    .st-opening { break-inside: auto; }`;


/** The Thai of a text in the Thai book when Daniel has written it, else the English. */
const pick = (t: BiText, lang: SupportedLanguage) => (lang === 'th' && t.th ? t.th : t.en);

/**
 * The four headings of a note. The teacher says the English in both books; the Thai book prints the
 * Thai of the other headings and adds the gloss under each English line.
 */
function renderNote(en: StorytimeNote, th: StorytimeNote | undefined, lang: SupportedLanguage): string {
    const h = getTranslations(lang).teachingNotes;
    const thai = lang === 'th' ? th : undefined;
    const note = thai ?? en;
    const list = (lines: string[]) => `<ul class="tm-note-list">${lines.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>`;
    const language = en.teacherLanguage
        .map((x, i) => `<p class="tm-language-quote">${escapeHtml(x)}</p>${thai?.teacherLanguage[i] ? `<p class="st-gloss">${escapeHtml(thai.teacherLanguage[i])}</p>` : ''}`)
        .join('');
    const section = (label: string, body: string, cls = '') => `<div class="tm-note-section${cls}"><h5 class="tm-note-title${cls ? ' tm-watch-title' : ''}" style="color: ${THEME.primary};">${escapeHtml(label)}</h5>${body}</div>`;
    return `
      <div class="tm-teaching-notes">
        ${section(h.teacherActions, list(note.teacherActions))}
        ${section(h.teacherLanguage, `<div class="tm-language-box">${language}</div>`)}
        ${section(h.studentActions, list(note.studentActions))}
        ${section(h.watchFor, `<ul class="tm-note-list tm-watch-list">${note.watchFor.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul>`, ' tm-watch-for')}
      </div>`;
}

function renderStep(step: StorytimeStep, lang: SupportedLanguage, l: StorytimeLabels, options: { title?: string; showMinutes?: boolean; loops?: boolean; questions?: StorytimeWeek['books'][number]['questions']; pageOf?: (stepId: string) => StorytimeStepPage | undefined; share?: { media: 'photo' | 'video'; caption: BiText }; consent?: boolean } = {}): string {
    const title = options.title !== undefined
        ? escapeHtml(options.title)
        : lang === 'th' && step.title.th ? `${escapeHtml(step.title.th)} <span class="st-en">(${escapeHtml(step.title.en)})</span>` : escapeHtml(step.title.en);
    const stepMinutes = options.loops ? step.loopMinutes ?? step.minutes : step.minutes;
    const minutes = options.showMinutes === false || (!options.loops && stepMinutes === 0) ? '' : ` <span class="st-min">${escapeHtml(l.minutes(stepMinutes))}</span>`;
    const variant = (label: string, t: BiText) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(pick(t, lang))}</p>`;
    const biLine = (t: BiText) => `<p>${escapeHtml(t.en)}</p>${lang === 'th' && t.th ? `<p class="st-gloss">${escapeHtml(t.th)}</p>` : ''}`;
    const routines = options.loops ? [
        step.blendDrill ? `<div class="st-loop"><h5>${escapeHtml(l.blendDrill)}</h5>${biLine(step.blendDrill.model)}${biLine(step.blendDrill.lead)}${biLine(step.blendDrill.test)}<p>${step.blendDrill.words.map((word) => escapeHtml(word.word)).join(', ')} — ${escapeHtml(String(step.blendDrill.repeats))}×</p>${biLine(step.blendDrill.correction)}</div>` : '',
        step.soundLoop ? `<div class="st-loop"><h5>${escapeHtml(l.soundLoop)}</h5>${biLine(step.soundLoop.correct)}${biLine(step.soundLoop.practise)}${biLine(step.soundLoop.retest)}</div>` : '',
        step.sightWords ? `<div class="st-loop"><h5>${escapeHtml(l.sightWords)}</h5><p>${step.sightWords.words.map(escapeHtml).join(', ')}</p>${biLine(step.sightWords.slide)}${biLine(step.sightWords.check)}<p>${escapeHtml(String(step.sightWords.seconds))} ${escapeHtml(l.secondsPerWord)}</p></div>` : '',
        step.id === 'D3' && options.questions ? `<div class="st-loop"><h5>${escapeHtml(l.questions)}</h5>${options.questions.map((question) => `<p>${escapeHtml(question.ask.en)} — ${escapeHtml(l.answer)}: ${escapeHtml(question.answer.word)} (${escapeHtml(l.page)} ${escapeHtml(String(question.answer.page + STORYTIME_READER_PAGE_OFFSET))})</p>${lang === 'th' && question.ask.th ? `<p class="st-gloss">${escapeHtml(question.ask.th)}</p>` : ''}`).join('')}</div>` : '',
    ].join('') : '';
    // The print teacher book (the page list is given) shows the badge that the student book page prints for the part (A6·D2 for the tricky words), else the step id (A-48 U8). The approved template keeps "A7 · title".
    const badge = storytimeStepEntry(step.id, { sharedWrite: false })?.code ?? step.id;
    const where = options.pageOf?.(step.id);
    const range = where ? (where.first === where.last ? `${where.first}` : `${where.first}–${where.last}`) : '';
    // "student book: x" names the printed page of the student book: "หนังสือนักเรียน หน้า N (x)" in the Thai book.
    const material = (item: string): string => {
        const named = /^student book: (.+)$/.exec(item);
        if (!named || !where) return item;
        return lang === 'th' ? `หนังสือนักเรียน หน้า ${range} (${named[1]})` : `student book, page ${range}: ${named[1]}`;
    };
    // The share moment of the step (FR-14): the icon of the media, its label, and the caption of its day.
    // The Thai book prints the Thai caption and then the English one, because the post holds both.
    const share = options.share;
    const shareBlock = share ? `
      <div class="st-share">
        ${SHARE_ICON[share.media]}<span class="st-share-label">${escapeHtml(share.media === 'photo' ? l.sharePhoto : l.shareVideo)}</span>
        ${lang === 'th' && share.caption.th ? `<p class="st-share-caption">${escapeHtml(share.caption.th)}</p>` : ''}
        <p class="st-share-caption">${escapeHtml(share.caption.en)}</p>
      </div>` : '';
    // The consent line and the length line print once in each week part, at the first shot of day 1 (D20).
    const consentBlock = options.consent ? `
      <div class="st-share-consent"><p>${escapeHtml(l.shareConsent)}</p><p>${escapeHtml(l.shareLength)}</p></div>` : '';
    return `
    <div class="st-step${step.moved ? ' st-moved' : ''}">
      <h4 class="st-step-title">${options.pageOf ? `<span class="st-step-badge" data-part="step-badge">${escapeHtml(badge)}</span> ` : `${escapeHtml(step.id)} · `}${title}${minutes}</h4>
      ${step.materials.length ? `<p class="st-gloss"><strong>${escapeHtml(l.materials)}:</strong> ${escapeHtml(step.materials.map(material).join(', '))}</p>` : ''}
      ${renderNote(step.en, step.th, lang)}${routines ? `\n      ${routines}` : ''}${shareBlock}${consentBlock}
      <div class="st-variants">
        ${variant(l.easier, step.easier)}
        ${variant(l.harder, step.harder)}
        ${variant(l.group, step.group)}
      </div>
    </div>`;
}

/** Splits "a, b, "Hello, I Am Pip" (song, karaoke)" at the commas outside quotes and parentheses. */
function splitList(text: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let quoted = false;
    let start = 0;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (c === '"') quoted = !quoted;
        else if (!quoted && c === '(') depth++;
        else if (!quoted && c === ')') depth = Math.max(0, depth - 1);
        else if (c === ',' && !quoted && depth === 0) {
            parts.push(text.slice(start, i));
            start = i + 1;
        }
    }
    parts.push(text.slice(start));
    return parts.map((x) => x.trim()).filter(Boolean);
}

/**
 * The materials of a week, once each: items of one kind ("picture cards: nest, net") become one item
 * with every word once, in the order of first use. A word that one item repeats ("letter cards: p, a, n, n")
 * keeps that count.
 * @param items The materials of every step.
 * @returns The merged list.
 */
export function mergeMaterials(items: string[]): string[] {
    const order: string[] = [];
    const lists = new Map<string, string[]>();
    for (const item of items) {
        const m = item.match(/^([^:]+):\s*(.+)$/);
        const key = m ? m[1].trim() : item;
        if (!lists.has(key)) {
            lists.set(key, []);
            order.push(key);
        }
        if (!m) continue;
        // A part that one item repeats (letter cards: p, a, n, n) keeps its count; the same part in two items counts once.
        const list = lists.get(key)!;
        const seen = new Map<string, number>();
        for (const part of splitList(m[2])) {
            const n = (seen.get(part) ?? 0) + 1;
            seen.set(part, n);
            if (list.filter((x) => x === part).length < n) list.push(part);
        }
    }
    return order.map((key) => (lists.get(key)!.length ? `${key}: ${lists.get(key)!.join(', ')}` : key));
}

function renderHeader(w: StorytimeWeek, lang: SupportedLanguage, l: StorytimeLabels): string {
    const { focus, books, song, home } = w;
    const rows: [string, string][] = [];
    if (focus.element) rows.push([l.element, `${focus.element.graphemes.join(', ')} ${focus.element.sound}: ${pick(focus.element.action, lang)}`]);
    rows.push([l.paSkill, pick(focus.paSkill, lang)]);
    rows.push([l.frame, focus.frame]);
    if (focus.family.words.length) rows.push([l.family, `${pick(focus.family.name, lang)}: ${focus.family.words.map((x) => x.word).join(', ')}`]);
    if (focus.trickyWords.length) rows.push([l.tricky, focus.trickyWords.join(', ')]);
    for (const b of books) rows.push([b.kind === 'readalong' ? l.readAlong : l.decodable, b.title]);
    if (song) rows.push([l.song, song.title]);
    if (w.block) {
        rows.push([l.block, l.weeksList(w.block.weeks)]);
        const plan = [...w.block.days].sort((a, b) => a.day - b.day).map((d) => `${l.day(d.day)}: ${[d.weeks.length ? l.weeksList(d.weeks) : '', d.note ? pick(d.note, lang) : ''].filter(Boolean).join(', ')}`);
        rows.push([l.dayPlan, plan.join('; ')]);
    }
    if (w.benchmark) rows.push([l.benchmark, pick(w.benchmark.title, lang)]);
    if (home) rows.push([l.homeLine, pick(home.line, lang)]);
    const materials = mergeMaterials(w.scripts.flatMap((s) => s.steps.flatMap((st) => st.materials)));
    if (materials.length) rows.push([l.materials, materials.join('; ')]);
    const kind = w.meta.kind === 'review' ? ` (${l.reviewWeek})` : '';
    return `
  <section class="st-week" id="week-${w.meta.week}">
    <h2 class="st-week-title">${escapeHtml(l.week(w.meta.week))}: ${escapeHtml(w.meta.title)}${escapeHtml(kind)}</h2>
    <table class="st-facts">${rows.map(([k, v]) => `<tr><th>${escapeHtml(k)}</th><td>${escapeHtml(v)}</td></tr>`).join('')}</table>
  </section>`;
}

/**
 * The HTML of one week: the header page and the five day sections.
 * @param w The parsed week.
 * @param lang The book language. The Thai book prints the English of a part that has no Thai yet.
 * @param options The draft loops, the student-book page list, and the parent-share moments (`share`).
 * @returns The HTML.
 */
export function renderStorytimeWeek(w: StorytimeWeek, lang: SupportedLanguage, options: { loops?: boolean; studentBookPages?: StorytimeBookPage[]; share?: boolean } = {}): string {
    const l = storytimeLabels(lang);
    const pageOf = options.studentBookPages ? (stepId: string) => storytimeStepPage(options.studentBookPages!, w.meta.week, stepId) : undefined;
    const scripts = [...w.scripts].sort((a, b) => a.day - b.day);
    // The share moment of each step of the week (FR-14). A moved step prints in another day's section, so
    // the map holds the shots of the whole week. The consent lines print at the first shot of the first day
    // that has a share (D20, Q18).
    const shares = new Map<string, { media: 'photo' | 'video'; caption: BiText }>();
    let consentStep: string | undefined;
    if (options.share) {
        for (const s of scripts) {
            if (!s.share) continue;
            if (consentStep === undefined) consentStep = s.share.shots[0]?.step;
            for (const shot of s.share.shots) shares.set(shot.step, { media: shot.media, caption: s.share.caption });
        }
    }
    const shareOf = (stepId: string) => (options.share ? shares.get(stepId) : undefined);
    const consentOf = (stepId: string) => options.share === true && stepId === consentStep;
    const days = scripts.map((s, i) => {
        const prep = s.prep.length ? `<div class="st-prep"><h4>${escapeHtml(l.prep)}</h4><ul>${s.prep.map((x) => `<li>${escapeHtml(pick(x, lang))}</li>`).join('')}</ul></div>` : '';
        const strip = w.review.find((r) => r.day === s.day)?.cards ?? [];
        const kinds = (['sound', 'tricky', 'frame', 'word'] as const).filter((k) => strip.some((c) => c.kind === k));
        const stripHtml = strip.length
            ? kinds.map((k) => `<p><strong>${escapeHtml(l.cardKinds[k])}:</strong> ${strip.filter((c) => c.kind === k).map((c) => `<span class="st-card">${escapeHtml(c.text)}</span>`).join('')}</p>`).join('')
            : `<p>${escapeHtml(l.noCards)}</p>`;
        const isOpeningSongStep = (st: StorytimeStep) => st.minutes === 0 && st.materials.some((material) => /^karaoke videos:/i.test(material));
        const recall = i > 0 ? scripts[i - 1].steps.filter((st) => st.moved && !isOpeningSongStep(st)) : [];
        const recallMinutes = recall.reduce((n, st) => n + st.minutes, 0);
        const moved = s.steps.filter((st) => st.moved && !(i === scripts.length - 1 && isOpeningSongStep(st)));
        const openingSongs = [
            ...(i > 0 ? scripts[i - 1].steps.filter((st) => st.moved && isOpeningSongStep(st)) : []),
            ...s.steps.filter((st) => !st.moved && isOpeningSongStep(st)),
            ...(i === scripts.length - 1 ? s.steps.filter((st) => st.moved && isOpeningSongStep(st)) : []),
        ];
        const soundGame = w.opening?.pa[s.day - 1];
        const medley = w.block?.days.find((d) => d.day === s.day)?.medley;
        const item = (x: string, j: number) => (j === 1 && soundGame ? l.soundGame(pick(soundGame, lang)) : j === 2 && medley ? l.medley(medley.map((t) => `"${t}"`).join(', ')) : x);
        const openingSongItem = item(l.openingSteps[2], 2);
        return `
  <section class="st-day" id="week-${w.meta.week}-day-${s.day}">
    <h3 class="st-day-title">${escapeHtml(l.day(s.day))} · ${escapeHtml(l.script(s.id, pick(s.title, lang)))} <span class="st-min">${escapeHtml(l.minutes(w.meta.periodMinutes))}</span></h3>
    ${prep}
    <div class="st-opening">
      <h4>${escapeHtml(l.opening(w.meta.openingMinutes, recallMinutes))}</h4>
      <ol>${l.openingSteps.map((x, j) => `<li>${escapeHtml(item(x, j))}${j === 2 ? openingSongs.map((st) => renderStep(st, lang, l, { title: openingSongItem, showMinutes: false, pageOf, share: shareOf(st.id), consent: consentOf(st.id) })).join('') : ''}</li>`).join('')}</ol>
      <h5>${escapeHtml(l.strip)}</h5>
      ${stripHtml}${options.loops && s.recall ? `\n      <h5>${escapeHtml(l.recallLoop)}</h5><p>${escapeHtml(s.recall.ask.en)}</p>${lang === 'th' && s.recall.ask.th ? `<p class="st-gloss">${escapeHtml(s.recall.ask.th)}</p>` : ''}<p>${s.recall.items.map((card) => `<span class="st-card">${escapeHtml(card.text)}</span>`).join('')}</p>` : ''}
    </div>
    ${movedGroup(l.recall, recall, lang, l, pageOf, shareOf, consentOf)}
    ${s.steps.filter((st) => !st.moved && !isOpeningSongStep(st)).map((st) => renderStep(st, lang, l, { loops: options.loops, pageOf, share: shareOf(st.id), consent: consentOf(st.id), questions: st.id === 'D3' ? w.books.find((book) => book.kind === 'readalong')?.questions : undefined })).join('')}
    ${i === scripts.length - 1 ? movedGroup(l.nextOpening, moved, lang, l, pageOf, shareOf, consentOf) : ''}
  </section>`;
    });
    return renderHeader(w, lang, l) + days.join('') + renderBenchmark(w, lang, l) + renderSong(w, lang, l);
}

/** The rows of the class record sheet: one a child, for a class of up to 30 (design §3.5). */
const RECORD_ROWS = 30;

/** What the teacher says for one paper item, with the answer of a circle item. */
function paperItem(item: StorytimeCheckItem, l: StorytimeLabels): string {
    switch (item.kind) {
        case 'circle-picture':
            return `${l.pictureItem[item.position](item.sound)}: ${item.pictures.join(', ')} (${l.answer}: ${item.answer})`;
        case 'circle-word':
            return `${l.circleWord}: ${item.words.join(', ')} (${l.answer}: ${item.answer})`;
        case 'write-letter':
            return item.sound ? `${l.writeLetterFor(item.sound)} (${l.answer}: ${item.letter})` : l.writeLetter(item.letter);
        case 'write-word':
            return l.writeWord(item.word);
        case 'picture-sort':
            // The key names only the pictures that the student page prints in the row (A-48 part F F3).
            return `${l.pictureSort[item.position]}: ${storytimeReviewSoundRows(item.groups).map((row) => `${row.sound}: ${row.targets.join(', ')}`).join('; ')}`;
    }
}

/**
 * The answer key of the extra review page of a day (print spec P9-B11): each sentence with the number of the picture row that
 * holds its picture, then the sentence that the child reads. The heading is the review page heading with the suffix "more".
 * @param day The review day.
 * @param l The labels of the manual language.
 * @returns The HTML, or an empty string when the day has no extra page.
 */
function moreKey(day: NonNullable<StorytimeWeek['block']>['days'][number], l: StorytimeLabels): string {
    const more = day.paperMore;
    if (!more) return '';
    const items = more.pairs.map((pair, index) => `<li>${escapeHtml(pair.text)} = the picture in row ${more.pictureOrder.indexOf(index) + 1}</li>`).join('');
    return `<p><strong>${escapeHtml(l.reviewPage(day.day))} more</strong></p><ol>${items}<li>${escapeHtml(more.read.text)}</li></ol>`;
}

/**
 * The benchmark of a review week (design §3.5): the page that the teacher reads from (the paper items,
 * the one-to-one script, the letter strip, the sound cards, the blend words, and the reading record),
 * the class record sheet, and one reading record form for each decodable.
 */
function renderBenchmark(w: StorytimeWeek, lang: SupportedLanguage, l: StorytimeLabels): string {
    const b = w.benchmark;
    if (!b) return '';
    const { paper, oneToOne: o, readingRecord: r } = b;
    const pictures = paper.items.filter((i) => i.kind === 'circle-picture' || i.kind === 'circle-word').length;
    const written = paper.items.length - pictures;
    const c = l.recordColumns;
    const columns = [c.no, c.name, `${c.letters} /${o.letters.length}`, `${c.sounds} /${o.sounds.length}`, `${c.blend} /${o.blend.length}`, `${c.pictures} /${pictures}`, `${c.written} /${written}`, c.book, c.accuracy, c.date];
    const rows = Array.from({ length: RECORD_ROWS }, (_, i) => `<tr><td>${i + 1}</td>${columns.slice(1).map(() => '<td></td>').join('')}</tr>`).join('');
    const forms = r.books
        .map(
            (book) => `
    <div class="st-form">
      <h4>${escapeHtml(l.readingForm(book.title, book.week))}</h4>
      <p>${escapeHtml(l.formChild)}: ____________________ ${escapeHtml(l.formDate)}: ____________</p>
      ${book.pages.map((page) => `<p>${page.split(/\s+/).map((x) => `<span class="st-word">${escapeHtml(x)}</span>`).join('')}</p>`).join('')}
      <p>${l.formTotals.map((x) => `${escapeHtml(x)}: ______`).join(' ')}</p>
    </div>`,
        )
        .join('');
    // The answer key of the review pages (the paper center, one page a day).
    const days = [...(w.block?.days ?? [])].filter((d) => d.paper.length).sort((x, y) => x.day - y.day);
    const pages = days.length
        ? `<h4>${escapeHtml(l.reviewPages)}</h4>${days.map((d) => `<p><strong>${escapeHtml(l.reviewPage(d.day))}</strong></p><ol>${d.paper.map((item) => `<li>${escapeHtml(paperItem(item, l))}</li>`).join('')}</ol>${moreKey(d, l)}`).join('')}`
        : '';
    return `
  <section class="st-bench" id="week-${w.meta.week}-benchmark">
    <h3 class="st-day-title">${escapeHtml(pick(b.title, lang))}</h3>
    <h4>${escapeHtml(l.paperPart(paper.minutes))}</h4>
    <ol>${paper.items.map((item) => `<li>${escapeHtml(paperItem(item, l))}</li>`).join('')}</ol>
    <p><strong>${escapeHtml(l.pass)}:</strong> ${escapeHtml(pick(paper.pass, lang))}</p>
    <h4>${escapeHtml(l.oneToOne(o.minutes))}</h4>
    ${renderNote(o.en, o.th, lang)}
    <p><strong>${escapeHtml(l.letterStrip(o.letterPass, o.letters.length))}</strong></p>
    <div class="st-strip">${o.letters.map((x) => `<span>${escapeHtml(x)}</span>`).join('')}</div>
    <p><strong>${escapeHtml(l.soundCards(o.soundPass, o.sounds.length))}:</strong> ${o.sounds.map((x) => `<span class="st-card">${escapeHtml(x)}</span>`).join('')}</p>
    <p><strong>${escapeHtml(l.blendWords(o.blendPass, o.blend.length))}</strong></p>
    <ol>${o.blend.map((x) => `<li>${escapeHtml(x.sounds)} → ${escapeHtml(x.word)}</li>`).join('')}</ol>
    <h4>${escapeHtml(l.readingRecord(r.minutes, r.pass))}</h4>
    <p>${escapeHtml(l.formMarks)}</p>
    ${pages}
  </section>
  <section class="st-record" id="week-${w.meta.week}-record">
    <h3 class="st-day-title">${escapeHtml(l.recordSheet)}</h3>
    <table><tr>${columns.map((x) => `<th>${escapeHtml(x)}</th>`).join('')}</tr>${rows}</table>
  </section>
  <section class="st-record" id="week-${w.meta.week}-forms">${forms}
  </section>`;
}

/** A heading and moved steps: the heading and the first step in one block, the other steps after it. */
function movedGroup(heading: string, steps: StorytimeStep[], lang: SupportedLanguage, l: StorytimeLabels, pageOf?: (stepId: string) => StorytimeStepPage | undefined, shareOf?: (stepId: string) => { media: 'photo' | 'video'; caption: BiText } | undefined, consentOf?: (stepId: string) => boolean): string {
    if (!steps.length) return '';
    const [first, ...rest] = steps.map((st) => renderStep(st, lang, l, { pageOf, share: shareOf?.(st.id), consent: consentOf?.(st.id) }));
    return `<div class="st-moved-group"><h4>${escapeHtml(heading)}</h4>${first}</div>${rest.join('')}`;
}

/** The choreography sheet of the song (design §6.3): each line with its action, in the order sung. */
function renderSong(w: StorytimeWeek, lang: SupportedLanguage, l: StorytimeLabels): string {
    const song = w.song;
    if (!song) return '';
    const rows: string[] = [];
    let part = '';
    for (const line of song.lines) {
        if (line.part !== part) {
            part = line.part;
            rows.push(`<tr class="st-part"><td colspan="2">${escapeHtml(l.parts[line.part])}</td></tr>`);
        }
        const note = line.note ? `<br><em>${escapeHtml(pick(line.note, lang))}</em>` : '';
        const thai = l.gestures[line.gesture];
        rows.push(`<tr><td>${escapeHtml(line.text)}${note}</td><td>${escapeHtml(line.gesture)}${thai ? ` (${escapeHtml(thai)})` : ''}</td></tr>`);
    }
    const { intro, outro } = song.choreography;
    return `
  <section class="st-song" id="week-${w.meta.week}-song">
    <h3 class="st-day-title">${escapeHtml(l.songActions(song.title))}</h3>
    ${intro ? `<p><strong>${escapeHtml(l.songStart)}:</strong> ${escapeHtml(pick(intro, lang))}</p>` : ''}
    <table><tr><th>${escapeHtml(l.lyricLine)}</th><th>${escapeHtml(l.action)}</th></tr>${rows.join('')}</table>
    ${outro ? `<p><strong>${escapeHtml(l.songEnd)}:</strong> ${escapeHtml(pick(outro, lang))}</p>` : ''}
  </section>`;
}

export interface StorytimeManualOptions {
    lang?: SupportedLanguage;
    /** Print the draft teaching loops. Defaults to off for the approved proof. */
    loops?: boolean;
    /** Print the draft parent-share moments (FR-14). Defaults to off, so every earlier build stays byte-equal (D21). */
    share?: boolean;
    /** `a4` (the office print, default) or `book` (the printer's page). */
    paper?: TeacherManualPaper;
    /** The page list of the student book of the unit (`storytimeStudentBookPages`); the steps then name the printed pages. */
    studentBookPages?: StorytimeBookPage[];
}

/**
 * Compiles the teacher book of one Storytime level: the title page and every week in week order.
 * @param weeks The parsed weeks of one level.
 * @param options The language and the paper.
 * @returns The HTML document and the week count. Throws when the weeks are of more than one level.
 */
export function compileStorytimeManual(weeks: StorytimeWeek[], options: StorytimeManualOptions = {}): { html: string; weekCount: number } {
    const lang = options.lang ?? 'en';
    const levels = [...new Set(weeks.map((w) => w.meta.level))];
    if (levels.length > 1) throw new Error(`A Storytime manual holds one level; these weeks are of levels ${levels.join(', ')}`);
    const l = storytimeLabels(lang);
    const level = levels[0] ?? 1;
    const levelLabel = l.level(level, l.grades[level]);
    const title = `
  <div class="tm-title-page">
    <div class="tm-title-content" style="border-color: ${THEME.primary};">
      <div class="tm-title-badge">${escapeHtml(l.badge)}</div>
      <div class="tm-title-divider" style="background: ${THEME.primary};"></div>
      <h1 class="tm-title-series st-title-series" style="color: ${THEME.primary};">${escapeHtml(l.product)}</h1>
      <p class="tm-title-level">${escapeHtml(levelLabel)}</p>
      <p class="tm-title-subtitle" style="color: ${THEME.secondary};">${escapeHtml(l.subtitle)}</p>
    </div>
  </div>`;
    const body = [...weeks].sort((a, b) => a.meta.week - b.meta.week).map((w) => renderStorytimeWeek(w, lang, { loops: options.loops, share: options.share, studentBookPages: options.studentBookPages })).join('\n');
    const html = wrapTeacherManualDocument(title, body, '', {
        seriesName: l.product,
        seriesLevel: levelLabel,
        cefrLevel: '',
        type: 'primary',
        theme: THEME,
        lang,
        paper: options.paper ?? 'a4',
    });
    // The English book also has Thai text (a Thai letter in a step): the Thai print font, not a system font.
    const thaiInEnglish = lang === 'en' && /[\u0e00-\u0e7f]/.test(body)
        ? `${fontFaceCss(PRINT_FONT_FACES.filter((f) => f.family === 'Sarabun'))}\n    body, body * { font-family: 'Open Sans', 'Sarabun', sans-serif; }`
        : '';
    // In the head, not the body: Paged.js reads its page breaks only from the head styles. The share style is
    // added only with the share option, so every earlier build stays byte-equal (D21). The keep-with-next
    // style is added only for later units, so the unit 1 snapshot hashes do not change (FR-6.7, Task 5.0).
    const keepWithNext = weeks.some((w) => w.meta.unit > 1) ? KEEP_WITH_NEXT_CSS : '';
    return { html: html.replace('</head>', `<style>${CSS}${options.studentBookPages ? BADGE_CSS : ''}${options.share ? SHARE_CSS : ''}${keepWithNext}${thaiInEnglish}</style>\n</head>`), weekCount: weeks.length };
}
