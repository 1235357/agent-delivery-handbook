window.bookGraph = {
  "01-two-lifecycles.html": {
    "n": 1,
    "part": "Reading financial reports",
    "title": "Indexing a report once",
    "intro": "You ask a financial assistant how much revenue NVIDIA earned in fiscal 2025. Then you ask about 2024. Both answers sit in the same row of the annual report. How can the assistant reuse that row and still pick the right number each time?",
    "out": [
      "10-production-scalability.html",
      "08-source-bound-startup.html",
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
          "quote": "You ask a financial assistant how much revenue NVIDIA earned in fiscal 2025. Then you ask about 2024. Both answers sit in the same row of the annual report. How can the assistant reuse that row and still pick the right number each time?",
          "label": "reuse that row"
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
    "intro": "A dashboard shows two empty answers. One search found no evidence. The other found a passage and then timed out. A reader needs to know which happened before trying again.",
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
          "quote": "A dashboard shows two empty answers. One search found no evidence. The other found a passage and then timed out. A reader needs to know which happened before trying again.",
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
    "title": "The top hit had the wrong year",
    "intro": "How did first-quarter revenue change from fiscal 2025 to fiscal 2026 for Horizon Photonics and its Compute division? Search turns up an annual note first. Even after we find the right quarter, the row label still matters.",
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
          "quote": "How did first-quarter revenue change from fiscal 2025 to fiscal 2026 for Horizon Photonics and its Compute division? Search turns up an annual note first. Even after we find the right quarter, the row label still matters.",
          "label": "row label"
        }
      ],
      "blog-weflow-02-rbac-ledger.html": [
        {
          "quote": "WeFlow permissions, Chapter 12 shows why the order of filtering matters. The browser demo searches only documents the customer can read. In the Python hybrid search, the keyword query takes up to 40 matches from the shared index and then checks their IDs…",
          "label": "WeFlow permissions, Chapter 12"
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
    "intro": "The search result shows $5,310 and $3,020 under the right year headings. The line above them starts with millions). Where did the rest of that line go?",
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
          "quote": "The search result shows $5,310 and $3,020 under the right year headings. The line above them starts with millions). Where did the rest of that line go?",
          "label": "year headings"
        }
      ],
      "09-structured-data-rag.html": [
        {
          "quote": "Saved character positions let the reader trace those missing words back to the original page. The harder problem is keeping the relationship between a number and its column intact once a visual table is flattened into plain text.",
          "label": "keeping the relationship between a number and its column"
        }
      ]
    },
    "concept": [
      "Parent-child retrieval",
      "A search matches a short passage and follows its link to the larger section that supplies the context.",
      "Restoring the enclosing table"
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
    "intro": "NVIDIA reports two net income figures for periods ending July 28, 2024. The footnote leads to the right page. Does the passage the model saw include the words “three months”?",
    "out": [
      "blog-cs496-02-audit-the-receipt.html",
      "blog-strata-05-context-to-generation.html"
    ],
    "incoming": [
      "06-evaluation-labels-before-scores.html",
      "07-operational-receipts.html",
      "09-structured-data-rag.html",
      "blog-strata-05-context-to-generation.html",
      "blog-cs496-02-audit-the-receipt.html"
    ],
    "context": {
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "NVIDIA reports two net income figures for periods ending July 28, 2024. The footnote leads to the right page. Does the passage the model saw include the words “three months”?",
          "label": "footnote"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "NVIDIA reports two net income figures for periods ending July 28, 2024. The footnote leads to the right page. Does the passage the model saw include the words “three months”?",
          "label": "the passage the model saw"
        }
      ]
    },
    "concept": [
      "Claim verification",
      "A reviewer checks whether the cited passage supports the exact statement and any calculation behind it.",
      "Checking the claim"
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
      "Sources and implementation"
    ]
  },
  "06-evaluation-labels-before-scores.html": {
    "n": 6,
    "part": "Reading financial reports",
    "title": "Where a score hides a mistake",
    "intro": "All 48 search checks passed after reranking. Looking at the individual results raises a narrower question. Would a check that accepts the right filing also catch a number from the wrong column?",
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
          "quote": "All 48 search checks passed after reranking. Looking at the individual results raises a narrower question. Would a check that accepts the right filing also catch a number from the wrong column?",
          "label": "the individual results"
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
          "quote": "The evaluation step of the interactive browser RAG notebook runs those 48 Horizon Photonics cases. ReviewReceipt reverses answer order for blind human voting, and Forge × Zebra tracks per-query ranks (Anyscale RAG Evaluation).",
          "label": "ReviewReceipt"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "The evaluation step of the interactive browser RAG notebook runs those 48 Horizon Photonics cases. ReviewReceipt reverses answer order for blind human voting, and Forge × Zebra tracks per-query ranks (Anyscale RAG Evaluation).",
          "label": "Forge × Zebra"
        }
      ]
    },
    "concept": [
      "Evaluation label",
      "A label states what evidence and outcome a test expects for a particular question.",
      "Defining a correct answer"
    ],
    "topics": [
      "A passing mistake",
      "Defining a correct answer",
      "Cell and passage checks",
      "A missing filing",
      "Locating an error",
      "Comparing search methods",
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
      "Inspecting the example"
    ]
  },
  "07-operational-receipts.html": {
    "n": 7,
    "part": "Reading financial reports",
    "title": "Cancelling a browser request",
    "intro": "You switch to a second report while the first search is running. Two seconds later, the old answer arrives. The browser needs a rule for which request can still update the page.",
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
          "quote": "You switch to a second report while the first search is running. Two seconds later, the old answer arrives. The browser needs a rule for which request can still update the page.",
          "label": "which request can still update the page"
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
          "quote": "Archived run d75 preserves the prompt, token counts, raw output and inspection receipt, confirming normal completion and a valid citation while still leaving column alignment to table inspection.",
          "label": "Archived run d75"
        }
      ]
    },
    "concept": [
      "Document epoch",
      "A counter changes whenever the reader replaces or clears the document so the browser can reject late results.",
      "Recognizing stale results"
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
    "intro": "A revised report lands in yesterday’s folder under yesterday’s filename. The search index still contains the old numbers. How can the reader detect the change before answering?",
    "out": [
      "01-two-lifecycles.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "09-structured-data-rag.html"
    ],
    "context": {
      "01-two-lifecycles.html": [
        {
          "quote": "A revised report lands in yesterday’s folder under yesterday’s filename. The search index still contains the old numbers. How can the reader detect the change before answering?",
          "label": "The search index"
        }
      ]
    },
    "concept": [
      "Source manifest",
      "A manifest records the expected file fingerprints and passage counts for a particular index build.",
      "Files in a build"
    ],
    "topics": [
      "A silent file swap",
      "Checking a saved build",
      "Files in a build",
      "Startup checks in order",
      "One missing path",
      "Both paths empty",
      "Local startup test",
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
    "intro": "How much of Horizon Photonics’ revenue came from Data Center Compute in fiscal 2025? With two divisions in view, the answer looks like 83.69%. Include a third row and it falls to 75.84%. Every sale in this fictional report stays the same.",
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
          "quote": "How much of Horizon Photonics’ revenue came from Data Center Compute in fiscal 2025? With two divisions in view, the answer looks like 83.69%. Include a third row and it falls to 75.84%. Every sale in this fictional report stays the same.",
          "label": "a third row"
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
      "Related filing checks"
    ]
  },
  "10-production-scalability.html": {
    "n": 10,
    "part": "Reading financial reports",
    "title": "The cost of asking twice",
    "intro": "A model server lists its models in 35 milliseconds while short questions time out. The active worker is still reading a prompt of 236,798 tokens. How much of that work can the next question reuse?",
    "out": [
      "blog-strata-02-kv-mtp-262k.html",
      "blog-strata-04-request-admission.html"
    ],
    "incoming": [
      "01-two-lifecycles.html"
    ],
    "context": {
      "blog-strata-02-kv-mtp-262k.html": [
        {
          "quote": "A model server lists its models in 35 milliseconds while short questions time out. The active worker is still reading a prompt of 236,798 tokens. How much of that work can the next question reuse?",
          "label": "a prompt of 236,798 tokens"
        },
        {
          "quote": "See Strata KV memory math for memory sizing and NVIDIA Financial RAG for the filing corpus; these scaling designs draw on Ray Data, vLLM and llama.cpp.",
          "label": "Strata KV memory math"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "In my Heterogeneous Systems trace (Strata request admission, November 2026), that 236,798-token prefill held a partially offloaded slot, leaving /v1/models fast (~35 ms) while queued chats timed out.",
          "label": "Strata request admission"
        }
      ]
    },
    "concept": [
      "Time to first token",
      "This measures how long a reader waits from sending a request until the first piece of the reply arrives.",
      "Measuring the wait"
    ],
    "topics": [
      "A busy model slot",
      "Measuring the wait",
      "Finding the slowest stage",
      "A failed database write",
      "Stages of indexing",
      "Reusing earlier work",
      "Shared opening text",
      "A one-year difference",
      "Estimated waiting times",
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
    "intro": "“What does the starter plan cost?” The public FAQ has the answer, yet in a four-document index three private memos outrank it and the customer sees an empty result.",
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
          "quote": "“What does the starter plan cost?” The public FAQ has the answer, yet in a four-document index three private memos outrank it and the customer sees an empty result.",
          "label": "three private memos outrank it"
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
    "intro": "Imagine a customer who can open a delivery notice from a link. They copy the word “Wednesday” into search. The results are empty. Where did the notice go?",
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
          "quote": "Imagine a customer who can open a delivery notice from a link. They copy the word “Wednesday” into search. The results are empty. Where did the notice go?",
          "label": "results are empty"
        }
      ]
    },
    "concept": [
      "Pre-filtering",
      "Pre-filtering restricts the eligible records before a search limits how many matches it returns.",
      "Applying a result limit"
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
    "intro": "A meeting assistant has permission to read a brief and check the time. Why does its menu also offer Send? A shortcut for small menus skips the permission check.",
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
          "quote": "A meeting assistant has permission to read a brief and check the time. Why does its menu also offer Send? A shortcut for small menus skips the permission check.",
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
    "intro": "Worker A goes silent. Worker B takes over job 42 after 31 seconds. One second later A finishes. What stops its late result from overwriting B’s work?",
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
          "quote": "Worker A goes silent. Worker B takes over job 42 after 31 seconds. One second later A finishes. What stops its late result from overwriting B’s work?",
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
    "intro": "You post a corrected total to the team chat and the request times out. Did the team get the correction? Email poses the same problem when a reply goes missing.",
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
          "quote": "You post a corrected total to the team chat and the request times out. Did the team get the correction? Email poses the same problem when a reply goes missing.",
          "label": "the team chat"
        }
      ],
      "blog-universal-email-mcp.html": [
        {
          "quote": "You post a corrected total to the team chat and the request times out. Did the team get the correction? Email poses the same problem when a reply goes missing.",
          "label": "Email"
        }
      ],
      "blog-weflow-04-production-ops.html": [
        {
          "quote": "…PUBLISHED. If it is empty, the registry records AMBIGUOUS_MANUAL_CHECK. The local test exercises the missing-ID case. Chapter 14 explains how worker leases protect queue ownership upstream.",
          "label": "Chapter 14"
        }
      ]
    },
    "concept": [
      "Delivery reconciliation",
      "A sender compares an intended message with records from the destination to determine what happened after a timeout.",
      "Matching a delivery"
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
    "intro": "An app restarts while saving a weekly update. You fix a typo and save again. The reviewer still sees the typo. How can you tell which version was approved?",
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
          "quote": "An app restarts while saving a weekly update. You fix a typo and save again. The reviewer still sees the typo. How can you tell which version was approved?",
          "label": "which version was approved"
        }
      ],
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "Chapter 15 traces what happens when a send times out after approval, and the WeFlow-Harness brief describes the broader pipeline.",
          "label": "Chapter 15"
        }
      ]
    },
    "concept": [
      "Idempotency key",
      "An idempotency key lets an application recognize a repeated request and return the existing record.",
      "Identity of a draft"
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
    "intro": "“Thursday approved” sounds like good news for Packaging, except the room that supplied that message belongs to another project.",
    "out": [
      "blog-weflow-09-project-hint-and-scope.html",
      "blog-weflow-05-evidence-and-completion.html"
    ],
    "incoming": [
      "blog-weflow-08-qualify-one-record.html",
      "blog-weflow-09-project-hint-and-scope.html"
    ],
    "context": {
      "blog-weflow-09-project-hint-and-scope.html": [
        {
          "quote": "“Thursday approved” sounds like good news for Packaging, except the room that supplied that message belongs to another project.",
          "label": "the room that supplied that message"
        },
        {
          "quote": "…worked multi-room scenarios. You can compare access filters interactively in the Systems Lab RBAC walkthrough, and Chapter 19 explains why a project preference guides ranking without ever granting access.",
          "label": "Chapter 19"
        }
      ],
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "The same evidence rule applies to sales outreach: a qualified lead may have a database record and a queued draft, yet answering “Did we email them?” still requires a confirmed send outcome (Chapter 15).",
          "label": "Chapter 15"
        }
      ]
    },
    "concept": [
      "Room scope",
      "Room scope determines which project records an assistant may use in a reply to a particular group.",
      "Access follows the room"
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
      "Project contributions",
      "Related examples"
    ]
  },
  "blog-weflow-08-qualify-one-record.html": {
    "n": 18,
    "part": "Memory and permissions",
    "title": "An empty score column",
    "intro": "A sales report shows ten blank scores. The model had already written six when its reply cut off. Which companies actually need another review?",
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
          "quote": "A sales report shows ten blank scores. The model had already written six when its reply cut off. Which companies actually need another review?",
          "label": "another review"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "A reply can still disappear after the model receives its source material, and before sharing any screening report in a team conversation, Forge must check who may read it.",
          "label": "after the model receives its source material"
        }
      ],
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "A reply can still disappear after the model receives its source material, and before sharing any screening report in a team conversation, Forge must check who may read it.",
          "label": "a team conversation"
        }
      ]
    },
    "concept": [
      "Selective retry",
      "A selective retry repeats only the requests that still lack a valid result.",
      "Missing scores"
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
    "intro": "A search for “release window” puts Packaging’s Thursday date first. The second result reveals Training’s private plans for Tuesday to someone who can read only the Packaging chat.",
    "out": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "incoming": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "context": {
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "A search for “release window” puts Packaging’s Thursday date first. The second result reveals Training’s private plans for Tuesday to someone who can read only the Packaging chat.",
          "label": "read only the Packaging chat"
        }
      ]
    },
    "concept": [
      "Access filtering",
      "An access filter removes records the reader lacks permission to see before search ranks the remaining matches.",
      "Room permissions"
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
    "intro": "A desktop assistant finds the same window number and the same title after a restart. The window now belongs to a different team. As with two servers sharing a model name, the label alone can mislead.",
    "out": [
      "blog-strata-06-serving-identity.html"
    ],
    "incoming": [
      "blog-weflow-05-evidence-and-completion.html"
    ],
    "context": {
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "A desktop assistant finds the same window number and the same title after a restart. The window now belongs to a different team. As with two servers sharing a model name, the label alone can mislead.",
          "label": "two servers sharing a model name"
        }
      ]
    },
    "concept": [
      "Window identity",
      "Window identity tells a desktop assistant which conversation a window currently displays.",
      "Checking the destination"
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
    "intro": "After a restart, the status light turns green. The browser still cannot open a local file. Two separate checks identify the running bridge version and show whether it accepted the browser’s key.",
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
          "quote": "After a restart, the status light turns green. The browser still cannot open a local file. Two separate checks identify the running bridge version and show whether it accepted the browser’s key.",
          "label": "the running bridge version"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "After a restart, the status light turns green. The browser still cannot open a local file. Two separate checks identify the running bridge version and show whether it accepted the browser’s key.",
          "label": "accepted the browser’s key"
        },
        {
          "quote": "The local regression test pauses the bridge, reads the result and checks that runtime identity still returns 423. A remote client needs a separate end-to-end check. Next, trace a click requested after permissions changed and a key rejected after a restart…",
          "label": "a key rejected after a restart"
        }
      ],
      "blog-ac-02-security-relay.html": [
        {
          "quote": "The local regression test pauses the bridge, reads the result and checks that runtime identity still returns 423. A remote client needs a separate end-to-end check. Next, trace a click requested after permissions changed and a key rejected after a…",
          "label": "a click requested after permissions changed"
        }
      ]
    },
    "concept": [
      "Bridge diagnostics",
      "Bridge diagnostics identify where a request stops on its way from the browser to a tool.",
      "Six separate checks"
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
    "intro": "At nine you allow desktop control. At noon you turn it off. At one, the assistant tries to click using its morning menu. Which component can still stop the click?",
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
          "quote": "At nine you allow desktop control. At noon you turn it off. At one, the assistant tries to click using its morning menu. Which component can still stop the click?",
          "label": "its morning menu"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "Toggle these permissions in Systems Lab. If an authorized call still stalls, the bridge’s two status replies separate pairing errors from pauses; see the Agent Continue brief and 6-layer showcase.",
          "label": "the bridge’s two status replies"
        }
      ]
    },
    "concept": [
      "Per-call authorization",
      "Per-call authorization checks the current permissions each time a client asks a tool to act.",
      "Permission at execution"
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
    "intro": "After a restart, the Windows bridge returns 200 on its health check and 403 on the browser’s status request. The second response says the bridge rejected the browser’s key.",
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
          "quote": "After a restart, the Windows bridge returns 200 on its health check and 403 on the browser’s status request. The second response says the bridge rejected the browser’s key.",
          "label": "the Windows bridge"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "After a restart, the Windows bridge returns 200 on its health check and 403 on the browser’s status request. The second response says the bridge rejected the browser’s key.",
          "label": "health check"
        }
      ],
      "blog-ac-04-rollback-evidence.html": [
        {
          "quote": "…bridge stays distinct from checking the remote relay. When the failure follows a software update rather than a reboot, two small pointer files decide which version boots next. See also the Agent Continue brief and 6-layer showcase.",
          "label": "two small pointer files decide which version boots"
        }
      ]
    },
    "concept": [
      "Browser pairing",
      "Pairing gives the browser a key that the local bridge checks before trusting its requests.",
      "Reading a refusal"
    ],
    "topics": [
      "The rejected key",
      "Reading a refusal",
      "Matching each symptom",
      "One failed tool",
      "Results in both places",
      "Local timing limits"
    ]
  },
  "blog-ac-04-rollback-evidence.html": {
    "n": 24,
    "part": "Browser and email agents",
    "title": "The version that boots tomorrow",
    "intro": "An installer restores yesterday’s working build after an update fails. A week later, clicking Rollback brings up that same build. Two saved paths explain what boots next.",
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
          "quote": "An installer restores yesterday’s working build after an update fails. A week later, clicking Rollback brings up that same build. Two saved paths explain what boots next.",
          "label": "what boots next"
        }
      ]
    },
    "concept": [
      "Rollback target",
      "A rollback target is the saved release the launcher should restore if the operator requests a rollback.",
      "Saving both references"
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
    "intro": "The connection drops while a supplier reply is on its way. The draft remains and Sent looks empty. As with a chat message that times out, a second attempt could deliver a duplicate.",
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
          "quote": "The connection drops while a supplier reply is on its way. The draft remains and Sent looks empty. As with a chat message that times out, a second attempt could deliver a duplicate.",
          "label": "a chat message that times out"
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
    "intro": "You approve “Rehearsal at noon.” A teammate changes “noon” to “one” in the same saved draft. Should the earlier approval still let the assistant send it?",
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
          "quote": "You approve “Rehearsal at noon.” A teammate changes “noon” to “one” in the same saved draft. Should the earlier approval still let the assistant send it?",
          "label": "the same saved draft"
        }
      ]
    },
    "concept": [
      "Single-use approval",
      "A single-use approval lets one worker claim permission to send one reviewed version of a draft.",
      "One approval per version"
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
    "intro": "Two email previews accept sign-in and disable sending. In one, saving a draft would still change a real mailbox. The difference lies in which database the preview opens.",
    "out": [
      "blog-weflow-06-durable-draft.html"
    ],
    "incoming": [
      "blog-universal-email-mcp.html"
    ],
    "context": {
      "blog-weflow-06-durable-draft.html": [
        {
          "quote": "Two email previews accept sign-in and disable sending. In one, saving a draft would still change a real mailbox. The difference lies in which database the preview opens.",
          "label": "saving a draft"
        }
      ]
    },
    "concept": [
      "Preview isolation",
      "Preview isolation keeps test writes in a separate database so they cannot alter live records.",
      "The storage connection"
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
    "intro": "A 163.3 GB model file cannot fit on a graphics card with 24 GiB of memory. The machine also needs space for a growing conversation. Where does each part go?",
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
          "quote": "A 163.3 GB model file cannot fit on a graphics card with 24 GiB of memory. The machine also needs space for a growing conversation. Where does each part go?",
          "label": "a growing conversation"
        },
        {
          "quote": "Stepping up by 16 slots shows how sharp the GPU wall really is: 240 slots consume 24,548 MiB with just 16 MiB to spare, so slot 241 already overshoots the card by 46 MiB. That ceiling drops even lower whenever longer conversations claim more cache.",
          "label": "longer conversations claim more cache"
        }
      ]
    },
    "concept": [
      "GPU memory budget",
      "A GPU memory budget counts everything the graphics card must hold at the same time.",
      "Two memory budgets"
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
      "The last spare slot"
    ]
  },
  "blog-strata-02-kv-mtp-262k.html": {
    "n": 29,
    "part": "Running models locally",
    "title": "The cost of a longer conversation",
    "intro": "You paste a long server log into chat. Asking for the line number takes almost as long as the first search. Whether the server can reuse its earlier work depends partly on memory left after loading the model.",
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
          "quote": "You paste a long server log into chat. Asking for the line number takes almost as long as the first search. Whether the server can reuse its earlier work depends partly on memory left after loading the model.",
          "label": "memory left after loading the model"
        },
        {
          "quote": "To check a 262K limit on a running machine, record how much cache the worker allocated and how long a full turn took. Pair those measurements with weight placement and worker routing.",
          "label": "weight placement"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "To check a 262K limit on a running machine, record how much cache the worker allocated and how long a full turn took. Pair those measurements with weight placement and worker routing.",
          "label": "worker routing"
        }
      ]
    },
    "concept": [
      "Prefix reuse",
      "Prefix reuse lets a server use saved work for the unchanged beginning of a new request.",
      "Reusing the opening tokens"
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
    "intro": "local-default streams at 55 tokens a second, yet the next question waits half a minute for its first word. Before comparing speeds, check which model answered each request.",
    "out": [
      "blog-strata-06-serving-identity.html",
      "blog-strata-01-moe-offload.html",
      "blog-strata-02-kv-mtp-262k.html",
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
          "quote": "local-default streams at 55 tokens a second, yet the next question waits half a minute for its first word. Before comparing speeds, check which model answered each request.",
          "label": "which model answered"
        }
      ],
      "blog-strata-01-moe-offload.html": [
        {
          "quote": "Related chapters cover weight placement, long-prompt memory, and single-slot queues; see Heterogeneous Systems and Qwen Tool-Call Controller.",
          "label": "weight placement"
        }
      ],
      "blog-strata-02-kv-mtp-262k.html": [
        {
          "quote": "Related chapters cover weight placement, long-prompt memory, and single-slot queues; see Heterogeneous Systems and Qwen Tool-Call Controller.",
          "label": "long-prompt memory"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Related chapters cover weight placement, long-prompt memory, and single-slot queues; see Heterogeneous Systems and Qwen Tool-Call Controller.",
          "label": "single-slot queues"
        }
      ]
    },
    "concept": [
      "Queue delay",
      "Queue delay is the time between a request arriving and a worker starting to process it.",
      "Three parts of latency"
    ],
    "topics": [
      "Identifying the worker",
      "Two separate projects",
      "Three parts of latency",
      "Thirty seconds in line",
      "The cost of switching",
      "A second machine",
      "An idle worker",
      "Four release checks",
      "A column of prices",
      "Stored results",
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
    "intro": "The model list loads in 35 milliseconds. A short chat times out. The logs show when the question arrived and when the client gave up. When did a worker start reading it?",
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
          "quote": "The model list loads in 35 milliseconds. A short chat times out. The logs show when the question arrived and when the client gave up. When did a worker start reading it?",
          "label": "times out"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "…worked on Strata’s admission checks and standby routing, pairing a short chat probe with remaining-headroom checks. A request ID identifies the answering worker; the systems brief maps the standby, and next we check which passages reached the prompt.",
          "label": "request ID identifies the answering worker"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "…remaining-headroom checks. A request ID identifies the answering worker; the systems brief maps the standby, and next we check which passages reached the prompt.",
          "label": "which passages reached the prompt"
        }
      ]
    },
    "concept": [
      "Admission time",
      "Admission time is the moment a worker takes a waiting request into an execution slot.",
      "Waiting for a slot"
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
    "intro": "A customer asks about the 2025 warranty. The assistant says “12 months” and cites last year’s policy. Did search choose the wrong passage, or did the model ignore the right one?",
    "out": [
      "05-generation-is-not-verification.html",
      "qwen-serving-cutover.html",
      "blog-strata-04-request-admission.html",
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
          "quote": "A customer asks about the 2025 warranty. The assistant says “12 months” and cites last year’s policy. Did search choose the wrong passage, or did the model ignore the right one?",
          "label": "cites last year’s policy"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "Request logs then tie those selected passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); tying that engine snapshot to a specific customer reply depends on per-request logs.",
          "label": "the answering worker"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Request logs then tie those selected passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); tying that engine snapshot to a specific customer reply depends on per-request logs.",
          "label": "slot wait"
        }
      ],
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "Request logs then tie those selected passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); tying that engine snapshot to a specific customer reply depends on per-request logs.",
          "label": "engine snapshot"
        }
      ]
    },
    "concept": [
      "Passage selection",
      "Passage selection determines which search results the assistant includes in the prompt the model reads.",
      "Search and selection"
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
    "intro": "Two reports agree on 270 tokens. One credits the standby model with 200. The other credits it with all 270. Only the record of each reply shows where the work ran.",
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
          "quote": "Two reports agree on 270 tokens. One credits the standby model with 200. The other credits it with all 270. Only the record of each reply shows where the work ran.",
          "label": "the standby model"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "Two reports agree on 270 tokens. One credits the standby model with 200. The other credits it with all 270. Only the record of each reply shows where the work ran.",
          "label": "the record of each reply"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Local compute accounts for all 270 confirmed tokens, though the primary server may have kept working after timeout; check which slots are free before scheduling more work.",
          "label": "which slots are free"
        }
      ]
    },
    "concept": [
      "Usage attribution",
      "Usage attribution assigns a reported token count to the server that returned it for a particular attempt.",
      "Credit for a reply"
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
    "intro": "The scanner asks where to send a file. The manual describes the same field as the source. Before proposing a correction, a writer needs to match the manual to the software and trace the file’s journey.",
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
          "quote": "The scanner asks where to send a file. The manual describes the same field as the source. Before proposing a correction, a writer needs to match the manual to the software and trace the file’s journey.",
          "label": "match the manual to the software"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "…writing checks. A flag tells a writer where to look. Only the writer can decide whether to change the guide. In my individual CS 496 project, I explored when a support assistant should ask for the device version before proposing a fix.",
          "label": "individual CS 496 project"
        }
      ]
    },
    "concept": [
      "Version-specific evidence",
      "Version-specific evidence ties a reported problem to the exact edition in which someone can check it.",
      "Matching the edition"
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
    "intro": "Imagine a shipping label marked AB12. The operator can see those four characters in a photo. Can the scanner put them into an order form? A developer’s forum post names the manual they read. We still need the software version on the scanner.",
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
          "quote": "Imagine a shipping label marked AB12. The operator can see those four characters in a photo. Can the scanner put them into an order form? A developer’s forum post names the manual they read. We still need the software version on the scanner.",
          "label": "the software version on the scanner"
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
    "intro": "After a search update, a guide to reading NFC tags moves into first place. A reboot guide slips to second. The score stays at two correct first results out of three.",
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
          "quote": "After a search update, a guide to reading NFC tags moves into first place. A reboot guide slips to second. The score stays at two correct first results out of three.",
          "label": "The score stays at two correct first results out of three"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "…when search ranks the right FAQ first, a human still verifies the final reply because a top hit can still belong to the wrong manual or a passage that stops short of supporting the fix.",
          "label": "the wrong manual"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "…the right FAQ first, a human still verifies the final reply because a top hit can still belong to the wrong manual or a passage that stops short of supporting the fix.",
          "label": "a passage that stops short of supporting the fix"
        }
      ]
    },
    "concept": [
      "Mean reciprocal rank",
      "Across questions, this score averages one divided by the first correct answer’s rank, with zero for a miss.",
      "Credit by position"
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
    "intro": "In our Forge × Zebra review, a missing version left a support question open. I built a separate prototype for CS 496. One test sets a minimum version of 15.0.90. What should the assistant do when a caller reports only “15.0”?",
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
          "quote": "In our Forge × Zebra review, a missing version left a support question open. I built a separate prototype for CS 496. One test sets a minimum version of 15.0.90. What should the assistant do when a caller reports only “15.0”?",
          "label": "Forge × Zebra review"
        },
        {
          "quote": "I built this prototype individually for Northwestern’s CS 496, separate from our team’s Forge × Zebra practicum.",
          "label": "Forge × Zebra practicum"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "In the shipping label example, neither manual tells us when Zebra first supported text recognition. Here, 15.0.90 is a sample value for testing the assistant’s decision.",
          "label": "shipping label example"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "The local tests cover rule selection, all three decisions and interrupted saves. To find out whether the advice works on a customer’s device, someone still has to try it there. Even when every file matches, a reply can recommend the wrong connection.",
          "label": "every file matches, a reply can recommend the wrong connection"
        }
      ]
    },
    "concept": [
      "Fail-closed check",
      "A fail-closed check stops a proposed action when a required condition fails or cannot be verified.",
      "When drafting stops"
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
    "intro": "A draft tells a technician to recover a scanner over Bluetooth. The source file passes the integrity checks. Reading the cited step reveals a USB cable.",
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
          "quote": "A draft tells a technician to recover a scanner over Bluetooth. The source file passes the integrity checks. Reading the cited step reveals a USB cable.",
          "label": "the cited step"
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
    "intro": "You click Export twice and receive two reports. One automated reviewer flags the race between requests. When the review summary arrives, the only warning has disappeared.",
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
          "quote": "You click Export twice and receive two reports. One automated reviewer flags the race between requests. When the review summary arrives, the only warning has disappeared.",
          "label": "the race between requests"
        }
      ],
      "blog-debate-engine-02-quorum-and-partial-review.html": [
        {
          "quote": "You click Export twice and receive two reports. One automated reviewer flags the race between requests. When the review summary arrives, the only warning has disappeared.",
          "label": "the only warning"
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
    "intro": "A nurse’s shift runs from Tuesday at 10 p.m. to Wednesday at 6 a.m. Two automated reviewers respond. The specialist assigned to check the hours after midnight times out. Can the team rely on the review?",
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
          "quote": "A nurse’s shift runs from Tuesday at 10 p.m. to Wednesday at 6 a.m. Two automated reviewers respond. The specialist assigned to check the hours after midnight times out. Can the team rely on the review?",
          "label": "automated reviewers"
        },
        {
          "quote": "A comment that survives review can still disappear on its way to a GitHub alert.",
          "label": "disappear on its way to a GitHub alert"
        }
      ],
      "blog-weflow-08-qualify-one-record.html": [
        {
          "quote": "A nurse’s shift runs from Tuesday at 10 p.m. to Wednesday at 6 a.m. Two automated reviewers respond. The specialist assigned to check the hours after midnight times out. Can the team rely on the review?",
          "label": "check the hours after midnight"
        }
      ]
    },
    "concept": [
      "Quorum",
      "A quorum is the minimum number of qualifying responses a process needs to continue.",
      "Counting qualifying calls"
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
      "Readable comments",
      "Keep one suggestion in view",
      "One more handoff"
    ]
  },
  "blog-reviewreceipt-blind.html": {
    "n": 41,
    "part": "Support and review",
    "title": "The same answers in reverse order",
    "intro": "One reviewer picks B and another picks A. Both chose the January internship summary. To interpret their votes, we need the order each reviewer saw.",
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
          "quote": "One reviewer picks B and another picks A. Both chose the January internship summary. To interpret their votes, we need the order each reviewer saw.",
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
    "intro": "Two reviewers have to choose between installing an update and keeping the current version. Looking at what each person clicked reveals agreement. Did either draft win?",
    "out": [
      "blog-reviewreceipt-blind.html"
    ],
    "incoming": [
      "blog-reviewreceipt-blind.html"
    ],
    "context": {
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "Two reviewers have to choose between installing an update and keeping the current version. Looking at what each person clicked reveals agreement. Did either draft win?",
          "label": "what each person clicked"
        },
        {
          "quote": "To prevent column bias, reviewers see the same two drafts in opposite orders, putting Update under A for the first reviewer and under B for the second.",
          "label": "the same two drafts in opposite orders"
        }
      ]
    },
    "concept": [
      "Abstention",
      "An abstention records that a reviewer declined to choose either draft.",
      "Matching abstentions"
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
    "intro": "You’re following a salmon recipe. The video assistant lists the next steps and offers to show you how. You press play. It opens the wrong recording. How can we tell whether the assistant found the right moment in the right video?",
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
          "quote": "You’re following a salmon recipe. The video assistant lists the next steps and offers to show you how. You press play. It opens the wrong recording. How can we tell whether the assistant found the right moment in the right video?",
          "label": "right moment"
        },
        {
          "quote": "At IoU 0.5 on the 16-bin grid, CM led MAP by 2.40 percentage points (29.33% versus 26.93%), yet rescoring those same three-action NIV predictions against original timestamps put CM 3.10 points behind (16.32% versus 19.42%).",
          "label": "original timestamps"
        }
      ],
      "blog-osef-02-benchmark-audit.html": [
        {
          "quote": "We also left GUIDE out of the rankings because training contained 72.3% of its validation question-and-plan pairs (see the source breakdown and §3).",
          "label": "source breakdown"
        }
      ]
    },
    "concept": [
      "Joint success",
      "The recording, time window and ordered steps must all meet the scoring rules for a single reference.",
      "Three conditions for credit"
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
      "Rounded and exact times",
      "Recognition and search",
      "Warehouse and kitchen footage",
      "Interpreting the results"
    ]
  },
  "blog-osef-02-benchmark-audit.html": {
    "n": 44,
    "part": "Video, data and writing",
    "title": "Recounting the videos",
    "intro": "A five-step tutorial can show three different sequences of three steps. Play steps 1–3, then 2–4, then 3–5. That gives us three chances to check a planner, provided someone has marked where each step happens.",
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
          "quote": "A five-step tutorial can show three different sequences of three steps. Play steps 1–3, then 2–4, then 3–5. That gives us three chances to check a planner, provided someone has marked where each step happens.",
          "label": "where each step happens"
        },
        {
          "quote": "…ranked planners only on NIV, COIN, and CrossTask while keeping the remaining sources as failure diagnostics (see the planner comparison and OSEF brief). Even on identical predictions, changing how the scorer rounds timestamps can still reverse the winner.",
          "label": "planner comparison"
        }
      ],
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "…remaining sources as failure diagnostics (see the planner comparison and OSEF brief). Even on identical predictions, changing how the scorer rounds timestamps can still reverse the winner.",
          "label": "changing how the scorer rounds timestamps"
        }
      ]
    },
    "concept": [
      "Validation set",
      "A validation set is the selected group of examples used to compare how well different models perform.",
      "The scoring denominator"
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
    "intro": "Imagine two editors marking the same step in a tutorial. One saves a short clip. The other starts later and keeps more footage. Which cut comes closer to the action? The answer depends on how we mark the action itself.",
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
          "quote": "Imagine two editors marking the same step in a tutorial. One saves a short clip. The other starts later and keeps more footage. Which cut comes closer to the action? The answer depends on how we mark the action itself.",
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
    "intro": "All 322 saved answers lined up with their questions. Sixteen questions referred to one photograph the model had seen during training. Which results tell us how it handled new images?",
    "out": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "incoming": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "context": {
      "blog-llava-gi-02-question-through-inference.html": [
        {
          "quote": "All 322 saved answers lined up with their questions. Sixteen questions referred to one photograph the model had seen during training. Which results tell us how it handled new images?",
          "label": "one photograph"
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
    "title": "The question that reached the model",
    "intro": "“What color?” and “What shape?” appear beside the same blue circle in a spreadsheet. To see whether the model received either question, follow one row into the process that runs the model.",
    "out": [
      "blog-llava-gi.html"
    ],
    "incoming": [
      "blog-llava-gi.html"
    ],
    "context": {
      "blog-llava-gi.html": [
        {
          "quote": "“What color?” and “What shape?” appear beside the same blue circle in a spreadsheet. To see whether the model received either question, follow one row into the process that runs the model.",
          "label": "the same blue circle"
        },
        {
          "quote": "Static code review traces the intended call path, while the saved repository artifacts let me audit whether a training image appeared in validation directly.",
          "label": "whether a training image appeared in validation"
        }
      ]
    },
    "concept": [
      "Standard input",
      "Standard input is the stream a program reads when it expects text from a keyboard or another process.",
      "Following the input stream"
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
    "intro": "An earnings announcement arrives at 5:30 p.m. in New York. Matching news and prices by date alone lets a stock backtest use that news to make a decision at 4 p.m.",
    "out": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "incoming": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "context": {
      "blog-newspulse-02-keep-the-run-together.html": [
        {
          "quote": "An earnings announcement arrives at 5:30 p.m. in New York. Matching news and prices by date alone lets a stock backtest use that news to make a decision at 4 p.m.",
          "label": "a stock backtest"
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
    "intro": "An analyst scores 90 days of Apple news, then switches to 30 days before loading prices. The edit changes which stories belong in the backtest. What should the dashboard keep?",
    "out": [
      "blog-newspulse-cs310.html"
    ],
    "incoming": [
      "blog-newspulse-cs310.html"
    ],
    "context": {
      "blog-newspulse-cs310.html": [
        {
          "quote": "An analyst scores 90 days of Apple news, then switches to 30 days before loading prices. The edit changes which stories belong in the backtest. What should the dashboard keep?",
          "label": "which stories belong in the backtest"
        },
        {
          "quote": "To close that gap, each response should carry its data revision. Matching request parameters only keep a run coherent when the underlying records stay frozen across all three calls (the project brief maps where each handler runs).",
          "label": "all three calls"
        }
      ]
    },
    "concept": [
      "Data revision",
      "A data revision identifies the version of the records a calculation used.",
      "Matching data revisions"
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
    "intro": "Deleting “novel” clears every warning on a paper title. Like a sentence counter, the script can measure a change in wording. What does the shorter title actually promise?",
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
          "quote": "Deleting “novel” clears every warning on a paper title. Like a sentence counter, the script can measure a change in wording. What does the shorter title actually promise?",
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
    "intro": "The same paragraph averages 5.8 words per sentence in one writing checker and 5.3 in the next. One version skips the closing sentence, “Transfer was weak.”",
    "out": [
      "blog-academic-writing-skill.html"
    ],
    "incoming": [
      "blog-academic-writing-skill.html"
    ],
    "context": {
      "blog-academic-writing-skill.html": [
        {
          "quote": "The same paragraph averages 5.8 words per sentence in one writing checker and 5.3 in the next. One version skips the closing sentence, “Transfer was weak.”",
          "label": "writing checker"
        },
        {
          "quote": "Both the earlier sentence filter and the later splitter name that cutoff min_words. Counting “Transfer was weak” fixes the measurement, while leaving the author to check whether the evidence supports that finding.",
          "label": "whether the evidence supports that finding"
        }
      ]
    },
    "concept": [
      "Sentence filter",
      "A sentence filter decides which sentences a writing tool includes in its measurements.",
      "Which sentences count"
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
