<!-- markdownlint-disable MD033 -->

# PDF Extraction Tools Comparison for Node.js/Bun

| Tool | Type | Pros | Cons | Best Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **pdf-parse** | Text Extractor | • fast & lightweight<br>• simple API<br>• zero native dependencies usually | • loses layout/structure<br>• poor with columns/tables<br>• no OCR | Simple text extraction where layout doesn't matter (e.g. searching for keywords). |
| **pdf2json** | Structure Parser | • preserves some layout info (x,y coords)<br>• good for structured data | • verbose output<br>• slightly steeper learning curve | Extracting data from forms or strictly formatted documents. |
| **pdf-lib** | Manipulation | • creating/modifying PDFs<br>• pure JS | • detailed text extraction is not its primary strength | modifying PDFs, not extracting data. |
| **Tesseract.js** | OCR | • handles scanned images/PDFs<br>• runs in JS | • slow<br>• heavy resource usage | Scanned documents where text cannot be selected. |
| **Mozilla PDF.js** | Renderer/Parser | • robust standard<br>• handles complex PDFs | • more complex to set up in Node.js (requires varying polyfills) | robust rendering or extraction in browser contexts. |

## Recommendation for this Task

**We are using `pdf-parse`** because:

1. It is already installed.
2. We primarily need to scan for keywords ("Revenue", "Net Profit") in unstructured text blocks initially.
3. It's fast and works well with `bun`.

*If `pdf-parse` fails on specific table formats, we will switch to `pdf2json` to better handle columnar financial data.*
