import { describeBookProject } from './helpers/book-project-rows';

/**
 * Track primary_v2_look_20261020, phase S9: the Adventure 9.3 printer file.
 *
 * This file is the table row of the book for test-strategy.md, part "Phase S9: Interiors of the
 * other 10 Primary books" (decision D-S9-1: the folder name drops the CEFR sign). The 16 rows
 * S9-R01 to S9-R16 live in helpers/book-project-rows.ts and run here with these values.
 *
 * The CEFR text was read from the 14 packages through the Thai filter: one value, A2+.
 */
describeBookProject({
  packageFolder: 'adventure-9.3',
  projectId: 'adventure-9.3-a2',
  seriesName: 'Adventure',
  levelNumber: '9.3',
  cefrLevel: 'A2+',
  printedName: 'Adventure 9.3',
  qrKey: 'a9-3',
  printBookKey: 'adventure-9.3',
  lessonCount: 14,
  testFile: 'dashboard/__tests__/adventure-9.3-project.test.ts',
  redLog: 'measure/runs/primary_v2_look_20261020/mid-red-s9-10-b058059b.log',
});
