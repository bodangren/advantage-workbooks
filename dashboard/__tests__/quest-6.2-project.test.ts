import { describeBookProject } from './helpers/book-project-rows';

/**
 * Track primary_v2_look_20261020, phase S9: the Quest 6.2 printer file.
 *
 * This file is the table row of the book for test-strategy.md, part "Phase S9: Interiors of the
 * other 10 Primary books" (decision D-S9-1: the folder name drops the CEFR sign). The 16 rows
 * S9-R01 to S9-R16 live in helpers/book-project-rows.ts and run here with these values.
 */
describeBookProject({
  packageFolder: 'quest-6.2',
  projectId: 'quest-6.2-a1',
  seriesName: 'Quest',
  levelNumber: '6.2',
  cefrLevel: 'A1+',
  printedName: 'Quest 6.2',
  qrKey: 'q6-2',
  printBookKey: 'quest-6.2',
  lessonCount: 14,
  testFile: 'dashboard/__tests__/quest-6.2-project.test.ts',
  redLog: 'measure/runs/primary_v2_look_20261020/mid-red-s9-2-06cb17c5.log',
});
