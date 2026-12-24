window.bookGraph = {
  "01-two-lifecycles.html": {
    "n": 1,
    "part": "Reading financial reports",
    "title": "Indexing a report once",
    "intro": "Imagine asking an AI report reader for NVIDIA’s fiscal 2025 revenue and getting a real figure from the wrong year. To trace how that happens, I index each filing once so later questions reuse the same passages. When a revised report arrives, I rebuild the index so every citation matches the searched copy.",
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
          "quote": "…and getting a real figure from the wrong year. To trace how that happens, I index each filing once so later questions reuse the same passages. When a revised report arrives, I rebuild the index so every citation matches the searched copy.",
          "label": "reuse the same passages"
        },
        {
          "quote": "Ray & SQL RAG · Ray Data + typed SQL · Prefix routing + deterministic math · Chapter 9 · Chapter 10",
          "label": "Chapter 10"
        }
      ],
      "08-source-bound-startup.html": [
        {
          "quote": "…wrong year. To trace how that happens, I index each filing once so later questions reuse the same passages. When a revised report arrives, I rebuild the index so every citation matches the searched copy.",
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
          "quote": "Ray & SQL RAG · Ray Data + typed SQL · Prefix routing + deterministic math · Chapter 9 · Chapter 10",
          "label": "Chapter 9"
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
    "intro": "Imagine checking a financial dashboard and hitting a blank answer box twice in one morning. One search found no supporting passage; the other timed out, or sat behind a request still waiting in the queue. Without clear status fields, both look identical.",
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
          "quote": "Imagine checking a financial dashboard and hitting a blank answer box twice in one morning. One search found no supporting passage; the other timed out, or sat behind a request still waiting in the queue. Without clear status fields, both look identical.",
          "label": "a request still waiting"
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
    ]
  },
  "03-ranking-is-not-confidence.html": {
    "n": 3,
    "part": "Reading financial reports",
    "title": "The top hit had the wrong year",
    "intro": "An analyst asks a search tool how first-quarter revenue changed from last year, and the top-scoring passage turns out to be an annual note about customer sales limits. Even after better ranking surfaces the right quarterly table, you still need one column heading to tell a single division’s sales from the company total.",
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
          "quote": "…annual note about customer sales limits. Even after better ranking surfaces the right quarterly table, you still need one column heading to tell a single division’s sales from the company total.",
          "label": "one column heading"
        }
      ],
      "blog-weflow-02-rbac-ledger.html": [
        {
          "quote": "For local PDFs, WebGPU in the Browser Inspector displays 384-dimensional MiniLM scores beside the text. WeFlow permissions, Chapter 12 and NVIDIA Financial RAG filter eligible sources before ranking.",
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
    ]
  },
  "04-preserve-evidence-before-embedding.html": {
    "n": 4,
    "part": "Reading financial reports",
    "title": "Keeping the column heading",
    "intro": "An analyst opens a search result showing net income of $5,310 and $3,020. Both year headings are still visible, yet the unit line telling whether those figures are in thousands or millions has been cut in two.",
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
          "quote": "An analyst opens a search result showing net income of $5,310 and $3,020. Both year headings are still visible, yet the unit line telling whether those figures are in thousands or millions has been cut in two.",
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
    ]
  },
  "05-generation-is-not-verification.html": {
    "n": 5,
    "part": "Reading financial reports",
    "title": "When the citation changes the answer",
    "intro": "An analyst follows a footnote to page 4 of NVIDIA’s quarterly report after an AI reader reports $16,599 million in net income. Two columns on that page end on July 28, 2024, so verifying the answer means reading the passage the model saw to confirm the words “three months” sit above that amount.",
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
          "quote": "An analyst follows a footnote to page 4 of NVIDIA’s quarterly report after an AI reader reports $16,599 million in net income. Two columns on that page end on July 28, 2024, so verifying the answer means reading the passage the model saw to confirm the…",
          "label": "footnote"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "…$16,599 million in net income. Two columns on that page end on July 28, 2024, so verifying the answer means reading the passage the model saw to confirm the words “three months” sit above that amount.",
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
    "intro": "Imagine celebrating a 100% pass rate after reranking lifted all 48 test questions to green. Inspecting the individual results revealed the catch: a search could find the right filing while the test left the quoted column unchecked.",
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
          "quote": "Imagine celebrating a 100% pass rate after reranking lifted all 48 test questions to green. Inspecting the individual results revealed the catch: a search could find the right filing while the test left the quoted column unchecked.",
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
    ]
  },
  "07-operational-receipts.html": {
    "n": 7,
    "part": "Reading financial reports",
    "title": "Cancelling a browser request",
    "intro": "Suppose you are comparing two financial PDFs in a browser tool. You start a slow search on the first filing, realize you need the second filing instead, and switch documents before the first search finishes. Two seconds later, the old result lands, and the browser has to decide which worker still had permission to update the screen.",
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
          "quote": "…documents before the first search finishes. Two seconds later, the old result lands, and the browser has to decide which worker still had permission to update the screen.",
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
    "intro": "Suppose an operations engineer drops a freshly revised quarterly report into the shared folder under yesterday’s familiar filename. The index on disk still points to yesterday’s page numbers and passages. I want the service to catch that mismatch at startup before any reader follows a broken citation.",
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
          "quote": "…operations engineer drops a freshly revised quarterly report into the shared folder under yesterday’s familiar filename. The index on disk still points to yesterday’s page numbers and passages. I want the service to catch that mismatch at startup before…",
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
    "intro": "An analyst asks an AI assistant what share of Horizon Photonics’ fiscal 2025 revenue came from Data Center Compute. Adding the two rows returned by text search puts the share at 83.69%, yet when I checked the original table, a third division sat on the next line. Including it lowered the share to 75.84%.",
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
          "quote": "…revenue came from Data Center Compute. Adding the two rows returned by text search puts the share at 83.69%, yet when I checked the original table, a third division sat on the next line. Including it lowered the share to 75.84%.",
          "label": "checked the original table"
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
    ]
  },
  "10-production-scalability.html": {
    "n": 10,
    "part": "Reading financial reports",
    "title": "The cost of asking twice",
    "intro": "Imagine checking a server whose monitor looks green because the model list loads in 35 milliseconds, while short chat questions time out on the same host. One slot is busy reading a prompt of 236,798 tokens before writing a single word.",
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
          "quote": "Imagine checking a server whose monitor looks green because the model list loads in 35 milliseconds, while short chat questions time out on the same host. One slot is busy reading a prompt of 236,798 tokens before writing a single word.",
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
    ]
  },
  "blog-weflow-harness.html": {
    "n": 11,
    "part": "Memory and permissions",
    "title": "A missing public answer",
    "intro": "A prospective customer opens a company chat assistant and asks a straightforward question: “What does the starter plan cost?” The company already published a public FAQ page with that exact price, yet the welcome bot replies that it has no answer because three private memos outranked the public FAQ.",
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
          "quote": "…already published a public FAQ page with that exact price, yet the welcome bot replies that it has no answer because three private memos outranked the public FAQ.",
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
    "intro": "A support engineer tests the same customer question (“retention policy”) on two search paths in WeFlow. Plain keyword search surfaces the public help page right away, yet turning on hybrid search lets forty internal notes crowd that public page out of the keyword list.",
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
          "quote": "…tests the same customer question (“retention policy”) on two search paths in WeFlow. Plain keyword search surfaces the public help page right away, yet turning on hybrid search lets forty internal notes crowd that public page out of the keyword list.",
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
    "intro": "Suppose you configure a read-only meeting reviewer assistant in WeFlow so it can check the clock and read a project brief without ever messaging customers. An innocent speed shortcut for short tool menus can still hand that assistant a “Send” button if it runs before the permission check.",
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
          "quote": "…customers. An innocent speed shortcut for short tool menus can still hand that assistant a “Send” button if it runs before the permission check.",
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
    ]
  },
  "blog-weflow-04-production-ops.html": {
    "n": 14,
    "part": "Memory and permissions",
    "title": "Two workers, one job",
    "intro": "Imagine a background worker claiming job 42 and going quiet for 32 seconds during a brief network stall. Assuming it crashed, the queue hands job 42 to a second worker. One second later, the first worker wakes up and posts its reply, threatening to overwrite its replacement’s work.",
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
          "quote": "…queue hands job 42 to a second worker. One second later, the first worker wakes up and posts its reply, threatening to overwrite its replacement’s work.",
          "label": "overwrite its replacement’s work"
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
    ]
  },
  "blog-weflow-05-evidence-and-completion.html": {
    "n": 15,
    "part": "Memory and permissions",
    "title": "The missing delivery confirmation",
    "intro": "Suppose you send a corrected daily total to a team chat room, watch the spinner freeze, and see “Request timed out.” Before clicking Send again, I would check the team’s chat room for a copy. An email draft raises the exact same uncertainty whenever a network reply disappears.",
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
          "quote": "…a team chat room, watch the spinner freeze, and see “Request timed out.” Before clicking Send again, I would check the team’s chat room for a copy. An email draft raises the exact same uncertainty whenever a network reply disappears.",
          "label": "the team’s chat room"
        }
      ],
      "blog-universal-email-mcp.html": [
        {
          "quote": "…spinner freeze, and see “Request timed out.” Before clicking Send again, I would check the team’s chat room for a copy. An email draft raises the exact same uncertainty whenever a network reply disappears.",
          "label": "An email draft"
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
    ]
  },
  "blog-weflow-06-durable-draft.html": {
    "n": 16,
    "part": "Memory and permissions",
    "title": "A draft survives a restart",
    "intro": "You type a weekly project update and click Save just as the app restarts. After reopening the workspace, you fix a typo and click Save again, yet the original typo still sits in the review queue. Knowing why that edit vanished matters whenever a reviewer has to verify which version was approved.",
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
          "quote": "…original typo still sits in the review queue. Knowing why that edit vanished matters whenever a reviewer has to verify which version was approved.",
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
    "intro": "During a busy launch week, seeing “Thursday approved” inside a chat reply looks like the exact green light the Packaging team hoped for. Then I checked the room that supplied the answer and realized that approval belonged to another project entirely.",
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
          "quote": "During a busy launch week, seeing “Thursday approved” inside a chat reply looks like the exact green light the Packaging team hoped for. Then I checked the room that supplied the answer and realized that approval belonged to another project entirely.",
          "label": "the room that supplied the answer"
        },
        {
          "quote": "…scenarios modeled on those rules. You can compare access filters interactively in the Systems Lab RBAC walkthrough, and Chapter 19 explains why a project preference guides ranking without ever granting access.",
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
    "intro": "Imagine a sales manager opening Monday’s automated lead-screening report and finding ten blank score cells, even though the raw model log shows six valid scores before the reply cut off. A salesperson needs to tell which companies legitimately scored zero and which ones simply need another review.",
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
          "quote": "…the reply cut off. A salesperson needs to tell which companies legitimately scored zero and which ones simply need another review.",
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
    "intro": "Suppose a Packaging teammate searches the workspace assistant for “release window.” A ranking hint puts Packaging’s tentative Thursday date first, yet the very next result exposes Training’s private plans for Tuesday. For someone authorized to read only the Packaging chat, even a second-place snippet reveals too much.",
    "out": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "incoming": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "context": {
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "…Thursday date first, yet the very next result exposes Training’s private plans for Tuesday. For someone authorized to read only the Packaging chat, even a second-place snippet reveals too much.",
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
    "intro": "Suppose a desktop assistant has prepared a reply for the Packaging team and is ready to paste it into their chat window. After an app restart, window 101 still displays the title “Support,” yet it now belongs to a different team entirely. As with two servers sharing a model name, a familiar label can send work to the wrong destination.",
    "out": [
      "blog-strata-06-serving-identity.html"
    ],
    "incoming": [
      "blog-weflow-05-evidence-and-completion.html"
    ],
    "context": {
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "…app restart, window 101 still displays the title “Support,” yet it now belongs to a different team entirely. As with two servers sharing a model name, a familiar label can send work to the wrong destination.",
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
    "intro": "When you run long multi-step tasks in a browser assistant, a Windows bridge connects that tab to local files and private Linux servers. You restart your laptop, the badge turns green, yet the assistant still cannot read a file. Something answered locally, so you need to know whether it is the right bridge version and whether it accepted the browser’s key.",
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
          "quote": "…turns green, yet the assistant still cannot read a file. Something answered locally, so you need to know whether it is the right bridge version and whether it accepted the browser’s key.",
          "label": "the right bridge version"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "…read a file. Something answered locally, so you need to know whether it is the right bridge version and whether it accepted the browser’s key.",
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
    ]
  },
  "blog-ac-02-security-relay.html": {
    "n": 22,
    "part": "Browser and email agents",
    "title": "Two routes to one desktop",
    "intro": "Letting an assistant click your screen helps with repetitive forms only if turning access off works right away. At nine you allow desktop control; at noon you switch it off. At one it tries to click again using the morning’s menu of tools it thinks it can use.",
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
          "quote": "Letting an assistant click your screen helps with repetitive forms only if turning access off works right away. At nine you allow desktop control; at noon you switch it off. At one it tries to click again using the morning’s menu of tools it thinks it can use…",
          "label": "tools it thinks it can use"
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
    ]
  },
  "blog-ac-03-l1-l6-recovery.html": {
    "n": 23,
    "part": "Browser and email agents",
    "title": "A running bridge and a rejected key",
    "intro": "After Windows restarts, your browser assistant stops running local commands, and the tempting fix is to reboot the service. Yet the Windows bridge already answers its health check with HTTP 200 before refusing the browser’s key with HTTP 403. I left the bridge running because restarting it could never fix a key mismatch.",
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
          "quote": "…Windows restarts, your browser assistant stops running local commands, and the tempting fix is to reboot the service. Yet the Windows bridge already answers its health check with HTTP 200 before refusing the browser’s key with HTTP 403. I left the bridge…",
          "label": "the Windows bridge"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "…stops running local commands, and the tempting fix is to reboot the service. Yet the Windows bridge already answers its health check with HTTP 200 before refusing the browser’s key with HTTP 403. I left the bridge running because restarting it could…",
          "label": "health check"
        }
      ],
      "blog-ac-04-rollback-evidence.html": [
        {
          "quote": "…result leaves the remote relay untested. When the failure happens right after a software update rather than a reboot, two small pointer files decide which version boots next. See also the Agent Continue brief and 6-layer showcase.",
          "label": "two small pointer files decide which version boots"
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
    "intro": "You update a local bridge, watch the new build crash at startup, and feel relieved when the installer restores yesterday’s version. A week later you click Rollback to step back one release earlier, yet the same bridge boots again. Two tiny pointer files decide what survives the next restart.",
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
          "quote": "…Rollback to step back one release earlier, yet the same bridge boots again. Two tiny pointer files decide what survives the next restart.",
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
    "intro": "Letting an AI send real email is nerve-wracking because a stray message cannot be unsent. Suppose you approve a supplier reply right before your connection drops. The draft remains and Sent looks empty, yet as with a chat message that times out, retrying could send it twice.",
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
          "quote": "…you approve a supplier reply right before your connection drops. The draft remains and Sent looks empty, yet as with a chat message that times out, retrying could send it twice.",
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
    "intro": "Letting an AI send email feels safe only when the sent message matches the exact words you reviewed. You approve “Rehearsal at noon,” then a teammate changes “noon” to “one” in the same saved draft. Sending it now delivers a time you never approved.",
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
          "quote": "Letting an AI send email feels safe only when the sent message matches the exact words you reviewed. You approve “Rehearsal at noon,” then a teammate changes “noon” to “one” in the same saved draft. Sending it now delivers a time you never approved.",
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
    "intro": "Moving an email assistant from a desktop script to a hosted cloud service means testing builds in preview environments first. Two previews let you sign in cleanly and keep sending turned off, yet in one of them, saving a draft writes a test message straight into the live database.",
    "out": [
      "blog-weflow-06-durable-draft.html"
    ],
    "incoming": [
      "blog-universal-email-mcp.html"
    ],
    "context": {
      "blog-weflow-06-durable-draft.html": [
        {
          "quote": "…in preview environments first. Two previews let you sign in cleanly and keep sending turned off, yet in one of them, saving a draft writes a test message straight into the live database.",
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
    "intro": "Running a 125-billion-parameter model locally keeps private documents off cloud servers, yet the model file weighs 163.3 GB while a single workstation graphics card holds only 24 GiB. Even placing the busiest weights on the card still requires room for the conversation as it grows.",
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
          "quote": "…single workstation graphics card holds only 24 GiB. Even placing the busiest weights on the card still requires room for the conversation as it grows.",
          "label": "the conversation as it grows"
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
    ]
  },
  "blog-strata-02-kv-mtp-262k.html": {
    "n": 29,
    "part": "Running models locally",
    "title": "The cost of a longer conversation",
    "intro": "You paste a huge server log into a local chat to find a failing request. Next, you ask a five-word follow-up for the line number and expect an instant reply, yet the wait is nearly as long again. Part of the reason lies in how much memory the weights leave free.",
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
          "quote": "…follow-up for the line number and expect an instant reply, yet the wait is nearly as long again. Part of the reason lies in how much memory the weights leave free.",
          "label": "how much memory the weights leave free"
        },
        {
          "quote": "A configured 262K ceiling proves neither memory fit nor fast turnaround; verify allocated cache and completed turns alongside weight placement and worker routing.",
          "label": "weight placement"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "A configured 262K ceiling proves neither memory fit nor fast turnaround; verify allocated cache and completed turns alongside weight placement and worker routing.",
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
    "intro": "Suppose your team swaps a newer local model behind the shared alias local-default and tests it with a quick prompt: the reply streams smoothly at 55 tokens a second. Ten minutes later, a teammate submits a long document, and your next short question stalls for half a minute before printing its first word. Before blaming the new model, I would check which model answered.",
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
          "quote": "…short question stalls for half a minute before printing its first word. Before blaming the new model, I would check which model answered.",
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
    "intro": "Imagine watching a local AI server’s health check answer in 35 milliseconds while every user asking a short chat question watches their screen spin until it times out before a reply arrives. That exact contradiction happened on November 8, and anyone watching the model list alone would have called the service healthy.",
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
          "quote": "…health check answer in 35 milliseconds while every user asking a short chat question watches their screen spin until it times out before a reply arrives. That exact contradiction happened on November 8, and anyone watching the model list alone would have…",
          "label": "times out before a reply arrives"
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
    "intro": "A customer asks your support assistant about the 2025 warranty. The assistant confidently answers “12 months,” yet the citation points to last year’s policy. Most teams immediately blame the language model, but before swapping models or rewriting prompts, I would check whether the model ever saw the 2025 terms at all.",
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
          "quote": "A customer asks your support assistant about the 2025 warranty. The assistant confidently answers “12 months,” yet the citation points to last year’s policy. Most teams immediately blame the language model, but before swapping models or rewriting…",
          "label": "the citation points to last year’s policy"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "Request logs then tie those selected passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); binding that dated record to a specific customer answer still requires request-level history.",
          "label": "the answering worker"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Request logs then tie those selected passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); binding that dated record to a specific customer answer still requires request-level history.",
          "label": "slot wait"
        }
      ],
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "Request logs then tie those selected passages to the answering worker and slot wait. On December 11, Strata 0.1.73 reported Qwen3.8-Flash-Next (UD-Q5_K_XL); binding that dated record to a specific customer answer still requires request-level history.",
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
    "intro": "When a primary server and local backup share one model alias, failover keeps users moving, yet usage reports can drift apart. Two reports agree a review used 270 tokens: one credits the local graphics card with 200, the other with all 270. To learn whether the standby model did the work, I needed the record of each reply.",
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
          "quote": "…agree a review used 270 tokens: one credits the local graphics card with 200, the other with all 270. To learn whether the standby model did the work, I needed the record of each reply.",
          "label": "the standby model"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "…the local graphics card with 200, the other with all 270. To learn whether the standby model did the work, I needed the record of each reply.",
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
    "intro": "A warehouse developer sets up a handheld barcode scanner to send inventory files to a server. The device screen asks for a destination, yet the official manual calls that box a “source file.” Showing writers that conflict was straightforward, while advising what address to type takes checking the right version.",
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
          "quote": "…that box a “source file.” Showing writers that conflict was straightforward, while advising what address to type takes checking the right version.",
          "label": "checking the right version"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "…browser prototype. Its eight writing checks flag passages for inspection. A flag still needs a writer’s judgment. In my individual CS 496 project, I explored when a support assistant should ask for the device version before proposing a fix.",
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
    "intro": "A developer tries to configure a handheld barcode scanner to read printed text from shipping labels, yet the manual they opened only describes snapping photos. Before suggesting any setting, I would check which build the scanner runs.",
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
          "quote": "A developer tries to configure a handheld barcode scanner to read printed text from shipping labels, yet the manual they opened only describes snapping photos. Before suggesting any setting, I would check which build the scanner runs.",
          "label": "which build the scanner runs"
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
    ]
  },
  "blog-zebra-03-rank-the-right-faq.html": {
    "n": 36,
    "part": "Support and review",
    "title": "An unchanged total hid a regression",
    "intro": "Filtering common words out of a help-center search box lifted an NFC question to first place and pushed a reboot guide down to second. Yet both search versions still scored two of three on the first try.",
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
          "quote": "Filtering common words out of a help-center search box lifted an NFC question to first place and pushed a reboot guide down to second. Yet both search versions still scored two of three on the first try.",
          "label": "both search versions still scored two of three"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "…Even when the prototype ranks the right FAQ first, people still write the final reply, and a top result can point to the wrong manual or a passage that never supports the advice.",
          "label": "the wrong manual"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "…prototype ranks the right FAQ first, people still write the final reply, and a top result can point to the wrong manual or a passage that never supports the advice.",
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
    "intro": "“Our scanner is running 15.0,” a warehouse technician tells support. The official manual requires release 15.0.90, eighty-one patches newer than 15.0.9, so my CS 496 prototype stops and asks for that last number before letting an AI draft a reply.",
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
          "quote": "“Our scanner is running 15.0,” a warehouse technician tells support. The official manual requires release 15.0.90, eighty-one patches newer than 15.0.9, so my CS 496 prototype stops and asks for that last number before letting an AI draft a reply.",
          "label": "official manual"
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
    "intro": "An AI-drafted support reply tells a technician to recover a scanner over Bluetooth, and every automated file check passes. Open the cited manual page, though, and it specifies a USB cable, so I would keep the step the manual supports and cut the wireless advice.",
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
          "quote": "…every automated file check passes. Open the cited manual page, though, and it specifies a USB cable, so I would keep the step the manual supports and cut the wireless advice.",
          "label": "the step the manual supports"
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
    "intro": "Click “Export report” twice when the button stalls and the server may launch two duplicate jobs. One automated reviewer catches that race between requests, yet GitHub shows zero warnings, so I traced the lone objection through the summary.",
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
          "quote": "Click “Export report” twice when the button stalls and the server may launch two duplicate jobs. One automated reviewer catches that race between requests, yet GitHub shows zero warnings, so I traced the lone objection through the summary.",
          "label": "that race between requests"
        }
      ],
      "blog-debate-engine-02-quorum-and-partial-review.html": [
        {
          "quote": "Click “Export report” twice when the button stalls and the server may launch two duplicate jobs. One automated reviewer catches that race between requests, yet GitHub shows zero warnings, so I traced the lone objection through the summary.",
          "label": "the lone objection"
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
    "intro": "A hospital scheduling app updates a nurse’s overnight shift from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviewers reply while the specialist checking midnight boundaries times out, so I would verify those missing hours before shipping the roster edit.",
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
          "quote": "A hospital scheduling app updates a nurse’s overnight shift from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviewers reply while the specialist checking midnight boundaries times out, so I would verify those missing hours before shipping the…",
          "label": "automated reviewers"
        },
        {
          "quote": "A comment that survives review can still disappear on its way to a GitHub alert.",
          "label": "disappear on its way to a GitHub alert"
        }
      ],
      "blog-weflow-08-qualify-one-record.html": [
        {
          "quote": "…a.m. Wednesday. Two automated reviewers reply while the specialist checking midnight boundaries times out, so I would verify those missing hours before shipping the roster edit.",
          "label": "verify those missing hours"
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
    "intro": "Two reviewers compare two internship summaries to see which one warns applicants about the start date. One clicks B and the other clicks A, yet both chose the January draft; making sense of their votes meant checking which column held each draft.",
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
          "quote": "Two reviewers compare two internship summaries to see which one warns applicants about the start date. One clicks B and the other clicks A, yet both chose the January draft; making sense of their votes meant checking which column held each draft.",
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
    "intro": "Two support leads review competing reply drafts: one advises installing an update, the other keeping the current version. Both decline to choose, yet the report says they agree, so I checked what each person clicked before approving anything.",
    "out": [
      "blog-reviewreceipt-blind.html"
    ],
    "incoming": [
      "blog-reviewreceipt-blind.html"
    ],
    "context": {
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "Two support leads review competing reply drafts: one advises installing an update, the other keeping the current version. Both decline to choose, yet the report says they agree, so I checked what each person clicked before approving anything.",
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
    ]
  },
  "blog-osef-video-evidence.html": {
    "n": 43,
    "part": "Video, data and writing",
    "title": "Finding the clip behind a plan",
    "intro": "Can an AI assistant write how-to steps and point straight to the video clip proving them? Our planner picked time bin 7 for both tasks. On soap making, it matched every step in the right clip; on salmon, it jumped into the wrong video and missed step two.",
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
          "quote": "Can an AI assistant write how-to steps and point straight to the video clip proving them? Our planner picked time bin 7 for both tasks. On soap making, it matched every step in the right clip; on salmon, it jumped into the wrong video and missed step two.",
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
    "intro": "A benchmark banner boasting 25,750 instructional videos sounds persuasive until you inspect the labels. Only 9,986 carried native annotations for the steps shown on screen, so we ranked planners strictly on those clean recordings.",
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
          "quote": "A benchmark banner boasting 25,750 instructional videos sounds persuasive until you inspect the labels. Only 9,986 carried native annotations for the steps shown on screen, so we ranked planners strictly on those clean recordings.",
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
    "intro": "Freeze two video planners on the exact same how-to dataset without changing a single weight: one pools votes across overlapping clips, while the other picks a single best guess. Simply rounding start and end times flips which method wins.",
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
          "quote": "Freeze two video planners on the exact same how-to dataset without changing a single weight: one pools votes across overlapping clips, while the other picks a single best guess. Simply rounding start and end times flips which method wins.",
          "label": "how-to dataset"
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
    "intro": "In a medical visual question-answering study, all 322 saved answers matched their validation prompts cleanly. Checking image IDs told another story: 16 rows pointed to the exact same endoscopy photo, which had already appeared in training.",
    "out": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "incoming": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "context": {
      "blog-llava-gi-02-question-through-inference.html": [
        {
          "quote": "In a medical visual question-answering study, all 322 saved answers matched their validation prompts cleanly. Checking image IDs told another story: 16 rows pointed to the exact same endoscopy photo, which had already appeared in training.",
          "label": "the exact same endoscopy photo"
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
    "intro": "An evaluation spreadsheet lists “What color?” and “What shape?” beside the same image of a blue circle. Every cell looks neatly filled, even if a scripting bug stopped the runner from ever handing either question to the vision model.",
    "out": [
      "blog-llava-gi.html"
    ],
    "incoming": [
      "blog-llava-gi.html"
    ],
    "context": {
      "blog-llava-gi.html": [
        {
          "quote": "An evaluation spreadsheet lists “What color?” and “What shape?” beside the same image of a blue circle. Every cell looks neatly filled, even if a scripting bug stopped the runner from ever handing either question to the vision model.",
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
    "intro": "At 5:30 p.m. in New York, ninety minutes after the 4:00 p.m. market close, a company releases surprise earnings. Joining news and prices by calendar date puts that headline beside the 4:00 p.m. close, giving a stock backtest an impossible peek into the future.",
    "out": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "incoming": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "context": {
      "blog-newspulse-02-keep-the-run-together.html": [
        {
          "quote": "At 5:30 p.m. in New York, ninety minutes after the 4:00 p.m. market close, a company releases surprise earnings. Joining news and prices by calendar date puts that headline beside the 4:00 p.m. close, giving a stock backtest an impossible peek into the…",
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
    ]
  },
  "blog-newspulse-02-keep-the-run-together.html": {
    "n": 49,
    "part": "Video, data and writing",
    "title": "Keeping a backtest together",
    "intro": "An analyst runs 90 days of Apple news sentiment in the NewsPulse console, then switches the dropdown to 30 days before clicking the next stage. That edit changes which stories belong in the backtest, so the console halts before comparing mismatched dates.",
    "out": [
      "blog-newspulse-cs310.html"
    ],
    "incoming": [
      "blog-newspulse-cs310.html"
    ],
    "context": {
      "blog-newspulse-cs310.html": [
        {
          "quote": "An analyst runs 90 days of Apple news sentiment in the NewsPulse console, then switches the dropdown to 30 days before clicking the next stage. That edit changes which stories belong in the backtest, so the console halts before comparing mismatched dates.",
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
    "intro": "Delete the flagged hype word “novel” from a draft paper title and every automated linter warning disappears. Like a sentence counter, the script confirmed a surface edit while staying blind to whether the paper’s claim actually holds up.",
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
          "quote": "Delete the flagged hype word “novel” from a draft paper title and every automated linter warning disappears. Like a sentence counter, the script confirmed a surface edit while staying blind to whether the paper’s claim actually holds up.",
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
    "intro": "Run a prose-rhythm checker twice on the exact same unchanged paragraph and watch its average sentence length drop from 5.8 words to 5.3. An earlier version of my writing checker skipped the three-word ending “Transfer was weak,” while the next revision counted it.",
    "out": [
      "blog-academic-writing-skill.html"
    ],
    "incoming": [
      "blog-academic-writing-skill.html"
    ],
    "context": {
      "blog-academic-writing-skill.html": [
        {
          "quote": "…same unchanged paragraph and watch its average sentence length drop from 5.8 words to 5.3. An earlier version of my writing checker skipped the three-word ending “Transfer was weak,” while the next revision counted it.",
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
    ]
  }
}
