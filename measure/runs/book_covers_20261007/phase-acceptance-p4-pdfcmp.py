"""WITHDRAWN. This file holds no check.

The first draft compared each handoff print PDF with the committed PNG of its own book and of the other books.
Its pass rule (own difference below half of the closest other book) was wrong for the back covers, which share one
layout, so it printed 22 false FAIL lines. CMYK conversion and vector text give a stable difference of about 17 per
channel for the own book. The check that the acceptance uses instead is phase-acceptance-p4-rebuild-compare.py:
it rebuilds the 11 covers from the audited head code, compares the PNG bytes, and compares the rendered PDF pages.
"""
