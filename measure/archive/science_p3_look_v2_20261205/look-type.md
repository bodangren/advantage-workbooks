# Type sizes: Science Advantage P3 Book 1, lesson 1, look v2

Track: `science_p3_look_v2_20261205`. Task 2. Written 2026-12-05.
The source of the current sizes is `dashboard/lib/science/styles.ts`, the function `getScienceStyles`.
This file records the sizes and the test of each size. It changes no code. It holds no Thai text.

## 1. The current sizes

| Rule | What it sets today | Where it sits |
|---|---|---|
| `.science-lesson` | `font-size: 10.5pt`, `line-height: 1.4` | The body of the book |
| `.bl-en` | `font-size: 10.5pt` | The English line of a bilingual field, the body type of the book |
| `.bl-th` | `font-size: 10pt` | The Thai line of a bilingual field |
| `.science-step h2` | `font-size: 12pt`, `break-after: avoid` | The step heading |
| `.science-lesson-header h1` | `font-size: 18pt` | The lesson title |

## 2. The target sizes for v2

The target is a book that a Primary 3 pupil can read at arm's length. Every target is larger than the
current body size of 10.5 pt.

| Element | Target | Why | Rule that carries it |
|---|---|---|---|
| Body text | At least `14pt` | The body must read at arm's length. `14pt` is the floor. | `.science-lesson`, `.bl-en` |
| Step title | `18pt` | The step title is the first landmark on the page. This is the default. | `.science-step h2` |
| Step subtitle | `15pt` | The subtitle sits under the step title and above the body. This is the default. | `.step-band .band-title`, `.prompt` |

The v2 scratch CSS already sets these values: `.science-lesson` and `.bl-en` at `14pt`,
`.science-step h2` at `18pt`, and the band title and prompt at `15pt`.
The figure captions and the table head are `14pt`. The page number is the only smaller text.

## 3. The measurable test of each size

The test compiles one lesson with the real renderer and reads the `font-size` of the matching rule.
It reads the CSS that the compile used, so the scratch CSS counts too.

| Test | How to read it | Pass |
|---|---|---|
| Body size | Read `font-size` of `.science-lesson` and of `.bl-en` in the compiled `<style data-science>` block. | Both values are at least `14pt`. |
| Body size, computed | Open the compiled page in Chrome and read `getComputedStyle(document.querySelector('.bl-en')).fontSize`. | The value is at least `18.66px` (14 pt). |
| Step title | Read `font-size` of `.science-step h2`. | The value is `18pt`. |
| Step subtitle | Read `font-size` of `.step-band .band-title` and of `.prompt`. | Both values are `15pt`. |
| No smaller body | Read every `font-size` under `14pt` in the compiled block. | Only the page number and the key are smaller. The two spreads hold no key. |

## 4. The two new rules of v2

- The v2 must not use the Western adult picture of the mother that v1 used on page 1.
  That picture is `content/primary/origins-1/media/l06/inline-para-2.jpg`: a woman drinks juice beside
  Lily and Tom. The v2 uses the Thai cast scenes in `look-cast.md` instead.
- The guide character is Pip, drawn as a Thai child in the cast. In the fixed art Pip is the brown
  puppy with the red collar, and the v2 render uses that fixed sheet on every page.

## 5. The picture that v1 used and v2 rejects

| Slot | v1 picture | Why v2 rejects it |
|---|---|---|
| Opening picture, page 1 | `content/primary/origins-1/media/l06/inline-para-2.jpg` | The adult woman reads as a white Western mother. The PM rule forbids a white Western adult on the lesson pages. |
