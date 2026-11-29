#!/bin/bash
# temp root with week files 9..16 of level 2 only (the tool reads the whole level page list otherwise)
T=/home/daniebo/.cache/u2-t57/qr-root
rm -rf $T; mkdir -p $T/content/storytime/l2
R=/home/daniebo/Desktop/Workbooks
for f in $R/content/storytime/*; do b=$(basename $f); [ "$b" = l2 ] || ln -s $f $T/content/storytime/$b; done
for f in $R/content/storytime/l2/*; do b=$(basename $f); case $b in w0[1-8].json) ;; *) ln -s $f $T/content/storytime/l2/$b;; esac; done
ls $T/content/storytime/l2 | head -30
