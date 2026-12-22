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
          "quote": "You search PDF A, then open PDF B before the result arrives. Changing files increments a counter called documentEpoch. The result for A still carries the old number, so the browser discards it. B keeps its own citations (Chapter 07).",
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
          "quote": "For a local PDF, the WebGPU option and the Browser Inspector show a different calculation, a dot product between 384-dimensional MiniLM vectors. WeFlow-Harness Ch. 02 and NVIDIA Financial RAG also limit eligible sources before ranking.",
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
          "quote": "Each passage records its location, so I can recover the missing words. The harder problem is keeping the relationship between a number and its column when the parser turns the table into a string of text.",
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
          "quote": "In NVIDIA’s July 28, 2024 Form 10-Q (Chapter 05), two columns end on the same date. Net income was $16,599 million for three months and $31,480 million for six. A page number alone would let either answer pass. Recording (metric, duration, end_date,…",
          "label": "Chapter 05"
        }
      ],
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "…Photonics cases. Its groundedness score averages the results of table matching and refusal when evidence is missing. ReviewReceipt compares paired judgments after reversing answer order. Forge × Zebra tracks changes in individual rankings. The metric…",
          "label": "ReviewReceipt"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "…matching and refusal when evidence is missing. ReviewReceipt compares paired judgments after reversing answer order. Forge × Zebra tracks changes in individual rankings. The metric definitions draw on Anyscale RAG Evaluation.",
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
          "quote": "…itself records whether the job finished, failed or was cancelled. A server can use X-Request-ID to trace a timeout (Strata request admission).",
          "label": "Strata request admission"
        }
      ],
      "05-generation-is-not-verification.html": [
        {
          "quote": "Archived run d75 preserves the prompt, token counts, output and inspection result. The record tells me that the model finished and cited a passage it received. To check which column the figure came from, I still need the table.",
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
          "quote": "For SEC filings, NVIDIA Financial RAG checks declared periods at startup (Chapter 08). The Browser Inspector separates direct cell lookup from drafting an answer. Anyscale Structured Data explains the design.",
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
          "quote": "Strata KV memory math explains the memory cost. NVIDIA Financial RAG supplies the filing example. The designs here draw on Ray Data, vLLM and llama.cpp.",
          "label": "Strata KV memory math"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "In the single-node Heterogeneous Systems trace (Strata request admission, November 8, 2026), the long prefill completed on a slot with part of its work offloaded. The fast reply came from /v1/models. That endpoint listed the models while short chats…",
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
          "quote": "Conflicting edits. One developer changes a function signature while another updates a caller in a separate Git worktree. The AST check compares calls across Python files after the rebase without asking a model.",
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
          "quote": "A client that remembers a hidden tool’s name can still try to call it. The receiving computer must check permission before running the tool. Agent Continue follows a saved request to that computer.",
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
          "quote": "The queue can reject an old worker’s database update. It cannot recall an email the worker already sent. Chapter 15 follows a message whose delivery confirmation went missing.",
          "label": "Chapter 15"
        }
      ],
      "blog-weflow-harness.html": [
        {
          "quote": "Chapter 11 and the WeFlow-Harness brief describe the wider system. Serving Cutover follows a switch between model services.",
          "label": "Chapter 11"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "Chapter 11 and the WeFlow-Harness brief describe the wider system. Serving Cutover follows a switch between model services.",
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
          "quote": "…leave it open for review. I simulated timeouts in local harness tests and checked how the records changed in SQLite. Chapter 14 explains which worker can report a result.",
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
          "quote": "Chapter 15 follows a draft after it leaves the queue and a send times out. The WeFlow-Harness brief describes the rest of the system.",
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
          "quote": "The Packaging and sales stories illustrate the workflow. The Systems Lab RBAC cell compares access checks before and after ranking. Chapter 19 explains how a project name can suggest where to search without granting access to the room.",
          "label": "Chapter 19"
        }
      ],
      "blog-weflow-05-evidence-and-completion.html": [
        {
          "quote": "A company can qualify as a lead, appear in the customer database and have an email waiting for review. To answer “Did we email them?” the assistant still needs the send result. Chapter 15 explains what happens when that result goes missing.",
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
          "quote": "A reply can also go missing after the model receives its source material. Once a report is ready, Forge needs to check who can read it before sharing it in a team conversation.",
          "label": "after the model receives its source material"
        }
      ],
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "A reply can also go missing after the model receives its source material. Once a report is ready, Forge needs to check who can read it before sharing it in a team conversation.",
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
          "quote": "Tests on one computer covered local HTTP permissions and tool execution. A hosted relay needs a separate live test. The next chapters trace a click requested after permission changed and a key rejected after a restart.",
          "label": "a key rejected after a restart"
        }
      ],
      "blog-ac-02-security-relay.html": [
        {
          "quote": "Tests on one computer covered local HTTP permissions and tool execution. A hosted relay needs a separate live test. The next chapters trace a click requested after permission changed and a key rejected after a restart.",
          "label": "a click requested after permission changed"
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
          "quote": "In Systems Lab, changing the permission changes what the assistant can do. If a command still fails with permission enabled, the bridge’s reply can distinguish a pairing problem from a deliberate pause.",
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
          "quote": "The five-second budget covers checks on one computer. A remote user also waits for the relay. During an update, two small files decide which version answers when Windows starts the bridge.",
          "label": "two small files decide which version answers"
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
          "quote": "The Systems Lab shows how approval stays tied to a draft. Two further examples cover a one-word edit after approval and a cloud sign-in that succeeds against the wrong setup.",
          "label": "a one-word edit after approval"
        }
      ],
      "blog-email-03-oauth-cloud-deploy.html": [
        {
          "quote": "The Systems Lab shows how approval stays tied to a draft. Two further examples cover a one-word edit after approval and a cloud sign-in that succeeds against the wrong setup.",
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
          "quote": "The simulator moves in steps of 16 slots. At 240 slots it uses 24,548 MiB, leaving 16 MiB free. Even a hypothetical 241st slot would exceed the budget by 46 MiB. The limit shifts again when the conversation needs more memory.",
          "label": "the conversation needs more memory"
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
          "quote": "On the workstation I would check how much cache the server allocated and whether the request finished. A configured limit tells me neither. Both where the weights sit and which worker gets the next turn can change the wait.",
          "label": "where the weights sit"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "On the workstation I would check how much cache the server allocated and whether the request finished. A configured limit tells me neither. Both where the weights sit and which worker gets the next turn can change the wait.",
          "label": "which worker gets the next turn"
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
          "quote": "The serving chapters explain where the weights fit, how much memory a long prompt needs and what happens when the only slot is busy. The project briefs cover Heterogeneous Systems and Qwen Tool-Call Controller.",
          "label": "where the weights fit"
        }
      ],
      "blog-strata-02-kv-mtp-262k.html": [
        {
          "quote": "The serving chapters explain where the weights fit, how much memory a long prompt needs and what happens when the only slot is busy. The project briefs cover Heterogeneous Systems and Qwen Tool-Call Controller.",
          "label": "how much memory a long prompt needs"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "The serving chapters explain where the weights fit, how much memory a long prompt needs and what happens when the only slot is busy. The project briefs cover Heterogeneous Systems and Qwen Tool-Call Controller.",
          "label": "what happens when the only slot is busy"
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
          "quote": "A request ID can lead back to the worker that answered. The systems brief shows where the standby sits. Once the worker starts, I would check which passages it received.",
          "label": "request ID can lead back to the worker that answered"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "A request ID can lead back to the worker that answered. The systems brief shows where the standby sits. Once the worker starts, I would check which passages it received.",
          "label": "which passages it received"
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
          "quote": "I would then check which worker got the prompt and whether it got a slot in time. On December 11 the host reported Strata 0.1.73 and Qwen3.8-Flash-Next with UD-Q5_K_XL weights. Linking that dated record to a particular answer requires a record of the…",
          "label": "which worker got the prompt"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "I would then check which worker got the prompt and whether it got a slot in time. On December 11 the host reported Strata 0.1.73 and Qwen3.8-Flash-Next with UD-Q5_K_XL weights. Linking that dated record to a particular answer requires a record of the…",
          "label": "whether it got a slot in time"
        }
      ],
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "I would then check which worker got the prompt and whether it got a slot in time. On December 11 the host reported Strata 0.1.73 and Qwen3.8-Flash-Next with UD-Q5_K_XL weights. Linking that dated record to a particular answer requires a record of the…",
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
          "quote": "Both replies came from the local machine, so it accounts for all 270 confirmed tokens. The other server may have kept working after the caller stopped waiting. Before scheduling another job, we need to check which slots are free.",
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
    "intro": "You’re uploading a file from a handheld scanner to a server. The screen asks for the destination, but the manual calls it a “source file.” Our team could show a writer the conflicting words right away. Recommending an address to enter would take a check against the right version.",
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
          "quote": "…“source file.” Our team could show a writer the conflicting words right away. Recommending an address to enter would take a check against the right version.",
          "label": "a check against the right version"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "The team documented its examples in the December 8 decision brief and the interactive practicum showcase. In my individual CS 496 project, I explored when a tool drafting a support reply should ask for the device version before suggesting a fix.",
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
    "intro": "A developer wants a scanner to read the words on a label. The manual explains how to take a picture. I’d check which build the scanner runs before suggesting a setting.",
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
          "quote": "A developer wants a scanner to read the words on a label. The manual explains how to take a picture. I’d check which build the scanner runs before suggesting a setting.",
          "label": "which build the scanner runs"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "In our Forge × Zebra practicum, we wrote for both developers and documentation writers. They need different information to resolve this ticket.",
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
    "intro": "Filtering out common words put the answer about NFC tags first and pushed the reboot instructions down to second. Both versions got two of three questions right on the first try.",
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
          "quote": "Filtering out common words put the answer about NFC tags first and pushed the reboot instructions down to second. Both versions got two of three questions right on the first try.",
          "label": "Both versions got two of three questions right"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "Even a top result can point to the wrong manual or a passage that gives no support for the advice.",
          "label": "the wrong manual"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "Even a top result can point to the wrong manual or a passage that gives no support for the advice.",
          "label": "a passage that gives no support for the advice"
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
          "quote": "I built the prototype for my individual CS 496 project at Northwestern. My work on the Forge × Zebra practicum was a separate team project.",
          "label": "Forge × Zebra practicum"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "…accuracy on support tickets would require observations from actual devices. A reviewer can still catch an error when the files match but the reply recommends the wrong connection.",
          "label": "the files match but the reply recommends the wrong connection"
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
          "quote": "Earlier in the process, the program checks whether the instructions apply to the caller’s device. The CS 496 project brief describes the full procedure.",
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
    "intro": "Click Export twice and you might get two files. In this example, one AI reviewer spots the race between requests. GitHub shows no warning. I followed the reviewer’s comment into the summary.",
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
          "quote": "Click Export twice and you might get two files. In this example, one AI reviewer spots the race between requests. GitHub shows no warning. I followed the reviewer’s comment into the summary.",
          "label": "the race between requests"
        }
      ],
      "blog-debate-engine-02-quorum-and-partial-review.html": [
        {
          "quote": "Click Export twice and you might get two files. In this example, one AI reviewer spots the race between requests. GitHub shows no warning. I followed the reviewer’s comment into the summary.",
          "label": "the reviewer’s comment"
        },
        {
          "quote": "If a reviewer times out, the objection may never reach the judge.",
          "label": "a reviewer times out"
        }
      ],
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "On the left of Figure 1, a model called the judge combines the reviews. The human ballots on the right come from a separate project.",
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
    "intro": "A nurse works from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviews come back, but the reviewer checking midnight times out. I’d check for missing hours before approving the roster change.",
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
          "quote": "A nurse works from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviews come back, but the reviewer checking midnight times out. I’d check for missing hours before approving the roster change.",
          "label": "automated reviews"
        },
        {
          "quote": "A comment that survives review can still disappear on its way to a GitHub alert.",
          "label": "disappear on its way to a GitHub alert"
        }
      ],
      "blog-weflow-08-qualify-one-record.html": [
        {
          "quote": "A nurse works from 10 p.m. Tuesday to 6 a.m. Wednesday. Two automated reviews come back, but the reviewer checking midnight times out. I’d check for missing hours before approving the roster change.",
          "label": "check for missing hours"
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
          "quote": "The reviewers see the same drafts in opposite orders. To recommend Update, the first reader clicks A and the second clicks B.",
          "label": "the same drafts in opposite orders"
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
    "intro": "Our planner picked time bin 7 for two tasks. It got all three soap-making steps right. For cooking salmon, it chose the wrong recording and missed the second step.",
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
          "quote": "Our planner picked time bin 7 for two tasks. It got all three soap-making steps right. For cooking salmon, it chose the wrong recording and missed the second step.",
          "label": "time bin 7"
        },
        {
          "quote": "At IoU 0.5, the same three-action NIV predictions gave opposite rankings. On a 16-bin grid, CM led MAP by 2.40 percentage points (29.33% versus 26.93%). With the original timestamps, CM trailed by 3.10 points (16.32% versus 19.42%).",
          "label": "original timestamps"
        }
      ],
      "blog-osef-02-benchmark-audit.html": [
        {
          "quote": "We excluded GUIDE from the rankings because 72.3% of its validation questions and plans had appeared together in training. The breakdown by source and §3 explain how we selected the evaluation sets.",
          "label": "breakdown by source"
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
          "quote": "…ranked planners on NIV, COIN and CrossTask in OSEF v3 (§3) and used the other sources to investigate failures. The comparison of planning methods and OSEF brief describe the results. Even with the recordings and predictions fixed, changing how the scorer…",
          "label": "comparison of planning methods"
        }
      ],
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "…comparison of planning methods and OSEF brief describe the results. Even with the recordings and predictions fixed, changing how the scorer rounds timestamps can reverse a ranking.",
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
    "intro": "We scored the same clips twice. One method won when we rounded the timestamps. The other won when we kept the original times. The videos in the comparison never changed.",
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
          "quote": "We scored the same clips twice. One method won when we rounded the timestamps. The other won when we kept the original times. The videos in the comparison never changed.",
          "label": "videos in the comparison"
        },
        {
          "quote": "The pooling example, review of the 11 video sources and OSEF case brief explain the decisions behind the comparison.",
          "label": "review of the 11 video sources"
        }
      ],
      "blog-osef-video-evidence.html": [
        {
          "quote": "The pooling example, review of the 11 video sources and OSEF case brief explain the decisions behind the comparison.",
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
    "title": "A familiar image in the test set",
    "intro": "Each of the 322 predictions matched a question in the validation file. But 16 questions about the same picture shared an image ID with the training set.",
    "out": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "incoming": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "context": {
      "blog-llava-gi-02-question-through-inference.html": [
        {
          "quote": "Each of the 322 predictions matched a question in the validation file. But 16 questions about the same picture shared an image ID with the training set.",
          "label": "the same picture"
        },
        {
          "quote": "The project files include the training settings. A separate look at the model call traces a saved question through the program. The project overview describes the broader team effort.",
          "label": "look at the model call"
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
          "quote": "Reading the code tells me where to inspect the next run. The origin of an existing spreadsheet remains open. The saved files do let me check whether a training image appeared in validation.",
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
          "quote": "The date range example follows a change in inputs between calls. The project brief describes where each call runs.",
          "label": "date range example"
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
          "quote": "I would want each response to identify the version of the records the server actually read. A shared request label helps only if the data stay fixed through all three calls. The project brief shows where each call runs.",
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
          "quote": "…comparison comes from OSEF v3. The video examples show how we scored each plan. Even the sentence count can change when two versions of a script read the same paragraph.",
          "label": "two versions of a script read the same paragraph"
        }
      ],
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "…timestamps, it fell behind by 3.10 points. A title claiming that pooling improves planning would hide this reversal. The original figure and scoring example show how moving one boundary changes which prediction passes.",
          "label": "original figure and scoring example"
        }
      ],
      "blog-osef-video-evidence.html": [
        {
          "quote": "…includes the Python tools and material based on Yu Jing’s academic writing course. The comparison comes from OSEF v3. The video examples show how we scored each plan. Even the sentence count can change when two versions of a script read the same…",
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
          "quote": "The earlier sentence filter and the later splitter call the threshold min_words. Counting “Transfer was weak” still leaves the author to check whether the evidence supports the finding.",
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
