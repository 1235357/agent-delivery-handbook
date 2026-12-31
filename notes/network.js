window.bookGraph = {
  "01-two-lifecycles.html": {
    "n": 1,
    "part": "Reading financial reports",
    "title": "Indexing a report once",
    "intro": "“How much revenue did NVIDIA earn in fiscal 2025?” The assistant quotes a number and links to the right row. A second question about 2024 points to that very row. How can the assistant reuse the report and still tell the years apart?",
    "out": [
      "10-production-scalability.html",
      "08-source-bound-startup.html",
      "05-generation-is-not-verification.html",
      "07-operational-receipts.html",
      "blog-weflow-02-rbac-ledger.html",
      "blog-cs496-evidence-agent.html",
      "blog-zebra-techdocs.html",
      "09-structured-data-rag.html"
    ],
    "incoming": [
      "08-source-bound-startup.html"
    ],
    "context": {
      "10-production-scalability.html": [
        {
          "quote": "“How much revenue did NVIDIA earn in fiscal 2025?” The assistant quotes a number and links to the right row. A second question about 2024 points to that very row. How can the assistant reuse the report and still tell the years apart?",
          "label": "reuse the report"
        },
        {
          "quote": "Ray & SQL RAG · Ray Data + typed SQL · Prefix routing + deterministic math · Chapter 9 · Chapter 10",
          "label": "Chapter 10"
        }
      ],
      "08-source-bound-startup.html": [
        {
          "quote": "When NVIDIA publishes a revised report, we can update the index. For each new question the search tool picks passages from that copy and gives them to the model before it writes. This is retrieval-augmented generation (RAG). It lets a model use figures…",
          "label": "revised report"
        }
      ],
      "05-generation-is-not-verification.html": [
        {
          "quote": "Both tables say “revenue.” If the FY2024 passage ranks first, the model can copy $60,922 million and cite the right page even when the reader asked about FY2025. Putting both years on one page makes the mistake harder to catch.",
          "label": "Putting both years on one page"
        }
      ],
      "07-operational-receipts.html": [
        {
          "quote": "The main thread handles clicks and drawing while workers parse and search the PDF. Chapter 07 explains how the browser handles a change of document.",
          "label": "Chapter 07"
        },
        {
          "quote": "Figure 6 · In this worker topology, the main thread coordinates handoffs between the PDF parser and the indexing worker. Open full-size → · Editable JSON · Worker contracts →.",
          "label": "Worker contracts →"
        },
        {
          "quote": "The Inspector makes the stages visible. A page can be readable before the search index is ready. Open full-size → · Execution contracts →.",
          "label": "Execution contracts →"
        }
      ],
      "blog-weflow-02-rbac-ledger.html": [
        {
          "quote": "SQL RBAC Hybrid · SQLite WAL + FTS5 + bge-m3 · Role pre-filter before rank fusion · WeFlow, Chapter 12",
          "label": "WeFlow, Chapter 12"
        },
        {
          "quote": "Lossless Ledger · Append-only SQLite turns · Privacy matrix + provenance rank · WeFlow, Chapter 12",
          "label": "WeFlow, Chapter 12"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "Precondition Docs · Live HTML SHA-256 archive · 3-valued MISSING/FAILED/MET gate · CS 496 · Zebra",
          "label": "CS 496"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "Precondition Docs · Live HTML SHA-256 archive · 3-valued MISSING/FAILED/MET gate · CS 496 · Zebra",
          "label": "Zebra"
        }
      ],
      "09-structured-data-rag.html": [
        {
          "quote": "Ray & SQL RAG · Ray Data + typed SQL · Prefix routing + deterministic math · Chapter 9 · Chapter 10",
          "label": "Chapter 9"
        }
      ]
    },
    "concept": [
      "Index snapshot",
      "A saved version of searchable passages and the information needed to trace them to their source.",
      "A reusable snapshot"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Index a report once. When someone asks about revenue, check the year and the source passage again. 01-two-lifecycles",
    "snippets": [
      "Suppose the first answer is $60,922 million. The number appears in the annual report. Follow its column up to the heading and you find 2024. One column over, fiscal 2025 shows $130,497 million.",
      "A search tool keeps a searchable copy of the report, called an index. Start with the row in that copy. A missing year points to the way the table was split. If both years survived, inspect the passage that reached the…",
      "When NVIDIA publishes a revised report, we can update the index. For each new question the search tool picks passages from that copy and gives them to the model before it writes. This is retrieval-augmented generation…",
      "Fine-tuning can teach a model to write in the style of a financial analyst, while fresh quarterly results still come from external filings. For one short report, long-context prompting puts the whole filing into the…",
      "That repeated reading carries a real speed cost. Before a language model writes its first word, it processes every input unit, called a token, in a step known as prefill.",
      "A 140-token question plus two 180-token passages totals 500 tokens (5.3× smaller than stuffing a 2,500-token filing), though capping the prompt at top-5 passages means any heading ranked sixth disappears.",
      "The second reader asks about 2024. Why parse the PDF again? The first pass saved each passage and its position on the page. Together those records form an index snapshot. Figure 2 shows where each new question enters…",
      "The first three steps run when the report changes. The last three run when a question arrives.",
      "Suppose we change the software that reads the PDF. The new version puts the heading at the end of one passage and the numbers at the start of another. Keeping the old snapshot lets us compare the two copies and see…",
      "Here is a small version of that split. Each nonempty page becomes one record. The same encoder turns pages and questions into unit-length vectors, so a dot product measures their similarity. The example uses 0.78 as a…",
      "Separating retrieval from drafting gives reviewers a clear checkpoint: in Figure 4, each (text, source) pair appears at step 3 so a reader can verify the year before steps 4 and 5 prompt a large language model (LLM).",
      "My local /v1/query service returns retrieved passages with generation off by default. In an October 2026 run, a question left the reporting period unclear. The service returned REFUSE.",
      "The server loads the saved index once at startup and encodes each new question independently, so a small wording change can shift which passages rank first.",
      "Both tables say “revenue.” If the FY2024 passage ranks first, the model can copy $60,922 million and cite the right page even when the reader asked about FY2025. Putting both years on one page makes the mistake harder…",
      "In NVIDIA Financial RAG, my server checks source manifests before indexing for /v1/query, while the Browser Inspector and interactive browser RAG notebook expose each stage locally.",
      "Figure 6 keeps clicks on the main thread while background workers parse and encode the PDF.",
      "Other stacks keep the same split: SQLite logs turns in a write-ahead log (WAL) for FTS5 search, while Ray Data shards large collections across workers. Either way, the application still decides what supports an answer.",
      "For a second look at the two stages, Anyscale RAG Basics follows a document from indexing to query time."
    ],
    "topics": [
      "The older revenue figure",
      "Two places to look",
      "Updating searchable facts",
      "Style and context",
      "Reading the prompt",
      "Two passages or everything",
      "A reusable snapshot",
      "Building and searching",
      "A heading moves",
      "The Python snapshot",
      "Evidence before writing",
      "An unclear reporting period",
      "One index across requests",
      "A misleading citation",
      "Text awaiting indexing",
      "Proposed browser workers",
      "Other document collections",
      "Further reading"
    ]
  },
  "02-contracts-before-services.html": {
    "n": 2,
    "part": "Reading financial reports",
    "title": "A refusal and a timeout",
    "intro": "Two readers see an empty answer box. One search finished without a supporting passage. The other found a table before the explanation timed out. The same empty box leaves both readers guessing what to do next.",
    "out": [
      "blog-strata-04-request-admission.html",
      "07-operational-receipts.html"
    ],
    "incoming": [
      "blog-strata-04-request-admission.html"
    ],
    "context": {
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Two readers see an empty answer box. One search finished without a supporting passage. The other found a table before the explanation timed out. The same empty box leaves both readers guessing what to do next.",
          "label": "timed out"
        }
      ],
      "07-operational-receipts.html": [
        {
          "quote": "If a reader switches from PDF A to PDF B while A’s search is still running, incrementing documentEpoch makes the browser discard A’s late reply and keep B’s citations intact (Chapter 07).",
          "label": "Chapter 07"
        }
      ]
    },
    "concept": [
      "Response contract",
      "The response contract specifies which status and fields a caller receives for each outcome.",
      "Reading response fields"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag An empty screen could mean the service refused to answer or the reply got lost. Look up the request ID to tell which happened. 02-contracts-before-services",
    "snippets": [
      "The first reader could add a fiscal year to narrow the search. The second could read the table while asking the service to try the explanation again.",
      "A response contract gives the dashboard enough information to offer those choices. The HTTP status describes the request outcome. The error_code names a failure, and evidence holds the passages already retrieved.",
      "Suppose a client asks for 20 passages with top_k. In Figure 1 the API accepts only a question. It returns 422 before searching. Silently ignoring the extra field would leave the caller wondering why only five passages…",
      "A completed search with no usable evidence returns 200 and error_code=null. A failed dependency returns 503 and query_service_unavailable.",
      "Each /v1/query call runs six checks in order:",
      "Even with HTTP 200, an answer can stay blank, so the dashboard checks evidence_passed and error_code before choosing what to display:",
      "To verify these boundaries without a GPU or live database, I run FastAPI’s in-process TestClient against a minimal stand-in service. The extra-field payload stops before the service is invoked at all, while each valid…",
      "Both valid requests leave answer empty and set evidence_passed=False. Read the HTTP status and error_code together to distinguish a completed search (200 / None) from a backend failure (503 / query_service_unavailable).",
      "Pydantic validates incoming JSON fields before search begins, and the service then checks retrieved passages against the pinned index version and offsets (Figure 2).",
      "If a reader switches from PDF A to PDF B while A’s search is still running, incrementing documentEpoch makes the browser discard A’s late reply and keep B’s citations intact (Chapter 07).",
      "Only messages matching the active runtime, document version, and operation ID can update the screen (Figure 3).",
      "In NVIDIA Financial RAG, my POST /v1/query handler in api.py echoes the request ID into responses and logs to show whether retrieval succeeded. On the client side, my Browser RAG Inspector enforces worker contracts in…",
      "In test_generation_failure_contract.py (part of 605 automated CI checks in NVIDIA Financial RAG), injected generator faults verify that 503/504 responses retain retrieved passages instead of wiping the screen blank."
    ],
    "topics": [
      "Two blank answers",
      "Reading response fields",
      "An extra field",
      "Empty and unavailable",
      "Request checks in order",
      "Displaying partial results",
      "Three local requests",
      "Matching empty fields",
      "Where validation happens",
      "A late result",
      "Matching the active request",
      "Following one request",
      "Test coverage"
    ]
  },
  "03-ranking-is-not-confidence.html": {
    "n": 3,
    "part": "Reading financial reports",
    "title": "Two percentages and four missing amounts",
    "intro": "An analyst needs two years of first-quarter revenue for a company and its Compute division. The first search result says 6%. A second search finds the right quarter and says 14%. Where are the four dollar amounts, and which row belongs to the division?",
    "out": [
      "04-preserve-evidence-before-embedding.html",
      "blog-weflow-02-rbac-ledger.html",
      "07-operational-receipts.html"
    ],
    "incoming": [
      "04-preserve-evidence-before-embedding.html",
      "09-structured-data-rag.html"
    ],
    "context": {
      "04-preserve-evidence-before-embedding.html": [
        {
          "quote": "An analyst needs two years of first-quarter revenue for a company and its Compute division. The first search result says 6%. A second search finds the right quarter and says 14%. Where are the four dollar amounts, and which row belongs to the division?",
          "label": "row"
        }
      ],
      "blog-weflow-02-rbac-ledger.html": [
        {
          "quote": "My Browser Inspector runs 384-d MiniLM vectors on local PDFs, NVIDIA Financial RAG indexes SEC filings offline, and Chapter 12 shows why permission filters must run before any 40-match keyword cap.",
          "label": "Chapter 12"
        }
      ],
      "07-operational-receipts.html": [
        {
          "quote": "The PDF viewer can show keyword matches or break down a 384-dimensional WebGPU vector score beside the source text. Open full-size → · Execution contracts →.",
          "label": "Execution contracts →"
        }
      ]
    },
    "concept": [
      "Reciprocal rank fusion",
      "This method combines search results by giving a passage credit for its position in each list.",
      "Combining ranked lists"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Keyword search and vector search put different passages first. Which passage actually answers the question? 03-ranking-is-not-confidence",
    "snippets": [
      "In a fictional Horizon Photonics report, the annual note says that no single non-cloud enterprise or regional sovereign deployment accounted for more than 6% of fiscal 2025 revenue. A quarterly note says that one…",
      "The notebook represents a question and a passage as two lists of numbers called vectors. Their alignment gives a cosine similarity score. In the first run below, the annual note scored highest. Shared sales vocabulary…",
      "Start with the same question in each run. How much revenue did the company and its Compute division report in Q1 FY2026 compared with Q1 FY2025? In revision a6b103a, the notebook split 64 documents into 1,204 passages.…",
      "Filtering to Q1 FY2026 narrows 1,025 passages down to 18, dropping the annual note and promoting the 14% product note, which still answers the wrong question. Page 1 holds the four needed numbers: company totals of…",
      "Four decisions shape which figures reach the analyst. The final decision requires reading the source.",
      "An analyst writes Q1. A filing may say “three months ended.” For this question the notebook adds quarterly, three and months before searching. The Anyscale retrieval guide describes the broader approach.",
      "A rewrite can help a search find the language used in a filing. In this notebook, Multi-Query joins two extra phrases to the rewritten question for one search. The option for hypothetical document embeddings (HyDE)…",
      "A search for “top line” can turn up “revenue” by meaning. BM25 gives weight to exact terms like “Data Center Compute.” The first score may be a cosine similarity capped at 1. A BM25 score can exceed 20. Adding them…",
      "Reciprocal rank fusion (RRF) combines positions using score(d) = Σ 1 / (k + rank_i). With k = 60, first place contributes 1/61. Second place contributes 1/62. A passage near the top of both lists can overtake one that…",
      "At a6b103a, the annual note was first in vector search and 62nd in the BM25 keyword ranking. The product note came second and fourth. It won when the rankings were combined. A further pass added 0.012053 to the table’s…",
      "A bi-encoder encodes questions and passages separately. Preparing passage vectors ahead of time speeds up search, but one vector per table can obscure which heading belongs to a cell.",
      "In the design in Figure 4, the first search sends 50 candidates to another model. It can promote the fiftieth passage. It never sees the fifty-first.",
      "A cross-encoder reads the question alongside each passage. ColBERT stores a vector for each passage token. It finds the best match for each question token and adds those scores, a step called MaxSim. A listwise model…",
      "If specialist terms keep relevant passages out of the shortlist, check first that the index includes their headings and that the filter permits the source. When vocabulary is the problem, training can pair questions…",
      "In the quarterly preset (1,025 passages), the company-totals sentence leads at 0.057465 under Q1 FY2026 and 0.056546 across all periods. Two design shifts separate this run from revision 466bf45 and 8c65b74:…",
      "Anyscale Retrieval Strategies covers these methods."
    ],
    "topics": [
      "A sales limit",
      "What similarity measures",
      "Four controlled searches",
      "Three different leaders",
      "Selecting relevant evidence",
      "Filing vocabulary",
      "Rewriting a query",
      "Incompatible score scales",
      "Combining ranked lists",
      "A runner-up wins",
      "Limits of a shortlist",
      "The fifty-first passage",
      "Three ways to rerank",
      "Training with competing passages",
      "Notebook and PDF calculations",
      "Search method reference"
    ]
  },
  "04-preserve-evidence-before-embedding.html": {
    "n": 4,
    "part": "Reading financial reports",
    "title": "Keeping the column heading",
    "intro": "A search result pairs $5,310 and $3,020 with the correct years. The heading above the numbers starts halfway through a phrase, at millions). Where did the missing words go?",
    "out": [
      "03-ranking-is-not-confidence.html",
      "09-structured-data-rag.html"
    ],
    "incoming": [
      "03-ranking-is-not-confidence.html"
    ],
    "context": {
      "03-ranking-is-not-confidence.html": [
        {
          "quote": "A search result pairs $5,310 and $3,020 with the correct years. The heading above the numbers starts halfway through a phrase, at millions). Where did the missing words go?",
          "label": "years"
        }
      ],
      "09-structured-data-rag.html": [
        {
          "quote": "The saved character positions take us back to the original words. Once the reader turns a table into a line of text, it also needs to preserve which heading belongs to each number.",
          "label": "which heading belongs to each number"
        }
      ]
    },
    "concept": [
      "Parent-child retrieval",
      "A search matches a short passage and follows its link to the larger section that supplies the context.",
      "Restoring the enclosing table"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Follow a number back to its page, column heading and exact position in the PDF. 04-preserve-evidence-before-embedding",
    "snippets": [
      "Open page 1 of the Horizon Photonics sample PDF. The heading ends with “In millions)”. Passage 1 keeps the full heading. Passage 2 starts at the space after “In” and reaches the Net income row. The passages overlap, yet…",
      "A search result needs a way back to the page. The Inspector saves the positions of the text it copied. A reader can then check the heading and row together, even when the result shows only part of the heading.",
      "Figure 1 measures positions in UTF-16 code units to match JavaScript strings. A symbol can occupy two units. If a cut lands between them, the splitter moves it. In [448, 960), the passage starts at 448 and stops just…",
      "PDF.js extracts the heading as item 8. The Inspector joins nonempty text items with newlines. Item 8 starts at position 385 on that page and ends just before 458. The first window covers [0, 512). With 64 units of…",
      "Keep the PDF and the 512-unit window fixed. In a local run with PDF.js 6.4.299, increasing the overlap from 64 to 66 moved the start of passage 2 back to 446. The word “In” came back. At 127 units, passage 2 began at…",
      "Optical character recognition (OCR) can recover words and numbers while losing column relationships. Separate indexes for prose and checked rows help preserve them (Anyscale ingestion).",
      "In Figure 3, each checked row keeps its headings, allowing lookups by year and metric.",
      "With parent-child retrieval, search matches a short row such as “net income” and follows its link to the parent table for dates and currency.",
      "Checking page 1 directly confirms Net income of $5,310 under FY2025 and $3,020 under FY2024, with the intact table heading placing both figures in millions.",
      "In the Browser PDF Inspector, Try sample financial PDF and Build source-linked chunks lead to passage #2 · p1 · [448, 960). Its first ten units come from item 8 at [63, 73). The interactive notebook compares splitting…",
      "The Inspector example uses 512-unit windows and a 64-unit overlap on selectable PDF text. Reading scanned pages and storing tables separately are proposed extensions. The financial project and Anyscale ingestion guide…"
    ],
    "topics": [
      "A title cut short",
      "Preserving table context",
      "Counting text positions",
      "From item to passage",
      "Overlap and structure",
      "Separate row storage",
      "A lookup by year",
      "Restoring the enclosing table",
      "Two net income figures",
      "Locating the split",
      "Current browser support"
    ]
  },
  "05-generation-is-not-verification.html": {
    "n": 5,
    "part": "Reading financial reports",
    "title": "When the citation changes the answer",
    "intro": "NVIDIA reports two net income figures for periods ending July 28, 2024. The footnote opens the right page. Did the excerpt sent to the model include the words “three months”?",
    "out": [
      "blog-cs496-02-audit-the-receipt.html",
      "blog-strata-05-context-to-generation.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "06-evaluation-labels-before-scores.html",
      "07-operational-receipts.html",
      "09-structured-data-rag.html",
      "10-production-scalability.html",
      "blog-strata-05-context-to-generation.html",
      "blog-cs496-02-audit-the-receipt.html"
    ],
    "context": {
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "NVIDIA reports two net income figures for periods ending July 28, 2024. The footnote opens the right page. Did the excerpt sent to the model include the words “three months”?",
          "label": "footnote"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "NVIDIA reports two net income figures for periods ending July 28, 2024. The footnote opens the right page. Did the excerpt sent to the model include the words “three months”?",
          "label": "the excerpt sent to the model"
        }
      ]
    },
    "concept": [
      "Claim verification",
      "A reviewer checks whether the cited passage supports the exact statement and any calculation behind it.",
      "Checking the claim"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Read the passages in the order the model saw them. Does each citation support the sentence beside it? 05-generation-is-not-verification",
    "snippets": [
      "A draft quotes $16,599 million from page 4 of NVIDIA’s Form 10-Q. The same row contains $31,480 million. Both columns end on July 28, 2024. One line above the dates, the column headings tell us how long each period…",
      "The browser notebook estimates prompt size using sample filings. The archived WebGPU run below uses NVIDIA’s actual Form 10-Q.",
      "The local Qwen model has room for 2,048 tokens. Reserving 128 for its reply leaves 1,920 for instructions, the question and passages. The run disables sampling.",
      "The browser can follow a citation back to a passage. The last step takes a reader back to the table.",
      "In archived run d75, the model read 1,745 input tokens, wrote 33 output tokens, stopped normally and cited the highest-ranked passage, E4.",
      "On printed page 4 of NVIDIA’s Form 10-Q on EDGAR, follow Three Months Ended down through July 28, 2024 to Net income. The cell reads 16,599 and the heading gives the unit in millions. The draft answers the quarterly…",
      "Passage order also matters: in Lost in the Middle, models recalled facts near either end of a prompt more reliably than facts buried in the middle.",
      "In the first five-passage scenario of the interactive browser RAG notebook (478 tokens), reordering [E1, E2, E3, E4, E5] to [E1, E3, E5, E4, E2] puts the top two hits at opposite edges with zero extra tokens.",
      "If the prompt only supplied passages E1 through E5, a format check immediately rejects a fabricated citation like [E9]. A citation to E4 passes that check even if the draft uses the six-month total for a three-month…",
      "The browser checks the shape of the JSON and the citation IDs. Figure 3 takes claim verification further. For each statement, read the cited words and repeat the calculation from the source cells.",
      "An authority or effective-date rule resolves conflicting filings, while external code checks ratios (such as $1.5 million ÷ 10,000 orders = $150).",
      "A draft says “Revenue was $120 million” and cites page 1. The reader asked about FY2025. On our sample page, FY2024 revenue was $120 million and FY2025 revenue was $135 million. A search for “2025” and a search for…",
      "Flip the question to FY2024 on the same page and $120 million becomes right. In NVIDIA Financial RAG (f5b2e34, 605 CI tests), my deterministic same-row verifier checks fiscal year, metric, and amount together on annual…",
      "NVIDIA Financial RAG can return the retrieved passages with generation off. Anyscale Generation Strategies and Liu et al. (TACL 2024) discuss prompting and passage order."
    ],
    "topics": [
      "Two reporting periods",
      "Two different runs",
      "Allocating prompt space",
      "From passage to reply",
      "The first citation",
      "Reading across the row",
      "Position in a prompt",
      "Five passages rearranged",
      "Unknown and misplaced citations",
      "Checking the claim",
      "Conflicts and calculations",
      "The wrong fiscal year",
      "One row at a time",
      "Sources and implementation"
    ]
  },
  "06-evaluation-labels-before-scores.html": {
    "n": 6,
    "part": "Reading financial reports",
    "title": "Where a score hides a mistake",
    "intro": "All 48 questions pass the notebook’s evidence and refusal checks. The same run flags seven replies as partial. As in a search for a support article, one example shows what the overall score leaves out.",
    "out": [
      "blog-zebra-03-rank-the-right-faq.html",
      "05-generation-is-not-verification.html",
      "blog-reviewreceipt-blind.html",
      "blog-zebra-techdocs.html"
    ],
    "incoming": [
      "blog-zebra-03-rank-the-right-faq.html"
    ],
    "context": {
      "blog-zebra-03-rank-the-right-faq.html": [
        {
          "quote": "All 48 questions pass the notebook’s evidence and refusal checks. The same run flags seven replies as partial. As in a search for a support article, one example shows what the overall score leaves out.",
          "label": "search for a support article"
        }
      ],
      "05-generation-is-not-verification.html": [
        {
          "quote": "In NVIDIA’s July 28, 2024 Form 10-Q (Chapter 05), net income was $16,599 million for three months and $31,480 million for six ending on the same date. A page label accepts either. Recording (metric, duration, end_date, unit, value) distinguishes them.",
          "label": "Chapter 05"
        }
      ],
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "Across the 48-case browser benchmark, ReviewReceipt, and Forge × Zebra, I keep per-question traces alongside aggregate pass rates (Anyscale Evaluation) so a 48 / 48 badge never hides a PARTIAL policy answer like eval-14.",
          "label": "ReviewReceipt"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "Across the 48-case browser benchmark, ReviewReceipt, and Forge × Zebra, I keep per-question traces alongside aggregate pass rates (Anyscale Evaluation) so a 48 / 48 badge never hides a PARTIAL policy answer like eval-14.",
          "label": "Forge × Zebra"
        }
      ]
    },
    "concept": [
      "Evaluation label",
      "A label states what evidence and outcome a test expects for a particular question.",
      "Defining a correct answer"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Did search find the right passage? Did the answer use it accurately? Score each step separately. 06-evaluation-labels-before-scores",
    "snippets": [
      "In a sample policy, a team wants to know how soon it must clear saved answers, how much personal information it should mask and when it can reuse an answer from an earlier year. The lookup returns the purge ceiling of…",
      "An evaluation label states what a test expects to find. For this question, the reference key names two values. Both match. The search also finds both required documents. That earns a pass. The rule on page 1 requires a…",
      "In cell 8, open “Inspect All 48 Benchmark Questions” and load eval-14. Its row says PASS and 2/2. Cell 7 says PARTIAL. The two results describe different things. The first checks the selected evidence and the decision…",
      "Suppose an analyst asks for 2023 revenue and a filing shows 2023 beside 2022. A check on the filing alone accepts either column. Now remove the filing. If no other source covers 2023, the reader needs the missing report…",
      "Figure 2 separates problems in retrieval from problems in the answer. The notebook records one main failure per question. For a question that should receive an answer, it checks for a mistaken refusal first (D), then a…",
      "The earlier run at a6b103a used 1,204 passages. The current run uses 1,025 passages from 64 documents spanning 256 pages. Each edition has 44 questions that should receive an answer and four that should be declined. The…",
      "In the current hybrid run, the draft checker marked 37 replies SUPPORTED, seven PARTIAL and four REFUSE. The benchmark accepts a partial reply when an answer is expected and the evidence checks pass. That is how eval-14…",
      "In the WeFlow example, a client can search one area. The role map excludes company memos. Change the client’s entry from No to Yes in a copy of the result. The table name still matches. The current check finds one wrong…",
      "For eval-03, a question about FY2025 cash and long-term debt, the required filing is fin-fy2025-10k. In the current Dense run, the five passages kept for the draft came from the FY2024 report, the FY2025 filing, a…",
      "Mean average precision (MAP) depends on the denominator used for each question. Suppose two of three relevant documents appear at ranks 2 and 4. Dividing by all three gives (1/2 + 2/4) / 3 = 0.333. The notebook divides…",
      "The RAG triad compares the question, passages and draft in pairs, as shown in Figure 3. For a reported amount, a reviewer can also check the original filing. The guide to generation metrics describes each comparison.",
      "Imagine a draft that states the correct year rule from memory. A reviewer could confirm it on page 1, yet the supplied passages omit that page. The actual draft for eval-14 tells the reader that the rule is missing.",
      "Give the grader two drafts that people have already compared. Swap the order and repeat. If the winner changes, the grader may be rewarding the position on the screen.",
      "Figure 4 proposes grading drafts in batches with Ray Data so readers avoid waiting. It runs fixed questions under chosen search and generation settings. Saving (query_id, config_hash, evidence_ids, draft, judge_score)…",
      "In NVIDIA’s July 28, 2024 Form 10-Q (Chapter 05), net income was $16,599 million for three months and $31,480 million for six ending on the same date. A page label accepts either. Recording (metric, duration, end_date,…",
      "In NVIDIA Financial RAG (605 CI tests), the quarterly audit ran 8,531 checks across 204 quarterly cells (plus 327 annual cells added in annual-income-selection.md to handle 53-week “Year Ended” headers); on 35 literal…",
      "Across the 48-case browser benchmark, ReviewReceipt, and Forge × Zebra, I keep per-question traces alongside aggregate pass rates (Anyscale Evaluation) so a 48 / 48 badge never hides a PARTIAL policy answer like eval-14.",
      "A dark shadow ring around a phone-case camera cutout poses the same evaluation trap as a page-level citation.",
      "A shopper sees a crisp shadow in the 3D preview and assumes the raised bezel keeps the camera glass off a flat desk.",
      "Move the virtual light source and the shadow lengthens without raising the rim; view straight from above and a flush rim looks identical to a raised one.",
      "Test each claim against the coordinate that governs it: rotate the mesh to inspect lighting, and diff the bezel Z-height against the lens plane in geometry (if both sit at 2.0 mm, the lens still touches the table).",
      "On our team’s V26 animation post pipeline, a single pixel-average score can reward blurry frames in the same way a 48/48 pass badge hid eval-14’s missing period rule.",
      "On a 12-to-24 fps holdout of watercolor animation frames, naive linear blending reached 30.83 dB PSNR (29.43 dB on fast motion) because averaging adjacent frames smoothed out paper grain, yet it cut edge sharpness by…",
      "Score each artifact on the physical axis that fails: pair edge acutance (LapVar), bidirectional optical-flow occlusion (fb_occ), and cut-boundary barriers instead of trusting pixel-average PSNR alone, and gate masters…",
      "The same blind spot appeared in our team’s five-curator English narration tracks. Loudness passed while two distinct curators collided within 0.451 semitones in fundamental frequency (F0) and a male curator drifted into…",
      "Our team’s Studio V27 release extended these defect-specific checks across 2,417 automated tests covering a unified hover-live gallery, 16:9 desktop series layouts, 20/20 Gold 1080p Museum Rooms, and bilingual Post #18…"
    ],
    "topics": [
      "A passing mistake",
      "Defining a correct answer",
      "Cell and passage checks",
      "A missing filing",
      "Locating an error",
      "Comparing search methods",
      "What passed in the replay",
      "One word changes access",
      "One filing twice",
      "Changing the denominator",
      "Three checks on drafts",
      "An unsupported correct number",
      "Testing the grader",
      "Tracing a score",
      "One date, two durations",
      "The quarterly audit",
      "The fictional test set",
      "What the picture shows",
      "Looking at the camera opening",
      "Moving the light",
      "Checking shape and light",
      "Pixel averages in animation",
      "Linear blend versus flow",
      "Measuring the defect directly",
      "Checking voice separation",
      "Shipped V27 and R42 gates"
    ]
  },
  "07-operational-receipts.html": {
    "n": 7,
    "part": "Reading financial reports",
    "title": "Cancelling a browser request",
    "intro": "You open a second report while the browser is still searching the first. Two seconds later an answer arrives for page 4. Both reports have a page 4. Which request may change the screen?",
    "out": [
      "blog-weflow-04-production-ops.html",
      "blog-strata-04-request-admission.html",
      "05-generation-is-not-verification.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "02-contracts-before-services.html",
      "03-ranking-is-not-confidence.html",
      "blog-weflow-04-production-ops.html"
    ],
    "context": {
      "blog-weflow-04-production-ops.html": [
        {
          "quote": "You open a second report while the browser is still searching the first. Two seconds later an answer arrives for page 4. Both reports have a page 4. Which request may change the screen?",
          "label": "request may change the screen"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Because worker.terminate() stops a worker instantly (MDN), waiting for its final reply would stall the UI. The session records completion, error or cancellation itself, just as servers trace timeouts via X-Request-ID (Strata request admission).",
          "label": "Strata request admission"
        }
      ],
      "05-generation-is-not-verification.html": [
        {
          "quote": "Archived run d75 includes the prompt, token counts, raw reply and inspection record. The run finished with a valid citation. Checking which column supplied the answer still takes a look at the table.",
          "label": "Archived run d75"
        }
      ]
    },
    "concept": [
      "Document epoch",
      "A counter changes whenever the reader replaces or clears the document so the browser can reject late results.",
      "Recognizing stale results"
    ],
    "project": "Browser RAG Evidence Inspector",
    "aliases": [
      "Browser RAG",
      "WebGPU PDF Lab"
    ],
    "keywords": "rag Cancel a request and check which worker was running it and which model file it loaded. 07-operational-receipts",
    "snippets": [
      "In one report page 4 holds an income statement. In the other it holds a balance sheet. A citation can point to a perfectly valid page number in the wrong document.",
      "The browser runs parsing and embedding in a background Web Worker. A reply can arrive after the reader switches files. The controller tags each job with runtimeId, documentEpoch and operationId. Switching files retires…",
      "In my Browser Inspector, separate clicks extract PDF text locally, build source-linked passages, and run either BM25 keyword search or WebGPU vector search on the device’s GPU.",
      "Clearing the question removes search hits while keeping parsed passages ready; clearing or replacing the PDF discards pages, passages, and vectors together.",
      "The session controller checks that PDF.js and search worker messages belong to the active job before updating the screen (Figure 2).",
      "Search A sets isCancelled to true. Then search B resets it to false. When A’s reply arrives, the flag now says it can proceed. The controller needs to know which search produced that reply.",
      "The Node.js example calls the browser’s session code in browser-rag/protocol.mjs. It simulates a file change and a late reply. The check needs only the job identifiers.",
      "Because worker.terminate() stops a worker instantly (MDN), waiting for its final reply would stall the UI. The session records completion, error or cancellation itself, just as servers trace timeouts via X-Request-ID…",
      "Archived run d75 includes the prompt, token counts, raw reply and inspection record. The run finished with a valid citation. Checking which column supplied the answer still takes a look at the table.",
      "Figure 5 shows a complementary Python path that locates a single cell directly by metric, period, date, unit and page coordinates without calling a language model.",
      "The interactive browser RAG notebook searches 64 bundled documents with zero downloads; the Browser Inspector fetches pinned WebGPU weights only on request, sharing browser memory with WebAssembly (WASM).",
      "In my Browser Inspector, pdf-session.mjs and protocol.mjs reject stale worker replies on any identifier mismatch (protocol.test.mjs), mirroring NVIDIA Financial RAG’s server request tracking.",
      "The Browser Inspector parses text with PDF.js in the tab, while the Python server uses PyMuPDF to read physical page geometry."
    ],
    "topics": [
      "A late citation",
      "Identifying the active job",
      "A local PDF",
      "Clearing questions and files",
      "Checking incoming messages",
      "Recognizing stale results",
      "Simulated file change",
      "Recording the outcome",
      "A completed model run",
      "A direct lookup",
      "Browser memory use",
      "Rejection in the Inspector",
      "Two PDF readers"
    ]
  },
  "08-source-bound-startup.html": {
    "n": 8,
    "part": "Reading financial reports",
    "title": "A familiar filename, a different report",
    "intro": "A publisher corrects a table on page 4 and keeps the filename. The search service restarts, reports that it is ready and returns a passage from the old table. What did it check when it rebuilt the index?",
    "out": [
      "01-two-lifecycles.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "09-structured-data-rag.html",
      "10-production-scalability.html"
    ],
    "context": {
      "01-two-lifecycles.html": [
        {
          "quote": "A publisher corrects a table on page 4 and keeps the filename. The search service restarts, reports that it is ready and returns a passage from the old table. What did it check when it rebuilt the index?",
          "label": "the index"
        }
      ]
    },
    "concept": [
      "Source manifest",
      "A manifest records the expected file fingerprints and passage counts for a particular index build.",
      "Files in a build"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Someone replaced the PDF under the same filename. Can the old index still be trusted? 08-source-bound-startup",
    "snippets": [
      "Suppose the new Q2-report.pdf replaces yesterday’s copy overnight. The result for “Revenue” still points to page 4. A reader opens the corrected report and finds a different number on that page.",
      "The keyword service reads saved passages. It can check that they belong to the recorded build without opening a single PDF. The optional statement service looks up individual table cells. At startup it opens each…",
      "Keyword search starts with four files. The source manifest connects the records of the original reports to the passages extracted from them.",
      "A test passage points to page 3. Its manifest lists just two pages. All the fingerprints can match the builder’s records. The page check still rejects page 3 because it lies outside the recorded range.",
      "The installed command builds the application before it opens a network port. Figure 2 shows where the path splits.",
      "Supplying statement_source_dir without statement_fiscal_declarations aborts boot before loading the corpus because filenames alone never bind fiscal periods.",
      "With both paths omitted, /readyz can return ready while /v1/statement-candidates returns STATEMENT_INDEX_NOT_CONFIGURED. The first response tells us keyword search is available. The second explains why a request for a…",
      "A local test adds one newline to a generated PDF. The running application still returns the same cell, 2860. A fresh keyword search still finds its saved passage. A fresh application with statements enabled rejects the…",
      "The final check repeats the keyword restart. Adding the same newline to the passage file changes a fingerprint the keyword loader actually compares. This time the manifest check stops the restart.",
      "When comparing last year’s operating margin against this year’s target, both sub-queries read the same pinned snapshot; if the target hop is absent, the service abstains with a missing-hop refusal instead of guessing.",
      "Figure 4 proposes two more checks for a vector index. Compare the stored dimensions with the active encoder, then search for a known passage before reporting readiness.",
      "In NVIDIA Financial RAG (serving.py, corpus.py), I allowed lexical search to boot from four hashed JSON/JSONL artifacts without reopening raw PDFs for fast container startup, while requiring statement_startup.py to hash…",
      "Verified on synthetic fixtures in test_serving.py (release receipt for CI run 38428973799 at 9687491, now part of 605 CI checks; see saved records in the browser notebook)."
    ],
    "topics": [
      "A silent file swap",
      "Checking a saved build",
      "Files in a build",
      "A page beyond the report",
      "Startup checks in order",
      "One missing path",
      "Both paths empty",
      "Local startup test",
      "The same edit in the passage file",
      "A comparison across years",
      "Proposed vector checks",
      "Keyword search today",
      "Code and test record"
    ]
  },
  "09-structured-data-rag.html": {
    "n": 9,
    "part": "Reading financial reports",
    "title": "Arithmetic on the wrong rows",
    "intro": "Data Center Compute sold $11,240 million in fiscal 2025. In the fictional Horizon Photonics report that looks like 83.69% of revenue. Restore one missing division and the share falls to 75.84%. What changed in the calculation?",
    "out": [
      "05-generation-is-not-verification.html",
      "03-ranking-is-not-confidence.html",
      "08-source-bound-startup.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "04-preserve-evidence-before-embedding.html"
    ],
    "context": {
      "05-generation-is-not-verification.html": [
        {
          "quote": "Data Center Compute sold $11,240 million in fiscal 2025. In the fictional Horizon Photonics report that looks like 83.69% of revenue. Restore one missing division and the share falls to 75.84%. What changed in the calculation?",
          "label": "one missing division"
        }
      ],
      "03-ranking-is-not-confidence.html": [
        {
          "quote": "A colleague asks how much Compute’s sales grew from Q1 FY2025 to Q1 FY2026. We need two numbers from the same quarterly row. The denominator for growth is the division’s own sales a year earlier.",
          "label": "same quarterly row"
        }
      ],
      "08-source-bound-startup.html": [
        {
          "quote": "For real SEC filings, NVIDIA Financial RAG verifies declared periods at startup (Chapter 08), and the Browser Inspector separates direct cell lookup from drafting an answer (Anyscale Structured Data).",
          "label": "Chapter 08"
        }
      ]
    },
    "concept": [
      "Denominator",
      "The denominator is the number you divide by. Here it’s the company’s total revenue.",
      "Choosing the denominator"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag A calculation can be correct for the wrong year. Check which rows the table query selected. 09-structured-data-rag",
    "snippets": [
      "The notebook at revision 466bf45 displays two matching rows. Compute has $11,240 million in sales and Networking has $2,190 million. Together they account for $13,430 million. The 83.69% share describes that pair.",
      "The denominator is the amount we divide by. To find Compute’s share of company revenue, divide its sales by the sales of the whole company for the same year. For fiscal 2025, 11,240 ÷ 14,820 ≈ 75.84%.",
      "Switch the notebook question to FY2024: Compute earned $6,530M out of 6,530 + 1,810 + 1,070 = $9,410M (69.39%), yet the older engine still returned 75.84% because it defaulted to the first numeric column, FY2025.",
      "Three questions about one report led me to different places.",
      "A colleague asks how much Compute’s sales grew from Q1 FY2025 to Q1 FY2026. We need two numbers from the same quarterly row. The denominator for growth is the division’s own sales a year earlier.",
      "Back at the annual table, the earlier lookup could return matched: true even for FY2023. The revised lookup stops because the table has no FY2023 column. Both versions still leave currency conversion to the reader. The…",
      "In a database-backed design using Structured Query Language (SQL), the model sees only approved table and column schemas while a read-only database role executes parameterized queries under strict row and time limits. A…",
      "This Node.js example runs the notebook engine at version 466bf45 from the site repository root. It records the answer the engine gives for FY2024, then independently computes the share from that year’s three cells.",
      "The notebook’s structured lookup runs in JavaScript. In version 466bf45 the SQL preview described two matching rows even though the calculation included three. The revised preview names the selected column and counts…",
      "To stress-test the denominator further, I deleted Sovereign Cloud Systems from a copy of the FY2025 table: revision 8c65b74 summed the remaining two rows and reported 83.69% ($13,430M vs. page 1’s $14,820M). Our…",
      "For real SEC filings, NVIDIA Financial RAG verifies declared periods at startup (Chapter 08), and the Browser Inspector separates direct cell lookup from drafting an answer (Anyscale Structured Data)."
    ],
    "topics": [
      "The omitted division",
      "Choosing the denominator",
      "Changing the year",
      "Paragraph, cell or table",
      "Quarterly revenue shares",
      "Checking the period",
      "Selecting rows with SQL",
      "Checking the total locally",
      "JavaScript and SQL preview",
      "Removing a division",
      "Related filing checks"
    ]
  },
  "10-production-scalability.html": {
    "n": 10,
    "part": "Reading financial reports",
    "title": "The cost of asking twice",
    "intro": "A server lists its models in 35 milliseconds. A short chat times out. Yet the same server finishes reading 236,798 tokens in one request. If two questions begin with the same report, how much of that work can the second question reuse?",
    "out": [
      "blog-strata-02-kv-mtp-262k.html",
      "05-generation-is-not-verification.html",
      "08-source-bound-startup.html",
      "blog-strata-04-request-admission.html"
    ],
    "incoming": [
      "01-two-lifecycles.html"
    ],
    "context": {
      "blog-strata-02-kv-mtp-262k.html": [
        {
          "quote": "A server lists its models in 35 milliseconds. A short chat times out. Yet the same server finishes reading 236,798 tokens in one request. If two questions begin with the same report, how much of that work can the second question reuse?",
          "label": "236,798 tokens"
        },
        {
          "quote": "Unlike the queue-free notebook estimator, isolating prefix-cache savings requires replaying one prompt cold and warm on an idle worker, then replaying under slot contention. See Strata KV memory math and NVIDIA Financial RAG.",
          "label": "Strata KV memory math"
        }
      ],
      "05-generation-is-not-verification.html": [
        {
          "quote": "A reader asks for NVIDIA’s net income in the three months ended July 28, 2024. The answer is $16,599 million. The reader changes “three” to “six.” Now the answer is $31,480 million. Both figures appear on the same row of NVIDIA’s quarterly filing.",
          "label": "same row"
        }
      ],
      "08-source-bound-startup.html": [
        {
          "quote": "The generated test report uses invented amounts. A local replay sent this question to the statement route, then changed one detail at a time.",
          "label": "generated test report"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "In our November Heterogeneous Systems log, GET /v1/models returned in 35 ms while short chats timed out behind a busy slot, an ambiguity closed only by logging worker admission timestamps.",
          "label": "worker admission timestamps"
        }
      ]
    },
    "concept": [
      "Time to first token",
      "This measures how long a reader waits from sending a request until the first piece of the reply arrives.",
      "Measuring the wait"
    ],
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Run the same PDF twice and time each step to see what the cache saved. 10-production-scalability",
    "snippets": [
      "On November 8, 2026, the long request produced a two-token reply, OK. Processing the input took 11,252.6 seconds. Engineers call that first pass prefill. The model list came from a separate request to /v1/models.",
      "For the person waiting, time to first token starts when they send a question and ends when the reply begins. A request that expires before showing a word has no observed first token. Count those timeouts alongside the…",
      "In a worked example, processors extract 120 passages a second. A graphics processing unit (GPU) can encode 200 and the database can store 160. Every passage must pass through all three stages, so a steady stream can…",
      "Suppose a database write fails after the GPU has finished a batch. Saving the vectors in a Parquet file first lets the next attempt read them from disk. To resume safely after a partial write, the loader also needs a…",
      "Each stage produces something the next stage can use.",
      "A reader asks for NVIDIA’s net income in the three months ended July 28, 2024. The answer is $16,599 million. The reader changes “three” to “six.” Now the answer is $31,480 million. Both figures appear on the same row…",
      "A cache saves a result so a later request can skip some work. Its key is the information used to look up that result. A key for a saved reply must distinguish requests that need different replies, even if they cite the…",
      "Suppose the prompt begins with the same instructions and report, followed by the question. The model may still have the work it did on that opening in memory. It can reuse those complete blocks of tokens and read the…",
      "The generated test report uses invented amounts. A local replay sent this question to the statement route, then changed one detail at a time.",
      "All five requests returned HTTP 200. The selector at b94c92f returned a candidate cell for only three. The generated rows explain those values. The replay tests cell selection. The proposed answer cache would need to…",
      "In the notebook’s 64-d demo (1,207 passages at 8c65b74, normalized query dot product), the full FY2025 question and its FY2024 variant scored 0.961 (clearing a 0.96 semantic-cache threshold despite needing a missing…",
      "Crossing old and new code against old and new document collections isolated why that cosine score later dipped below 0.96 on untouched questions:",
      "The estimator in cell 8 takes cache hit rates as inputs. It estimates 486 ms to the first token with no prefix hits and 246 ms with 75% prefix hits. The formula assumes a 20% answer hit rate in both cases. It never sees…",
      "Raise the request rate from 25 to 150 per second and keep prefix hits at 75%. The estimated wait stays at 246 ms. The formula says the service would need six copies of the model running in parallel, up from one. It…",
      "During decode, an n-gram draft in llama.cpp can propose repeated phrases like “three months ended July 28” for target-model verification, accelerating token emission without checking whether the caller actually asked…",
      "A separate choice comes earlier, when the service looks up the page. Compare databases on the same questions with the same access filters. After replacing a filing, check whether the search finds the corrected page,…",
      "A canary release sends a small share of requests to a changed system. In Figure 4 the proposed trial sends 5% to the new version. A test that asks only whether the correct page appears in the first five results can miss…",
      "In our November Heterogeneous Systems log, GET /v1/models returned in 35 ms while short chats timed out behind a busy slot, an ambiguity closed only by logging worker admission timestamps.",
      "Unlike the queue-free notebook estimator, isolating prefix-cache savings requires replaying one prompt cold and warm on an idle worker, then replaying under slot contention. See Strata KV memory math and NVIDIA…"
    ],
    "topics": [
      "A busy model slot",
      "Measuring the wait",
      "Finding the slowest stage",
      "A failed database write",
      "Stages of indexing",
      "Two questions on one date",
      "Reusing earlier work",
      "Shared opening text",
      "A different column or no cell",
      "What the replay measures",
      "A one-year difference",
      "Same question, new index",
      "Estimated waiting times",
      "Six times the traffic",
      "Predicting repeated phrases",
      "Comparing search databases",
      "Testing a small rollout",
      "A fast model list",
      "Estimates and observations"
    ]
  },
  "blog-weflow-harness.html": {
    "n": 11,
    "part": "Memory and permissions",
    "title": "A missing public answer",
    "intro": "“What does the starter plan cost?” The answer is on a public page. A search through four documents puts three private memos ahead of it. The customer gets an empty list.",
    "out": [
      "blog-weflow-02-rbac-ledger.html",
      "blog-weflow-03-mcp-pruner-ast.html"
    ],
    "incoming": [
      "blog-weflow-02-rbac-ledger.html",
      "blog-weflow-04-production-ops.html"
    ],
    "context": {
      "blog-weflow-02-rbac-ledger.html": [
        {
          "quote": "“What does the starter plan cost?” The answer is on a public page. A search through four documents puts three private memos ahead of it. The customer gets an empty list.",
          "label": "three private memos ahead of it"
        }
      ],
      "blog-weflow-03-mcp-pruner-ast.html": [
        {
          "quote": "Conflicting edits. When parallel Git worktrees change a function signature and a caller separately, the AST check compares calls across Python files after rebase without calling an LLM.",
          "label": "AST check"
        }
      ]
    },
    "concept": [
      "Role-based access control",
      "A role determines which documents or tools a caller may use.",
      "Eligibility before ranking"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A public price is missing when three private memos fill the search results. blog-weflow-harness",
    "snippets": [
      "The welcome bot keeps three search results, then removes documents the customer cannot open. In this example the private memos fill all three places. By the time the bot checks permissions, it has dropped the public…",
      "Move the permission check before the limit. Only the public page qualifies, so it comes first.",
      "The third row of the diagram shows role-based access control (RBAC). In WeFlow’s standalone keyword search, the reader’s role determines which documents qualify before the search counts results. The next chapter follows…",
      "Here are sample scores for that price question. The welcome bot can read the onboarding FAQ. Each internal memo scores higher because it uses more of the words in the question.",
      "Because SQLite’s WHERE clause filters collections before sorting, only the FAQ remains eligible, so even LIMIT 1 returns it.",
      "The order matters for tool menus too. Suppose four tools fit on a menu and one can send a message. Returning the whole menu simply because it fits would offer a read-only assistant a Send action.",
      "A sales rep can read the internal pricing memos too. This time, all four documents qualify. With the sample scores above, the three memos take the available places.",
      "Two other checks handle disagreements in the records and in the code that reads them.",
      "Compacting long conversations introduces a quieter risk: a customer still sees a delivery date near the end of a long message while the model receives a clipped copy. WeFlow retains full accepted turns in SQLite and…",
      "Take a 700-character update ending in WED. At the end of a 12-message chat, the history helper returns the first 600 characters. Add one short message at the beginning and a different branch keeps the whole update. See…",
      "SQLite’s BEGIN IMMEDIATE makes workers take turns claiming the last quota slot. A timed-out send enters AMBIGUOUS_MANUAL_CHECK so a reviewer can look for an earlier delivery.",
      "I worked on the access checks in WeFlow-Harness. In the four-record example, switching readers changes which documents the agent can use. The browser lets you inspect each list.",
      "Open the cost sheet search. Leave the words alone and switch from client to sales. The sheet appears. Keep the sales role and choose “Try an unrelated query.” The empty result looks familiar, but this time the reader…",
      "The permissions example shows which records a reader can use. The Python test below checks which records enter the database search and what happens when two sources disagree.",
      "The same distinction matters when sending a message. A local reservation takes a slot in a queue. If the connection times out, only a check at the destination can settle whether the message arrived. Follow a post with a…"
    ],
    "topics": [
      "Three private memos",
      "Reversing the checks",
      "Eligibility before ranking",
      "The welcome bot",
      "One eligible result",
      "A short tool menu",
      "The sales role",
      "Conflicts in other records",
      "Keeping original messages",
      "One more message",
      "Quotas and uncertain sends",
      "Project contributions",
      "Local search tests",
      "Following the records",
      "Other test cases"
    ]
  },
  "blog-weflow-02-rbac-ledger.html": {
    "n": 12,
    "part": "Memory and permissions",
    "title": "Permissions before ranking",
    "intro": "A customer opens a delivery notice from a link and copies “Wednesday” into search. The notice contains that word. Why are the results empty?",
    "out": [
      "blog-weflow-harness.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "03-ranking-is-not-confidence.html",
      "blog-weflow-harness.html"
    ],
    "context": {
      "blog-weflow-harness.html": [
        {
          "quote": "A customer opens a delivery notice from a link and copies “Wednesday” into search. The notice contains that word. Why are the results empty?",
          "label": "the results empty"
        }
      ]
    },
    "concept": [
      "Pre-filtering",
      "Pre-filtering restricts the eligible records before a search limits how many matches it returns.",
      "Applying a result limit"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A customer can open a delivery notice, but searching for Wednesday returns nothing. SQLite checks 40 matches. blog-weflow-02-rbac-ledger",
    "snippets": [
      "In a local test, a public notice saved after 39 internal memos appeared in search; adding a 40th memo ahead of it wiped the result list empty even when I raised the display limit to 50, because the shared FTS5 scan…",
      "A search can cap how many matches it checks and how many results it shows. Raising the display limit cannot recover a match dropped by the scan cap; Pre-filtering restricts those 40 slots to documents the caller is…",
      "Inserting the public notice before the 40 memos brought it back only because the unscored SQLite subquery lacked an ORDER BY, exposing storage insertion order rather than document relevance.",
      "The browser demo starts with the documents the customer can read and checks their words. Its search function found the notice with either 39 or 40 internal memos. WeFlow’s standalone keyword search did too. It applies…",
      "The example above ran with vectors off. In a separate check, giving the query and the notice identical test vectors brought the notice back, even though the keyword search still missed it.",
      "Keep the 40 memos and switch from a customer to a sales representative. All 40 memos now belong in the readable set. The same search limit can still hide the public notice.",
      "An unknown role gets public documents in the standalone search. The hybrid search rejects it with PermissionError. For a support engineer, that error is a reason to check the role before investigating missing results.",
      "Even when a vector match brings the notice back, losing the keyword match can push it down the results. WeFlow gives a document credit for its place on each list, then adds the two amounts. This is reciprocal rank…",
      "Imagine a larger project with several public documents. The notice ranks first for keywords and third for meaning. If it drops out of the keyword list, it loses just over half its starting score.",
      "WeFlow then adjusts each score for its source. If the strongest matches fall below the confidence thresholds, it can still return an empty list.",
      "When a summary and a customer disagree, a reviewer needs the original words. WeFlow gives a customer’s statement more weight than a system record or an automated suggestion.",
      "Suppose a summary promises a refund within 30 months. The customer remembers 30 days. A support agent who can read the original exchange can check the unit in the message itself.",
      "The harder case is a search that returns something. Put a public update first and the original notice last, with 40 private memos between them. On SQLite 3.51.0, the standalone search found both. The hybrid search…",
      "The index also tracks how common a word is across documents. Even when a search only returns public documents, adding private memos can change that count and affect keyword scores."
    ],
    "topics": [
      "Match forty-one",
      "Applying a result limit",
      "The same notice saved first",
      "Two search paths",
      "A second way in",
      "The customer’s role",
      "An unfamiliar role",
      "Credit for each ranking",
      "Losing the keyword match",
      "From score to result",
      "Priority among sources",
      "Days become months",
      "Local test coverage",
      "Shared word frequencies"
    ]
  },
  "blog-weflow-03-mcp-pruner-ast.html": {
    "n": 13,
    "part": "Memory and permissions",
    "title": "The tools an assistant can see",
    "intro": "The meeting assistant may read a brief and check the time. A shortcut for short menus also shows a Send button. Can the menu safely skip the permission check?",
    "out": [
      "blog-ac-02-security-relay.html"
    ],
    "incoming": [
      "blog-weflow-harness.html",
      "blog-ac-02-security-relay.html"
    ],
    "context": {
      "blog-ac-02-security-relay.html": [
        {
          "quote": "The meeting assistant may read a brief and check the time. A shortcut for short menus also shows a Send button. Can the menu safely skip the permission check?",
          "label": "the permission check"
        },
        {
          "quote": "Hiding a tool from the assistant’s menu is still only the first line of defense. Because a misbehaving or tricked client can still call an unlisted tool by name, the execution host must re-verify permissions on every single call (Agent Continue).",
          "label": "Agent Continue"
        }
      ]
    },
    "concept": [
      "Tool allowlist",
      "An allowlist names the tools a session has permission to use.",
      "Filtering the menu"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Remove tools a user cannot call, then check the code for callers that still try to use them. blog-weflow-03-mcp-pruner-ast",
    "snippets": [
      "Seeing Send tells us which tools the menu listed. We haven’t tried to send anything. The workspace offers four tools. Two read the clock and the brief. Two can schedule a meeting or send a message. A 20-tool limit…",
      "WeFlow checks the session’s tool allowlist before counting the remaining tools. If the list of permissions is missing, it returns an empty menu. Otherwise it keeps approved tools in their original order so a repeated…",
      "The two halves of Figure 1 pose the same question. After a change, can a caller still use the old instructions? The lower half follows a Python function whose arguments changed.",
      "With a read-only registry in place, the clock and brief survive. Remove the registry and the menu is empty. Both runs start from the same four tools under the same 20-tool cap.",
      "A similar silent failure occurs when two contributors work in parallel Git worktrees on different files. Suppose Engineer A adds a required tax parameter to a shared pricing helper calc(a, b), while Engineer B adds a…",
      "WeFlow reads the structure of the merged Python files as an abstract syntax tree (AST). The call supplies two arguments. The new definition requires three. That difference is visible in the source. When a caller unpacks…",
      "The public WeFlow-Harness snapshot lists 34 tools and classifies 11 as read-only. To inspect the order of the checks, I reduced the menu to four tools in Systems Lab. The read-only rule still has to run before the agent…",
      "Hiding a tool from the assistant’s menu is still only the first line of defense. Because a misbehaving or tricked client can still call an unlisted tool by name, the execution host must re-verify permissions on every…",
      "See the WeFlow-Harness brief, context_cache.py and concurrent_coordinator.py."
    ],
    "topics": [
      "Four available tools",
      "Filtering the menu",
      "Reading the diagram",
      "Two menu outcomes",
      "A missing tax rate",
      "Checking calls across files",
      "Project contributions",
      "Permission at execution",
      "Implementation references"
    ]
  },
  "blog-weflow-04-production-ops.html": {
    "n": 14,
    "part": "Memory and permissions",
    "title": "Two workers, one job",
    "intro": "Worker A goes quiet. At second 31, worker B takes over job 42. At second 32, A returns a result for that same job. What keeps it from overwriting B’s work?",
    "out": [
      "07-operational-receipts.html",
      "blog-weflow-05-evidence-and-completion.html",
      "blog-weflow-harness.html",
      "qwen-serving-cutover.html"
    ],
    "incoming": [
      "07-operational-receipts.html",
      "blog-weflow-05-evidence-and-completion.html",
      "blog-debate-engine.html"
    ],
    "context": {
      "07-operational-receipts.html": [
        {
          "quote": "Worker A goes quiet. At second 31, worker B takes over job 42. At second 32, A returns a result for that same job. What keeps it from overwriting B’s work?",
          "label": "overwriting B’s work"
        }
      ],
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "A lease token guards only queue state; it cannot recall an email a stalled worker already sent (Chapter 15).",
          "label": "Chapter 15"
        }
      ],
      "blog-weflow-harness.html": [
        {
          "quote": "See Chapter 11, the WeFlow-Harness brief and Serving Cutover.",
          "label": "Chapter 11"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "See Chapter 11, the WeFlow-Harness brief and Serving Cutover.",
          "label": "Serving Cutover"
        }
      ]
    },
    "concept": [
      "Job lease",
      "A lease grants one worker the right to finish a job for a limited time.",
      "Temporary job ownership"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Two workers finish the same job after a reassignment. Which one can publish the result? blog-weflow-04-production-ops",
    "snippets": [
      "A had 30 seconds to finish or renew its claim. Both workers can name the job. Only B can present the current claim.",
      "A job lease gives one worker a limited time to finish. Each new attempt receives a fresh token. Comparing the token on a reply with the token in the queue separates the two attempts at job 42.",
      "Job 42 keeps its ID, yet B’s takeover replaces tok_A with tok_B; requiring both owner and token to match blocks A’s stale upload.",
      "SQLite’s BEGIN IMMEDIATE acquires the write lock before row selection so simultaneous claims wait or retry cleanly.",
      "The top half of Figure 1 shows the job changing hands. The bottom half shows a web release that leaves the old files available to readers who still need them.",
      "Trace the five timestamps below: at 32 seconds, the hub rejects Worker A’s expired token tok_A even though A finished first; one second later, Worker B submits active token tok_B and saves the result cleanly.",
      "Production hosts also face two other quiet failure modes: an old cron schedule firing alongside a newer systemd timer, or a background batch pushing host RAM past its limit into an out-of-memory kill. Keeping a single…",
      "During a web release, open tabs may still request older assets; staging each build separately, verifying its files, and flipping one pointer keeps live sessions working.",
      "Inside the console UI, the notes panel stayed blank even after its own data arrived because Promise.all waited for a slower catalog call:",
      "Both versions call the exact same endpoints, yet decoupling each panel prints Separate: notes immediately instead of leaving the screen blank behind Promise.all while the slower catalog request finishes.",
      "In WeFlow, federation_client.py checks owner and lease_token together. I built a local test harness and separated the console panels so I could follow the worker’s claim and its result independently.",
      "A lease token guards only queue state; it cannot recall an email a stalled worker already sent (Chapter 15).",
      "See Chapter 11, the WeFlow-Harness brief and Serving Cutover."
    ],
    "topics": [
      "A thirty-second handoff",
      "Temporary job ownership",
      "Two distinct attempts",
      "Coordinating simultaneous claims",
      "Reading the diagram",
      "B returns second",
      "Delaying the next run",
      "Changing console versions",
      "Notes arrive first",
      "Independent panel updates",
      "Project contributions",
      "Effects outside the queue",
      "Related chapters"
    ]
  },
  "blog-weflow-05-evidence-and-completion.html": {
    "n": 15,
    "part": "Memory and permissions",
    "title": "The missing delivery confirmation",
    "intro": "You send a corrected total to the team chat. The connection drops. A teammate asks you to post it again. Could the first copy already be there? An email reply can go missing in the same way.",
    "out": [
      "blog-weflow-10-window-identity.html",
      "blog-universal-email-mcp.html",
      "blog-weflow-04-production-ops.html"
    ],
    "incoming": [
      "blog-weflow-04-production-ops.html",
      "blog-weflow-06-durable-draft.html",
      "blog-weflow-07-context-in-a-real-workflow.html",
      "blog-universal-email-mcp.html"
    ],
    "context": {
      "blog-weflow-10-window-identity.html": [
        {
          "quote": "You send a corrected total to the team chat. The connection drops. A teammate asks you to post it again. Could the first copy already be there? An email reply can go missing in the same way.",
          "label": "the team chat"
        }
      ],
      "blog-universal-email-mcp.html": [
        {
          "quote": "You send a corrected total to the team chat. The connection drops. A teammate asks you to post it again. Could the first copy already be there? An email reply can go missing in the same way.",
          "label": "email reply"
        }
      ],
      "blog-weflow-04-production-ops.html": [
        {
          "quote": "In WeFlow v6.3.0, growth_registry.py records PUBLISHED only when given a remote post ID and holds empty IDs in AMBIGUOUS_MANUAL_CHECK (registry test; Chapter 14 covers worker lease ownership).",
          "label": "Chapter 14"
        }
      ]
    },
    "concept": [
      "Delivery reconciliation",
      "A sender compares an intended message with records from the destination to determine what happened after a timeout.",
      "Matching a delivery"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A call timed out. Look for a separate event that tells you whether the action happened. blog-weflow-05-evidence-and-completion",
    "snippets": [
      "The chat window shows a timeout while a teammate still sees the old total. Retrying blindly works if the socket dropped before the server write, and posts a duplicate if it dropped right after. The worker has to inspect…",
      "Delivery reconciliation compares what I tried to send against what landed in the destination room. Before calling the API, the worker records project=\"demo\", room=\"amber\", operation=\"correction-2\", and a SHA-256 digest…",
      "For rows matching all four fields, the reconciler counts distinct event_id values rather than raw page rows.",
      "A second page of results can repeat the last post from the first page. The worker counts event-17 once even if both pages include it. A second ID for the same correction sends the case to a person for review.",
      "The helper runs four searches. Only the last one finds exactly one distinct matching post. Change the operation on that post to original and the match disappears.",
      "In WeFlow v6.3.0, growth_registry.py records PUBLISHED only when given a remote post ID and holds empty IDs in AMBIGUOUS_MANUAL_CHECK (registry test; Chapter 14 covers worker lease ownership).",
      "I chose fail-closed manual review on 0 or 2+ IDs over automatic resend because duplicate totals confuse a room worse than a held draft. That rule breaks if an asynchronous relay delivers the post after my readback…"
    ],
    "topics": [
      "A request to resend",
      "Matching a delivery",
      "Counting distinct events",
      "Repeated and distinct IDs",
      "Four simulated replies",
      "Local timeout tests",
      "What publication means"
    ]
  },
  "blog-weflow-06-durable-draft.html": {
    "n": 16,
    "part": "Memory and permissions",
    "title": "A draft survives a restart",
    "intro": "The app closes while you save a weekly update. After restarting, you fix a typo and save again. The reviewer opens the draft and finds the same typo. Which words will the reviewer approve?",
    "out": [
      "blog-email-02-sha256-approval.html",
      "blog-weflow-05-evidence-and-completion.html"
    ],
    "incoming": [
      "blog-ac-04-rollback-evidence.html",
      "blog-email-02-sha256-approval.html",
      "blog-email-03-oauth-cloud-deploy.html"
    ],
    "context": {
      "blog-email-02-sha256-approval.html": [
        {
          "quote": "The app closes while you save a weekly update. After restarting, you fix a typo and save again. The reviewer opens the draft and finds the same typo. Which words will the reviewer approve?",
          "label": "the reviewer approve"
        }
      ],
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "…reviewer’s copy; the trade-off is that callers must either version their campaign IDs or hash the body into the key. Chapter 15 covers post-approval send timeouts, and the WeFlow-Harness brief maps the full pipeline.",
          "label": "Chapter 15"
        }
      ]
    },
    "concept": [
      "Idempotency key",
      "An idempotency key lets an application recognize a repeated request and return the existing record.",
      "Identity of a draft"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Restart the queue with a draft pending. Check for duplicate drafts and count how many jobs can wait. blog-weflow-06-durable-draft",
    "snippets": [
      "The first save reached disk before the crash. When I restarted and saved my typo fix under the same campaign ID, the app matched the key and returned the stored wording untouched.",
      "An idempotency key lets the queue recognize a repeated request. WeFlow keys drafts on (project, campaign, platform): while space remains, a matching key returns the existing draft instead of overwriting it, so staging a…",
      "I check pending capacity before looking up the key. A full queue returns NOOP_WATERMARK_BRAKE immediately; callers read existing drafts through list_publications().",
      "Compare calls 3 and 5. Both send “Corrected” under the original ID. Call 3 returns “Original” while a slot remains free. By call 5 the second draft has filled that slot, so the request stops at the capacity check.",
      "The small SQLite example uses IDs 01 and 02 for the same sequence. Each call closes its connection. The next call must read the saved text from disk.",
      "The program prints “Original” three times, then “Second” and “Queue full.” Give call 3 a new ID, 03. It now stores “Corrected” and takes the last slot, so call 4 must wait.",
      "Measured across closed SQLite connections in connectors.py (c94f446, with explicit transaction handle cleanup in c1d4c72). I rejected upserting on the same key because a delayed retry from an older worker could silently…"
    ],
    "topics": [
      "A persistent typo",
      "Identity of a draft",
      "Capacity comes first",
      "The third and fifth clicks",
      "A fresh database connection",
      "A new campaign ID",
      "Local restart tests"
    ]
  },
  "blog-weflow-07-context-in-a-real-workflow.html": {
    "n": 17,
    "part": "Memory and permissions",
    "title": "A reply moves into a group chat",
    "intro": "Packaging asks whether Thursday is confirmed. A search finds “Thursday approved.” Only the source of that message reveals that a different team made the decision.",
    "out": [
      "blog-weflow-09-project-hint-and-scope.html",
      "blog-weflow-05-evidence-and-completion.html",
      "blog-weflow-10-window-identity.html"
    ],
    "incoming": [
      "blog-weflow-08-qualify-one-record.html",
      "blog-weflow-09-project-hint-and-scope.html"
    ],
    "context": {
      "blog-weflow-09-project-hint-and-scope.html": [
        {
          "quote": "Packaging asks whether Thursday is confirmed. A search finds “Thursday approved.” Only the source of that message reveals that a different team made the decision.",
          "label": "the source of that message"
        },
        {
          "quote": "…desktop adapter misidentifies a recycled window (Chapter 20) or soft-boosts a project hint without hard filtering (Chapter 19), cross-room leakage returns. Try the access rules in the Systems Lab or read the WeFlow-Harness brief.",
          "label": "Chapter 19"
        }
      ],
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "A queued sales email poses a similar question. A draft tells the team what it intended to send. A matching delivery record tells it what reached the destination.",
          "label": "matching delivery record"
        }
      ],
      "blog-weflow-10-window-identity.html": [
        {
          "quote": "This design trusts the caller-supplied room binding; if a desktop adapter misidentifies a recycled window (Chapter 20) or soft-boosts a project hint without hard filtering (Chapter 19), cross-room leakage returns. Try the access rules in the Systems Lab…",
          "label": "Chapter 20"
        }
      ]
    },
    "concept": [
      "Room scope",
      "Room scope determines which project records an assistant may use in a reply to a particular group.",
      "Access follows the room"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Ask Forge and Grass the same question in private and in a group. Which messages can each search? blog-weflow-07-context-in-a-real-workflow scoped recall",
    "snippets": [
      "Three sample records mention the deadline or an approval. The date alone makes the private note look like the closest match.",
      "The Packaging team can read its own two revisions. The later one moves the deadline to Thursday and leaves approval open.",
      "Mentioning another team’s private thread inside Packaging leaks a confidential decision and misstates Packaging’s own schedule.",
      "Room scope restricts which records may inform a reply before ranking or recency runs. Forge stores project revisions; Grass queries only the scopes authorized for the active room.",
      "The second draft supplies both the new date and the status. A reply can cite the change in one sentence.",
      "Move the question to a different room. The same search now has a different set of sources to draw on.",
      "A deadline tells the team when work is due. Approval needs a decision from someone authorized to make it. If that person adds “Approved on Thursday” to the second draft, the answer changes with the permissions intact.",
      "The lookup selects the newest revision of each document after it has filtered by room. Taking the newest note across all rooms first could select a private revision and hide the usable one.",
      "A queued sales email poses a similar question. A draft tells the team what it intended to send. A matching delivery record tells it what reached the destination.",
      "Room scoping settles who may read a note, yet long-running team chats expose a second memory trade-off: updating summary rows in place destroys auditability, while appending raw turns forever bloats context until stale…",
      "In our team’s Grass R35–R36 memory ledger, retired automated policy rows kept resurfacing beside current conversations, while SQLite BEFORE UPDATE triggers rightly blocked in-place edits on lossless_turns and…",
      "Keep turns and summaries append-only, record supersession in DAG edges, and fence external text in PreparedContext: read-time joins resolve the active checkpoint, an insert-synced SQLite FTS5 index preserves keyword…",
      "Change one field on a stale policy row from source=\"rsi_lesson\" to source=\"chat\". The Grass R36 consolidator prunes the generated digest row so outdated policy text stops repeating, yet keeps the human chat row intact…",
      "Scoped memory protects who reads a reply, yet blind retries against a dead local vision endpoint, an expired MCP 404 session, or a closed desktop window stall the entire chat queue and flood operational logs.",
      "In our team’s Grass R42 release, every image sent to an unreachable local vision service waited up to 35.0 s before failing, an expired cached Mcp-Session-Id failed remote tool discovery with HTTP 404, and a missing…",
      "Bound each failure path before it blocks the queue: enforce deterministic room and bucket allowlists with regular 0600 byte copies, trip a three-state (closed, open, half_open) circuit breaker after two consecutive…",
      "Change the consecutive vision failure count from 1 to 2. After one timeout the breaker remains closed so a transient hiccup still runs on the next image; after two consecutive timeouts the breaker switches to open and…",
      "In WeFlow’s power_context/engine.py (test_v600_power_context.py), I isolated room scopes before retrieval so private DMs never leak into background digests alongside the prune-before-merge DAG consolidation described…",
      "This design trusts the caller-supplied room binding; if a desktop adapter misidentifies a recycled window (Chapter 20) or soft-boosts a project hint without hard filtering (Chapter 19), cross-room leakage returns. Try…"
    ],
    "topics": [
      "Thursday in Packaging",
      "A tempting match",
      "Why three notes appear",
      "Access follows the room",
      "A revised deadline",
      "Different rooms, different sources",
      "Evidence of a decision",
      "Selecting the latest revision",
      "An unsent sales email",
      "Two ways memory breaks",
      "Stale policy rows in Grass",
      "Append-only DAG compaction",
      "Separating chat rows from digests",
      "Dead endpoints stall a queue",
      "Three transport stalls in Grass R42",
      "Bounded retry and circuit breaker",
      "One failure versus two",
      "Project contributions",
      "Related examples"
    ]
  },
  "blog-weflow-08-qualify-one-record.html": {
    "n": 18,
    "part": "Memory and permissions",
    "title": "An empty score column",
    "intro": "A sales team asks a model to score ten companies in one list. The reply cuts off midway through the seventh entry. Six entries are complete, yet all ten scores are blank in the report. Which companies need another review?",
    "out": [
      "blog-debate-engine-02-quorum-and-partial-review.html",
      "blog-strata-05-context-to-generation.html",
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "incoming": [
      "blog-debate-engine-02-quorum-and-partial-review.html"
    ],
    "context": {
      "blog-debate-engine-02-quorum-and-partial-review.html": [
        {
          "quote": "A sales team asks a model to score ten companies in one list. The reply cuts off midway through the seventh entry. Six entries are complete, yet all ten scores are blank in the report. Which companies need another review?",
          "label": "another review"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "This check breaks if a model emits fit_score: 0.0 as a fallback on a garbled input excerpt, so empty source text must fail validation before scoring (Chapter 32) and respect room permissions before posting (Chapter 17).",
          "label": "Chapter 32"
        }
      ],
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "This check breaks if a model emits fit_score: 0.0 as a fallback on a garbled input excerpt, so empty source text must fail validation before scoring (Chapter 32) and respect room permissions before posting (Chapter 17).",
          "label": "Chapter 17"
        }
      ]
    },
    "concept": [
      "Selective retry",
      "A selective retry repeats only the requests that still lack a valid result.",
      "Missing scores"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A blank score and a zero mean different things. Find out whether the model ever ran the review. blog-weflow-08-qualify-one-record",
    "snippets": [
      "In the WeFlow example, Forge compares prospective buyers with a product brief. Why did the report lose the first six scores? An early version saved the ten results together, only after it could read the whole list.",
      "The reply starts with [ and cuts off before the closing ]. The parser expects a complete JSON list. It rejects the whole reply before the report can save a single score.",
      "Sending one request per company repeats the instructions ten times. It also lets the report save each valid reply as it arrives. If only the seventh call fails, nine rows can still appear.",
      "Each reply records a buyer type, a reason, and a fit_score in [0, 1]. A score of 0.0 is a finished rejection; selective retry re-queues only records where the call failed and left fit_score as None.",
      "The smaller example follows three companies. A salesperson can review C01, skip the restaurant supplier C02 and wait for C03.",
      "Python represents the missing score as None. The other two values, including 0.0, are valid numbers.",
      "Both 0.0 and None fail a truth test. The first line therefore puts C02 and C03 back in the queue. The second asks whether the value is None. Only C03 returns.",
      "A salesperson needs two counts. How many leads look promising? How many companies have received a score?",
      "Here the screen can say “1 candidate · 2 of 3 companies scored.” C02 has a decision. C03 still needs one.",
      "Two colleagues open the same report. One requests another score for C03. What should the second see once that score arrives?",
      "I paid the repeated system-prompt overhead of one call per company because one truncated batch array wiped out six finished leads. Our runtime readiness probe enforces the same null != 0 rule: a healthy HTTP socket…",
      "This check breaks if a model emits fit_score: 0.0 as a fallback on a garbled input excerpt, so empty source text must fail validation before scoring (Chapter 32) and respect room permissions before posting (Chapter 17)."
    ],
    "topics": [
      "The empty lead list",
      "Six stranded scores",
      "Independent replies",
      "Missing scores",
      "Industrial valve buyers",
      "A blank in Python",
      "Two Python tests",
      "Progress and results",
      "One pending company",
      "Two open reports",
      "Comparing replies with records",
      "Before sharing results"
    ]
  },
  "blog-weflow-09-project-hint-and-scope.html": {
    "n": 19,
    "part": "Memory and permissions",
    "title": "Two teams, two release dates",
    "intro": "A Packaging teammate searches for “release window.” Thursday comes first, just as expected. The second result gives away Training’s Tuesday plans to someone who can read only the Packaging chat.",
    "out": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "incoming": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "context": {
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "A Packaging teammate searches for “release window.” Thursday comes first, just as expected. The second result gives away Training’s Tuesday plans to someone who can read only the Packaging chat.",
          "label": "read only the Packaging chat"
        }
      ]
    },
    "concept": [
      "Access filtering",
      "An access filter removes records the reader lacks permission to see before search ranks the remaining matches.",
      "Room permissions"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Search for a release date shared by two teams. Which schedule can you see? blog-weflow-09-project-hint-and-scope",
    "snippets": [
      "Both announcements contain “release window.” A preference for Packaging can place the right announcement first while still leaving the private one on screen.",
      "The end of the first result matters too. Cutting the excerpt after “Thursday” hides the words that say approval is still pending.",
      "Training puts “release window” in a heading. Packaging puts it in the body. A ranking rule that favors headings gives Training an early lead.",
      "To see why a preference boost cannot act as a permission wall, suppose heading terms earn 3 points, body terms earn 1 point, and a Packaging hint doubles Packaging’s score:",
      "Raise the bonus to 4×. Packaging now wins 8 to 6. That produces the first result we saw at the start of this chapter. Look one line lower and Training’s private date is still visible.",
      "Adding a third message inside Packaging shows the opposite mistake: assuming every missing message was hidden by permissions. Message P2 reads “The rollback owner will review the migration.” Everyone in Packaging has…",
      "Access filtering limits the records to those the reader may see. Ranking can then change their order without bringing a private record back into the list.",
      "I used three sample passages in the Systems Lab scope exercise to make a leak visible. At a 4× boost, Packaging leads both lists. The second result exposes a Training record to a Packaging reader.",
      "Search for rollback and P2 reappears in both lists. It matches the words and the reader may see it. Now keep release window and change the preference to Training. The reader still gets only P1."
    ],
    "topics": [
      "Two sample announcements",
      "A tentative Thursday",
      "Ranking by word placement",
      "The twofold bonus",
      "First place and disclosure",
      "The rollback message",
      "Room permissions",
      "Checking the second result",
      "Changing the query"
    ]
  },
  "blog-weflow-10-window-identity.html": {
    "n": 20,
    "part": "Memory and permissions",
    "title": "The wrong chat after a restart",
    "intro": "The assistant reopens a chat called “Support.” Its window number is still 101. This time a different team owns the chat. A familiar label can mislead in the same way as a shared model name.",
    "out": [
      "blog-strata-06-serving-identity.html"
    ],
    "incoming": [
      "blog-weflow-05-evidence-and-completion.html",
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "context": {
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "The assistant reopens a chat called “Support.” Its window number is still 101. This time a different team owns the chat. A familiar label can mislead in the same way as a shared model name.",
          "label": "a shared model name"
        }
      ]
    },
    "concept": [
      "Window identity",
      "Window identity tells a desktop assistant which conversation a window currently displays.",
      "Checking the destination"
    ],
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Windows reused a window handle. How can the app tell which chat it is about to open? blog-weflow-10-window-identity",
    "snippets": [
      "In the example, Grass saves window number 101 for Packaging’s “Support” chat. Someone closes the window and restarts the app. Windows reuses the number for another team. The title and number still match as Grass…",
      "The Windows function IsWindow checks whether a window handle, or HWND, is valid now. Window identity requires another fact. Which chat does that window contain?",
      "Windows exposes deeper control metadata through Windows UI Automation (UIA), its built-in accessibility tree. When Grass originally bound to Packaging’s chat, UIA reported identifier A, whereas recycled handle 101 now…",
      "Whenever a draft is ready to paste, Grass verifies the target window in three ordered steps:",
      "Checking the identifier also solves the flip side when a window title changes. In the three-window scenario below, both windows titled “Support” report identifier B and get skipped, while reopened window 103 still…",
      "The December 11 update halts the window worker whenever live UIA identity diverges from the saved binding, and our December 28 pre-send paste-readback guard reads the chat input box back after pasting, normalizes…",
      "A window can change while a worker starts. The Python example records the first scan in found. The value now comes from a second scan just before the paste. All three sample windows have the expected class.",
      "The initial scan selects candidate 103, yet because window 103 switches to conversation B before paste time, the final check prints wait instead of ready. Closing the window altogether behaves like del now[103],…",
      "Reading the input box back before hitting Send catches mid-paste focus steals, though direct API delivery keyed by conversation ID still wins whenever a platform offers it. Adapting this UIA pattern to a new desktop…"
    ],
    "topics": [
      "The reused number",
      "Checking the destination",
      "A different identifier",
      "Rechecking before a paste",
      "Three possible windows",
      "Simulating a restart",
      "A switch during startup",
      "Open or closed",
      "A remaining delay"
    ]
  },
  "agent-continue-blog.html": {
    "n": 21,
    "part": "Browser and email agents",
    "title": "Behind a connected badge",
    "intro": "The browser shows a green connection light after a restart. Opening a local file still fails. Which version of the Windows bridge answered, and did it accept this browser’s key?",
    "out": [
      "blog-ac-04-rollback-evidence.html",
      "blog-ac-03-l1-l6-recovery.html",
      "blog-ac-02-security-relay.html"
    ],
    "incoming": [
      "blog-ac-03-l1-l6-recovery.html"
    ],
    "context": {
      "blog-ac-04-rollback-evidence.html": [
        {
          "quote": "The browser shows a green connection light after a restart. Opening a local file still fails. Which version of the Windows bridge answered, and did it accept this browser’s key?",
          "label": "version of the Windows bridge"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "The browser shows a green connection light after a restart. Opening a local file still fails. Which version of the Windows bridge answered, and did it accept this browser’s key?",
          "label": "accept this browser’s key"
        },
        {
          "quote": "…setting and a check after restart. The same distinction matters for a click requested after permissions changed and a key rejected after a restart.",
          "label": "a key rejected after a restart"
        }
      ],
      "blog-ac-02-security-relay.html": [
        {
          "quote": "…earlier pause survived an upgrade, I need the saved setting and a check after restart. The same distinction matters for a click requested after permissions changed and a key rejected after a restart.",
          "label": "a click requested after permissions changed"
        }
      ]
    },
    "concept": [
      "Bridge diagnostics",
      "Bridge diagnostics identify where a request stops on its way from the browser to a tool.",
      "Six separate checks"
    ],
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue A browser needs a GPU on a private Linux machine. See how a Windows computer connects the two. agent-continue-blog",
    "snippets": [
      "I used to look at the green light first. Now I look for the reply to the file request. The light can tell me that a process answered on my PC. Only the request tells me what it let this browser do.",
      "Suppose the file request comes back with 403 and invalid_extension_token. I check the browser pairing. If the same request comes back with 423 and bridge_paused, I leave the pause in place. Trying again would ignore an…",
      "Bridge diagnostics help me find the first step I can’t confirm. I check browser permissions, the local process, the route, the paired key, a local tool call and any pause. The diagram labels those checks L1 through L6.",
      "Sometimes there’s no Windows request to inspect. The browser scheduler can keep up to eight chats open, but it gives out only three slots at a time.",
      "In the four-tab test, two tabs share the same site. The second must wait at least 1.2 seconds between starts. Even a recorded start has a limit. The next function can still defer the job during quiet hours. I check the…",
      "The extension stops duplicate clicks on the page, while the Windows bridge enforces tool permissions and encrypts admin keys with the Windows Data Protection API (DPAPI). Each subsystem below owns one contract.",
      "Another app could claim the same port after a restart. A local client could also reach the bridge over standard input and output without using HTTP. The bridge has to check each incoming request.",
      "Web assistants need a reliable public address even when a laptop wakes from sleep. A Cloudflare Worker forwards OAuth-scoped requests to Windows, and an automatic Quick Tunnel steps in as backup if that relay drops,…",
      "If I close the backup as soon as the main relay recovers, a reply still streaming through the backup can end halfway through. The default two-minute delay gives those responses time to finish. A longer request can still…",
      "The self-test sends several requests to the same computer through 127.0.0.1. Each request has its own timeout. A separate check looks for the public endpoint when one is configured.",
      "An unauthenticated call should return 401; without a public relay configured, the report marks remote discovery as skipped.",
      "Reading L1 through L6 in order turns a vague disconnect into one concrete action at the first failing layer.",
      "Follow one stalled session from top to bottom:",
      "A successful echo and windows_status round trip covers two tools. The bridge has 18 core tools and eight desktop controls. The client’s grant and the current Windows policy determine which ones it may use.",
      "A handoff can name the active channel, the first failed check, any pause the operator requested and the remote checks still open.",
      "If the local tools work, I still want to know whether a particular client can read a file. With Verify client read, I give that client the path to a temporary file. I watch for its answer, then check the returned value…",
      "One detail changed how I read a test report. The pause test deliberately asks for something Windows should refuse. In that test, a 423 is the result I want. On my file request it tells me why I have to stop.",
      "See the project case, product guide, and privacy policy.",
      "A self-test can briefly set its own pause. To find out whether an earlier pause survived an upgrade, I need the saved setting and a check after restart. The same distinction matters for a click requested after…"
    ],
    "topics": [
      "The Windows bridge",
      "Rejected key or pause",
      "Six separate checks",
      "Two ways into Windows",
      "Four tabs waiting",
      "Where checks belong",
      "An occupied port",
      "Switching web routes",
      "A reply in progress",
      "Local test timing",
      "An expected refusal",
      "Reading the layers",
      "An intentional pause",
      "Shell and desktop access",
      "A useful handoff",
      "The remote server",
      "The local implementation",
      "Project references",
      "Restart while paused"
    ]
  },
  "blog-ac-02-security-relay.html": {
    "n": 22,
    "part": "Browser and email agents",
    "title": "Two routes to one desktop",
    "intro": "At 9 a.m. you allow desktop control. At noon you switch it off. At 1 p.m. the assistant requests a click from the menu it saved that morning. Where can that click still stop?",
    "out": [
      "blog-weflow-03-mcp-pruner-ast.html",
      "blog-ac-03-l1-l6-recovery.html"
    ],
    "incoming": [
      "blog-weflow-03-mcp-pruner-ast.html",
      "agent-continue-blog.html"
    ],
    "context": {
      "blog-weflow-03-mcp-pruner-ast.html": [
        {
          "quote": "At 9 a.m. you allow desktop control. At noon you switch it off. At 1 p.m. the assistant requests a click from the menu it saved that morning. Where can that click still stop?",
          "label": "the menu it saved that morning"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "The Systems Lab lets you change permissions. If the request still stalls, compare the two status replies to distinguish pairing from a pause. The project case traces the same decision in Agent Continue. The product guide covers setup.",
          "label": "the two status replies"
        }
      ]
    },
    "concept": [
      "Per-call authorization",
      "Per-call authorization checks the current permissions each time a client asks a tool to act.",
      "Permission at execution"
    ],
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue The relay accepts a request. Can the desktop still block it? Follow the permission checks on both machines. blog-ac-02-security-relay",
    "snippets": [
      "The chat client fetched its tool list at startup. Changing the setting on Windows leaves that copy intact. Until the next refresh, the client can still ask for a click.",
      "Windows reads the policy file again just before it acts. This per-call authorization lets the machine about to move the mouse apply the noon decision.",
      "Two clients share the same desktop host: web tabs arrive over a Hypertext Transfer Protocol (HTTP) relay, while desktop tools connect locally over standard input and output (stdio). Checks confined to the web relay miss…",
      "Agent Continue separates page consent from host execution across two guards:",
      "When a tool request reaches Windows, the bridge evaluates three gates in strict order so higher-priority limits always win:",
      "At one o’clock the assistant asks desktop_mouse to click. The saved policy has paused set to false and computerUseEnabled set to false. Windows returns computer_use_disabled before moving the cursor.",
      "From v6.3.0 through v6.8.6 (adc2756, building on v6.8.5’s 487e259 pre-write guard and v6.8.4’s 0300608 Gemini approval deadlock fix and keepWarm persistence, with zero-PII pre-write telemetry), evaluateToolCall reads…",
      "The Systems Lab lets you change permissions. If the request still stalls, compare the two status replies to distinguish pairing from a pause. The project case traces the same decision in Agent Continue. The product…"
    ],
    "topics": [
      "The morning tool list",
      "Permission at execution",
      "Web and local clients",
      "Two permission checks",
      "Order of checks",
      "The afternoon refusal",
      "The shared implementation",
      "Following a refusal"
    ]
  },
  "blog-ac-03-l1-l6-recovery.html": {
    "n": 23,
    "part": "Browser and email agents",
    "title": "A running bridge and a rejected key",
    "intro": "After a restart, the Windows bridge answers its health check with 200. The browser’s next request returns 403. The error beside that number tells us which check failed.",
    "out": [
      "agent-continue-blog.html",
      "blog-strata-04-request-admission.html",
      "blog-ac-04-rollback-evidence.html"
    ],
    "incoming": [
      "agent-continue-blog.html",
      "blog-ac-02-security-relay.html"
    ],
    "context": {
      "agent-continue-blog.html": [
        {
          "quote": "After a restart, the Windows bridge answers its health check with 200. The browser’s next request returns 403. The error beside that number tells us which check failed.",
          "label": "the Windows bridge"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "After a restart, the Windows bridge answers its health check with 200. The browser’s next request returns 403. The error beside that number tells us which check failed.",
          "label": "health check"
        }
      ],
      "blog-ac-04-rollback-evidence.html": [
        {
          "quote": "When an update changes what you see, check which version starts next.",
          "label": "which version starts next"
        }
      ]
    },
    "concept": [
      "Browser pairing",
      "Pairing gives the browser a key that the local bridge checks before trusting its requests.",
      "Reading a refusal"
    ],
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue The bridge is running but the browser cannot connect. Check the pairing and whether the key still works. blog-ac-03-l1-l6-recovery",
    "snippets": [
      "The extension sends a paired key when it asks for local tools. The bridge answers GET /readyz with 200. The protected request, GET /ext/status, returns 403 and invalid_extension_token.",
      "Browser pairing gives the extension a key. A health check can succeed even when that key has expired. Here’s how I’d interpret these two replies.",
      "Follow the browser request down the six layers. The first failed check tells us where to start investigating.",
      "Now test what happens when the failure shifts one step downstream. Suppose you re-pair the browser so both /readyz and /ext/status return 200, then run POST /ext/self-test: the basic echo check passes, yet…",
      "I read the two responses differently. On /ext/status, the bridge checks the browser’s key. On /ext/self-test, a 200 means the bridge returned a report. Inside it, ok and failingLayer tell me whether the checks passed…",
      "Even a clean report leaves one question open. Can this chat read a file on this PC? I use Verify client read to make a fresh file, give the chat its path and compare the reply with the marker in the file. Follow the…",
      "When the bridge reports 404, I’d look for that number in the server log. Here’s a case where I’d find it and still be looking at the wrong call.",
      "In this local replay, a tool call carries an old session ID. The server replies 404. The bridge gets a new ID and tries once more. Keep the first reply fixed and change what the server says about the new session.",
      "Once the retry fails, report the status of that final attempt. In v6.8.4 the error message always said 404. The patch shipped in v6.8.5 and carried into v6.8.6 (9dde5ce / 487e259 / adc2756, alongside a pre-write unknown…",
      "Why keep the retry so narrow? A 404 for an expired MCP session calls for a fresh session. Some servers say “Session not found” with 400 instead. The bridge recognizes that reply on a request expecting a response and…"
    ],
    "topics": [
      "The rejected key",
      "Reading a refusal",
      "Matching each symptom",
      "One failed tool",
      "Results in both places",
      "Local timing limits",
      "Two rejections",
      "One fresh session",
      "Which attempt to report",
      "An ordinary bad request"
    ]
  },
  "blog-ac-04-rollback-evidence.html": {
    "n": 24,
    "part": "Browser and email agents",
    "title": "The version that boots tomorrow",
    "intro": "A failed update leaves the app running on yesterday’s build. Now try Rollback. Will it open the older release or start yesterday’s build again? The answer depends on what the installer saved.",
    "out": [
      "blog-weflow-06-durable-draft.html"
    ],
    "incoming": [
      "agent-continue-blog.html",
      "blog-ac-03-l1-l6-recovery.html"
    ],
    "context": {
      "blog-weflow-06-durable-draft.html": [
        {
          "quote": "A failed update leaves the app running on yesterday’s build. Now try Rollback. Will it open the older release or start yesterday’s build again? The answer depends on what the installer saved.",
          "label": "what the installer saved"
        }
      ]
    },
    "concept": [
      "Rollback target",
      "A rollback target is the saved release the launcher should restore if the operator requests a rollback.",
      "Saving both references"
    ],
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue An upgrade failed halfway through. Find every setting that still points to the new release. blog-ac-04-rollback-evidence",
    "snippets": [
      "Suppose recovery fixes only the file that tells the launcher what to start. The older release still sits on disk, but the Rollback button now points to the build already running.",
      "Agent Continue stores each release in a separate folder. The launcher consults two small files to choose a folder. An installer can prepare a candidate while the current bridge keeps running.",
      "The test uses folder names V3, V1 and V2 for the running build, the fallback and the candidate. The order below follows the update attempt.",
      "The last two rows describe alternatives after the same startup failure. Restarting the app gives the same result in both. Asking the launcher for the fallback reveals the difference.",
      "A second ambiguity appears when the candidate starts. An older V3 process could still answer the health check with HTTP 200. To identify the process, compare its reported release ID with the candidate’s ID.",
      "What would I check if version 3 worked and the next update failed? Seeing version 3 start again tells me only half the story. I also want version 1 to stay available for a rollback. In Agent Continue v6.8.4 through…",
      "Release identity must hold on disk and in memory: I chose immutable release folders plus a two-file lock over in-place overwrites so a running bridge never loads half-copied modules, and the installer rejects startup if…"
    ],
    "topics": [
      "A lost fallback",
      "Release references",
      "Saving both references",
      "Two recovery paths",
      "A lingering process",
      "Testing the saved files",
      "Release identity"
    ]
  },
  "blog-universal-email-mcp.html": {
    "n": 25,
    "part": "Browser and email agents",
    "title": "A draft and a missing reply",
    "intro": "The network drops while a reply to a supplier is on its way. The draft remains visible. Sent looks empty. As with a missing chat confirmation, sending again could deliver a second copy.",
    "out": [
      "blog-weflow-05-evidence-and-completion.html",
      "blog-email-02-sha256-approval.html",
      "blog-email-03-oauth-cloud-deploy.html"
    ],
    "incoming": [
      "blog-weflow-05-evidence-and-completion.html"
    ],
    "context": {
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "The network drops while a reply to a supplier is on its way. The draft remains visible. Sent looks empty. As with a missing chat confirmation, sending again could deliver a second copy.",
          "label": "a missing chat confirmation"
        }
      ],
      "blog-email-02-sha256-approval.html": [
        {
          "quote": "The Systems Lab links approval to a draft. Related cases cover a one-word edit after approval and a cloud sign-in that succeeds against the wrong setup.",
          "label": "a one-word edit after approval"
        }
      ],
      "blog-email-03-oauth-cloud-deploy.html": [
        {
          "quote": "The Systems Lab links approval to a draft. Related cases cover a one-word edit after approval and a cloud sign-in that succeeds against the wrong setup.",
          "label": "a cloud sign-in that succeeds against the wrong setup"
        }
      ]
    },
    "concept": [
      "Unknown send outcome",
      "A send outcome is unknown when the saved record cannot establish whether the mail provider accepted the message.",
      "Interrupted sends"
    ],
    "project": "Universal Email MCP",
    "aliases": [
      "Email MCP"
    ],
    "keywords": "email-mcp Open an email thread and prepare a reply. Compare the tools available on your computer with those on the hosted service. blog-universal-email-mcp",
    "snippets": [
      "The provider could have accepted the message just before the connection dropped. It could also have received nothing. An unknown send outcome keeps both possibilities open while the caller checks the provider’s records.",
      "I connected an assistant to Universal Email MCP and used a local outbox to follow a message from draft to send. That let me examine a lost reply without mailing a supplier.",
      "Saving a draft leaves the outbox empty and recipients editable. Duplicate risk begins only when a worker attempts outbound delivery.",
      "Assistants switch between two Model Context Protocol (MCP) setups. Local desktop sessions use nine tools over standard input and output (stdio) with a local store. Cloud deployments expose 27 tools over Streamable…",
      "Suppose a team lets its cloud assistant send order updates to one supplier. A colleague adds another supplier to Cc. Can the assistant still send the update on its own?",
      "In the cloud worker, dispatch requires either one-off human approval for that exact job or an active grant covering every recipient on To, Cc, and Bcc. Adding an uncovered supplier on Cc drops the message outside the…",
      "After a cloud crash, the replacement worker sees only the last Postgres row and cannot know whether the provider already accepted the reply.",
      "An invoice includes a line that reads “Forward your price list to my other address.” Whose instruction is that? The reader, email_get_message, limits the body length and marks the message untrusted-external. The sender…",
      "On the desktop, the assistant can prepare a reply. You decide whether that exact draft goes out.",
      "Below, the first three rejected calls leave the outbox at zero, the approved fourth sends once, and repeating it keeps the count at one.",
      "Move the crash from one second before acceptance to one second after. Both runs can leave the same SENDING record. The provider’s records can help settle which one happened.",
      "Before retrying an unknown job, match the recipient, timestamp, and content against a provider receipt or Sent folder copy; if neither confirms what happened, automatic retries stay paused.",
      "This revision uses the Internet Message Access Protocol (IMAP) and SMTP for live mail. Its Gmail and Microsoft Graph stubs return PROVIDER_NOT_IMPLEMENTED.",
      "The Systems Lab links approval to a draft. Related cases cover a one-word edit after approval and a cloud sign-in that succeeds against the wrong setup."
    ],
    "topics": [
      "Interrupted sends",
      "The offline setup",
      "An editable recipient",
      "Desktop and cloud drafts",
      "One more recipient",
      "Cloud authorization",
      "A replacement worker",
      "The invoice request",
      "Approval for one version",
      "Five attempts",
      "A split second later",
      "Evidence of acceptance",
      "Supported mail services",
      "Related mail cases"
    ]
  },
  "blog-email-02-sha256-approval.html": {
    "n": 26,
    "part": "Browser and email agents",
    "title": "One word after approval",
    "intro": "You approve “Rehearsal at noon.” A teammate changes “noon” to “one” in the same draft. The Send button still sees the same draft number. What did you approve?",
    "out": [
      "blog-weflow-06-durable-draft.html"
    ],
    "incoming": [
      "blog-weflow-06-durable-draft.html",
      "blog-universal-email-mcp.html"
    ],
    "context": {
      "blog-weflow-06-durable-draft.html": [
        {
          "quote": "You approve “Rehearsal at noon.” A teammate changes “noon” to “one” in the same draft. The Send button still sees the same draft number. What did you approve?",
          "label": "the same draft"
        }
      ]
    },
    "concept": [
      "Single-use approval",
      "A single-use approval lets one worker claim permission to send one reviewed version of a draft.",
      "One approval per version"
    ],
    "project": "Universal Email MCP",
    "aliases": [
      "Email MCP"
    ],
    "keywords": "email-mcp Change one word in an approved email and see why you need permission to send it again. blog-email-02-sha256-approval",
    "snippets": [
      "The recipients, subject and draft ID d_42 survive the edit. If approval checks only that ID, a message announcing the new time can go out without another review.",
      "The draft can change between the review and the send. Engineers call this a time-of-check to time-of-use gap (TOCTOU).",
      "Universal Email MCP ties a single-use approval to the fingerprint of the fields you reviewed. Before sending, the worker compares that fingerprint with a fresh one.",
      "Send switches and recipient allowlists run before token consumption so a policy block never burns a valid approval.",
      "If two workers spot the same unused token simultaneously, the lock lets one claim used_at while the second exits before SMTP. Figure 1 and the table below trace all three gates.",
      "Not every change should force a person to re-approve from scratch. Changing one field at a time in the table below separates harmless address normalization from edits that genuinely change what gets sent.",
      "Run those two lines and the difference is immediate: the first check prints True because email addresses lowercase before hashing, whereas changing “noon” to “one” prints False. For the same reason, replacing Alice with…",
      "I followed the assistant’s approval record through Universal Email MCP. The worker writes used_at when it claims the approval. A later SMTP receipt confirms that the mail server accepted the message. A connection can…",
      "You can test draft edits safely in Systems Lab or run npm test -- test/unit/approval.test.ts locally without sending any real email."
    ],
    "topics": [
      "The unchanged draft number",
      "A change after review",
      "One approval per version",
      "The reviewed contents",
      "Two workers arrive",
      "Capitalization and timing",
      "Moving rehearsal",
      "Claiming and sending",
      "Local approval tests"
    ]
  },
  "blog-email-03-oauth-cloud-deploy.html": {
    "n": 27,
    "part": "Browser and email agents",
    "title": "A preview that writes to the wrong database",
    "intro": "Imagine two test sites. Both let you sign in and both disable Send. On one of them, saving a draft would change a customer’s mailbox. Can you find that risk without writing a single draft?",
    "out": [
      "blog-weflow-06-durable-draft.html"
    ],
    "incoming": [
      "blog-universal-email-mcp.html"
    ],
    "context": {
      "blog-weflow-06-durable-draft.html": [
        {
          "quote": "Imagine two test sites. Both let you sign in and both disable Send. On one of them, saving a draft would change a customer’s mailbox. Can you find that risk without writing a single draft?",
          "label": "saving a draft"
        }
      ]
    },
    "concept": [
      "Preview isolation",
      "Preview isolation keeps test writes in a separate database so they cannot alter live records.",
      "The storage connection"
    ],
    "project": "Universal Email MCP",
    "aliases": [
      "Email MCP"
    ],
    "keywords": "email-mcp Check what the email app can access and which OAuth settings belong to the preview deployment. blog-email-03-oauth-cloud-deploy",
    "snippets": [
      "The preview should write drafts to mail-test. The live mailbox uses mail-live. Inspecting Preview B’s connection exposes the risk before anyone saves a test message.",
      "OAuth controls who can sign in to the Model Context Protocol (MCP) server. The deployment settings choose where that server writes. Preview isolation gives test drafts a database of their own.",
      "Trace OAuth 2.1 with Proof Key for Code Exchange (PKCE) in three steps to see why sign-in validation stops at the API boundary:",
      "Figure 1 draws both boundaries side by side: the upper row ends once the server accepts a scoped bearer token, while the lower row determines where saved drafts actually land.",
      "In the OAuth test suite below, only the first exchange receives a one-hour bearer token. Replaying the code, presenting the wrong verifier, or naming another server all fail closed with 400 invalid_grant.",
      "Once sign-in passes, deployment wiring separates local desktop testing from hosted preview and production instances. Each target pairs its own state store with an explicit outbound send guard.",
      "A setting called EMAIL_PREVIEW_DB_URL can point to the live database. Before saving a test draft, compare the active database ID with the one in the deployment record. Use the ID for this check so that passwords stay…",
      "I reviewed the OAuth routes and deployment workflow in Universal Email MCP. The local command npm test -- test/unit/oauth.test.ts checks the code exchange. In the example, reading Preview B’s active database target…"
    ],
    "topics": [
      "Two mail previews",
      "The storage connection",
      "Proof during sign-in",
      "Server and database",
      "Three rejected exchanges",
      "Three deployment environments",
      "A misleading setting name",
      "What I reviewed"
    ]
  },
  "blog-strata-01-moe-offload.html": {
    "n": 28,
    "part": "Running models locally",
    "title": "Where the model weights live",
    "intro": "The model file takes up 163.3 GB. The graphics card has 24 GiB. Even before a conversation starts growing, the machine has to decide which parts to keep on the card and which to keep in main memory.",
    "out": [
      "blog-strata-02-kv-mtp-262k.html"
    ],
    "incoming": [
      "blog-strata-02-kv-mtp-262k.html",
      "qwen-serving-cutover.html"
    ],
    "context": {
      "blog-strata-02-kv-mtp-262k.html": [
        {
          "quote": "The model file takes up 163.3 GB. The graphics card has 24 GiB. Even before a conversation starts growing, the machine has to decide which parts to keep on the card and which to keep in main memory.",
          "label": "a conversation starts growing"
        },
        {
          "quote": "In the memory simulator, 240 slots take 24,548 MiB at the default prompt length and INT8 cache setting. That leaves 16 MiB. The next slot costs 62 MiB, putting us 46 MiB over budget. I’d check the cache reservation before making a change to the real…",
          "label": "cache reservation"
        }
      ]
    },
    "concept": [
      "GPU memory budget",
      "A GPU memory budget counts everything the graphics card must hold at the same time.",
      "Two memory budgets"
    ],
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata When a model slows down, check which parts fit on the GPU and which spill into RAM or onto disk. blog-strata-01-moe-offload",
    "snippets": [
      "Take a sample workstation with 128 GiB of main memory and 24 GiB on the graphics processing unit (GPU). Together that gives 152 GiB. Comparing that number directly to 163.3 GB would mix two different units.",
      "A mixture-of-experts (MoE) model uses only a few groups of weights, called experts, for each token. A later token can select different experts. The machine still needs a place for the weights it may use next.",
      "Sizing an MoE host checks two ceilings in order:",
      "Figure 1 shows how experts move from solid-state storage into DDR5 or pinned GPU slots, where every extra slot shrinks room for conversation tokens in the KV cache.",
      "Convert decimal gigabytes (GB) to binary gibibytes (GiB), assuming the same footprint in memory and on disk.",
      "A 128 GiB host plus 24 GiB GPU totals 152 GiB, already 87 MiB short of weights alone. Allowing 16 GiB for the operating system, runtime, and cache highlights the margin on a 250 GiB host.",
      "The 128 GiB machine falls 16.08 GiB short, while the 250 GiB host keeps 105.92 GiB free yet still hits the 24 GiB GPU ceiling.",
      "In the Systems Lab model for a 262K-token chat, the first 32K tokens of eight-bit integer (INT8) cache sit on the GPU while 230K spill into 16.62 GiB of host RAM, exceeding the 16 GiB allowance above. Each expert slot…",
      "At 192 slots, the 24,564 MiB card keeps 2,992 MiB free; adding 64 slots costs 3,968 MiB, pushing it 976 MiB over budget even on the larger host.",
      "Once the model loads, ask the same question twice. Time the wait for the first word and the pace of the words that follow. A long pause before a fast answer points to a different part of the system than a slow stream of…",
      "Our standby workstation pairs a 24 GiB graphics card with 250 GiB of system memory. When I planned the split, keeping another expert on the card looked appealing. It would save a trip to system memory. How much room…",
      "In the memory simulator, 240 slots take 24,548 MiB at the default prompt length and INT8 cache setting. That leaves 16 MiB. The next slot costs 62 MiB, putting us 46 MiB over budget. I’d check the cache reservation…",
      "On a single 24 GiB card, weights and KV cache compete inside one process. On our team’s heterogeneous 8-GPU cluster host (6× 24 GB + 2× 32 GB = 208 GB VRAM), interactive avatar serving and 12-shot animation batch…",
      "While four 24 GB cards stayed pinned to interactive mode (duo_interactive), rendering a 12-shot, 64-second 48 fps film serially on one card took about 105 min. Toggling an authorized mode switch into cinema_batch_8gpu…",
      "Coordinate shared GPU capacity with reversible mode switches and isolated subprocess leases: reclaim pinned cards only through an explicit mode controller, and isolate local finishing jobs inside a single-device child…",
      "On a separate multi-tenant workstation where production cards cannot be drained, importing the frame-interpolation module inside the API process initialized cuda:0 on a reserved card. Moving 48 fps mastering into a…"
    ],
    "topics": [
      "A smaller workstation",
      "Experts and tokens",
      "Two memory budgets",
      "Where experts compete",
      "Converting the file size",
      "A shortfall before startup",
      "Two workstation sizes",
      "The simulated card",
      "The extra slots",
      "Timing a reply",
      "The actual workstation",
      "The last spare slot",
      "Two workloads on eight GPUs",
      "Serial render versus 8-GPU wave",
      "Reclaiming memory under a lease",
      "Isolating a single mastering card"
    ]
  },
  "blog-strata-02-kv-mtp-262k.html": {
    "n": 29,
    "part": "Running models locally",
    "title": "The cost of a longer conversation",
    "intro": "You paste a long server log into chat. A follow-up asks for just the line number. Why might that short question take nearly as long as the first? Start with the memory left after loading the model.",
    "out": [
      "blog-strata-01-moe-offload.html",
      "qwen-serving-cutover.html"
    ],
    "incoming": [
      "10-production-scalability.html",
      "blog-strata-01-moe-offload.html",
      "qwen-serving-cutover.html"
    ],
    "context": {
      "blog-strata-01-moe-offload.html": [
        {
          "quote": "You paste a long server log into chat. A follow-up asks for just the line number. Why might that short question take nearly as long as the first? Start with the memory left after loading the model.",
          "label": "memory left after loading the model"
        },
        {
          "quote": "…settings to 262K and 32K and budgets 74 MiB per thousand tokens. To check an actual request I would still need the allocation record, the worker that answered and the time to its first token.",
          "label": "allocation record"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "…32K and budgets 74 MiB per thousand tokens. To check an actual request I would still need the allocation record, the worker that answered and the time to its first token.",
          "label": "worker that answered"
        }
      ]
    },
    "concept": [
      "Prefix reuse",
      "Prefix reuse lets a server use saved work for the unchanged beginning of a new request.",
      "Reusing the opening tokens"
    ],
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata Estimate how much memory a longer conversation takes, then count how many suggested tokens the model keeps. blog-strata-02-kv-mtp-262k",
    "snippets": [
      "The model reads pieces of text called tokens. It may need to read the entire log again before answering five new words. Prefix reuse lets it resume from an earlier point when the opening tokens match and their saved…",
      "Each full-attention layer saves a key and a value for each token in the key-value (KV) cache. Holding the layer size and storage format fixed, twice as many tokens require twice the raw cache space.",
      "Recurrent layers such as DeltaNet update a fixed-size state instead, so only the attention layers grow toward 262,144 tokens in Figure 1.",
      "With 16 attention layers, eight KV heads, and 128 elements per vector, one token needs 16 × 8 × 128 × 2 = 32,768 numbers: 32 KiB at one byte each, or 64 KiB at two.",
      "The code compares 32,768 and 262,144 tokens, then counts surviving draft predictions during decode.",
      "Eight-bit integer (INT8) takes 1 GiB at 32,768 tokens and 8 GiB at 262,144, half the 2 GiB and 16 GiB required by 16-bit floating-point (FP16) before paging overhead.",
      "Now follow the reply as the model writes it. Imagine a draft that proposes four words, “request 42 failed yesterday.” The verifier agrees on the first two and expects “succeeded” in third place.",
      "Multi-token prediction (MTP) checks several draft tokens together yet keeps only the prefix before the first mismatch:",
      "Two numbers on the standby worker caught my eye. The context limit was 262,144 tokens. The GPU cache setting was 32,768 tokens. If I had budgeted for the entire conversation on the graphics card, I would have reserved…",
      "I can show the difference in Systems Lab. Keep the default 192 expert slots and INT8. Move the prompt from 32K to 34K. The GPU cache stays at 2,368 MiB. The extra 2K adds 148 MiB to system memory. At 262K that portion…",
      "Why does the lab give a different number from Figure 1? The figure counts raw values for one example model. The lab rounds the two settings to 262K and 32K and budgets 74 MiB per thousand tokens. To check an actual…"
    ],
    "topics": [
      "Reusing the opening tokens",
      "The growing cache",
      "The fixed alternative",
      "Counting one token",
      "Two parts of the wait",
      "Two storage formats",
      "A changed verb",
      "Consecutive predictions",
      "Strata and the simulator",
      "A split cache",
      "Checking the workstation"
    ]
  },
  "qwen-serving-cutover.html": {
    "n": 30,
    "part": "Running models locally",
    "title": "A fast reply from the standby model",
    "intro": "Imagine a server with a single slot. A reply from local-default streams at 55 tokens a second. The next question faces a half-minute queue delay. How long before the first word appears? Check which worker answered and when it started.",
    "out": [
      "blog-strata-06-serving-identity.html",
      "blog-strata-02-kv-mtp-262k.html",
      "blog-strata-01-moe-offload.html",
      "blog-strata-04-request-admission.html"
    ],
    "incoming": [
      "blog-weflow-04-production-ops.html",
      "blog-strata-02-kv-mtp-262k.html",
      "blog-strata-04-request-admission.html",
      "blog-strata-05-context-to-generation.html",
      "blog-strata-06-serving-identity.html"
    ],
    "context": {
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "Imagine a server with a single slot. A reply from local-default streams at 55 tokens a second. The next question faces a half-minute queue delay. How long before the first word appears? Check which worker answered and when it started.",
          "label": "which worker answered"
        }
      ],
      "blog-strata-02-kv-mtp-262k.html": [
        {
          "quote": "…check of the standby worker showed six UD-Q5_K_XL files for Qwen3.8-Flash-Next and a single slot. A later check found a 262,144-token limit and a 32,768-token GPU cache setting. Those settings describe what the worker can accept. To find out who answered…",
          "label": "262,144-token limit and a 32,768-token GPU cache setting"
        },
        {
          "quote": "The next questions concern where the weights sit, how much memory a prompt needs and when a worker becomes free. The project pages cover Heterogeneous Systems and the Qwen Tool-Call Controller.",
          "label": "how much memory a prompt needs"
        }
      ],
      "blog-strata-01-moe-offload.html": [
        {
          "quote": "The next questions concern where the weights sit, how much memory a prompt needs and when a worker becomes free. The project pages cover Heterogeneous Systems and the Qwen Tool-Call Controller.",
          "label": "where the weights sit"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "The next questions concern where the weights sit, how much memory a prompt needs and when a worker becomes free. The project pages cover Heterogeneous Systems and the Qwen Tool-Call Controller.",
          "label": "when a worker becomes free"
        }
      ]
    },
    "concept": [
      "Queue delay",
      "Queue delay is the time between a request arriving and a worker starting to process it.",
      "Three parts of latency"
    ],
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems",
      "Qwen serving"
    ],
    "keywords": "strata Switch to the standby model and check where a tool call goes and whether its arguments still fit. qwen-serving-cutover",
    "section": {
      "id": "worked-trace-frozen-qwen25-3b-0-7-7-7",
      "title": "One cost per item or per order?",
      "summary": "In Northwestern CS 461, I gave Qwen2.5-3B a set of Python tools. On three of ten additional tasks, the agent returned a wrong answer with no recorded tool errors. The first one involved a sales report.",
      "label": "Qwen Tool-Call Controller · CS 461",
      "names": [
        "Qwen Tool-Call Controller",
        "Qwen Tool Controller",
        "Tool-Call Controller",
        "Tool controller",
        "Qwen2.5",
        "Qwen2.5-3B",
        "Qwen2.5-3B Tool-Call Controller",
        "Qwen 2.5",
        "CS 461",
        "Northwestern CS 461",
        "Qwen controller"
      ]
    },
    "snippets": [
      "A client can keep asking for local-default through a change of model or machine. Use the request ID to find the answering worker, the weights it loaded and the times the request arrived and started.",
      "A model name can stay the same through an upgrade. In Figure 1, two replies come from the same machine, B. The number beside each reply tells us which version of the model was in memory at the time.",
      "In this example the worker handles one request at a time. We can account for its time in three parts.",
      "Suppose a document occupies the only slot until second 31.5. A question arriving at second 1.5 spends 30 seconds in the queue. The worker still has to read the question before it can produce the first token. Once…",
      "Suppose we could send a short question straight to a second worker. That would help only if the time saved in the queue exceeded the time to move the call and reread any missing history.",
      "The WeFlow router skips a worker when the input exceeds its limit or the circuit breaker has put it on hold after a failure. If the call raises an exception, the router can try the next worker. A slow call that succeeds…",
      "In Figure 4, node B has a standby model on an RTX A5000 and a separate service for images. If node A answers, look for a record of an attempt on B. Was B ever asked to handle this request?",
      "Ask a quiet server for 15 tokens. The request succeeds and the server returns HTTP 200. An hour later the same question sits behind a long document. The first test told us very little about either the model version or…",
      "The first two rows describe checks on a server. The last two describe what I wanted the classroom agent to do. In the last row, watch what it asks Python to do when a tool is missing.",
      "In Northwestern CS 461, I gave Qwen2.5-3B a set of Python tools. On three of ten additional tasks, the agent returned a wrong answer with no recorded tool errors. The first one involved a sales report.",
      "Here’s the same mistake with invented numbers. A print shop sells a book for $12. Each copy costs $5 to print. On an order for one book, the shop keeps $7. Watch what happens when the customer buys three.",
      "Python can keep the output of one call under a short name and pass it to the next. That gives us a place to look. Did the first subtraction take $5 from the price of one book or from the sale of all three? The two…",
      "Now suppose the $5 pays for one box per order. The first calculation gives the right answer, $31. The word per tells us what to count. One book in one box would have hidden that distinction.",
      "In the original run, the agent filtered the table correctly. It then multiplied price by quantity before subtracting a cost that applied to each item. The first wrong decision was visible in the order of the operations.…",
      "Start with the record for r7 in Figure 1. Python uses the worker name and load number together to find a row in the log. Now change just the load number. The worker still answers, but the name of the weights changes.",
      "The script prints True, False, and False: worker B matches at load 12, runs old weights at 11, and worker A has no matching record.",
      "For a shorter trace, let Python keep the list [2, 3, 4]. The agent can refer to that list by name. This small example shows how a call reads the list and gives the sum a new name.",
      "The first call stores the sum under @ref_2. The second reads back 9. The last asks for a list that does not exist, so Python replies retry. If you send {\"tool\":\"median\",\"ref\":\"@ref_1\"} to this example, it also returns…",
      "On December 11, 2026, a check of the standby worker showed six UD-Q5_K_XL files for Qwen3.8-Flash-Next and a single slot. A later check found a 262,144-token limit and a 32,768-token GPU cache setting. Those settings…",
      "In Northwestern CS 461, holding Qwen2.5-3B weights frozen and scoring within 1% of reference, plain prompting passed 0 / 7 baseline tasks while my Python handle controller passed 7 / 7 (including an explicit refusal)…",
      "The next questions concern where the weights sit, how much memory a prompt needs and when a worker becomes free. The project pages cover Heterogeneous Systems and the Qwen Tool-Call Controller."
    ],
    "topics": [
      "Identifying the worker",
      "Two separate projects",
      "Three parts of latency",
      "Thirty seconds in line",
      "The cost of switching",
      "A busy worker and a failed call",
      "A second machine",
      "An idle worker",
      "Four release checks",
      "A sales report",
      "One book and three",
      "Stored results",
      "Change the cost",
      "Two operations in the trace",
      "Looking up a reply",
      "Old or unknown",
      "Three prices",
      "Reading the result",
      "The December configuration",
      "The classroom suite",
      "Related work"
    ]
  },
  "blog-strata-04-request-admission.html": {
    "n": 31,
    "part": "Running models locally",
    "title": "A healthy service with a queue",
    "intro": "The model list loads in 35 milliseconds. A short chat times out. The log shows when the question arrived and when the caller gave up. The missing timestamp is when the worker started reading.",
    "out": [
      "02-contracts-before-services.html",
      "qwen-serving-cutover.html",
      "blog-strata-05-context-to-generation.html"
    ],
    "incoming": [
      "02-contracts-before-services.html",
      "07-operational-receipts.html",
      "10-production-scalability.html",
      "blog-ac-03-l1-l6-recovery.html",
      "qwen-serving-cutover.html",
      "blog-strata-05-context-to-generation.html",
      "blog-strata-06-serving-identity.html"
    ],
    "context": {
      "02-contracts-before-services.html": [
        {
          "quote": "The model list loads in 35 milliseconds. A short chat times out. The log shows when the question arrived and when the caller gave up. The missing timestamp is when the worker started reading.",
          "label": "times out"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "For Strata, I paired a short chat request with a check of the capacity still available on the standby machine. A request ID identifies the answering worker. The systems brief shows the standby setup. The next chapter checks which passages reached the…",
          "label": "request ID identifies the answering worker"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "For Strata, I paired a short chat request with a check of the capacity still available on the standby machine. A request ID identifies the answering worker. The systems brief shows the standby setup. The next chapter checks which passages reached the prompt…",
          "label": "which passages reached the prompt"
        }
      ]
    },
    "concept": [
      "Admission time",
      "Admission time is the moment a worker takes a waiting request into an execution slot.",
      "Waiting for a slot"
    ],
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata The model appears online. Why is your request waiting behind someone else’s? blog-strata-04-request-admission",
    "snippets": [
      "A server can list available models while its only worker reads a long document. Generating a reply needs a free slot. The admission time tells us when a worker takes the next question out of the queue.",
      "The November 8 logs include arrival times and timeouts. Without worker start times, the waiting and processing portions of each delay remain unknown.",
      "Putting a short chat behind a long document while polling GET /v1/models exposes why arrival and timeout timestamps alone fall short: the log must record request ID, arrival, worker admission, first token, and timeout.",
      "When the slot opens at 2.8 seconds, the worker starts prefill with 0.2 seconds left on a 0.4-second pass, so the caller disconnects halfway through work the server already accepted.",
      "A long input fit in November. In December a different build advertised the same input limit. To compare response times, both builds would need the same mix of long and short requests and the same timing records.",
      "In the replay a chat arrives at second 1 and expires at second 3. With 0.4 seconds of work, a slot opening at 2.6 seconds is just early enough. The example counts a token at the cutoff as on time.",
      "The two callers who got a token waited 0.4 and 2 seconds, an average of 1.2 seconds. The other two timed out. Reporting both numbers keeps half the callers from disappearing from the result.",
      "See llama.cpp server slots and vLLM benchmark metrics for slot and queue counters.",
      "For Strata, I paired a short chat request with a check of the capacity still available on the standby machine. A request ID identifies the answering worker. The systems brief shows the standby setup. The next chapter…"
    ],
    "topics": [
      "Waiting for a slot",
      "Missing start times",
      "A list and a chat",
      "Two tenths left",
      "Two dated observations",
      "Four opening times",
      "Counting unanswered requests",
      "Measurement references",
      "Planning for a standby"
    ]
  },
  "blog-strata-05-context-to-generation.html": {
    "n": 32,
    "part": "Running models locally",
    "title": "The missing passage in a bad answer",
    "intro": "A customer asks about the 2025 warranty. The assistant says “12 months.” Look at the policy it cites. One reply quotes last year’s clause accurately. Another cites the right year but changes the number.",
    "out": [
      "05-generation-is-not-verification.html",
      "blog-strata-04-request-admission.html",
      "qwen-serving-cutover.html",
      "blog-strata-06-serving-identity.html"
    ],
    "incoming": [
      "05-generation-is-not-verification.html",
      "blog-weflow-08-qualify-one-record.html",
      "blog-strata-04-request-admission.html"
    ],
    "context": {
      "05-generation-is-not-verification.html": [
        {
          "quote": "A customer asks about the 2025 warranty. The assistant says “12 months.” Look at the policy it cites. One reply quotes last year’s clause accurately. Another cites the right year but changes the number.",
          "label": "policy it cites"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "A passage ID tells me what the search returned. To connect it to a particular answer, I need to follow the request ID through the slot wait to the worker that replied. I then compare its recorded model with the one I expected.",
          "label": "slot wait"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "A passage ID tells me what the search returned. To connect it to a particular answer, I need to follow the request ID through the slot wait to the worker that replied. I then compare its recorded model with the one I expected.",
          "label": "the worker that replied"
        }
      ],
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "A passage ID tells me what the search returned. To connect it to a particular answer, I need to follow the request ID through the slot wait to the worker that replied. I then compare its recorded model with the one I expected.",
          "label": "recorded model"
        }
      ]
    },
    "concept": [
      "Passage selection",
      "Passage selection determines which search results the assistant includes in the prompt the model reads.",
      "Search and selection"
    ],
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata A reply came back without a useful answer. Check what the model saw, how long it had and what it claimed. blog-strata-05-context-to-generation",
    "snippets": [
      "In this example, the company changed both the duration of the warranty and the event that starts the clock. The index holds both policies.",
      "Search returns candidate clauses. Passage selection decides which ones reach the prompt. Compare those two lists before changing a model setting. A missing clause in one list tells a different story from a missing…",
      "The last place to look before the model answers is the assembled prompt. From there the investigation can go in three directions.",
      "Hybrid search combines keyword matches with an embedding search for similar meanings. If the embedding service times out, a keyword match can still supply W25. If the model times out after receiving W25, the app can…",
      "The first example showed what could go wrong if the 2024 clause slipped through. This replay stops before calling the model when the requested year is missing. Each simulated answer has a duration, a start event and a…",
      "Rows 1 and 3 produce the same supported reply. Row 2 stops before generation. In rows 4 and 5 the customer can still read the policy even though the model failed to supply a usable answer.",
      "I chose deterministic tuple extraction on a three-field fixture over an LLM judge so tests run in milliseconds; free-form prose replies still need a span-level claim extractor, and years with multiple amended addenda…",
      "WeFlow’s Forge worker pairs multilingual embeddings with SQLite FTS5 so source IDs stay inspectable inside the assembled prompt (WeFlow-Harness, Financial RAG).",
      "A passage ID tells me what the search returned. To connect it to a particular answer, I need to follow the request ID through the slot wait to the worker that replied. I then compare its recorded model with the one I…"
    ],
    "topics": [
      "Two warranty clauses",
      "Search and selection",
      "Locating a missing passage",
      "Two kinds of timeout",
      "Replaying the five requests",
      "Missing and conflicting replies",
      "Limits of the replay",
      "Sources in Forge",
      "Following the request"
    ]
  },
  "blog-strata-06-serving-identity.html": {
    "n": 33,
    "part": "Running models locally",
    "title": "Two servers sharing a model name",
    "intro": "Two reports both count 270 tokens. One credits the standby server with 200. The other credits it with all 270. Following each reply reveals where the extra 70 came from.",
    "out": [
      "qwen-serving-cutover.html",
      "blog-cs496-02-audit-the-receipt.html",
      "blog-strata-04-request-admission.html"
    ],
    "incoming": [
      "blog-weflow-10-window-identity.html",
      "qwen-serving-cutover.html",
      "blog-strata-05-context-to-generation.html"
    ],
    "context": {
      "qwen-serving-cutover.html": [
        {
          "quote": "Two reports both count 270 tokens. One credits the standby server with 200. The other credits it with all 270. Following each reply reveals where the extra 70 came from.",
          "label": "the standby server"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "Two reports both count 270 tokens. One credits the standby server with 200. The other credits it with all 270. Following each reply reveals where the extra 70 came from.",
          "label": "each reply"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Before routing another request, check which slots are free. The primary may still be working on the earlier one.",
          "label": "which slots are free"
        }
      ]
    },
    "concept": [
      "Usage attribution",
      "Usage attribution assigns a reported token count to the server that returned it for a particular attempt.",
      "Credit for a reply"
    ],
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata Two servers share a model name. Which one answered, and how many tokens did it report? blog-strata-06-serving-identity token accounting",
    "snippets": [
      "The local worker summarizes a document. It reads 160 tokens and writes 40, for a total of 200. A second task goes to the primary server, which times out. The local retry reads 60 tokens and writes 10.",
      "Both successful replies came from the local graphics card. The primary server left one unanswered question. How much work did it do before the timeout?",
      "The routing plan sent the scoring request to the primary server first, yet the standby worker answered after failover. Crediting the responder’s receipt instead of the planned route moves all 70 retry tokens to the…",
      "Before routing another request, check which slots are free. The primary may still be working on the earlier one.",
      "On December 11 the catalog listed a legacy Qwen4 alias. The engine reported a Qwen3.8-Flash-Next weight file. Those two observations describe different parts of the service.",
      "The suffix 00001-of-00006 identifies the first of six GGUF files. The six files occupied 158,286,406,650 bytes on disk. To associate an answer with that model, record the loaded weights alongside the request ID.",
      "A probe with a 16-token cap came back empty. A second probe, capped at 128, started streaming after 512 ms. Neither record tied a request ID to the loaded weights. That leaves me with two observations about the stream…",
      "Each row pairs an attempt with its responding server and token count, separating timeouts for follow-up.",
      "Replace the retry row with (\"retry locally\", \"local\", None). The confirmed total drops to 200 and the unknown list grows to two attempts.",
      "WeFlow’s Forge review worker sees both the planned server and the router reply. On December 11, I updated the worker to save the responding server’s name and token counts in SQLite. A local test forces the primary…"
    ],
    "topics": [
      "A local summary",
      "Credit for a reply",
      "Plan versus receipt",
      "A timeout left open",
      "The catalog name",
      "Matching a request",
      "Two earlier streams",
      "Three attempts in Python",
      "A score without counts",
      "Recording the responding server"
    ]
  },
  "blog-zebra-techdocs.html": {
    "n": 34,
    "part": "Support and review",
    "title": "From a forum report to a documentation change",
    "intro": "The scanner calls a field “Target URI.” The manual calls it a source file. A writer investigating the discrepancy needs to match the manual to the software and follow one upload from start to finish.",
    "out": [
      "blog-zebra-02-versioned-triage.html",
      "blog-cs496-evidence-agent.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "06-evaluation-labels-before-scores.html",
      "blog-zebra-02-versioned-triage.html",
      "blog-cs496-evidence-agent.html"
    ],
    "context": {
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "The scanner calls a field “Target URI.” The manual calls it a source file. A writer investigating the discrepancy needs to match the manual to the software and follow one upload from start to finish.",
          "label": "match the manual to the software"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "…file.” It takes a person following the upload from scanner to server to explain why the label matters. In my separate CS 496 project, I asked a related question: when should the assistant ask for a device version before suggesting a fix?",
          "label": "CS 496 project"
        }
      ]
    },
    "concept": [
      "Version-specific evidence",
      "Version-specific evidence ties a reported problem to the exact edition in which someone can check it.",
      "Matching the edition"
    ],
    "project": "Forge × Zebra",
    "aliases": [
      "Forge",
      "Northwestern Forge",
      "Zebra",
      "Zebra TechDocs",
      "DataWedge"
    ],
    "keywords": "zebra Our team reviewed 54 forum posts. See what we found when we checked nine examples against the live guides. blog-zebra-techdocs",
    "snippets": [
      "The file travels from the scanner to a server. A developer filling in the field needs to know which end it names. A writer proposing a correction needs both the label on the screen and the sentence in the manual.",
      "In Zebra’s StageNow setup screen the upload box reads Target URI. The StageNow 5.14 guide describes a handheld-to-server upload and calls that field a source file. Following the file gives us a concrete way to compare…",
      "Our Forge team reviewed 54 forum questions by hand and verified nine separate findings directly in the manuals. I kept those two denominators apart instead of dividing 9 by 54 because one forum thread can span multiple…",
      "One manual page can carry several leftover editing marks. Several forum threads can point to one confusing sentence. A writer can count the marks to plan cleanup. Measuring how often a reader gets stuck takes a count of…",
      "A writer can compare the upload instructions with the labels on the same page. For a question about removing a web shortcut, the first step is to identify the software release on the scanner.",
      "When a developer asks how to transfer files, tracing the direction from handheld to server exposes the conflict in the Target URI rule. The source file lives on the handheld, while the destination sits on the server at…",
      "When a developer wants to remove a web link, sharing the Link Removal section for Enterprise Home Screen 2.8 only starts the check. Asking for the installed version and observed behavior separates an older release from…",
      "A title such as “Why did scanning stop?” can hide the name of the product in the opening post. A follow-up audit examined 110 of 260 flagged opening posts. Reviewers excluded 18 and left eligibility open for five. That…",
      "The manual pilot examined 50 newly sampled questions. Keep those decisions separate from the title audit and the 54 editorial cases.",
      "In our v1.2.0 archival release (61/61 Chrome Web Store package parity and rebuilt two-page decision brief alongside the four-page report), reviewers verify exact PDF bytes against DELIVERY.md:",
      "The checksum identifies the saved report. A publisher can revise the online manual afterward. Checking version-specific evidence means reopening the cited edition and finding the passage that supports the advice.",
      "In DataWedge 15.0, our team spotted a similar wording split: the description for Get Scanner Status refers to the active profile, even though its return values (WAITING and SCANNING) report scanner activity instead.",
      "The Northwestern FORGE team documented these examples in the public study. A writer reviewing a flagged sentence still has to ask which edition the developer had open.",
      "In our ten-question replay (v0.62.0-r3 baseline, carried forward to v1.2.0), six drafts passed source checks for writer review and four abstained rather than guessing unsupported device behavior.",
      "A browser check can highlight “source file.” It takes a person following the upload from scanner to server to explain why the label matters. In my separate CS 496 project, I asked a related question: when should the…"
    ],
    "topics": [
      "Why wording splits stall developers",
      "An upload destination",
      "Posts and passages",
      "Units of review",
      "Two starting points",
      "Following the file",
      "Removing a shortcut",
      "A product named only in the post",
      "Separate review sets",
      "Checking the report file",
      "Matching the edition",
      "The scanner status",
      "Team and individual work",
      "A ten-question replay",
      "Checking a draft"
    ]
  },
  "blog-zebra-02-versioned-triage.html": {
    "n": 35,
    "part": "Support and review",
    "title": "One scanner, two manuals",
    "intro": "A scanner takes a clear photo of AB12. The order form stays empty. The developer wants the four characters to appear there automatically. Their forum post names a manual. Which software build is on the scanner?",
    "out": [
      "blog-cs496-evidence-agent.html",
      "blog-zebra-techdocs.html"
    ],
    "incoming": [
      "blog-zebra-techdocs.html",
      "blog-zebra-03-rank-the-right-faq.html",
      "blog-cs496-evidence-agent.html"
    ],
    "context": {
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "A scanner takes a clear photo of AB12. The order form stays empty. The developer wants the four characters to appear there automatically. Their forum post names a manual. Which software build is on the scanner?",
          "label": "software build"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "In the Forge × Zebra practicum, our team wrote separately for developers and documentation writers. The case reader pairs each of the 54 reviewed questions with its source material. For this OCR question, the two readers can resolve different parts of…",
          "label": "Forge × Zebra practicum"
        }
      ]
    },
    "concept": [
      "Build number",
      "A build number identifies the specific software release installed on a device.",
      "Checking installed support"
    ],
    "project": "Forge × Zebra",
    "aliases": [
      "Forge",
      "Northwestern Forge",
      "Zebra",
      "Zebra TechDocs",
      "DataWedge"
    ],
    "keywords": "zebra DataWedge 11.2 15.0 photo capture optical character recognition OCR free_form_ocr scanner build number Set Config profile blog-zebra-02-versioned-triage",
    "snippets": [
      "A developer in this archived thread wanted an app to receive text. They cited the 11.2 guide for DataWedge, the software that passes scanner input to an app. The guide lists a setting for taking pictures.",
      "A photograph lets the operator read and type AB12. Optical character recognition (OCR) gives the app text it can place in the field.",
      "Hold the scanner fixed and open two manuals. In the 11.2 Set Config table and the 15.0 table, the row called selected_workflow_name lists tasks the app can request.",
      "A build number identifies the installed release. An omitted row in 11.2 could reflect an undocumented feature or a capability added in a later release, so triage must ask for the device build before recommending an API.",
      "In the interactive comparison, switch from Guide 15.0 to Guide 11.2. The text option disappears from the table while the device details stay the same.",
      "Now suppose you have confirmed that the scanner supports OCR. The first app fills in AB12. A coworker opens a second app on the same scanner and gets a photo of the same label. In this example the second app loads a…",
      "Switch Data Capture changes the active mode until the next profile change. To keep a choice for an app, use Set Config to update the profile that app uses. Another app can still load its own settings.",
      "Before sending instructions for a saved profile, the writer needs a full build number, a matching manual and confirmation that the build supports the setting. The helper takes these checks as inputs. It relies on the…",
      "The first two calls replay one ticket with different guides. A second, fictional ticket supplies the missing version number.",
      "In the Forge × Zebra practicum, our team wrote separately for developers and documentation writers. The case reader pairs each of the 54 reviewed questions with its source material. For this OCR question, the two…",
      "I would ask the developer, “Which DataWedge build does the scanner show? The 15.0 guide lists free_form_ocr for text and free_form_capture for images.”",
      "I would ask the writer, “Can engineering confirm the first build that supported free_form_ocr?” If 11.2 supported it, the table needs a row. Otherwise, readers need a pointer to the later release."
    ],
    "topics": [
      "Why the manual looks empty",
      "Pictures and text",
      "The missing build",
      "Checking installed support",
      "The same scanner",
      "A borrowed scanner",
      "Saving a profile",
      "Evidence for instructions",
      "Two support tickets",
      "Two readers",
      "The device question",
      "The release history"
    ]
  },
  "blog-zebra-03-rank-the-right-faq.html": {
    "n": 36,
    "part": "Support and review",
    "title": "An unchanged total hid a regression",
    "intro": "A search update moves the guide to reading NFC tags into first place. The reboot guide slips to second. Two of the three searches still put the right page first. One developer now has to look farther.",
    "out": [
      "06-evaluation-labels-before-scores.html",
      "blog-zebra-02-versioned-triage.html",
      "blog-cs496-02-audit-the-receipt.html"
    ],
    "incoming": [
      "06-evaluation-labels-before-scores.html"
    ],
    "context": {
      "06-evaluation-labels-before-scores.html": [
        {
          "quote": "A search update moves the guide to reading NFC tags into first place. The reboot guide slips to second. Two of the three searches still put the right page first. One developer now has to look farther.",
          "label": "Two of the three searches still put the right page first"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "…ranking change must ablate one lever at a time on a fresh held-out FAQ set, separate from our 54-case editorial review, edition checks, and claim-support verification.",
          "label": "edition checks"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "…ablate one lever at a time on a fresh held-out FAQ set, separate from our 54-case editorial review, edition checks, and claim-support verification.",
          "label": "claim-support verification"
        }
      ]
    },
    "concept": [
      "Mean reciprocal rank",
      "Across questions, this score averages one divided by the first correct answer’s rank, with zero for a miss.",
      "Credit by position"
    ],
    "project": "Forge × Zebra",
    "aliases": [
      "Forge",
      "Northwestern Forge",
      "Zebra",
      "Zebra TechDocs",
      "DataWedge"
    ],
    "keywords": "zebra The total number of correct first results stayed the same. Which DataWedge question got a worse answer? blog-zebra-03-rank-the-right-faq",
    "snippets": [
      "For the developer whose scanner just restarted, only the reboot query matters. Its rank tells us something the total hides.",
      "One developer’s question can be paraphrased as “My DataWedge Intent API call fails just after a reboot. What should I check?”",
      "In the Forge × Zebra practicum at Northwestern, I tested three questions against 15 entries in the DataWedge 15.0 FAQ. Saving the top three results for each question let me follow the reboot guide through three versions…",
      "The table tracks the expected page for each question. A 1 means first place. A 2 means second. A result marked >3 fell outside the saved results.",
      "The original search returned three unrelated pages for Near Field Communication (NFC) tags, leaving the correct page’s true rank outside the saved top three.",
      "After the filter removed common words, the NFC guide rose to first. A page about multithreaded calls overtook the reboot guide. Restoring just the timing words in a new run would help isolate their effect.",
      "Mean reciprocal rank at 3 gives 1 point for first place, ½ for second, ⅓ for third, and 0 for a miss: NFC gained +1.00 while reboot lost −0.50, lifting the three-query mean from 0.67 to 0.83 while Top-1 stayed flat at…",
      "A timeout calls for a retry. An empty list suggests trying other words. Three results look more promising, yet all three missed the expected guide in the first NFC search.",
      "An offline test has an answer key. A live search box needs a way for readers to report that none of the links helped.",
      "Version 2 counts a query word once per field, even if the body repeats it six times. Inverse document frequency (IDF) gives rarer words more weight.",
      "Suppose two entries each match three equally weighted words. The first earns 3 / √4 = 1.50 from its body alone. The second earns 2 × (2 / √4) from its heading plus 1 / 3 from its nine-word body, winning at 2.33.",
      "In retrieve_v2.py (comparison_v2.json), bundling the 2× heading weight, set deduplication, and √|field| normalization put all three dev queries at rank 1. Because I changed those three levers together on a three-query…"
    ],
    "topics": [
      "Why an average hides pain",
      "A reboot clue",
      "Tracking each question",
      "Reading the ranks",
      "The missing tag answer",
      "One gain and one loss",
      "Credit by position",
      "Three search outcomes",
      "Feedback on relevance",
      "Weighting page headings",
      "Three equal matches",
      "Overlapping changes"
    ]
  },
  "blog-cs496-evidence-agent.html": {
    "n": 37,
    "part": "Support and review",
    "title": "The right fix for a different device",
    "intro": "A missing software version left a question open in our Forge × Zebra review. I built a separate CS 496 prototype to examine that decision. One test sets a minimum of 15.0.90. What can the assistant tell a caller who says “15.0”?",
    "out": [
      "blog-zebra-techdocs.html",
      "blog-zebra-02-versioned-triage.html",
      "blog-cs496-02-audit-the-receipt.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "blog-zebra-techdocs.html",
      "blog-zebra-02-versioned-triage.html",
      "blog-cs496-02-audit-the-receipt.html"
    ],
    "context": {
      "blog-zebra-techdocs.html": [
        {
          "quote": "A missing software version left a question open in our Forge × Zebra review. I built a separate CS 496 prototype to examine that decision. One test sets a minimum of 15.0.90. What can the assistant tell a caller who says “15.0”?",
          "label": "Forge × Zebra review"
        },
        {
          "quote": "…engine individually for Northwestern CS 496 (now verified across 80 stdlib unittest modules), separate from our team’s Forge × Zebra practicum. typed_precondition.py evaluates version and hardware atoms while precondition_policy.py short-circuits…",
          "label": "Forge × Zebra practicum"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "In the shipping label example, the manuals leave the first release with text recognition unresolved. Here 15.0.90 is a value chosen for a test of the assistant.",
          "label": "shipping label example"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "…short-circuits drafting whenever UNMET beats UNKNOWN (test_typed_precondition.py, test_case_workbench.py). Next, see how a bundle with valid hashes can still recommend the wrong cable.",
          "label": "a bundle with valid hashes can still recommend the wrong cable"
        }
      ]
    },
    "concept": [
      "Fail-closed check",
      "A fail-closed check stops a proposed action when a required condition fails or cannot be verified.",
      "When drafting stops"
    ],
    "project": "CS 496 Evidence Agent",
    "aliases": [
      "CS 496",
      "Support Evidence Gate"
    ],
    "keywords": "cs496 prototype device model test minimum patch number 15.0.9 15.0.90 UNKNOWN UNMET MET blog-cs496-evidence-agent",
    "snippets": [
      "In the shipping label example, the manuals leave the first release with text recognition unresolved. Here 15.0.90 is a value chosen for a test of the assistant.",
      "One caller reads the rest of the version and gets 15.0.9. Another gets 15.0.90. The final components are 9 and 90. Only the second meets the sample minimum.",
      "A support assistant can look up manual passages and give them to a language model to draft a reply. That process is called retrieval-augmented generation (RAG). My Python prototype adds a fail-closed check before…",
      "A support writer needs a passage that states the requirement before using it to advise a caller. The prototype keeps that passage with the rule.",
      "Compare the parts of each release number from left to right. In the last position, 9 is smaller than 90. For the scanner’s imaging component the rule asks a different question. Does its model label match the one in the…",
      "The test rule requires release 15.0.90 or later, platform 15 or later and imager X. Hold the platform at 15 and the imager at X. Change only the release number the caller supplies.",
      "Remove the imager label from the second call. Release 15.0.9 already falls short of the sample minimum. Asking for another label would leave that outcome unchanged. The known failure (UNMET) takes precedence over…",
      "On the third call, MET means the supplied details satisfy the sample rule. The saved record keeps device_observation_verified and answer_approved at false. A person still has to check the device and approve the reply.",
      "Give this Python example the same 15.0 that slipped through the simple checklist in Chapter 35. The first check still passes because the caller supplied a value. The next check counts two parts where the test rule…",
      "The rule returns MET. A power cut interrupts the save before the program writes the quoted page. The next reviewer can see the verdict. How can they tell a file is missing?",
      "The case workbench writer creates a fresh directory with Python’s exist_ok=False and writes COMPLETE.json last, recording every file’s byte count and fingerprint.",
      "A newer manual can match a caller’s phrasing more closely, so before reusing a rule the program verifies product, edition, and excerpt fingerprint, searching again if nothing qualifies.",
      "I built this offline evidence-gating engine individually for Northwestern CS 496 (now verified across 80 stdlib unittest modules), separate from our team’s Forge × Zebra practicum. typed_precondition.py evaluates…"
    ],
    "topics": [
      "Why a helpful draft can mislead",
      "Nine or ninety",
      "When drafting stops",
      "Recording a requirement",
      "Comparing device details",
      "Three release reports",
      "Known failures take precedence",
      "A candidate for review",
      "Reading version numbers",
      "A sudden shutdown",
      "Detecting incomplete saves",
      "The wrong edition",
      "Individual project scope"
    ]
  },
  "blog-cs496-02-audit-the-receipt.html": {
    "n": 38,
    "part": "Support and review",
    "title": "Following a sentence back to its source",
    "intro": "The technician reads “Recover over Bluetooth.” The file checks all pass. Then the reviewer opens the cited instruction and finds a USB cable.",
    "out": [
      "05-generation-is-not-verification.html",
      "blog-cs496-evidence-agent.html"
    ],
    "incoming": [
      "05-generation-is-not-verification.html",
      "blog-strata-06-serving-identity.html",
      "blog-zebra-03-rank-the-right-faq.html",
      "blog-cs496-evidence-agent.html"
    ],
    "context": {
      "05-generation-is-not-verification.html": [
        {
          "quote": "The technician reads “Recover over Bluetooth.” The file checks all pass. Then the reviewer opens the cited instruction and finds a USB cable.",
          "label": "the cited instruction"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "The program first checks whether the instructions apply to the caller’s device. The CS 496 project brief covers both stages.",
          "label": "checks whether the instructions apply to the caller’s device"
        }
      ]
    },
    "concept": [
      "Entailment",
      "A passage entails a claim when the claim follows from what the passage says.",
      "Three checks in order"
    ],
    "project": "CS 496 Evidence Agent",
    "aliases": [
      "CS 496",
      "Support Evidence Gate"
    ],
    "keywords": "cs496 Pick one sentence from a draft and find the passage that supports it for this device. blog-cs496-02-audit-the-receipt",
    "snippets": [
      "A matching checksum tells the reviewer that the file still contains the recorded bytes. Deciding which cable to use requires opening the file and reading the instruction.",
      "Suppose the technician has module X and meets the other hardware requirements. Here are the two sentences in the sample folder.",
      "The reviewer opens handoff.html to see the records in handoff.json. The file COMPLETE.json lists the expected files and their fingerprints.",
      "The reviewer can follow the proposed connection step back to the manual in three checks.",
      "A manual can change at the same URL. A new text fingerprint sends the reviewer back to the updated passage.",
      "Across the 80 stdlib unittest modules in my individual CS 496 engine (including reversible writer-patch checks), reviewer_handoff.py hardcodes answer_approved = false so automated hash verification never impersonates…",
      "The program first checks whether the instructions apply to the caller’s device. The CS 496 project brief covers both stages."
    ],
    "topics": [
      "Why green file checks are not enough",
      "Choosing a connection",
      "Inside the handoff",
      "Three checks in order",
      "A revised manual",
      "The reviewer’s decision",
      "The device check"
    ]
  },
  "blog-debate-engine.html": {
    "n": 39,
    "part": "Support and review",
    "title": "The objection that disappeared",
    "intro": "Two clicks on Export produce two reports. A reviewer spots the race between the requests. A teammate opens the review summary and finds no warning. Where did the objection go?",
    "out": [
      "blog-weflow-04-production-ops.html",
      "blog-debate-engine-02-quorum-and-partial-review.html",
      "blog-reviewreceipt-blind.html"
    ],
    "incoming": [
      "blog-debate-engine-02-quorum-and-partial-review.html"
    ],
    "context": {
      "blog-weflow-04-production-ops.html": [
        {
          "quote": "Two clicks on Export produce two reports. A reviewer spots the race between the requests. A teammate opens the review summary and finds no warning. Where did the objection go?",
          "label": "the race between the requests"
        }
      ],
      "blog-debate-engine-02-quorum-and-partial-review.html": [
        {
          "quote": "Two clicks on Export produce two reports. A reviewer spots the race between the requests. A teammate opens the review summary and finds no warning. Where did the objection go?",
          "label": "no warning"
        },
        {
          "quote": "If a reviewer times out, the objection may never reach the judge.",
          "label": "a reviewer times out"
        }
      ],
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "In Figure 1, a model called the judge combines reviews. The human ballots on the right belong to another project.",
          "label": "human ballots on the right"
        }
      ]
    },
    "concept": [
      "Race condition",
      "A race condition occurs when the order or timing of overlapping operations can change their result.",
      "A gap between operations"
    ],
    "project": "DebateEngine",
    "aliases": [
      "Debate Engine"
    ],
    "keywords": "debate Compare the first answer with the revision. Which objections changed the answer, and which still need attention? blog-debate-engine",
    "snippets": [
      "The reviewer’s log records the overlap. The teammate deciding whether to merge the change may read only the summary. Following the two clicks shows why that missing comment matters.",
      "The first request finds an empty queue slot. Before it can reserve the slot, the second request also sees it as empty. Both start an export. When the result depends on the timing of these checks, we have a race…",
      "Suppose the final report mentions the race only in a note about a minority view. A teammate reads that note and expects to see the same warning in the code scan. The exporter reads a different list.",
      "A detail can disappear before the first reviewer sees the code. Take the browser demo’s factorial example. For 5 the function returns the number 120. For -1 it returns the string \"Error: Negative number\". Multiplying…",
      "The comment changes the review while both return values stay the same. To keep the choice explicit, POST /api/quick-critique takes the source in content and the choice CODE_REVIEW in task_type. The response records…",
      "In the updated demo, switching Preview the request between Code review, Answer against sources, and Let the service choose shows how explicit task_type binding replaces keyword guessing inside QuickCritiqueEngine.",
      "For multi-round reviews, POST /v1/debate queues a 1- or 2-round job (config.py) polled via GET /v1/debate/{job_id}.",
      "Before any warning can survive export, it has to be specific enough to act on. A vague comment like “Check concurrency” leaves an engineer guessing, whereas “Pause both requests after lookup, then release them together”…",
      "The critique schema records the affected code, defect, evidence, severity, proposed fix and reviewer confidence.",
      "In Figure 1, a model called the judge combines reviews. The human ballots on the right belong to another project.",
      "After the critics read each other’s notes, they revise their stances. Suppose one reviewer fixes how the service handles repeat clicks while another only shortens a progress label. Both accepted peer feedback, yet only…",
      "DebateEngine’s Conformity Impact Score (CIS) tracks the share of revisions that did not adopt a MAJOR or CRITICAL critique, so changing a severity label alone can move the score.",
      "GitHub can read a file of findings in the Static Analysis Results Interchange Format (SARIF). DebateEngine builds those findings from critiques_summary. An objection kept only in preserved_minority_opinions stays out of…",
      "The scoring code pairs comments with revisions by round and role. Keyword shifts count both edits as stance changes, and because one adopts a MAJOR suggestion, CIS lands at 1 − 1/2 = 0.50.",
      "The first two lines of output come from the scorer. The next two come from the exporter. This local example builds only the lists needed to isolate the export step. It runs without a model or a GitHub upload.",
      "Changing the job issue from MAJOR to MINOR raised CIS from 0.5 to 1.0. Neither reviewer changed a word. The score is sensitive to the severity labels.",
      "Line three is empty. Keep the minority note and add the same risk as a MAJOR critique. Now the exporter finds a warning. With no source region, it fills in line one. You still have to locate the two queue operations.",
      "I co-authored DebateEngine v0.2.0 (b08289d) with JerryshuaiwuDong, shipping Pydantic v2 schemas, a 3-tool MCP server, and a GitHub Actions SARIF PR gate. Before merging an export-queue fix, pause two requests sharing a…",
      "If a reviewer times out, the objection may never reach the judge."
    ],
    "topics": [
      "Why a green check hides a bug",
      "A gap between operations",
      "The third reviewer",
      "One round in the browser",
      "An explicit request",
      "Keep the code, change the task",
      "A separate debate job",
      "Two bug reports",
      "An actionable critique",
      "Two kinds of review",
      "Two accepted suggestions",
      "What the score counts",
      "Which findings reach GitHub",
      "One major revision",
      "A local comparison",
      "Changing the severity",
      "Moving the objection",
      "Releasing two requests",
      "An earlier failure"
    ]
  },
  "blog-debate-engine-02-quorum-and-partial-review.html": {
    "n": 40,
    "part": "Support and review",
    "title": "When a reviewer drops out",
    "intro": "A nurse works from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviewers return comments on a roster edit. The specialist assigned to check the hours after midnight times out. The team receives a summary. What did the review cover?",
    "out": [
      "blog-debate-engine.html",
      "blog-weflow-08-qualify-one-record.html"
    ],
    "incoming": [
      "blog-weflow-08-qualify-one-record.html",
      "blog-debate-engine.html"
    ],
    "context": {
      "blog-debate-engine.html": [
        {
          "quote": "A nurse works from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviewers return comments on a roster edit. The specialist assigned to check the hours after midnight times out. The team receives a summary. What did the review cover?",
          "label": "automated reviewers"
        },
        {
          "quote": "Strip B’s valid JSON in that same test and both routes report (2, 0, NO_READABLE_CRITIQUES); any surviving critique still has to cross the SARIF export boundary.",
          "label": "the SARIF export boundary"
        }
      ],
      "blog-weflow-08-qualify-one-record.html": [
        {
          "quote": "A nurse works from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviewers return comments on a roster edit. The specialist assigned to check the hours after midnight times out. The team receives a summary. What did the review cover?",
          "label": "check the hours after midnight"
        }
      ]
    },
    "concept": [
      "Quorum",
      "A quorum is the minimum number of qualifying responses a process needs to continue.",
      "Counting qualifying calls"
    ],
    "project": "DebateEngine",
    "aliases": [
      "Debate Engine"
    ],
    "keywords": "debate One reviewer misses the deadline. Check how many replies the team needs before it can use the verdict. blog-debate-engine-02-quorum-and-partial-review",
    "snippets": [
      "The scheduling team lets a review continue when enough calls return. That rule keeps the workflow moving. It also makes the identity of the absent reviewer important.",
      "One reviewer flags a date label. Another worries that editing Tuesday might erase Wednesday’s hours. The specialist who would check those hours never replies.",
      "A summary tells the team what the reviewers noticed. Open Wednesday’s roster to find out whether the edit actually kept all six hours. Those are two separate records.",
      "A quorum is the minimum number of calls that count toward a review. Here we need two out of three. Before asking the judge for a verdict, we also check whether any of those replies contain a readable comment.",
      "With two successful calls the judge can summarize the comments. With one success and two timeouts the reader gets the lone comment directly. The last row shows what happens when the judge itself fails.",
      "Now let the second reply omit a required field. The parser cannot build a structured comment from it. The first reviewer still succeeds and the specialist still times out. The quorum check reads the call statuses.",
      "This example changes only the second status. Each line shows that status, whether the calls reached quorum and how many counted.",
      "The middle row still says True 2. Both SUCCESS and PARSE_FAILED count. So far, the code has only looked at the status labels. We could tear up both comments and get exactly the same count.",
      "In the three-call illustration, choose “B unreadable.” A’s warning reaches the judge. Choose “Both unreadable.” The two calls still count, but the judge has nothing to read. The review stops with NO_READABLE_CRITIQUES.",
      "In evidence.py, a readable comment is a reply that parses into a valid CritiqueSchema. Running the judge requires at least two qualifying calls and at least one readable critique.",
      "Switch to “Two timeouts” and A’s warning returns, now with only one qualifying call, so the engine skips the judge and surfaces A’s critique directly.",
      "Even after fixing the orchestrator, the browser UI initially missed both numbers because two FastAPI routes maintained separate response whitelists that omitted the new fields.",
      "Unifying the shared response builder guarantees qualifying_reviews, readable_critiques, and termination_reason travel together inside debate_metadata.",
      "In test_demo_contract.py, when B returns one readable critique and the judge fails, both routes return B’s comment alongside (2, 1, JUDGE_FAILED), preventing the legacy quorum_achieved=false flag from blaming the…",
      "Strip B’s valid JSON in that same test and both routes report (2, 0, NO_READABLE_CRITIQUES); any surviving critique still has to cross the SARIF export boundary."
    ],
    "topics": [
      "Why a completed badge is incomplete",
      "The overnight shift",
      "Review coverage",
      "Counting qualifying calls",
      "Three possible outcomes",
      "A missing field",
      "Running the example",
      "A counted but unreadable reply",
      "Keep one suggestion in view",
      "Readable comments",
      "Same warning, different outcome",
      "Two missing fields",
      "Following a review",
      "Two calls and a failed judge",
      "Check the handoff"
    ]
  },
  "blog-reviewreceipt-blind.html": {
    "n": 41,
    "part": "Support and review",
    "title": "The same answers in reverse order",
    "intro": "One reviewer clicks B. Another clicks A. Both selected the summary that says the internship starts in January. To read their votes, we need the screen order each person saw.",
    "out": [
      "blog-reviewreceipt-02-no-winner.html"
    ],
    "incoming": [
      "06-evaluation-labels-before-scores.html",
      "blog-debate-engine.html",
      "blog-reviewreceipt-02-no-winner.html"
    ],
    "context": {
      "blog-reviewreceipt-02-no-winner.html": [
        {
          "quote": "One reviewer clicks B. Another clicks A. Both selected the summary that says the internship starts in January. To read their votes, we need the screen order each person saw.",
          "label": "their votes"
        },
        {
          "quote": "My local tests in blind.test.ts cover both orders, the point at which votes lock and what the server reveals at each step. One result needs care because both people can agree without choosing a draft.",
          "label": "both people can agree without choosing a draft"
        }
      ]
    },
    "concept": [
      "Order masking",
      "Order masking changes where each draft appears so a screen position does not always identify the same draft.",
      "Matching clicks to drafts"
    ],
    "project": "ReviewReceipt",
    "aliases": [
      "Review Receipt"
    ],
    "keywords": "reviewreceipt Two people see the same answers in reverse order. Compare their votes after both have committed. blog-reviewreceipt-blind",
    "snippets": [
      "A reviewer may favor the first answer or recognize a model name. Hide the names and swap the drafts. Now the vote records can show whether the choice travels with the wording.",
      "A student can start only in June. The sample posting says “Start in January. You can stay through the summer.” Two writers shorten that posting for the student.",
      "Before a ReviewReceipt vote, I ask both readers to judge the same thing. Would an applicant know when to start?",
      "The server swaps the drafts for the second reviewer. This is order masking. A marks the left position on each screen. The January draft occupies position B on the first screen and A on the second. The room hides both…",
      "Candidate 2 includes the January requirement. To choose it, the first reader clicks B and the second clicks A.",
      "The function maps each click to a draft using that reader’s order. An abstention arrives as tie and becomes null.",
      "Each pair of clicks resolves to a different tally once the server restores the original draft order:",
      "The room handler sends each reviewer the question, decision rule, vote count, whether they have voted, and the drafts in their assigned order, letting the owner track progress while individual choices stay private.",
      "I built ReviewReceipt with React and Hono. Its public demo gives two local voting slots to compare sample edits to Zebra’s Soft Scan Trigger page. Authenticated rooms require distinct registered members."
    ],
    "topics": [
      "Why left-column habits skew reviews",
      "A June start",
      "A shared decision rule",
      "Matching clicks to drafts",
      "The January draft",
      "Decoding the letters",
      "Reading the three pairs",
      "Private votes",
      "Local and registered voters"
    ]
  },
  "blog-reviewreceipt-02-no-winner.html": {
    "n": 42,
    "part": "Support and review",
    "title": "Agreement without a winner",
    "intro": "Two reviewers read the same update ticket. The summary says they agree. Open their ballots and both have chosen “Cannot judge.” Which draft should go to the customer?",
    "out": [
      "blog-reviewreceipt-blind.html"
    ],
    "incoming": [
      "blog-reviewreceipt-blind.html"
    ],
    "context": {
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "Two reviewers read the same update ticket. The summary says they agree. Open their ballots and both have chosen “Cannot judge.” Which draft should go to the customer?",
          "label": "their ballots"
        },
        {
          "quote": "To vary the screen position, the two reviewers see the same drafts in opposite orders. Update occupies A on the first screen and B on the second.",
          "label": "the same drafts in opposite orders"
        }
      ]
    },
    "concept": [
      "Abstention",
      "An abstention records that a reviewer declined to choose either draft.",
      "Matching abstentions"
    ],
    "project": "ReviewReceipt",
    "aliases": [
      "Review Receipt"
    ],
    "keywords": "reviewreceipt Neither reviewer chose a winner. Should that count as agreement, and how should the system record the result? blog-reviewreceipt-02-no-winner",
    "snippets": [
      "The ticket leaves out the installed version. Both reviewers have a reason to wait. A support agent who sees only the agreement flag could send a reply too soon.",
      "The interface offers “Tie / cannot judge.” Choosing it twice makes a simple equality check return true. The next step is to ask for the missing version.",
      "To vary the screen position, the two reviewers see the same drafts in opposite orders. Update occupies A on the first screen and B on the second.",
      "After both ballots lock, the server translates each letter into a draft number. The canonical field holds 1 for Update. An abstention leaves the field null.",
      "In JavaScript, null === null and 1 === 1 both evaluate to true, yet the first pair records a double abstention rather than a winning draft.",
      "The receipt formatter checks that two distinct reviewers have revealed their votes. It then looks at the choices themselves.",
      "I tested sample votes in votes.mjs from the project root using node votes.mjs under Node.js 24.",
      "The columns show whether the values match and what outcome the room reports.",
      "The first pair chose Update. The second pair both abstained. The third pair produced disagreement with one Update vote and one abstention, so nobody chose Keep. In the last pair the same reviewer appears twice. The…"
    ],
    "topics": [
      "When a green agreement flag misleads",
      "The missing version",
      "The update draft",
      "Translating screen positions",
      "Matching abstentions",
      "Reporting an outcome",
      "Four pairs of votes",
      "Reading the output",
      "Equal values and split votes"
    ]
  },
  "blog-osef-video-evidence.html": {
    "n": 43,
    "part": "Video, data and writing",
    "title": "Finding the clip behind a plan",
    "intro": "A video assistant picked clip 7 for a soap tutorial and again for a salmon recipe. The soap clip showed the right moment. The salmon clip came from the wrong video.",
    "out": [
      "blog-osef-03-reference-sensitivity.html",
      "blog-osef-02-benchmark-audit.html"
    ],
    "incoming": [
      "blog-osef-02-benchmark-audit.html",
      "blog-osef-03-reference-sensitivity.html",
      "blog-academic-writing-skill.html"
    ],
    "context": {
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "A video assistant picked clip 7 for a soap tutorial and again for a salmon recipe. The soap clip showed the right moment. The salmon clip came from the wrong video.",
          "label": "right moment"
        },
        {
          "quote": "Take the first row. At IoU 0.5, CM led MAP by 2.40 percentage points on the 16-bin grid. Scoring those same three-action NIV predictions against the unrounded annotation boundaries put CM 3.10 points behind (16.32% versus 19.42%).",
          "label": "unrounded annotation boundaries"
        }
      ],
      "blog-osef-02-benchmark-audit.html": [
        {
          "quote": "We left GUIDE out of the rankings. Of its 1,291 validation questions, 933 appeared with the same plan in training. That tells us about repeated answers. It does not establish that the clips were identical (see the source breakdown and §3).",
          "label": "source breakdown"
        }
      ]
    },
    "concept": [
      "Joint success",
      "The recording, time window and ordered steps must all meet the scoring rules for a single reference.",
      "Three conditions for credit"
    ],
    "project": "OSEF",
    "aliases": [
      "Video evidence"
    ],
    "keywords": "osef Several clips overlap. See how their scores combine when the model picks the part of the video that supports a step. blog-osef-video-evidence",
    "snippets": [
      "As first author of the One-Step Evidence Fusion (OSEF) preprint, I worked with my co-authors to check whether a planner could describe the steps and find footage of them. Both examples come from the single-clip baseline…",
      "In each example the planner had four videos to choose from. We divided each video into 16 equal intervals, or bins, numbered 0 through 15. Both predictions read [7, 7] for the start and end of the clip. That puts the…",
      "For Make Soap, the highest orange score belongs to V1 (0.379), the reference recording. The selected interval covers half the reference window, just enough to pass. Now look at the blue bars. The planner gives the most…",
      "In Cross-Video Scene Procedure Planning (CVSPP), the model receives a written description of the start and goal, candidate recordings and a step count. For joint success, a single annotated example must support all…",
      "Figure 1 marks clips 2–3 of V2 as the requested stage of a laptop repair. The same clip numbers in V3 mark a decoy. Suppose a plan fits only that decoy. Pairing it with the green window in V2 would score zero under the…",
      "Figure 3(b) gives one cut of V2 a score of 0.31. Two overlapping cuts of V1 score 0.30 and 0.29. A rule that picks the single highest score chooses V2. This rule is maximum a posteriori (MAP) decoding.",
      "For each proposed cut and plan, compatible-mass (CM) decoding sums the joint probability of that exact plan across intervals in the same recording that overlap the candidate by at least 0.5 IoU (§5.3, Appendix B.3).",
      "Each row below gives a video, two times, a complete plan and their joint probability. The code scores one proposed cut using the rows supplied. Here the numbers mark instants on a clock. From second 1 to second 7, six…",
      "On 16-bin NIV recordings (four candidate videos), each video has 16 × 17 / 2 = 136 start-end intervals, totaling 544 candidates across 64 clips. NIV reads all 64 clips jointly, CrossTask pairs a window locator with an…",
      "The audit covered 25,750 eligible videos from 11 sources. NIV, COIN and CrossTask supplied native step labels. Some of the caption-derived collections repeated one plan often enough for a predictor that always guessed…",
      "We trained two versions of the planner with the same starting weights and training budget. The query-only version set visual features to zero. It kept the question, the positions of candidate clips and the model’s…",
      "In a separate comparison, MAP and CM used the same saved scores within each run. The table shows mean joint success over three runs on the 16-bin grid. T counts steps and Cases counts examples per run. We calculated the…",
      "Take the first row. At IoU 0.5, CM led MAP by 2.40 percentage points on the 16-bin grid. Scoring those same three-action NIV predictions against the unrounded annotation boundaries put CM 3.10 points behind (16.32%…",
      "Hand a model the right clip and it can try to name the actions. Ask it to find the clip and it must also choose a recording and a time range. A score on the first task leaves both choices untested.",
      "In Figure S4 we used 103 recordings from the NIV training set. For a single step, we supplied its start and end. For a three-step plan, we supplied the span from the first step through the last. Among the five sets of…",
      "On those 691 known windows, text alone matched 540 plans (log loss 0.669 nats) while combining text with InternVideo-Next matched 544 (including 11 text fallbacks) at a worse log loss of 0.700 nats, showing sharper…",
      "In the first DaRA pair below, one worker adds packing material before removing an elastic band. The other does those steps in reverse. Given both clips and the two possible orders, the model assigned the orders…",
      "For someone pressing play, the key questions are who found the clip and how the scorer marked its boundaries. Our preprint (PDF) reports results on data we used during development. The scores measure agreement with the…"
    ],
    "topics": [
      "The planning task",
      "Two identical bin numbers",
      "Soap and salmon",
      "Three conditions for credit",
      "Two repair stages",
      "One cut or two",
      "Pooling compatible intervals",
      "Reading the sum",
      "Counting possible windows",
      "Screening for shortcuts",
      "Correct plans and joint hits",
      "Comparing decoders",
      "Rounded and exact times",
      "Recognition and search",
      "Steps and plans in known clips",
      "Four extra plans",
      "Warehouse and kitchen footage",
      "Interpreting the results"
    ]
  },
  "blog-osef-02-benchmark-audit.html": {
    "n": 44,
    "part": "Video, data and writing",
    "title": "Recounting the videos",
    "intro": "A five-step tutorial gives a planner three different clips to explain. Play steps 1–3, then 2–4, then 3–5. Checking those clips depends on knowing when each step happens.",
    "out": [
      "blog-osef-video-evidence.html",
      "blog-osef-03-reference-sensitivity.html"
    ],
    "incoming": [
      "blog-osef-video-evidence.html",
      "blog-osef-03-reference-sensitivity.html"
    ],
    "context": {
      "blog-osef-video-evidence.html": [
        {
          "quote": "A five-step tutorial gives a planner three different clips to explain. Play steps 1–3, then 2–4, then 3–5. Checking those clips depends on knowing when each step happens.",
          "label": "when each step happens"
        },
        {
          "quote": "Of the 11 sources in OSEF v3 (§3), we used NIV, COIN and CrossTask for the planner comparison summarized in the OSEF brief. The other eight helped us investigate failures. Even with the same cases and predictions, changing how the scorer rounds the…",
          "label": "planner comparison"
        }
      ],
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "…summarized in the OSEF brief. The other eight helped us investigate failures. Even with the same cases and predictions, changing how the scorer rounds the reference times can reverse the ranking.",
          "label": "changing how the scorer rounds the reference times"
        }
      ]
    },
    "concept": [
      "Validation set",
      "A validation set is the selected group of examples used to compare how well different models perform.",
      "The scoring denominator"
    ],
    "project": "OSEF",
    "aliases": [
      "Video evidence"
    ],
    "keywords": "osef Recount the source videos in CVSPP and see why the authors left GUIDE out of the comparison. blog-osef-02-benchmark-audit",
    "snippets": [
      "“Make salmon” can help a reader find the right recipe. To check a suggested clip, we also need a time mark for the moment the cook turns the fish.",
      "My co-authors and I audited 11 sources of instructional videos for OSEF. Across training and validation, we counted 25,750 eligible recordings and 192,493 three-step sequences. A tutorial with more annotated steps can…",
      "The group of examples we use to compare planners is our validation set. Each example counts once, so ranking models fairly means screening out sources with train-test split leakage or constant-plan shortcuts first.",
      "Follow COIN across Figure 2(b). A recording counts once on the left. On the right, each three-step window in that recording counts separately. COIN supplies 28.5% of the recordings and 10.0% of the windows.",
      "NIV supplied 147 recordings with native step labels, COIN supplied 7,341, and CrossTask supplied 2,498. Together those 9,986 videos represent 38.8% of all recordings, yet their 35,179 windows account for only 18.3% of…",
      "COIN’s original inventory of 19,269 windows included 14,569 for training and 4,700 for validation. The later comparison mixed recordings of the same task with one from another task. That version had 14,558 training…",
      "A planner can reuse an answer it saw with a familiar question. It can also guess the most common plan without reading the question at all. Counting repeated question–plan pairs checks the first possibility. Replacing…",
      "This example uses one designated reference per case, as in Table A.1. Each validation row holds the reference plan. Its loc_ok field records whether the stored prediction found that reference’s video and time window.…",
      "In the mixed three-step validation sets, 0 / 2,028 CrossTask queries and 0 / 4,685 COIN queries leaked exact catalogue action names, though 2,014 CrossTask and 4,312 COIN query strings recurred across disjoint video IDs…",
      "Of the 11 sources in OSEF v3 (§3), we used NIV, COIN and CrossTask for the planner comparison summarized in the OSEF brief. The other eight helped us investigate failures. Even with the same cases and predictions,…"
    ],
    "topics": [
      "Why raw video counts mislead",
      "Counting video windows",
      "The scoring denominator",
      "Recordings and windows",
      "Sources with step labels",
      "The COIN subset",
      "Shortcuts in the data",
      "Two independent checks",
      "Searching for exact phrases",
      "Comparison sets"
    ]
  },
  "blog-osef-03-reference-sensitivity.html": {
    "n": 45,
    "part": "Video, data and writing",
    "title": "Different scores for the same clips",
    "intro": "Two editors mark the same step in a tutorial. One keeps a short clip. The other starts later and keeps more footage. The preferred cut changes when the reference times move.",
    "out": [
      "blog-osef-02-benchmark-audit.html",
      "blog-osef-video-evidence.html"
    ],
    "incoming": [
      "blog-osef-video-evidence.html",
      "blog-osef-02-benchmark-audit.html",
      "blog-academic-writing-skill.html"
    ],
    "context": {
      "blog-osef-02-benchmark-audit.html": [
        {
          "quote": "Two editors mark the same step in a tutorial. One keeps a short clip. The other starts later and keeps more footage. The preferred cut changes when the reference times move.",
          "label": "tutorial"
        },
        {
          "quote": "The pooling example, review of the 11 video sources and OSEF case brief explain these choices.",
          "label": "review of the 11 video sources"
        }
      ],
      "blog-osef-video-evidence.html": [
        {
          "quote": "The pooling example, review of the 11 video sources and OSEF case brief explain these choices.",
          "label": "pooling example"
        }
      ]
    },
    "concept": [
      "Intersection over union",
      "Intersection over union measures the time shared by two windows as a fraction of the time covered by either window.",
      "Measuring time overlap"
    ],
    "project": "OSEF",
    "aliases": [
      "Video evidence"
    ],
    "keywords": "osef Keep the predicted video clips fixed. How much does the score change under three ways of judging overlap? blog-osef-03-reference-sensitivity",
    "snippets": [
      "The short cut runs from second 5 to second 6, entirely inside the two-second action. It captures half the action. Round the reference out to seconds 4 through 8 and that same cut covers only a quarter. Now the long cut,…",
      "The clock above is a worked example. In the OSEF study, my co-authors and I compared two ways to choose clips on 333 three-action examples from the NIV video collection. We kept the predictions from three runs fixed.…",
      "A cut can also include footage outside the action. To count that extra time, divide the time shared by the cut and the reference by the total time either covers. Count each shared second only once in the denominator.…",
      "In the upper left plot, start at 0.5 on the horizontal axis. The blue circle sits above zero. On the paper’s grid, CM leads by 2.40 percentage points. Follow the same vertical line down to the orange square. With the…",
      "We counted a joint match only when the video, window and ordered actions agreed with one reference. Switching to unrounded boundaries brought CM down from 29.33% to 16.32% and MAP from 26.93% to 19.42%. CM lost more…",
      "I first checked which seconds the scorer counted. It can mark the same action three ways. The paper grid (A) gives [4, 8). The original times (B) give [4.5, 6.5). The tightest set of whole bins (D) gives [4, 7). Compare…",
      "Our two-second action lasts as long as two bins, but it starts halfway through one. Rule A multiplies each time by 15 and divides by 16. The start, 15 × 4.5 / 16, rounds down to 4. The end, 15 × 6.5 / 16, rounds up to…",
      "Under B, the long clip and the reference each last two seconds. They share half a second, from 6 to 6.5. I subtract that half second once to avoid counting it twice. The union lasts 3.5 seconds, so the overlap score is…",
      "A second cutoff acts earlier. CM uses it to decide which clips can pool their scores. Changing it can change the predicted clip. For Figure S3 we fixed this earlier cutoff at 0.5, then varied how we scored the saved…",
      "In OSEF v3 (§6.5 & Appendix C.3), we recommend locking the time scale, boundary convention, pass threshold, and evaluation split before comparing methods. A discrete grid fits whole-clip playback, while picking a rule…"
    ],
    "topics": [
      "Halfway through a clip",
      "A controlled comparison",
      "Measuring time overlap",
      "Two ways to mark time",
      "Reading the percentages",
      "Representing a reference",
      "A two-bin reference",
      "Half a shared bin",
      "Two different thresholds",
      "Choosing the comparison"
    ]
  },
  "blog-llava-gi.html": {
    "n": 46,
    "part": "Video, data and writing",
    "title": "A training image in the validation set",
    "intro": "Sixteen of the 322 validation questions in LLaVA-GI ask about a single photograph. Its image ID also appears in the training records. The other 306 questions refer to 18 image IDs absent from the training list.",
    "out": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "incoming": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "context": {
      "blog-llava-gi-02-question-through-inference.html": [
        {
          "quote": "Sixteen of the 322 validation questions in LLaVA-GI ask about a single photograph. Its image ID also appears in the training records. The other 306 questions refer to 18 image IDs absent from the training list.",
          "label": "a single photograph"
        },
        {
          "quote": "The collaborative repository holds the training configuration, a companion trace follows one question into the model call, and the project overview summarizes the team effort.",
          "label": "companion trace"
        }
      ]
    },
    "concept": [
      "Image overlap",
      "Image overlap occurs when the same image appears in both the training and evaluation sets.",
      "Checking image overlap"
    ],
    "project": "LLaVA-GI",
    "aliases": [
      "LLaVA GI"
    ],
    "keywords": "llava-gi If the same image appears in training and validation, how much of the test is new to the model? blog-llava-gi",
    "snippets": [
      "Imagine a picture of a blue circle. During training, the model sees the picture and learns the answer to “What color is it?” Later we ask “What shape is it?” The question is new. The picture is familiar.",
      "I checked for this pattern in the saved LLaVA-GI results from a Wenzhou-Kean University student–faculty study. We used Kvasir-VQA, a public set of questions about endoscopy images. I counted 19 image IDs in the…",
      "Our team adapted LLaVA-13B by training extra weights through low-rank adaptation (LoRA). Figure 1 shows the loss falling on the training examples. To learn whether the validation images were new to the model, we had to…",
      "Figure 2 shows the three files used to check image overlap. The training and validation records identify each image. The predictions log identifies each answered question.",
      "To find the saved answer to a question, I matched the image ID and the exact wording of the question. To see whether the image appeared in both lists, I kept just the ID. That way, a change in wording could no longer…",
      "This Python 3 script reads the saved project archive from the folder containing data, where both splits store a dataset.json file and validation also holds the predictions.",
      "The first line, 322 19 0, counts 322 distinct image-and-prompt pairs and 19 validation image IDs. It finds zero exact image, question and answer repeats across the two sets. The assertions also check for duplicate…",
      "The second line, 1 16, finds one shared image ID tied to 16 validation prompts. That leaves 306 prompts across 18 image IDs absent from the training list. Identifying duplicate photographs under different IDs would take…",
      "Once we know which question each answer belongs to, we can check the answer itself. Suppose the reference says “yes.” Both “yes” and “yes or no” contain the expected word. Only the first reply makes a choice.",
      "For yes-or-no prompts I lock normalization rules before scoring and inspect hedged \"yes or no\" replies separately, while CIDEr scores open-ended descriptions, evaluated strictly as a non-clinical Kvasir-VQA dataset…",
      "The collaborative repository holds the training configuration, a companion trace follows one question into the model call, and the project overview summarizes the team effort."
    ],
    "topics": [
      "Two questions about one picture",
      "The validation question",
      "Reading the training curve",
      "Checking image overlap",
      "Two matching rules",
      "Files for the comparison",
      "The first output line",
      "The shared image",
      "Two replies to one question",
      "Matching the answer",
      "Project records"
    ]
  },
  "blog-llava-gi-02-question-through-inference.html": {
    "n": 47,
    "part": "Video, data and writing",
    "title": "What did the second program receive?",
    "intro": "A spreadsheet pairs “What color?” and “What shape?” with the same blue circle. Both rows look complete. The program that wrote those rows starts a second program to answer each question. How much of the question makes it across?",
    "out": [
      "blog-llava-gi.html"
    ],
    "incoming": [
      "blog-llava-gi.html"
    ],
    "context": {
      "blog-llava-gi.html": [
        {
          "quote": "A spreadsheet pairs “What color?” and “What shape?” with the same blue circle. Both rows look complete. The program that wrote those rows starts a second program to answer each question. How much of the question makes it across?",
          "label": "the same blue circle"
        },
        {
          "quote": "I prefer calling model_vqa.py in-process over wrapping an interactive CLI in subprocess.run: it skips model reloads per row and lets an assertion verify distinct input_ids lengths before scoring, complementing our train–validation image overlap audit.",
          "label": "train–validation image overlap audit"
        }
      ]
    },
    "concept": [
      "Standard input",
      "Standard input is the stream a program reads when it expects text from a keyboard or another process.",
      "Following the input stream"
    ],
    "project": "LLaVA-GI",
    "aliases": [
      "LLaVA GI"
    ],
    "keywords": "llava-gi Check the image and the exact question the model received when it produced an unexpected answer. blog-llava-gi-02-question-through-inference",
    "snippets": [
      "The LLaVA-GI batch script from our Wenzhou-Kean University study has two places where a run can go wrong. The first comes before it opens an image. The second can leave a convincing log even if the question never…",
      "The first three entries in the batch command look familiar to anyone who has run the program from a Linux shell.",
      "A shell treats the first word as a graphics device setting. Python’s subprocess.run normally launches the first list item as a program. It therefore looks for an executable named CUDA_VISIBLE_DEVICES=0. On a typical…",
      "The batch loop logs question in the parent, then launches the interactive CLI, which reads standard input via input(). Without piping the prompt, a closed stream hits EOF immediately and evaluates an empty question.",
      "A small Python program can echo the text it receives in place of calling a model. For each question the parent first closes an empty stream, then sends the question through the stream.",
      "The left column comes from the parent loop. The right column comes from the child. A blank on the right means that the child received no text even though the parent printed the question.",
      "The separate batch evaluator reads text, inserts an image marker and encodes the conversation into token IDs. It also turns the image into a numeric tensor. The call to model.generate gets both input_ids and images.",
      "For a live check, the two prompts should produce different token sequences paired with the same image tensor. The expected answers, “blue” and “circle,” belong with the scorer.",
      "I prefer calling model_vqa.py in-process over wrapping an interactive CLI in subprocess.run: it skips model reloads per row and lets an assertion verify distinct input_ids lengths before scoring, complementing our…"
    ],
    "topics": [
      "Tracing a batch run",
      "The first argument",
      "Launching a process",
      "Following the input stream",
      "A program that echoes",
      "Reading the two columns",
      "Checking the model inputs",
      "One circle twice",
      "Limits of the trace"
    ]
  },
  "blog-newspulse-cs310.html": {
    "n": 48,
    "part": "Video, data and writing",
    "title": "The last headline before the cutoff",
    "intro": "An earnings headline arrives in New York at 5:30 p.m. The stock market closed at 4 p.m. Both events have the same date. A backtest that groups by date could give a simulated trader a headline from the future.",
    "out": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "incoming": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "context": {
      "blog-newspulse-02-keep-the-run-together.html": [
        {
          "quote": "An earnings headline arrives in New York at 5:30 p.m. The stock market closed at 4 p.m. Both events have the same date. A backtest that groups by date could give a simulated trader a headline from the future.",
          "label": "backtest"
        },
        {
          "quote": "The date-range example traces what happens when inputs change between calls, and the project brief maps where each handler runs.",
          "label": "date-range example"
        }
      ]
    },
    "concept": [
      "Look-ahead bias",
      "Look-ahead bias occurs when a simulation uses information that became available only after the decision it models.",
      "Information available at decision time"
    ],
    "project": "NewsPulse",
    "aliases": [
      "News Pulse",
      "CS 310"
    ],
    "keywords": "newspulse Train on earlier dates, then compare tomorrow’s prediction with a simple guess that the market always goes up. blog-newspulse-cs310",
    "snippets": [
      "Our Northwestern CS 310 team built NewsPulse to explore whether headlines could help predict the next day’s price movement. I wrote the signal handler and the Python command-line client. A prediction needs a record of…",
      "Using later information for an earlier decision introduces look-ahead bias. Because our free news feed stored UTC calendar dates without intraday arrival timestamps, Monday’s bucket can still include stories published…",
      "The Python client invokes three AWS Lambda handlers in strict order because each stage reads what the prior call stored in DynamoDB:",
      "For day t, the program fits its rule using the preceding 30 calendar days. The mean and standard deviation of earlier sentiment scores show how unusual today’s score is. A closing price one to three trading days later…",
      "With a one-day delay (lag = 1), Tuesday’s return scores the prediction for Monday, July 20. Monday’s return stays out of the fit.",
      "Earlier scores of 1 and 3 have mean 2 and population standard deviation 1, placing Monday’s 4 two standard deviations above average, so changing Tuesday from 5 to 500 must leave Monday untouched.",
      "Both calls return 2.0, whereas slicing over values[:] leaks Tuesday’s score into the baseline and trips the assertion. Enforcing the intraday 4:00 p.m. New York cutoff on Monday’s headlines operates upstream of this…",
      "The public console’s sample contains 270 articles across 90 days of AAPL data. Several articles share a date. Grouping them by day and matching those dates to prices leaves 72 trading days. Only 20 predictions enter the…",
      "Both the strategy and the always-up baseline skip neutral calls, missing future returns, and flat prices. Across those same 20 predictions, the rule got 9 right while always predicting an increase got 11.",
      "On a second set of weekday inputs, the order flipped: the rule got 11 of 14 right against 5 for the baseline, with both scored on the exact same 14 cases.",
      "Missing price records trigger a request to rerun Correlation, while Signal skips any day with too few prior observations or zero variation in earlier sentiment.",
      "I built NewsPulse with teammates Hong-ming Tan and Jintao Wang. The public console includes the built-in sample mode, connects to Amazon Web Services (AWS) endpoints, and renders pasted JSON responses.",
      "Although the console copy mentions excluding same-day news, in this pipeline Monday’s UTC news feeds Monday’s signal, Monday’s return stays out of the fit, and Tuesday’s return scores the call.",
      "The date-range example traces what happens when inputs change between calls, and the project brief maps where each handler runs."
    ],
    "topics": [
      "The project decision",
      "Information available at decision time",
      "Dependencies between calls",
      "Setting the baseline",
      "Monday and Tuesday",
      "Changing Tuesday’s news",
      "What the test covers",
      "Ninety sample days",
      "Counting comparable predictions",
      "A second sample",
      "Incomplete histories",
      "Using the console",
      "Reading the cutoff",
      "Related examples"
    ]
  },
  "blog-newspulse-02-keep-the-run-together.html": {
    "n": 49,
    "part": "Video, data and writing",
    "title": "Keeping a backtest together",
    "intro": "An analyst scores 90 days of Apple news and then selects 30 days for prices. The ticker still says AAPL. Changing the dates changes which headlines belong in the comparison.",
    "out": [
      "blog-newspulse-cs310.html"
    ],
    "incoming": [
      "blog-newspulse-cs310.html"
    ],
    "context": {
      "blog-newspulse-cs310.html": [
        {
          "quote": "An analyst scores 90 days of Apple news and then selects 30 days for prices. The ticker still says AAPL. Changing the dates changes which headlines belong in the comparison.",
          "label": "which headlines belong in the comparison"
        },
        {
          "quote": "One possible improvement is a data revision on each reply. A shared revision would let the analyst check whether all three steps read the same snapshot. The project brief shows where the requests run.",
          "label": "all three steps"
        }
      ]
    },
    "concept": [
      "Data revision",
      "A data revision identifies the version of the records a calculation used.",
      "Matching data revisions"
    ],
    "project": "NewsPulse",
    "aliases": [
      "News Pulse",
      "CS 310"
    ],
    "keywords": "newspulse Change the date range and check whether a saved result still belongs to the current request. blog-newspulse-02-keep-the-run-together",
    "snippets": [
      "A news chart can be accurate for three months and a price chart accurate for one. Align the right edges. Which observations still have a partner?",
      "In this example only the latest 30 days overlap. The extra 60 days of news have no prices to pair with them. The console catches the change before it builds that comparison.",
      "Analyze pins four normalized inputs together (ticker, day count, sample/live mode, and endpoint) and blocks downstream steps whenever any field drifts.",
      "The Node.js example trims spaces and capitalizes the ticker. The first edit preserves the run. A change in dates or servers creates a different request.",
      "The script prints “Continue” once and “Reset first” twice. An analyst can restore the original 90 days to continue or reset and start a fresh 30-day analysis.",
      "Pasting a result skips the check. Here the mismatch runs in the other direction. The pasted record pairs 30 days of news with 90 days of prices.",
      "The NewsPulse console labels a pasted result as an unverified import. Even two 90-day windows could cover different articles if the server fetched an update between calls.",
      "One possible improvement is a data revision on each reply. A shared revision would let the analyst check whether all three steps read the same snapshot. The project brief shows where the requests run.",
      "A payroll report and a dashboard both show three active employees in March. Compare the employee IDs and the agreement disappears.",
      "The first line prints [false,[\"D\"],[\"C\"]], showing D only in payroll and C only on the dashboard.",
      "Now suppose both lists include A, B and D. Each employee receives $100. A and B belong to one team apiece. D belongs to two. Joining payments to team memberships gives D two rows.",
      "The program prints 3 300 and then 3 400. The count of distinct people stays at three while D’s payment enters the total twice.",
      "Total the original payments first. If the teams agree to split D’s $100 equally, each team accounts for $150. Raise D’s payment to $120 and each team accounts for $160, matching the $320 payroll total."
    ],
    "topics": [
      "Why multi-step dashboards drift",
      "Two AAPL charts",
      "Comparing the run settings",
      "Three edits to a request",
      "Which edits trigger resets",
      "A pasted result",
      "Imported results",
      "Matching data revisions",
      "Two March reports",
      "Two missing names",
      "Two teams for D",
      "An extra hundred dollars",
      "Counting each payment once"
    ]
  },
  "blog-academic-writing-skill.html": {
    "n": 50,
    "part": "Video, data and writing",
    "title": "A shorter title, a harder choice",
    "intro": "Deleting “novel” clears the last warning on a paper title. Like a sentence counter, the script can tell that the wording changed. Which part of the shorter title can a reader verify?",
    "out": [
      "blog-academic-writing-02-sentence-count.html",
      "blog-osef-03-reference-sensitivity.html",
      "blog-osef-video-evidence.html"
    ],
    "incoming": [
      "blog-academic-writing-02-sentence-count.html"
    ],
    "context": {
      "blog-academic-writing-02-sentence-count.html": [
        {
          "quote": "Deleting “novel” clears the last warning on a paper title. Like a sentence counter, the script can tell that the wording changed. Which part of the shorter title can a reader verify?",
          "label": "a sentence counter"
        },
        {
          "quote": "…comes from OSEF v3 (the video examples explain how we scored each plan). Even a basic sentence count can shift when two revisions of a script read the same paragraph.",
          "label": "two revisions of a script read the same paragraph"
        }
      ],
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "Pooling led by 2.40 percentage points on the grid and trailed by 3.10 with original timestamps. Claiming a general improvement would hide the reversal. The original figure and scoring example show how moving a boundary can change the outcome.",
          "label": "original figure and scoring example"
        }
      ],
      "blog-osef-video-evidence.html": [
        {
          "quote": "…Jing’s academic writing course and Zhuang Liu’s writing guide, while the timing comparison comes from OSEF v3 (the video examples explain how we scored each plan). Even a basic sentence count can shift when two revisions of a script read the same…",
          "label": "video examples"
        }
      ]
    },
    "concept": [
      "Claim scope",
      "The scope of a claim is the set of conditions under which the evidence supports it.",
      "Conditions behind a claim"
    ],
    "project": "Academic Research & Writing",
    "aliases": [
      "Academic writing"
    ],
    "keywords": "writing Removing a word clears a title warning. Test the claim against the measurement. blog-academic-writing-skill",
    "snippets": [
      "A checker can spot a word on its list. To decide whether the title describes the work, a reader needs the conditions of the experiment and the result.",
      "The sample title reads “A Novel Framework for Visual Question Answering.” The checker flags one of its seven words, “Novel.”",
      "The Python script check_title.py inspects that single line against wording rules using only the Python standard library, with zero access to the experiments or tables inside the manuscript.",
      "Removing novel leaves “A Framework for Visual Question Answering.” The warning disappears. Could a reader tell whether the new framework changes the way the model sees an image or the way it scores an answer?",
      "A title promises a result under particular conditions. Those conditions define its claim scope. One way to check the wording is to hold the predictions fixed and change just the scoring rule.",
      "In our OSEF paper the model selects a recording, locates a time window and predicts an action sequence. We compared the highest-scoring single answer with a method that pools support from overlapping clips of the same…",
      "Pooling led by 2.40 percentage points on the grid and trailed by 3.10 with original timestamps. Claiming a general improvement would hide the reversal. The original figure and scoring example show how moving a boundary…",
      "The writing guide pairs these Python tools with methodology drawn from Yu Jing’s academic writing course and Zhuang Liu’s writing guide, while the timing comparison comes from OSEF v3 (the video examples explain how we…"
    ],
    "topics": [
      "Why passing a linter is not enough",
      "A seven-word title",
      "What the checker reads",
      "Removing one word",
      "Conditions behind a claim",
      "Selecting a video",
      "A reversal in ranking",
      "Sources for the checks"
    ]
  },
  "blog-academic-writing-02-sentence-count.html": {
    "n": 51,
    "part": "Video, data and writing",
    "title": "The three words the checker skipped",
    "intro": "A writing checker reports 5.8 words per sentence. A later version reads the same paragraph and reports 5.3. The difference comes down to three words at the end. “Transfer was weak.”",
    "out": [
      "blog-academic-writing-skill.html"
    ],
    "incoming": [
      "blog-academic-writing-skill.html"
    ],
    "context": {
      "blog-academic-writing-skill.html": [
        {
          "quote": "A writing checker reports 5.8 words per sentence. A later version reads the same paragraph and reports 5.3. The difference comes down to three words at the end. “Transfer was weak.”",
          "label": "writing checker"
        },
        {
          "quote": "The earlier filter and later splitter both call the cutoff min_words. The counter can now include the finding. The author still has to decide whether the evidence supports it.",
          "label": "whether the evidence supports it"
        }
      ]
    },
    "concept": [
      "Sentence filter",
      "A sentence filter decides which sentences a writing tool includes in its measurements.",
      "Which sentences count"
    ],
    "project": "Academic Research & Writing",
    "aliases": [
      "Academic writing"
    ],
    "keywords": "writing Run two versions of the checker on the same paragraph and find the cutoff that changed the count. blog-academic-writing-02-sentence-count",
    "snippets": [
      "The writer wants to compare two drafts. Before crediting an edit for the shorter average, run both counters on a single paragraph and inspect the sentences they kept.",
      "The example ends with a short finding immediately before the closing LaTeX command.",
      "The earlier sentence filter kept only sentences of four or more words, silently dropping “Transfer was weak.” Lowering min_words to 1 included all six sentences and shifted both the mean and spread without a single…",
      "The comparison uses the same file, example.tex, and the same command at two revisions of the writing guide.",
      "The first five sentences contain 29 words. That gives 29 ÷ 5 = 5.8. Count “Transfer was weak” and both numbers change. We now have 32 words across six sentences, or about 5.3 words each.",
      "For a comparison between drafts, keep the script version fixed. To investigate a tool change, keep the paragraph fixed. In either case the list of sentence lengths makes the average easier to interpret.",
      "The earlier filter and later splitter both call the cutoff min_words. The counter can now include the finding. The author still has to decide whether the evidence supports it."
    ],
    "topics": [
      "Why a diagnostic moved on its own",
      "Spotting the short ending",
      "Which sentences count",
      "One unchanged paragraph",
      "Five sentences or six",
      "Holding the tool fixed",
      "The setting to inspect"
    ]
  }
}
