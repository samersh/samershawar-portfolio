# Design: CV
ReportLab Platypus. Helvetica throughout (matches the original, which was ReportLab too). Name 22pt blue `#0563C1`, section heads 11.5pt blue with a 0.6pt `#bfbfbf` rule, body 10/13.5, roles 11.5 with right-aligned dates in a two-column table, education rows 10pt with right-aligned years, note block 9.5pt grey. Margins 0.8in sides, 0.6in top, 0.4in bottom; spacing tuned so the extra education line still fits one page. Sizes were derived by measuring word widths in the original PDF with `pdftotext -bbox`.

Build: `python3 -m venv .venv && .venv/bin/pip install reportlab && .venv/bin/python tools/build_cv.py assets/samer-shawar-cv.pdf` with Python 3.10+.
