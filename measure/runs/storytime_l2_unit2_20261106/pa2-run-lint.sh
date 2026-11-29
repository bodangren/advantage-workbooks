#!/bin/bash
set -e
cd /home/daniebo/Desktop/Workbooks/dashboard
npx eslint lib/storytime scripts/storytime __tests__/storytime-unit2-*.test.ts --no-error-on-unmatched-pattern
