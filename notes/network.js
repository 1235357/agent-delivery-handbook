window.bookGraph = {
  "01-two-lifecycles.html": {
    "n": 1,
    "part": "Reading financial reports",
    "title": "Indexing a report once",
    "intro": "I indexed NVIDIA’s annual report once so I could reuse the same passages when readers asked about different years. When a revised report arrives, I rebuild the index so each citation leads back to the copy I searched.",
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
          "quote": "I indexed NVIDIA’s annual report once so I could reuse the same passages when readers asked about different years. When a revised report arrives, I rebuild the index so each citation leads back to the copy I searched.",
          "label": "reuse the same passages"
        },
        {
          "quote": "Ray & SQL RAG · Ray Data + typed SQL · Prefix routing + deterministic math · Ch. 09 · Ch. 10",
          "label": "Ch. 10"
        }
      ],
      "08-source-bound-startup.html": [
        {
          "quote": "I indexed NVIDIA’s annual report once so I could reuse the same passages when readers asked about different years. When a revised report arrives, I rebuild the index so each citation leads back to the copy I searched.",
          "label": "revised report"
        }
      ],
      "07-operational-receipts.html": [
        {
          "quote": "The main thread handles clicks and drawing while workers parse and search the PDF. Chapter 07 explains how the browser handles a change of document.",
          "label": "Chapter 07"
        },
        {
          "quote": "Figure 6 · In this design, the main thread passes data between the PDF parser and the worker that prepares the search index. Open full-size → · Editable JSON · Worker contracts →.",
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
          "quote": "Ray & SQL RAG · Ray Data + typed SQL · Prefix routing + deterministic math · Ch. 09 · Ch. 10",
          "label": "Ch. 09"
        }
      ]
    },
    "concept": [
      "Index snapshot",
      "A saved version of searchable passages and the information needed to trace them to their source.",
      "A reusable snapshot"
    ]
  },
  "02-contracts-before-services.html": {
    "n": 2,
    "part": "Reading financial reports",
    "title": "A refusal and a timeout",
    "intro": "Imagine a dashboard that shows a blank answer twice. One search found no support. The other call timed out. A reader also needs to know when the blank means a request still waiting in the queue.",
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
          "quote": "Imagine a dashboard that shows a blank answer twice. One search found no support. The other call timed out. A reader also needs to know when the blank means a request still waiting in the queue.",
          "label": "a request still waiting"
        }
      ],
      "07-operational-receipts.html": [
        {
          "quote": "Opening PDF B while a search on PDF A is still running increments documentEpoch, so when A’s late reply arrives with the old counter, the browser discards it and keeps B’s citations intact (Chapter 07).",
          "label": "Chapter 07"
        }
      ]
    },
    "concept": [
      "Response contract",
      "The response contract specifies which status and fields a caller receives for each outcome.",
      "Reading response fields"
    ]
  },
  "03-ranking-is-not-confidence.html": {
    "n": 3,
    "part": "Reading financial reports",
    "title": "The top hit had the wrong year",
    "intro": "I asked for first-quarter revenue. The top result described an annual sales limit. Even after I found the right quarter, I still needed one column heading to tell a division’s sales from the company total.",
    "out": [
      "04-preserve-evidence-before-embedding.html",
      "blog-weflow-02-rbac-ledger.html",
      "07-operational-receipts.html"
    ],
    "incoming": [
      "04-preserve-evidence-before-embedding.html"
    ],
    "context": {
      "04-preserve-evidence-before-embedding.html": [
        {
          "quote": "I asked for first-quarter revenue. The top result described an annual sales limit. Even after I found the right quarter, I still needed one column heading to tell a division’s sales from the company total.",
          "label": "one column heading"
        }
      ],
      "blog-weflow-02-rbac-ledger.html": [
        {
          "quote": "For local PDFs, WebGPU and the Browser Inspector show a dot product between 384-dimensional MiniLM vectors. WeFlow-Harness Ch. 02 and NVIDIA Financial RAG restrict eligible sources before ranking.",
          "label": "WeFlow-Harness Ch. 02"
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
    ]
  },
  "04-preserve-evidence-before-embedding.html": {
    "n": 4,
    "part": "Reading financial reports",
    "title": "Keeping the column heading",
    "intro": "The net income row still showed $5,310 and $3,020. I could see both year headings, but the line that told me the amounts were in millions had been cut in two.",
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
          "quote": "The net income row still showed $5,310 and $3,020. I could see both year headings, but the line that told me the amounts were in millions had been cut in two.",
          "label": "both year headings"
        }
      ],
      "09-structured-data-rag.html": [
        {
          "quote": "Saved positions recover the missing words. The harder problem is keeping the relationship between a number and its column after converting a table to text.",
          "label": "keeping the relationship between a number and its column"
        }
      ]
    },
    "concept": [
      "Parent-child retrieval",
      "A search matches a short passage and follows its link to the larger section that supplies the context.",
      "Restoring the enclosing table"
    ]
  },
  "05-generation-is-not-verification.html": {
    "n": 5,
    "part": "Reading financial reports",
    "title": "When the citation changes the answer",
    "intro": "The footnote took me to page 4 of NVIDIA’s quarterly report. Two columns ended on July 28, 2024. I checked the passage the model saw for the words “three months” beside the amount.",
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
          "quote": "The footnote took me to page 4 of NVIDIA’s quarterly report. Two columns ended on July 28, 2024. I checked the passage the model saw for the words “three months” beside the amount.",
          "label": "footnote"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "The footnote took me to page 4 of NVIDIA’s quarterly report. Two columns ended on July 28, 2024. I checked the passage the model saw for the words “three months” beside the amount.",
          "label": "the passage the model saw"
        }
      ]
    },
    "concept": [
      "Claim verification",
      "A reviewer checks whether the cited passage supports the exact statement and any calculation behind it.",
      "Checking the claim"
    ]
  },
  "06-evaluation-labels-before-scores.html": {
    "n": 6,
    "part": "Reading financial reports",
    "title": "Where a score hides a mistake",
    "intro": "After reranking, all 48 examples passed. I looked at the individual results to see what counted as a pass. A search could find the right filing while the test left the quoted column unchecked.",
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
          "quote": "After reranking, all 48 examples passed. I looked at the individual results to see what counted as a pass. A search could find the right filing while the test left the quoted column unchecked.",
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
          "quote": "…[8] runs those 48 Horizon Photonics cases, averaging table matching with appropriate refusal when evidence is absent. ReviewReceipt reverses answer order for paired human judgments, and Forge × Zebra tracks individual rankings. Metric definitions follow…",
          "label": "ReviewReceipt"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "…with appropriate refusal when evidence is absent. ReviewReceipt reverses answer order for paired human judgments, and Forge × Zebra tracks individual rankings. Metric definitions follow Anyscale RAG Evaluation.",
          "label": "Forge × Zebra"
        }
      ]
    },
    "concept": [
      "Evaluation label",
      "A label states what evidence and outcome a test expects for a particular question.",
      "Defining a correct answer"
    ]
  },
  "07-operational-receipts.html": {
    "n": 7,
    "part": "Reading financial reports",
    "title": "Cancelling a browser request",
    "intro": "I opened a second PDF before the first search finished. When the old result arrived, the browser had to decide which worker still had permission to update the screen.",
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
          "quote": "I opened a second PDF before the first search finished. When the old result arrived, the browser had to decide which worker still had permission to update the screen.",
          "label": "which worker still had permission"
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
    ]
  },
  "08-source-bound-startup.html": {
    "n": 8,
    "part": "Reading financial reports",
    "title": "A familiar filename, a different report",
    "intro": "Suppose a new quarterly report replaces yesterday’s PDF under the same filename. The index still points to yesterday’s pages. I want the service to catch the change before anyone follows a citation.",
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
          "quote": "Suppose a new quarterly report replaces yesterday’s PDF under the same filename. The index still points to yesterday’s pages. I want the service to catch the change before anyone follows a citation.",
          "label": "The index"
        }
      ]
    },
    "concept": [
      "Source manifest",
      "A manifest records the expected file fingerprints and passage counts for a particular index build.",
      "Files in a build"
    ]
  },
  "09-structured-data-rag.html": {
    "n": 9,
    "part": "Reading financial reports",
    "title": "Arithmetic on the wrong rows",
    "intro": "Two rows put Data Center Compute’s share of revenue at 83.69%. When I checked the original table, I found a third row. Including it brought the share down to 75.84%.",
    "out": [
      "05-generation-is-not-verification.html",
      "08-source-bound-startup.html"
    ],
    "incoming": [
      "01-two-lifecycles.html",
      "04-preserve-evidence-before-embedding.html"
    ],
    "context": {
      "05-generation-is-not-verification.html": [
        {
          "quote": "Two rows put Data Center Compute’s share of revenue at 83.69%. When I checked the original table, I found a third row. Including it brought the share down to 75.84%.",
          "label": "checked the original table"
        }
      ],
      "08-source-bound-startup.html": [
        {
          "quote": "For SEC filings, NVIDIA Financial RAG verifies declared periods at startup (Chapter 08), and the Browser Inspector separates direct cell lookup from drafting an answer (Anyscale Structured Data).",
          "label": "Chapter 08"
        }
      ]
    },
    "concept": [
      "Denominator",
      "The denominator is the number you divide by. Here it’s the company’s total revenue.",
      "Choosing the denominator"
    ]
  },
  "10-production-scalability.html": {
    "n": 10,
    "part": "Reading financial reports",
    "title": "The cost of asking twice",
    "intro": "The model list loaded in about 35 milliseconds. A short chat request timed out on the same server. One slot was busy reading a prompt of 236,798 tokens before it could write a reply.",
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
          "quote": "The model list loaded in about 35 milliseconds. A short chat request timed out on the same server. One slot was busy reading a prompt of 236,798 tokens before it could write a reply.",
          "label": "a prompt of 236,798 tokens"
        },
        {
          "quote": "See Strata KV memory math for memory sizing and NVIDIA Financial RAG for the filing corpus; these scaling designs draw on Ray Data, vLLM and llama.cpp.",
          "label": "Strata KV memory math"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "In the single-node Heterogeneous Systems trace (Strata request admission, November 2026), that 236,798-token prefill occupied a partially offloaded execution slot, allowing /v1/models to answer in about 35 ms while queued chats timed out.",
          "label": "Strata request admission"
        }
      ]
    },
    "concept": [
      "Time to first token",
      "This measures how long a reader waits from sending a request until the first piece of the reply arrives.",
      "Measuring the wait"
    ]
  },
  "blog-weflow-harness.html": {
    "n": 11,
    "part": "Memory and permissions",
    "title": "A missing public answer",
    "intro": "“What does the starter plan cost?” In my test, the welcome bot had a public page with the price. It returned nothing because three private memos outranked the public FAQ.",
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
          "quote": "“What does the starter plan cost?” In my test, the welcome bot had a public page with the price. It returned nothing because three private memos outranked the public FAQ.",
          "label": "three private memos outranked the public FAQ"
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
    ]
  },
  "blog-weflow-02-rbac-ledger.html": {
    "n": 12,
    "part": "Memory and permissions",
    "title": "Permissions before ranking",
    "intro": "A customer could find the public help page by typing “retention policy.” With hybrid search, forty internal notes could crowd that page out of the keyword results.",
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
          "quote": "A customer could find the public help page by typing “retention policy.” With hybrid search, forty internal notes could crowd that page out of the keyword results.",
          "label": "the public help page"
        }
      ]
    },
    "concept": [
      "Pre-filtering",
      "Pre-filtering restricts the eligible records before a search limits how many matches it returns.",
      "Applying a result limit"
    ]
  },
  "blog-weflow-03-mcp-pruner-ast.html": {
    "n": 13,
    "part": "Memory and permissions",
    "title": "The tools an assistant can see",
    "intro": "A meeting reviewer needs to see the time and read a brief. A shortcut for short menus could also show “Send” if it ran before the permission check.",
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
          "quote": "A meeting reviewer needs to see the time and read a brief. A shortcut for short menus could also show “Send” if it ran before the permission check.",
          "label": "the permission check"
        },
        {
          "quote": "Hiding a tool is only the first check: a client can still request an unlisted tool by name, so the host must verify permission again at execution (Agent Continue).",
          "label": "Agent Continue"
        }
      ]
    },
    "concept": [
      "Tool allowlist",
      "An allowlist names the tools a session has permission to use.",
      "Filtering the menu"
    ]
  },
  "blog-weflow-04-production-ops.html": {
    "n": 14,
    "part": "Memory and permissions",
    "title": "Two workers, one job",
    "intro": "Worker A went quiet for 32 seconds. By the time it sent a result for job 42, worker B had taken over. Accepting A’s reply could overwrite its replacement’s work.",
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
          "quote": "Worker A went quiet for 32 seconds. By the time it sent a result for job 42, worker B had taken over. Accepting A’s reply could overwrite its replacement’s work.",
          "label": "overwrite its replacement’s work"
        }
      ],
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "A lease token guards only queue state; it cannot recall an email already sent (Chapter 15).",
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
    ]
  },
  "blog-weflow-05-evidence-and-completion.html": {
    "n": 15,
    "part": "Memory and permissions",
    "title": "The missing delivery confirmation",
    "intro": "The screen said “Request timed out” after I sent a correction to the daily report. Before sending it again, I’d check the team’s chat room for a copy. An email draft can raise the same question after a lost reply.",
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
          "quote": "The screen said “Request timed out” after I sent a correction to the daily report. Before sending it again, I’d check the team’s chat room for a copy. An email draft can raise the same question after a lost reply.",
          "label": "the team’s chat room"
        }
      ],
      "blog-universal-email-mcp.html": [
        {
          "quote": "The screen said “Request timed out” after I sent a correction to the daily report. Before sending it again, I’d check the team’s chat room for a copy. An email draft can raise the same question after a lost reply.",
          "label": "An email draft"
        }
      ],
      "blog-weflow-04-production-ops.html": [
        {
          "quote": "The original WeFlow contributors built the distribution registry (6a967e3), where reconcile_ambiguous_timeout() records PUBLISHED or flags review. I added local timeout tests for the SQLite transitions; Chapter 14 covers worker ownership.",
          "label": "Chapter 14"
        }
      ]
    },
    "concept": [
      "Delivery reconciliation",
      "A sender compares an intended message with records from the destination to determine what happened after a timeout.",
      "Matching a delivery"
    ]
  },
  "blog-weflow-06-durable-draft.html": {
    "n": 16,
    "part": "Memory and permissions",
    "title": "A draft survives a restart",
    "intro": "After a restart, the weekly update came back with the same typo. Saving corrected text under the old ID brought back the original again. That matters when a reviewer needs to know which version was approved.",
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
          "quote": "After a restart, the weekly update came back with the same typo. Saving corrected text under the old ID brought back the original again. That matters when a reviewer needs to know which version was approved.",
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
    ]
  },
  "blog-weflow-07-context-in-a-real-workflow.html": {
    "n": 17,
    "part": "Memory and permissions",
    "title": "A reply moves into a group chat",
    "intro": "“Thursday approved” looked like the answer the Packaging team wanted. Then I checked the room that supplied the answer. The decision belonged to another project.",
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
          "quote": "“Thursday approved” looked like the answer the Packaging team wanted. Then I checked the room that supplied the answer. The decision belonged to another project.",
          "label": "the room that supplied the answer"
        },
        {
          "quote": "The Packaging and sales threads are sample scenarios. Compare access filters in the Systems Lab RBAC cell; Chapter 19 explains why a project hint guides ranking without granting access.",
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
    ]
  },
  "blog-weflow-08-qualify-one-record.html": {
    "n": 18,
    "part": "Memory and permissions",
    "title": "An empty score column",
    "intro": "Imagine opening a sales report and finding ten blank scores. In the model’s reply you can still read the first six. A salesperson needs to know which companies got a zero and which ones need another review.",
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
          "quote": "Imagine opening a sales report and finding ten blank scores. In the model’s reply you can still read the first six. A salesperson needs to know which companies got a zero and which ones need another review.",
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
    ]
  },
  "blog-weflow-09-project-hint-and-scope.html": {
    "n": 19,
    "part": "Memory and permissions",
    "title": "Two teams, two release dates",
    "intro": "A search for “release window” puts Packaging’s tentative Thursday date first. The next result gives away Training’s plans for Tuesday. For someone who can read only the Packaging chat, even the second line reveals too much.",
    "out": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "incoming": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "context": {
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "A search for “release window” puts Packaging’s tentative Thursday date first. The next result gives away Training’s plans for Tuesday. For someone who can read only the Packaging chat, even the second line reveals too much.",
          "label": "read only the Packaging chat"
        }
      ]
    },
    "concept": [
      "Access filtering",
      "An access filter removes records the reader lacks permission to see before search ranks the remaining matches.",
      "Room permissions"
    ]
  },
  "blog-weflow-10-window-identity.html": {
    "n": 20,
    "part": "Memory and permissions",
    "title": "The wrong chat after a restart",
    "intro": "A draft for Packaging is ready to paste. After a restart, window 101 still says “Support,” but it now belongs to another team. As with two servers sharing a model name, a familiar label can lead to the wrong destination.",
    "out": [
      "blog-strata-06-serving-identity.html"
    ],
    "incoming": [
      "blog-weflow-05-evidence-and-completion.html"
    ],
    "context": {
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "A draft for Packaging is ready to paste. After a restart, window 101 still says “Support,” but it now belongs to another team. As with two servers sharing a model name, a familiar label can lead to the wrong destination.",
          "label": "two servers sharing a model name"
        }
      ]
    },
    "concept": [
      "Window identity",
      "Window identity tells a desktop assistant which conversation a window currently displays.",
      "Checking the destination"
    ]
  },
  "agent-continue-blog.html": {
    "n": 21,
    "part": "Browser and email agents",
    "title": "Behind a connected badge",
    "intro": "You restart your laptop. The browser’s badge turns green, but the assistant still can’t read a local file. Something answered on your computer. I wanted to know whether it was the right version of the bridge and whether it accepted the browser’s key.",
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
          "quote": "You restart your laptop. The browser’s badge turns green, but the assistant still can’t read a local file. Something answered on your computer. I wanted to know whether it was the right version of the bridge and whether it accepted the browser’s key.",
          "label": "the right version of the bridge"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "You restart your laptop. The browser’s badge turns green, but the assistant still can’t read a local file. Something answered on your computer. I wanted to know whether it was the right version of the bridge and whether it accepted the browser’s key.",
          "label": "accepted the browser’s key"
        },
        {
          "quote": "…execution, while hosted relays need live verification. Next, trace a click requested after permissions changed and a key rejected after a restart.",
          "label": "a key rejected after a restart"
        }
      ],
      "blog-ac-02-security-relay.html": [
        {
          "quote": "…commands. Local tests verify loopback authorization and execution, while hosted relays need live verification. Next, trace a click requested after permissions changed and a key rejected after a restart.",
          "label": "a click requested after permissions changed"
        }
      ]
    },
    "concept": [
      "Bridge diagnostics",
      "Bridge diagnostics identify where a request stops on its way from the browser to a tool.",
      "Six separate checks"
    ]
  },
  "blog-ac-02-security-relay.html": {
    "n": 22,
    "part": "Browser and email agents",
    "title": "Two routes to one desktop",
    "intro": "At nine you let an assistant click through a form. At noon you turn off desktop control. At one it asks to click again, using the morning’s list of tools it thinks it can use.",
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
          "quote": "At nine you let an assistant click through a form. At noon you turn off desktop control. At one it asks to click again, using the morning’s list of tools it thinks it can use.",
          "label": "tools it thinks it can use"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "Try toggling permissions in Systems Lab. If an authorized call still fails, the bridge’s reply separates pairing errors from pauses; see the Agent Continue brief and 6-layer showcase.",
          "label": "the bridge’s reply"
        }
      ]
    },
    "concept": [
      "Per-call authorization",
      "Per-call authorization checks the current permissions each time a client asks a tool to act.",
      "Permission at execution"
    ]
  },
  "blog-ac-03-l1-l6-recovery.html": {
    "n": 23,
    "part": "Browser and email agents",
    "title": "A running bridge and a rejected key",
    "intro": "After Windows restarted, the Windows bridge answered its health check with a 200. Then it refused the browser’s key with a 403. I left the bridge running.",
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
          "quote": "After Windows restarted, the Windows bridge answered its health check with a 200. Then it refused the browser’s key with a 403. I left the bridge running.",
          "label": "the Windows bridge"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "After Windows restarted, the Windows bridge answered its health check with a 200. Then it refused the browser’s key with a 403. I left the bridge running.",
          "label": "health check"
        }
      ],
      "blog-ac-04-rollback-evidence.html": [
        {
          "quote": "The five-second timeout covers one machine; remote users also wait for the relay. During upgrades, two small files decide which version boots next. See the Agent Continue brief and 6-layer showcase.",
          "label": "two small files decide which version boots"
        }
      ]
    },
    "concept": [
      "Browser pairing",
      "Pairing gives the browser a key that the local bridge checks before trusting its requests.",
      "Reading a refusal"
    ]
  },
  "blog-ac-04-rollback-evidence.html": {
    "n": 24,
    "part": "Browser and email agents",
    "title": "The version that boots tomorrow",
    "intro": "A failed update leaves the old bridge running again. A week later you click Rollback to go back one more version, and the same bridge starts. Two small files decide what survives the next restart.",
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
          "quote": "A failed update leaves the old bridge running again. A week later you click Rollback to go back one more version, and the same bridge starts. Two small files decide what survives the next restart.",
          "label": "the next restart"
        }
      ]
    },
    "concept": [
      "Rollback target",
      "A rollback target is the saved release the launcher should restore if the operator requests a rollback.",
      "Saving both references"
    ]
  },
  "blog-universal-email-mcp.html": {
    "n": 25,
    "part": "Browser and email agents",
    "title": "A draft and a missing reply",
    "intro": "You approve a reply to a supplier. The connection drops. The draft is still there, and the Sent folder looks empty. As with a chat message that times out, trying again could send it twice.",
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
          "quote": "You approve a reply to a supplier. The connection drops. The draft is still there, and the Sent folder looks empty. As with a chat message that times out, trying again could send it twice.",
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
    ]
  },
  "blog-email-02-sha256-approval.html": {
    "n": 26,
    "part": "Browser and email agents",
    "title": "One word after approval",
    "intro": "You approve an email that says “Rehearsal at noon.” A teammate changes “noon” to “one” in the same saved draft. If the assistant sends it now, everyone gets a time you never reviewed.",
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
          "quote": "You approve an email that says “Rehearsal at noon.” A teammate changes “noon” to “one” in the same saved draft. If the assistant sends it now, everyone gets a time you never reviewed.",
          "label": "the same saved draft"
        }
      ]
    },
    "concept": [
      "Single-use approval",
      "A single-use approval lets one worker claim permission to send one reviewed version of a draft.",
      "One approval per version"
    ]
  },
  "blog-email-03-oauth-cloud-deploy.html": {
    "n": 27,
    "part": "Browser and email agents",
    "title": "A preview that writes to the wrong database",
    "intro": "Two previews of a mail assistant let you sign in. Both have sending turned off. In one of them, saving a draft would put a test message in the live database.",
    "out": [
      "blog-weflow-06-durable-draft.html"
    ],
    "incoming": [
      "blog-universal-email-mcp.html"
    ],
    "context": {
      "blog-weflow-06-durable-draft.html": [
        {
          "quote": "Two previews of a mail assistant let you sign in. Both have sending turned off. In one of them, saving a draft would put a test message in the live database.",
          "label": "saving a draft"
        }
      ]
    },
    "concept": [
      "Preview isolation",
      "Preview isolation keeps test writes in a separate database so they cannot alter live records.",
      "The storage connection"
    ]
  },
  "blog-strata-01-moe-offload.html": {
    "n": 28,
    "part": "Running models locally",
    "title": "Where the model weights live",
    "intro": "The model file was 163.3 GB. The graphics card had 24 GiB of memory. Even if I could fit the busiest parts of the model on the card, I still had to leave room for the conversation as it grew.",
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
          "quote": "The model file was 163.3 GB. The graphics card had 24 GiB of memory. Even if I could fit the busiest parts of the model on the card, I still had to leave room for the conversation as it grew.",
          "label": "the conversation as it grew"
        },
        {
          "quote": "Stepping by 16 slots, 240 slots use 24,548 MiB with 16 MiB free, so slot 241 already exceeds budget by 46 MiB. That ceiling shrinks whenever longer conversations claim more cache.",
          "label": "longer conversations claim more cache"
        }
      ]
    },
    "concept": [
      "GPU memory budget",
      "A GPU memory budget counts everything the graphics card must hold at the same time.",
      "Two memory budgets"
    ]
  },
  "blog-strata-02-kv-mtp-262k.html": {
    "n": 29,
    "part": "Running models locally",
    "title": "The cost of a longer conversation",
    "intro": "You paste a long server log into a chat and ask which request failed. Then you ask for the line number. The second question is just a few words, yet the wait can be almost as long. Part of the explanation lies in how much memory the weights leave free.",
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
          "quote": "You paste a long server log into a chat and ask which request failed. Then you ask for the line number. The second question is just a few words, yet the wait can be almost as long. Part of the explanation lies in how much memory the weights leave free.",
          "label": "how much memory the weights leave free"
        },
        {
          "quote": "A 262K ceiling proves neither memory fit nor completion; verify allocated cache and finished turns alongside weight placement and worker routing.",
          "label": "weight placement"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "A 262K ceiling proves neither memory fit nor completion; verify allocated cache and finished turns alongside weight placement and worker routing.",
          "label": "worker routing"
        }
      ]
    },
    "concept": [
      "Prefix reuse",
      "Prefix reuse lets a server use saved work for the unchanged beginning of a new request.",
      "Reusing the opening tokens"
    ]
  },
  "qwen-serving-cutover.html": {
    "n": 30,
    "part": "Running models locally",
    "title": "A fast reply from the standby model",
    "intro": "Suppose you switch the model behind local-default. The first reply streams at 55 tokens a second. A teammate submits a long document, and now your next question waits half a minute for its first word. I’d start by checking which model answered.",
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
          "quote": "Suppose you switch the model behind local-default. The first reply streams at 55 tokens a second. A teammate submits a long document, and now your next question waits half a minute for its first word. I’d start by checking which model answered.",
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
    ]
  },
  "blog-strata-04-request-admission.html": {
    "n": 31,
    "part": "Running models locally",
    "title": "A healthy service with a queue",
    "intro": "On November 8, our server listed its models in 35 milliseconds. Short chats on the same server timed out before a reply arrived. Anyone watching the model list alone would have seen a healthy service.",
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
          "quote": "On November 8, our server listed its models in 35 milliseconds. Short chats on the same server timed out before a reply arrived. Anyone watching the model list alone would have seen a healthy service.",
          "label": "timed out before a reply arrived"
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
    ]
  },
  "blog-strata-05-context-to-generation.html": {
    "n": 32,
    "part": "Running models locally",
    "title": "The missing passage in a bad answer",
    "intro": "A customer asks about the 2025 warranty. The assistant says “12 months,” but the citation leads to last year’s policy. Before changing the model, I’d check whether it ever saw the 2025 terms.",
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
          "quote": "A customer asks about the 2025 warranty. The assistant says “12 months,” but the citation leads to last year’s policy. Before changing the model, I’d check whether it ever saw the 2025 terms.",
          "label": "the citation leads to last year’s policy"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "Request logs tie those passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); binding that dated record to an answer still needs request history.",
          "label": "the answering worker"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Request logs tie those passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); binding that dated record to an answer still needs request history.",
          "label": "slot wait"
        }
      ],
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "Request logs tie those passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); binding that dated record to an answer still needs request history.",
          "label": "dated record"
        }
      ]
    },
    "concept": [
      "Passage selection",
      "Passage selection determines which search results the assistant includes in the prompt the model reads.",
      "Search and selection"
    ]
  },
  "blog-strata-06-serving-identity.html": {
    "n": 33,
    "part": "Running models locally",
    "title": "Two servers sharing a model name",
    "intro": "Two reports agree that a document review used 270 tokens. One credits the local GPU with 200, the other with all 270. Both servers recognized the same model name. To find out whether the standby model did the work, I needed the record of each reply.",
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
          "quote": "Two reports agree that a document review used 270 tokens. One credits the local GPU with 200, the other with all 270. Both servers recognized the same model name. To find out whether the standby model did the work, I needed the record of each reply.",
          "label": "the standby model"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "Two reports agree that a document review used 270 tokens. One credits the local GPU with 200, the other with all 270. Both servers recognized the same model name. To find out whether the standby model did the work, I needed the record of each reply.",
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
    ]
  },
  "blog-zebra-techdocs.html": {
    "n": 34,
    "part": "Support and review",
    "title": "From a forum report to a documentation change",
    "intro": "You’re uploading a file from a handheld scanner to a server. The screen asks for the destination, yet the manual calls the same field a “source file.” Our team could show a writer that conflict right away, while recommending an address to enter takes checking the right version.",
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
          "quote": "…“source file.” Our team could show a writer that conflict right away, while recommending an address to enter takes checking the right version.",
          "label": "checking the right version"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "Our Northwestern Forge team documented these cases in the December 8 decision brief and interactive practicum showcase. Separately, in my individual CS 496 project, I explored when a support assistant should ask for the device version before proposing a…",
          "label": "individual CS 496 project"
        }
      ]
    },
    "concept": [
      "Version-specific evidence",
      "Version-specific evidence ties a reported problem to the exact edition in which someone can check it.",
      "Matching the edition"
    ]
  },
  "blog-zebra-02-versioned-triage.html": {
    "n": 35,
    "part": "Support and review",
    "title": "One scanner, two manuals",
    "intro": "A developer wants a scanner to read printed words from a label, yet the manual only explains how to take a picture. Before suggesting a setting, I would check which build the scanner runs.",
    "out": [
      "blog-cs496-evidence-agent.html",
      "blog-zebra-techdocs.html"
    ],
    "incoming": [
      "blog-zebra-techdocs.html",
      "blog-zebra-03-rank-the-right-faq.html"
    ],
    "context": {
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "A developer wants a scanner to read printed words from a label, yet the manual only explains how to take a picture. Before suggesting a setting, I would check which build the scanner runs.",
          "label": "which build the scanner runs"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "In our Forge × Zebra practicum, our team wrote separately for developers and documentation writers because each side can settle a different half of the ticket.",
          "label": "Forge × Zebra practicum"
        }
      ]
    },
    "concept": [
      "Build number",
      "A build number identifies the specific software release installed on a device.",
      "Checking installed support"
    ]
  },
  "blog-zebra-03-rank-the-right-faq.html": {
    "n": 36,
    "part": "Support and review",
    "title": "An unchanged total hid a regression",
    "intro": "Filtering out common words lifted the NFC answer to first place and pushed the reboot instructions down to second, yet both search versions still got two of three questions right on the first try.",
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
          "quote": "Filtering out common words lifted the NFC answer to first place and pushed the reboot instructions down to second, yet both search versions still got two of three questions right on the first try.",
          "label": "both search versions still got two of three questions right"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "Before shipping any rule, I would isolate each change on fresh questions. Even when the prototype ranks the right FAQ first, people still write the final reply, and a top result can point to the wrong manual or a passage that never supports the advice.",
          "label": "the wrong manual"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "Before shipping any rule, I would isolate each change on fresh questions. Even when the prototype ranks the right FAQ first, people still write the final reply, and a top result can point to the wrong manual or a passage that never supports the advice.",
          "label": "a passage that never supports the advice"
        }
      ]
    },
    "concept": [
      "Mean reciprocal rank",
      "Across questions, this score averages one divided by the first correct answer’s rank, with zero for a miss.",
      "Credit by position"
    ]
  },
  "blog-cs496-evidence-agent.html": {
    "n": 37,
    "part": "Support and review",
    "title": "The right fix for a different device",
    "intro": "“It’s running 15.0,” a caller says. The scanner instructions require 15.0.90. My CS 496 prototype asks for the last number before it lets a language model draft a reply.",
    "out": [
      "blog-zebra-techdocs.html",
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
          "quote": "“It’s running 15.0,” a caller says. The scanner instructions require 15.0.90. My CS 496 prototype asks for the last number before it lets a language model draft a reply.",
          "label": "scanner instructions"
        },
        {
          "quote": "I built this prototype individually for Northwestern’s CS 496, separate from our team’s Forge × Zebra practicum.",
          "label": "Forge × Zebra practicum"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "My local tests verify rule selection, all three outcomes, and interrupted saves, though live accuracy still requires real device observations. Reviewers can also catch mistakes when every file matches yet the reply recommends the wrong connection.",
          "label": "every file matches yet the reply recommends the wrong connection"
        }
      ]
    },
    "concept": [
      "Fail-closed check",
      "A fail-closed check stops a proposed action when a required condition fails or cannot be verified.",
      "When drafting stops"
    ]
  },
  "blog-cs496-02-audit-the-receipt.html": {
    "n": 38,
    "part": "Support and review",
    "title": "Following a sentence back to its source",
    "intro": "A draft tells a customer to recover a device over Bluetooth. The manual it cites says to plug in a USB cable. I’d keep the step the manual supports and take out the wireless advice.",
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
          "quote": "A draft tells a customer to recover a device over Bluetooth. The manual it cites says to plug in a USB cable. I’d keep the step the manual supports and take out the wireless advice.",
          "label": "step the manual supports"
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
    ]
  },
  "blog-debate-engine.html": {
    "n": 39,
    "part": "Support and review",
    "title": "The objection that disappeared",
    "intro": "Click Export twice and you might get two files. One automated reviewer spots the race between requests, yet GitHub shows no warning, so I followed the reviewer’s objection into the summary.",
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
          "quote": "Click Export twice and you might get two files. One automated reviewer spots the race between requests, yet GitHub shows no warning, so I followed the reviewer’s objection into the summary.",
          "label": "the race between requests"
        }
      ],
      "blog-debate-engine-02-quorum-and-partial-review.html": [
        {
          "quote": "Click Export twice and you might get two files. One automated reviewer spots the race between requests, yet GitHub shows no warning, so I followed the reviewer’s objection into the summary.",
          "label": "the reviewer’s objection"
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
    ]
  },
  "blog-debate-engine-02-quorum-and-partial-review.html": {
    "n": 40,
    "part": "Support and review",
    "title": "When a reviewer drops out",
    "intro": "A nurse works overnight from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviews return while the reviewer checking midnight boundaries times out, so I would verify the missing hours before approving the roster change.",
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
          "quote": "A nurse works overnight from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviews return while the reviewer checking midnight boundaries times out, so I would verify the missing hours before approving the roster change.",
          "label": "automated reviews"
        },
        {
          "quote": "A comment that survives review can still disappear on its way to a GitHub alert.",
          "label": "disappear on its way to a GitHub alert"
        }
      ],
      "blog-weflow-08-qualify-one-record.html": [
        {
          "quote": "A nurse works overnight from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviews return while the reviewer checking midnight boundaries times out, so I would verify the missing hours before approving the roster change.",
          "label": "verify the missing hours"
        }
      ]
    },
    "concept": [
      "Quorum",
      "A quorum is the minimum number of qualifying responses a process needs to continue.",
      "Counting qualifying calls"
    ]
  },
  "blog-reviewreceipt-blind.html": {
    "n": 41,
    "part": "Support and review",
    "title": "The same answers in reverse order",
    "intro": "One reader clicked B and the other clicked A. Both chose the internship summary that mentioned January. To make sense of their votes, I had to see where each draft appeared on each screen.",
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
          "quote": "One reader clicked B and the other clicked A. Both chose the internship summary that mentioned January. To make sense of their votes, I had to see where each draft appeared on each screen.",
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
    ]
  },
  "blog-reviewreceipt-02-no-winner.html": {
    "n": 42,
    "part": "Support and review",
    "title": "Agreement without a winner",
    "intro": "One draft tells a customer to install an update. The other says to keep the current version. Both reviewers decline to choose, yet the report says they agree. I checked what each person clicked before deciding what to send.",
    "out": [
      "blog-reviewreceipt-blind.html"
    ],
    "incoming": [
      "blog-reviewreceipt-blind.html"
    ],
    "context": {
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "One draft tells a customer to install an update. The other says to keep the current version. Both reviewers decline to choose, yet the report says they agree. I checked what each person clicked before deciding what to send.",
          "label": "what each person clicked"
        },
        {
          "quote": "Reviewers see the same two drafts in opposite orders, placing Update under A for the first reader and under B for the second.",
          "label": "the same two drafts in opposite orders"
        }
      ]
    },
    "concept": [
      "Abstention",
      "An abstention records that a reviewer declined to choose either draft.",
      "Matching abstentions"
    ]
  },
  "blog-osef-video-evidence.html": {
    "n": 43,
    "part": "Video, data and writing",
    "title": "Finding the clip behind a plan",
    "intro": "Our planner picked time bin 7 for two tasks: on soap making it matched all three steps in the right clip, whereas on cooking salmon it chose the wrong recording and missed the second step.",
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
          "quote": "Our planner picked time bin 7 for two tasks: on soap making it matched all three steps in the right clip, whereas on cooking salmon it chose the wrong recording and missed the second step.",
          "label": "time bin 7"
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
    ]
  },
  "blog-osef-02-benchmark-audit.html": {
    "n": 44,
    "part": "Video, data and writing",
    "title": "Recounting the videos",
    "intro": "We counted 25,750 instructional videos. Only 9,986 came with labels for the steps shown on screen. We used those recordings to compare the planners.",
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
          "quote": "We counted 25,750 instructional videos. Only 9,986 came with labels for the steps shown on screen. We used those recordings to compare the planners.",
          "label": "the steps shown on screen"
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
    ]
  },
  "blog-osef-03-reference-sensitivity.html": {
    "n": 45,
    "part": "Video, data and writing",
    "title": "Different scores for the same clips",
    "intro": "We asked two methods to locate the same steps in a set of videos. One pooled votes for overlapping clips. The other picked the single most likely answer. Rounding the start and end times changed which method won.",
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
          "quote": "We asked two methods to locate the same steps in a set of videos. One pooled votes for overlapping clips. The other picked the single most likely answer. Rounding the start and end times changed which method won.",
          "label": "set of videos"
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
    ]
  },
  "blog-llava-gi.html": {
    "n": 46,
    "part": "Video, data and writing",
    "title": "A training image in the validation set",
    "intro": "When I matched 322 saved predictions to their validation questions, 16 pointed to the same picture, whose image ID also appeared in training.",
    "out": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "incoming": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "context": {
      "blog-llava-gi-02-question-through-inference.html": [
        {
          "quote": "When I matched 322 saved predictions to their validation questions, 16 pointed to the same picture, whose image ID also appeared in training.",
          "label": "the same picture"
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
    ]
  },
  "blog-llava-gi-02-question-through-inference.html": {
    "n": 47,
    "part": "Video, data and writing",
    "title": "The question that reached the model",
    "intro": "A spreadsheet can list “What color?” and “What shape?” beside the same image of a blue circle. Both rows can look complete even if the program never sent either question to the model.",
    "out": [
      "blog-llava-gi.html"
    ],
    "incoming": [
      "blog-llava-gi.html"
    ],
    "context": {
      "blog-llava-gi.html": [
        {
          "quote": "A spreadsheet can list “What color?” and “What shape?” beside the same image of a blue circle. Both rows can look complete even if the program never sent either question to the model.",
          "label": "the same image"
        },
        {
          "quote": "Reading the code alone cannot settle how a saved spreadsheet was produced, whereas the repository artifacts let me audit whether a training image appeared in validation.",
          "label": "whether a training image appeared in validation"
        }
      ]
    },
    "concept": [
      "Standard input",
      "Standard input is the stream a program reads when it expects text from a keyboard or another process.",
      "Following the input stream"
    ]
  },
  "blog-newspulse-cs310.html": {
    "n": 48,
    "part": "Video, data and writing",
    "title": "The last headline before the cutoff",
    "intro": "A company announces earnings at 5:30 p.m. in New York. Joining tables by date puts that headline beside the 4 p.m. closing price. A backtest using both could give a trader a 90-minute head start.",
    "out": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "incoming": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "context": {
      "blog-newspulse-02-keep-the-run-together.html": [
        {
          "quote": "A company announces earnings at 5:30 p.m. in New York. Joining tables by date puts that headline beside the 4 p.m. closing price. A backtest using both could give a trader a 90-minute head start.",
          "label": "A backtest using both"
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
    ]
  },
  "blog-newspulse-02-keep-the-run-together.html": {
    "n": 49,
    "part": "Video, data and writing",
    "title": "Keeping a backtest together",
    "intro": "In the NewsPulse demo, switching from 90 days of AAPL headlines to 30 changes which stories belong in the backtest. The console stops before it can compare prices over the wrong dates.",
    "out": [
      "blog-newspulse-cs310.html"
    ],
    "incoming": [
      "blog-newspulse-cs310.html"
    ],
    "context": {
      "blog-newspulse-cs310.html": [
        {
          "quote": "In the NewsPulse demo, switching from 90 days of AAPL headlines to 30 changes which stories belong in the backtest. The console stops before it can compare prices over the wrong dates.",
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
    ]
  },
  "blog-academic-writing-skill.html": {
    "n": 50,
    "part": "Video, data and writing",
    "title": "A shorter title, a harder choice",
    "intro": "I cut “novel” from a paper title and the warning disappeared. The checker could tell me I’d removed a word. Like a sentence counter, it had no way to tell whether the paper’s claim held up.",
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
          "quote": "I cut “novel” from a paper title and the warning disappeared. The checker could tell me I’d removed a word. Like a sentence counter, it had no way to tell whether the paper’s claim held up.",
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
    ]
  },
  "blog-academic-writing-02-sentence-count.html": {
    "n": 51,
    "part": "Video, data and writing",
    "title": "The three words the checker skipped",
    "intro": "“Transfer was weak.” One version of my writing checker skipped that sentence. The next counted it. The paragraph stayed exactly the same, but its average sentence length fell from 5.8 words to 5.3.",
    "out": [
      "blog-academic-writing-skill.html"
    ],
    "incoming": [
      "blog-academic-writing-skill.html"
    ],
    "context": {
      "blog-academic-writing-skill.html": [
        {
          "quote": "“Transfer was weak.” One version of my writing checker skipped that sentence. The next counted it. The paragraph stayed exactly the same, but its average sentence length fell from 5.8 words to 5.3.",
          "label": "writing checker"
        },
        {
          "quote": "Both the earlier sentence filter and the later splitter name that cutoff min_words. Counting “Transfer was weak” still leaves the author to check whether the evidence supports the finding.",
          "label": "whether the evidence supports the finding"
        }
      ]
    },
    "concept": [
      "Sentence filter",
      "A sentence filter decides which sentences a writing tool includes in its measurements.",
      "Which sentences count"
    ]
  }
}
