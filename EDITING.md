# Editing a chapter for a reader who just arrived

Every chapter in this handbook must work as a standalone, plain-English engineering article for a reader arriving cold from the portfolio or a search link. Read [AGENTS.md](AGENTS.md) and [docs/STANDALONE-CHAPTER-CONTRACT.md](docs/STANDALONE-CHAPTER-CONTRACT.md) alongside this guide before making structural edits.

The [cover](notes/index.html) opens with Agent Continue and offers three short examples. A number changes when one row comes back, a working service refuses a browser and two apparently different votes agree. A new story belongs on the cover if its opening picture makes a different problem easier to understand. Keep earlier links working when replacing a selection.

## Start with the standalone chapter brief

Each chapter (`"1"` through `"51"`) has a typed `ChapterBrief` entry in [notes/chapter-context.json](notes/chapter-context.json), validated by [chapter_domain.py](chapter_domain.py) and embedded into `window.bookGraph` by `network.py`. `notes/reader.js` renders this brief immediately below `<header class="opening">` as `<section class="chapter-brief" aria-label="Before you read">`:

- **Project and role:** Name the exact project and state honestly whether it is a solo tool, a team practicum, or a course prototype.
- **What this system does / What just went wrong:** Explain the tool and the exact moment before failure in plain English (`>= 60` characters each), assuming zero prior knowledge of the codebase.
- **Step-by-step flow:** Provide 3 to 4 concrete hops (`state` in `ok`, `warn`, `fail`, `fix`) showing what succeeded and where the failure started. Avoid bare 3-word sequence pills.
- **Terms in this note:** Define 2 to 4 insider codes, acronyms, or domain terms (`>= 25` characters each) before the reader hits them in prose.
- **Engineering trade-off:** State the **First instinct**, **Rule enforced**, and **Trade-off accepted** (`>= 30` characters each).

Avoid em-dashes (`—`) and AI filler clichés in chapter briefs and `#thought` leads. Keep SVG figure version labels and `.figure-transcript` blocks synchronized with the current release (`chapter_domain.py` rejects stale `v6.3.0` tags automatically).

## Try the picture first

In [the financial example](notes/09-structured-data-rag.html), switch between two and three rows. The sales number stays fixed. The bar shrinks because the company total grew. Give that observation a name only after the reader can see it. In this case the name is *denominator*.

In [the voting example](notes/blog-reviewreceipt-blind.html), the letters represent positions on a screen. The first illustration used two colors for two readers. A new reader reasonably took those colors to mean different choices. Both screens now show both drafts, with one shared highlight for a selection. Toggle the clicks to see the votes split.

## A link should explain why the other chapter matters

Write the lead as a short observation a new reader can follow. Make clear when a number comes from a sample, a recorded run or a team project. Keep the case readable without opening another page. On each cross-chapter link in the lead, use `data-hint` to explain the connection in one or two sentences. The preview can show how the same decision recurs in another setting. Keep the actual link on the words that make that connection.

In **Passages**, filter for examples, then select **Group by idea**. Each example should sit below the idea it helps explain, even when the example comes first in the text. Hover or focus an example to read the two together. Clear the checkbox to restore the authored order. The article itself always stays in reading order. Keep every tagged block directly inside `.prose`, especially after a table or diagram.

When adding a chapter, check its project link in `reader.js`. A section can span several independent projects. Use the specific case study where one exists, or name the diagram or source repository the reader will find. Keep the portfolio map link separate.

## Mark one thought at a time

The colored margins adapt the editorial practice in 于建国’s 《学习观》, especially the short names in chapter 34. The engineering examples and diagrams here come from the projects and notes. Keep a single line around the whole thought, even when it needs several paragraphs.

| Attribute | Reader label | Job |
| --- | --- | --- |
| d | Idea, blue | State what holds across cases. |
| e | Example, red | Let the reader see a particular event or number. |
| t | Comparison, gold | Change one condition or carry the idea to a familiar situation. |
| c | Note, gray | Add context, a transition, or a limit that changes the interpretation. |

Start the group on the first direct paragraph or list in the prose. Use a short unique topic. Give an example or comparison the exact topic of its idea in the same chapter. The idea can come later. A block of code, table, figure or section heading ends the group.

```html
<p data-kind="e" data-topic="The omitted division" data-for="Choosing the denominator">…</p>
<p data-kind="d" data-topic="Choosing the denominator">…</p>
<ol>…</ol>
<p>…</p>
```

