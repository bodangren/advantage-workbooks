import { describeBookProject } from './helpers/book-project-rows';

/**
 * Track primary_v2_look_20261020, phase S9: the Adventure 9.2 printer file.
 *
 * This file is the table row of the book for test-strategy.md, part "Phase S9: Interiors of the
 * other 10 Primary books" (decision D-S9-1: the folder name drops the CEFR sign). The 16 rows
 * S9-R01 to S9-R16 live in helpers/book-project-rows.ts and run here with these values. The
 * project holds the package CEFR value with its sign (A2+), as the packages read it.
 */
describeBookProject({
  packageFolder: 'adventure-9.2',
  projectId: 'adventure-9.2-a2',
  seriesName: 'Adventure',
  levelNumber: '9.2',
  cefrLevel: 'A2+',
  printedName: 'Adventure 9.2',
  qrKey: 'a9-2',
  printBookKey: 'adventure-9.2',
  lessonCount: 14,
  testFile: 'dashboard/__tests__/adventure-9.2-project.test.ts',
  redLog: 'measure/runs/primary_v2_look_20261020/mid-red-s9-9-8610e584.log',
});
