# Student book English strings against the approved English r2 text

Approved file: `Storytime-Advantage-L2-U2-weeks-9-16-English-text-r2.pdf`, SHA-256 `0c97aec152262ec2f8d1cb26cd74f666c8fe9daec49f302c6f0bd9f1d0a20d25` (Daniel, "Approved", 2026-11-07).

Method: the English child text and parent text of weeks 9 to 16 (`print`, `books`, `home` of the week files; Thai text excluded) is split into sentences. Each sentence is compared with the r2 text as a word sequence (case and punctuation ignored). The tool is `m9c.py` of the build notes; it prints no Thai.

Result: 409 sentences; 358 verbatim in r2; 17 differ only by one word that r2 shows as a blank frame; 34 are not found in r2 and have a reason below.

## Class A: the sentence fills a frame that r2 prints once (17 sentences)

Reason: r2 prints the frame once (for example "I like ___. Yum!" or "Open your book, ___!") and lists the words. The book prints each filled sentence. The words are the r2 words.

- w09 `print.practice.0.text`: d d d
- w09 `home.activity.en`: " or "I like eggs.
- w09 `home.activity.en`: " You say it, too.
- w10 `print.practice.0.text`: a a a
- w11 `books.0.pages.2.text`: Where is Ben?
- w11 `books.0.pages.3.text`: Where is Mia?
- w11 `books.0.pages.5.text`: Where is Lily?
- w11 `home.activity.en`: ", or "Under the table.
- w12 `books.0.pages.1.text`: Open your book, May.
- w12 `books.0.pages.2.text`: Open your book, Ben.
- w12 `books.0.pages.3.text`: Open your book, Mia.
- w12 `books.0.pages.4.text`: Open your book, Pat.
- w12 `books.0.pages.5.text`: Open your book, Lily.
- w12 `books.0.pages.6.text`: Open your book, Nan.
- w13 `home.activity.en`: ", or "I can clap!
- w14 `home.activity.en`: " or "It is hot.
- w15 `home.activity.en`: " or "Look, a car!

## Class B: not found as a word sequence, with a reason (34 sentences)

- w09 `home.activity.en`: At a meal, your child names the food in English and says "I like ___. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w09 `home.activity.en`: Then drum on the table with your child and say "/d/, /d/, dog". -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w10 `home.activity.en`: When your child gets dressed, say in English: "Put on your socks! -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w10 `home.activity.en`: " Your child says the word of each thing. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w10 `home.activity.en`: Then play a word family game: say "man, pan . -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w10 `home.activity.en`: " and your child says one more word that ends the same way, for example "tan". -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w11 `print.practice.0.text`: e e e -- Letter-repeat row of the Read it box (the letter three times). r2 holds the letter and the word rows, not this row (0 matches). Same row type as the unit 1 book.
- w11 `home.activity.en`: Put a toy in a box, on a chair, or under a table at home. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w11 `home.activity.en`: Ask in English: "Where is the teddy? -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w11 `home.activity.en`: " Your child finds the toy and says "In the box. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w11 `home.activity.en`: " Then crack a pretend egg with your child and say "/e/, /e/, egg". -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w12 `print.practice.0.text`: h h h -- Letter-repeat row of the Read it box (the letter three times). r2 holds the letter and the word rows, not this row (0 matches). Same row type as the unit 1 book.
- w12 `books.0.backWords.6`: Mia -- A name of the back-cover word list of the read-along. r2 shows the names as the frame list of "Open your book, ___!" (Sam, May, Ben, ... Pip); the names are the cast.
- w12 `books.0.backWords.8`: Lily -- A name of the back-cover word list of the read-along. r2 shows the names as the frame list of "Open your book, ___!" (Sam, May, Ben, ... Pip); the names are the cast.
- w12 `home.activity.en`: At reading time, say in English: "Open your book. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w12 `home.activity.en`: " Your child opens a book, points to a picture, and says the word in English. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w12 `home.activity.en`: Then hold a hand in front of the mouth with your child and say "/h/, /h/, hat". -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w13 `print.practice.0.text`: o o o -- Letter-repeat row of the Read it box (the letter three times). r2 holds the letter and the word rows, not this row (0 matches). Same row type as the unit 1 book.
- w13 `home.activity.en`: Play an action game: say in English "I can run! -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w13 `home.activity.en`: Your child does it and says the line, too. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w13 `home.activity.en`: Then play a word family game: say "pot, hot . -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w13 `home.activity.en`: " and your child says one more word that ends the same way, for example "dot". -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w14 `print.letterBox.formationWords`: Over to the left, then down, down to the bottom. -- Same words as r2: the r2 line wraps in its column ("... down, down to / the bottom."), so the word sequence breaks at the line end.
- w14 `print.practice.0.text`: f f f -- Letter-repeat row of the Read it box (the letter three times). r2 holds the letter and the word rows, not this row (0 matches). Same row type as the unit 1 book.
- w14 `home.activity.en`: Each morning, look out of the window with your child and ask in English: "What is the weather? -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w14 `home.activity.en`: " Your child answers, for example "It is sunny. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w14 `home.activity.en`: " Then wave a pretend fan with your child and say "fff, fish". -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w15 `print.practice.0.text`: g g g -- Letter-repeat row of the Read it box (the letter three times). r2 holds the letter and the word rows, not this row (0 matches). Same row type as the unit 1 book.
- w15 `home.activity.en`: On the way to school or in the car, play a game: say in English "Look, a bus! -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w15 `home.activity.en`: " when you see one. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w15 `home.activity.en`: Your child says the next one. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w15 `home.activity.en`: Then gulp from a pretend glass with your child and say "/g/, /g/, goat". -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w16 `home.activity.en`: Sing one song of unit 2 with your child, with the gestures. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?
- w16 `home.activity.en`: Then your child reads one book to you. -- Parent text of the home card (English side). The r2 file has no home-card activity lines (0 matches). The home card Thai text has `approval.thai` of 2026-11-25. Open question for the audit: does the English parent line need its own check?

## Summary

No child-facing story or check sentence differs from r2 in its words. The 17 frame sentences use the r2 words. The remaining items are layout (a wrapped line, a letter row) and the English home-card parent text, which r2 does not hold.
