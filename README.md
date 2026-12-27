# Balanced Brackets Checker

One verdict per input line: `true` when the line's brackets `()[]{}` are
balanced in reverse-open order, otherwise `false`. All other characters are
ignored; the empty line is balanced.

`main.ts` reads the `.in` file in `/input` and writes `/output/<id>.out`.
It scans raw bytes once with a preallocated stack of expected closers, so
UTF-8 text is safe (continuation bytes never equal ASCII brackets) and a
multi-megabyte test needs no per-line allocation.