Read the numbered argument aloud. Would changing the order break the reasoning? Keep the numbers if so. Use bullets when a reader could pick any item first. Keep a conclusion in the same group. See [Google’s guidance on lists](https://developers.google.com/style/lists).

Write one glossary entry for each chapter in [concepts.json](notes/concepts.json). It contains the term, a short definition and an exact idea topic. The reader can jump from another chapter to the definition at `#concept`. Each occurrence of a chapter link also has its own citation anchor. Avoid inferring relationships from proximity or from a shared word.

## Before publishing

1. Read the opening, standalone brief, and picture without the implementation details. Identify what the system does, what the user tried, its consequence and who did the work. Label proposed designs, examples and measurements where the distinction matters. The [writing guide](https://github.com/1235357/research-english-academic-paper-writing-guide/tree/00ff354) gives the same priority to figures and captions.
2. Run `python -B chapter_domain.py --check`, `python -B network.py`, `python -B network.py --check` and `python -B check.py`. Check the portfolio snapshot (`scripts/check-project-sources.py`) when a title, lead, URL or chapter connection changes.
3. Open a concept from another chapter. Follow an example back to its idea. Verify each occurrence of a repeated citation points to its own sentence. On a phone, check the list and the chapter outline independently.
4. Hover, tab, dismiss with Escape and try enlarged text in both themes. Keep [hovered material reachable](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html). Check motion and native controls against [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance).

### Figures and reading order

Put the reader’s observation before the explanation. Use an ordered list for steps whose order matters. Use bullets for parallel choices. Connect every example and comparison to the idea it illustrates. Keep the text label alongside the color.

Use an explicit fill on every SVG rectangle. Include a viewBox and size panels by the width of the reading column. Put the editable source under Diagram files. Give a long interactive figure its own anchor and a short heading. Use data-outline when the heading includes a status or other controls.

Before publishing, revisit the middle of the first chapter at #current-architecture. Check both themes on a narrow screen, then leave the desktop view open and make sure the toolbar height stays fixed. Open a diagram, enlarge it, close it and check the return point. Check the chapter title against its source data and refresh the portfolio index after any change to a title or opening.

### Search and return to the same place

The cover and the chapter rail search titles, openings, concept definitions and passage headings. A matching heading links to its paragraph. Keep existing headings when the intended destination has not changed. After an edit, run `python -B network.py` to refresh the index and CSS references in both the HTML and the case templates. Then run `python -B network.py --check`. The named concept should appear in the prose so the reader can open its definition.

Tab to a backlink, check that the quoted words are highlighted and press Alt+Down to enter the preview. Escape returns to the link. On a phone, check that the first tap opens the card and that opening the citation moves to the original paragraph. For tables with at least three columns, try both row and column views at a narrow width. Make sure the row labels still identify the values.

Give each diagram its source dimensions, a short caption and a text view. In the enlarged image, check Text, Diagram, Fit and the return to the original position. Review the numbers on the axes when writing the caption. In Chapter 43, the orange bars rank candidate videos and the blue bars show planner attention. In the soap example their peaks belong to different recordings.

### Test a return across two different pages

Run <code>node check-reader.cjs</code> and <code>node check-return.cjs</code> with the external jsdom installation described in the README. Set <code>PORTFOLIO_DIST</code> to the current portfolio build to check project destinations and their fragments.

Choose all three rows in Chapter 9. Open the Chapter 5 preview from the opening sentence and follow it. The return link should restore the original paragraph, selected rows and 75.84% result. In the case lab, move the interruption across the call, follow the selected replay and check both the local state and provider count. Verify the same choices after a reload. Each example needs an accessible name and the visible result must agree with its announcement.

The numbered portfolio map links cover Chapters 1 through 42. Chapters 43 through 51 retain their evidence pages and a general map link. Keep all chapter URLs and older fragments reachable.

### Cross-site check

Run `python check_fragments.py /path/to/portfolio/dist /path/to/zebra/docs` with the built portfolio and the published Zebra archive. The checker follows static links with fragments on 1235357.github.io and requires one matching ID or named anchor. JavaScript redirects and live deployment behavior need a separate browser check.

The same command verifies ordinary links, images, scripts, stylesheets and embedded media referenced by HTML. Pass `--scheduler /path/to/simulator/docs --weflow /path/to/weflow/dist --debate /path/to/debate/demo` to include all three independently published sites. The command reports omitted site roots as unchecked and still flags missing deeper links. Set `PORTFOLIO_DIST` to the built portfolio directory when running `node check-reader.cjs` with jsdom to verify dynamic project destinations. For a sparse Zebra checkout, keep all HTML pages and pass `--zebra-tree files.txt` generated by `git ls-tree -r --name-only HEAD -- docs` in that archive at the same revision. This verifies asset paths only. Run `python -B -m unittest test_fragments` to check the regression fixtures.
