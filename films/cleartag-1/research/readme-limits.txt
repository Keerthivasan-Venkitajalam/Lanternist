| Scans | Image-only pages that need OCR; recognised text listed for a person to compare | 08 | 1.4.5 |
| Navigation | Bookmarks in long documents | | 2.4.5 |
| Contrast | Every text run measured on the rendered page (first 80 pages) | 04 | 1.4.3 |
| Needs a person | Reading order, alt text accuracy, color, text on busy backgrounds, header/footer artifacts, link text | 04, 09, 13, 18, 28 | various |

Passing every automated check does not make a document accessible or legally compliant. The Matterhorn Protocol lists 47 failure conditions only a person can judge, and ClearTag keeps those as an explicit "needs a person" list, never counted as passed.

**Not yet:** tables with cells merged down several rows or several header rows (automatic tagging reads the first row as headers), two columns drawn line by line straight across the page, handwriting, scanned pages inside a PDF that already has tags, contrast of non-text graphics (1.4.11), and comparison against veraPDF across a public corpus. See the [roadmap](#roadmap). The on-device alt-text drafts depend on the browser: they need Chrome's built-in model with image input, and the button only appears where the browser offers it (it did not on the machines this release was tested on).

