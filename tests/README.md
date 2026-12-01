# Tests

Everything runs locally. No npm install, no internet.

Needs: Node 22+, Google Chrome / Chromium (path is found automatically, or set CHROME_PATH), and poppler-utils (pdftotext, pdfinfo, pdffonts) for the PDF checks.

    node tests/run-all.mjs        # everything (takes a few minutes, the PDF test builds 99 PDFs)
    node tests/unit.mjs           # ZIP reader, CSV parser, LinkedIn mapping, kit limits, ATS rules (no browser)
    node tests/security.mjs       # hostile input in a real browser: XSS, pollution, bad storage, zip bomb, CSP, network
    node tests/import-unit.mjs    # CV import: PDF/DOCX/TXT/ZIP extraction and parsing (no browser)
    node tests/import.mjs         # CV import in the browser: upload, preview, edit, apply, errors, no network
    node tests/features.mjs       # title, one-click PDF download, LinkedIn import, kit counters, score card, two tabs
    node tests/pdf-templates.mjs  # a real PDF for all 42 templates, Arabic and English, checked with pdftotext/pdffonts
    node tests/pdf-bidi.mjs       # mixed Arabic/English lines: word and dash order in the PDF equals the preview

The LinkedIn import tests (features.mjs, unit.mjs) use synthetic export files built in the test, not a real LinkedIn account export.

Each file exits with a non-zero code if anything fails. features.mjs writes screenshots to /tmp/cv-shots and pdf-templates.mjs writes PDFs to /tmp/cv-pdf-tests so you can open them.
