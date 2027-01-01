window.bookGraph = {
  "01-two-lifecycles.html": {
    "n": 1,
    "part": "Reading financial reports",
    "title": "Indexing a report once",
    "intro": "I built Financial RAG to answer questions over long SEC filings without sending an entire PDF to an AI model every time. When someone asks how much revenue NVIDIA earned in fiscal 2025, the service looks up a saved index, quotes a dollar figure, and links back to the right table row. If a second reader asks about fiscal 2024, search lands on that exact same row, so the system needs a way to reuse the report while still keeping neighboring year columns apart.",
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
          "quote": "…table row. If a second reader asks about fiscal 2024, search lands on that exact same row, so the system needs a way to reuse the report while still keeping neighboring year columns apart.",
          "label": "reuse the report"
        },
        {
          "quote": "Ray & SQL RAG · Ray Data + typed SQL · Prefix routing + deterministic math · Chapter 9 · Chapter 10",
          "label": "Chapter 10"
        }
      ],
      "08-source-bound-startup.html": [
        {
          "quote": "When NVIDIA publishes a revised report, we rebuild the index rather than retraining the language model. On each question, the search layer fetches only the matching passages from that copy and passes them to the model right before it writes. This pattern…",
          "label": "revised report"
        }
      ],
      "05-generation-is-not-verification.html": [
        {
          "quote": "…ranks first can lead the model to copy $60,922 million and cite the real page even when the user asked about FY2025. Placing both fiscal years on the same page makes that column swap easy to miss unless you inspect the source table directly.",
          "label": "Placing both fiscal years on the same page"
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
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Python retrieval API & browser lab",
      "what_it_is": "Financial RAG is a question-answering tool for SEC filings like NVIDIA annual reports. Instead of feeding an entire PDF into an AI model on every question, it parses the filing once into a searchable index snapshot and sends only the matching passages with their page locations.",
      "why_this_happened": "A reader asked for NVIDIA's fiscal 2025 revenue ($130,497 million) and received a cited answer. A follow-up question about fiscal 2024 pointed to the exact same table row, exposing how reusing an index without preserving column headings can mix up neighboring fiscal years.",
      "visual_steps": [
        {
          "step": "1. Build snapshot once",
          "detail": "Parse the PDF into passages with page numbers, text spans, and a SHA-256 content digest.",
          "state": "ok"
        },
        {
          "step": "2. Query asks for FY2025",
          "detail": "Encode the question with the pinned embedding model and rank stored passages by similarity.",
          "state": "ok"
        },
        {
          "step": "3. Adjacent column drifts",
          "detail": "Both 2025 and 2024 share one revenue row, so a split heading lets the model quote $60,922M for 2025.",
          "state": "warn"
        },
        {
          "step": "4. Inspect evidence first",
          "detail": "Return ranked (text, source) pairs with generation off by default, or REFUSE below the 0.78 cutoff.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "RAG",
          "plain": "Retrieval-augmented generation: searching an external document store first and handing matching passages to an AI model."
        },
        {
          "term": "Index snapshot",
          "plain": "A saved, versioned copy of searchable passages, vectors, and page offsets built once from a source PDF."
        },
        {
          "term": "Prefill",
          "plain": "The pass where a language model reads every token in your prompt before writing the first word of its reply."
        },
        {
          "term": "SHA-256",
          "plain": "A cryptographic fingerprint computed from a file's bytes so any silent edit changes the digest immediately."
        }
      ],
      "tradeoff": {
        "instinct": "Re-parse the PDF or stuff the full filing into every prompt so nothing is missed, which burns tokens and hides which chunk changed.",
        "rule": "Separate offline index building from online querying, pin the encoder and SHA-256 digest, and inspect retrieved passages before drafting.",
        "cost": "Top-k passage limits can drop a table heading ranked sixth, and every revised filing requires an explicit index rebuild."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Index a report once. When someone asks about revenue, check the year and the source passage again. 01-two-lifecycles",
    "snippets": [
      "Suppose you ask for fiscal 2025 revenue and the draft answers $60,922 million. That number really does sit on the revenue row of NVIDIA’s annual report, but following its column straight up to the header shows 2024. One…",
      "To avoid re-reading the raw PDF on every question, a search pipeline saves a pre-processed copy called an index. Whenever a wrong year slips into an answer, there are two places to debug: first check whether the index…",
      "When NVIDIA publishes a revised report, we rebuild the index rather than retraining the language model. On each question, the search layer fetches only the matching passages from that copy and passes them to the model…",
      "Fine-tuning adjusts model weights to teach analyst phrasing or output format, yet fresh quarterly figures still have to come from external filings. For a one-off review of a single short PDF, long-context prompting…",
      "That repeated reading carries a real speed cost. Before a language model writes its first word, it processes every input unit, called a token, in a step known as prefill.",
      "A 140-token question plus two 180-token passages totals 500 tokens (5.3× smaller than stuffing a 2,500-token filing), though capping the prompt at top-5 passages means any heading ranked sixth disappears.",
      "When a second reader asks about 2024, there is no reason to parse the PDF a second time. The offline build pass already extracted each passage and recorded its exact position on the page, bundling those records into an…",
      "The first three steps run when the report changes. The last three run when a question arrives.",
      "Imagine upgrading the PDF parser next month, and the new version accidentally drops the year heading into the end of passage 1 while leaving the revenue numbers at the top of passage 2. Keeping the older snapshot pinned…",
      "The Python snippet below shows this two-lifecycle boundary in twenty lines. Build time turns each nonempty page into a record and seals the snapshot with a SHA-256 fingerprint (a short hash computed from the exact input…",
      "Separating retrieval from drafting gives reviewers a clear checkpoint: in Figure 4, each (text, source) pair appears at step 3 so a reader can verify the year before steps 4 and 5 prompt a large language model (LLM).",
      "My local /v1/query service returns retrieved passages with generation off by default. In an October 2026 run, a question left the reporting period unclear. The service returned REFUSE.",
      "The server loads the saved index once at startup and encodes each new question independently, so a small wording change can shift which passages rank first.",
      "Because both columns share the label “revenue,” a FY2024 passage that ranks first can lead the model to copy $60,922 million and cite the real page even when the user asked about FY2025. Placing both fiscal years on the…",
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
    "intro": "In my Financial RAG web dashboard, two readers both ended up staring at an empty answer box for completely different reasons. One reader’s search finished cleanly and found no supporting passage in the filings; the other search found the right financial table before the optional drafting model timed out. When an API flattens both outcomes into the same blank reply, the dashboard cannot tell either reader what to do next.",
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
          "quote": "…supporting passage in the filings; the other search found the right financial table before the optional drafting model timed out. When an API flattens both outcomes into the same blank reply, the dashboard cannot tell either reader what to do next.",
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
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Python retrieval API & browser lab",
      "what_it_is": "Financial RAG exposes a FastAPI endpoint (/v1/query) that searches indexed financial filings and optionally asks a language model to draft a cited answer for a browser dashboard.",
      "why_this_happened": "Two readers both saw a blank answer box on screen. For the first reader, search finished cleanly and found no supporting passage. For the second, search found the right table before the drafting model timed out, yet an untyped empty reply left both readers guessing.",
      "visual_steps": [
        {
          "step": "1. Validate request first",
          "detail": "Check the bearer token and reject unknown parameters like top_k with HTTP 422 before running search.",
          "state": "ok"
        },
        {
          "step": "2. Search returns passages",
          "detail": "Retrieve matching table passages statelessly and echo X-Request-ID into headers and logs.",
          "state": "ok"
        },
        {
          "step": "3. Drafting stage fails",
          "detail": "The optional language model times out or raises an outage error after evidence was already found.",
          "state": "fail"
        },
        {
          "step": "4. Return typed contract",
          "detail": "Emit HTTP 503 or 504 with error_code while keeping the retrieved evidence array visible on screen.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "HTTP 422",
          "plain": "Unprocessable Entity: the server rejected unsupported or malformed fields (such as top_k) before running business logic."
        },
        {
          "term": "HTTP 503 / 504",
          "plain": "Service Unavailable or Gateway Timeout: a downstream dependency failed or timed out after the request was accepted."
        },
        {
          "term": "Response contract",
          "plain": "The strict agreement on status codes, error_code labels, and payload fields so the UI knows why an answer is blank."
        },
        {
          "term": "X-Request-ID",
          "plain": "A unique identifier echoed in response headers and server logs so one dashboard error maps cleanly to one backend trace."
        }
      ],
      "tradeoff": {
        "instinct": "Return HTTP 200 with an empty string whenever anything fails, or silently ignore extra parameters the caller passed in.",
        "rule": "Enforce strict Pydantic input validation and expose separate HTTP status, error_code, evidence_passed, and evidence fields.",
        "cost": "Clients must handle each error code explicitly, and strict schema validation breaks callers that send undocumented extra fields."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag An empty screen could mean the service refused to answer or the reply got lost. Look up the request ID to tell which happened. 02-contracts-before-services",
    "snippets": [
      "Those two readers need opposite next steps. The first reader should narrow the question with a specific fiscal year or report name, whereas the second reader can inspect the retrieved table immediately while asking the…",
      "A typed response contract gives the frontend enough structure to handle each case honestly. The HTTP status code reports whether the request succeeded or hit a fault, error_code names the exact failure mode, and the…",
      "Consider a client that sends an unsupported top_k parameter to ask for 20 passages. As Figure 1 shows, my /v1/query endpoint intentionally accepts only a question string and rejects unknown fields with HTTP 422…",
      "Once a request passes schema validation, a completed search with zero qualifying evidence returns HTTP 200 with error_code=null and evidence_passed=false. By contrast, a crashed backend dependency returns HTTP 503…",
      "Each /v1/query call runs six checks in order:",
      "Even with HTTP 200, an answer can stay blank, so the dashboard checks evidence_passed and error_code before choosing what to display:",
      "I verify all three response paths offline without a GPU or live database by running FastAPI’s in-process TestClient against a small stub service. The extra-field payload stops at validation before the service runs even…",
      "Notice that both valid calls return an empty answer string and evidence_passed=False. Reading the HTTP status alongside error_code is what separates a completed search with no matches (200 / None) from a backend outage…",
      "Pydantic validates incoming JSON fields at the HTTP edge before search runs, and the service then checks retrieved passages against the pinned index version and character offsets (Figure 2).",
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
    "intro": "In my interactive Browser RAG Notebook, an analyst asks for two years of first-quarter revenue for a sample company (Horizon Photonics) and its Compute division. Pure vector search puts an annual customer-concentration note saying 6% at rank 1. Filtering to the right quarter shifts rank 1 to a product note saying 14%. Neither percentage answers the question, so I traced why top-ranked similarity hits missed the four dollar amounts and how hybrid search plus reranking surfaces the right row.",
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
          "quote": "…why top-ranked similarity hits missed the four dollar amounts and how hybrid search plus reranking surfaces the right row.",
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
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Browser RAG notebook & search lab",
      "what_it_is": "The Browser RAG Notebook is an interactive search workbench over 64 sample financial documents that lets you compare keyword search, vector search, rank fusion, and reranking on the exact same query.",
      "why_this_happened": "An analyst asked for Horizon Photonics company and Compute division revenue in Q1 FY2026 versus Q1 FY2025. Vector search ranked an annual customer note saying 6% first, and filtering to Q1 FY2026 ranked a product note saying 14% first, while the four dollar totals stayed hidden.",
      "visual_steps": [
        {
          "step": "1. Dense vector search",
          "detail": "Shared sales vocabulary puts an annual 6% customer note at rank 1 (cosine 0.631) despite the wrong period.",
          "state": "warn"
        },
        {
          "step": "2. Period filter applied",
          "detail": "Restricting to Q1 FY2026 narrows 1,025 chunks to 18, yet a 14% product shipment note still beats the table.",
          "state": "warn"
        },
        {
          "step": "3. Hybrid BM25 + RRF",
          "detail": "Combining exact-term BM25 ranks with vector ranks via 1 / (60 + rank) lifts exact division terminology.",
          "state": "ok"
        },
        {
          "step": "4. Rerank + verify cells",
          "detail": "Hybrid plus rerank puts company totals ($4,480M vs $3,180M) and Compute rows ($3,560M vs $2,410M) in top 3.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Cosine similarity",
          "plain": "A score measuring how closely two embedding vectors point in the same direction, capped at 1.0."
        },
        {
          "term": "BM25",
          "plain": "A classic keyword ranking formula that rewards exact matches on rare terms like 'Data Center Compute'."
        },
        {
          "term": "Reciprocal rank fusion",
          "plain": "A method that blends keyword and vector lists by adding 1 / (k + rank) instead of adding scores on incompatible scales."
        },
        {
          "term": "Bi-encoder vs cross-encoder",
          "plain": "A bi-encoder embeds queries and passages separately for fast lookup; a cross-encoder reads both together to rerank a shortlist."
        }
      ],
      "tradeoff": {
        "instinct": "Trust the rank-1 vector similarity match as the right answer, or add raw cosine and BM25 scores directly together.",
        "rule": "Combine keyword and vector rankings via rank-based RRF, expand filing terms like Q1, rerank candidates, and verify the table cells.",
        "cost": "Adding query expansion, hybrid fusion, and a reranker adds latency, and any passage missing the initial top-50 shortlist stays invisible."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Keyword search and vector search put different passages first. Which passage actually answers the question? 03-ranking-is-not-confidence",
    "snippets": [
      "In the synthetic Horizon Photonics filings, the annual note states that no single non-cloud enterprise or regional sovereign deployment exceeded 6% of fiscal 2025 revenue, while a quarterly note mentions that one…",
      "Vector search converts both the question and each passage into numeric lists (embeddings) and scores how closely they align using cosine similarity (capped at 1.0). In the first test run below, the annual note took…",
      "To see what actually fixes the ranking, I held the exact same question fixed across four retrieval modes: how much revenue did the company and its Compute division report in Q1 FY2026 compared with Q1 FY2025? In…",
      "Filtering to Q1 FY2026 narrows 1,025 passages down to 18, dropping the annual note and promoting the 14% product note, which still answers the wrong question. Page 1 holds the four needed numbers: company totals of…",
      "Four decisions shape which figures reach the analyst. The final decision requires reading the source.",
      "An analyst writes Q1. A filing may say “three months ended.” For this question the notebook adds quarterly, three and months before searching. The Anyscale retrieval guide describes the broader approach.",
      "A rewrite can help a search find the language used in a filing. In this notebook, Multi-Query joins two extra phrases to the rewritten question for one search. The option for hypothetical document embeddings (HyDE)…",
      "Vector search catches synonyms like “top line” for “revenue,” while BM25 (a classic keyword scorer) rewards exact phrases like “Data Center Compute.” The problem is their raw scales do not match: cosine similarity tops…",
      "Reciprocal rank fusion (RRF) sidesteps unit mismatch by combining positions instead of raw scores via score(d) = Σ 1 / (k + rank_i). With k = 60, rank 1 adds 1/61 and rank 2 adds 1/62, allowing a passage ranked near the…",
      "In revision a6b103a, the annual customer note ranked 1st in vector search but 62nd in BM25 keyword search, while the quarterly product note ranked 2nd and 4th and overtook it once fused. Adding a reranking pass then…",
      "A bi-encoder embeds questions and passages independently. Precomputing passage vectors makes lookup fast, but compressing an entire financial table into one vector blurs which column header belongs to which cell.",
      "In the two-stage pipeline in Figure 4, first-stage retrieval passes 50 candidates to a deeper reranker. That reranker can rescue a relevant passage sitting at rank 50, but it can never recover a passage that landed at…",
      "Teams choose among three reranking styles. A cross-encoder reads the question and passage together with full attention across every token. ColBERT caches one vector per document token ahead of time and sums each query…",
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
    "intro": "In my Browser PDF Inspector, a search for net income pulls up $5,310 and $3,020 aligned with the right years, yet the returned snippet begins awkwardly at millions) because a fixed character cut sliced right through the table heading. Here is how I trace where the missing words went and why recording exact page offsets before embedding keeps table units verifiable.",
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
          "quote": "In my Browser PDF Inspector, a search for net income pulls up $5,310 and $3,020 aligned with the right years, yet the returned snippet begins awkwardly at millions) because a fixed character cut sliced right through the table heading. Here is how I trace…",
          "label": "years"
        }
      ],
      "09-structured-data-rag.html": [
        {
          "quote": "Recording exact character positions lets us jump back to the original page words instead of guessing. Once a parser flattens a table into plain text, we also need a reliable way to preserve which heading belongs to each number.",
          "label": "which heading belongs to each number"
        }
      ]
    },
    "concept": [
      "Parent-child retrieval",
      "A search matches a short passage and follows its link to the larger section that supplies the context.",
      "Restoring the enclosing table"
    ],
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Browser PDF Inspector & Financial RAG",
      "what_it_is": "The Browser PDF Inspector extracts text directly from local financial PDFs in your browser, slices pages into searchable passages with exact character offsets, and links every search hit back to the original page.",
      "why_this_happened": "A search result for Horizon Photonics net income correctly paired $5,310 with FY2025 and $3,020 with FY2024, yet the passage began mid-phrase at 'millions)', cutting off the start of the table heading and obscuring whether the numbers were in thousands or millions.",
      "visual_steps": [
        {
          "step": "1. Extract PDF items",
          "detail": "PDF.js pulls item 8 (the full table title and unit) at positions [385, 458) on page 1 alongside year and value items.",
          "state": "ok"
        },
        {
          "step": "2. Fixed 512-unit cut",
          "detail": "With 64 units of overlap, passage 2 starts at offset 448, landing inside item 8 and slicing off '(Synthetic Demo, In'.",
          "state": "fail"
        },
        {
          "step": "3. Record UTF-16 spans",
          "detail": "Save exact [start, end) UTF-16 character offsets before embedding and nudge cuts past surrogate pairs.",
          "state": "ok"
        },
        {
          "step": "4. Expand to parent table",
          "detail": "Follow saved offsets or parent-child links back to the enclosing table header so the scale and columns stay verified.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "UTF-16 code units",
          "plain": "How JavaScript indexes characters in strings; emojis and rare symbols use two units called a surrogate pair that must not be split."
        },
        {
          "term": "Chunk overlap",
          "plain": "Extra characters repeated between adjacent text slices so a sentence or header straddling a boundary has a chance to survive."
        },
        {
          "term": "Parent-child retrieval",
          "plain": "Indexing short, precise child rows for search while returning the larger parent table block that holds units and dates."
        },
        {
          "term": "OCR",
          "plain": "Optical character recognition: reading text from scanned page images, which often flattens table columns if layout is ignored."
        }
      ],
      "tradeoff": {
        "instinct": "Increase fixed chunk overlap until one broken header fits, or embed flattened table text without saving source coordinates.",
        "rule": "Record immutable page and UTF-16 character spans before embedding, and link matched rows to their full parent table.",
        "cost": "Preserving offsets, parent documents, and separate table stores adds storage and ingestion complexity over flat fixed-size splits."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Follow a number back to its page, column heading and exact position in the PDF. 04-preserve-evidence-before-embedding",
    "snippets": [
      "On page 1 of the Horizon Photonics sample PDF, the table title ends with “In millions)”. Passage 1 keeps that full title, while passage 2 starts right after the word “In” and runs down through the Net income row. Even…",
      "Every search hit needs a permanent coordinate back to the source PDF. The Browser Inspector saves the exact page number and character positions of every copied snippet before running any embedding model, so a reviewer…",
      "Because JavaScript indexes strings in UTF-16 code units (Figure 1), rare symbols and emojis occupy two units called a surrogate pair. If a chunk boundary lands between those two units, the splitter nudges the cut…",
      "Tracing the exact indices shows how the cut happened. PDF.js extracts the table heading as item 8, and when the Inspector joins nonempty text items with newlines, item 8 occupies [385, 458) on the joined page. Because…",
      "Tweaking the overlap is only a fragile fix for one page. Holding the PDF and 512-unit window fixed on PDF.js 6.4.299, bumping overlap from 64 to 66 shifts passage 2 back to index 446 and restores “In,” while raising…",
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
    "intro": "On page 4 of NVIDIA’s quarterly Form 10-Q, two different net income totals sit on the exact same row for periods ending July 28, 2024: $16,599 million for three months and $31,480 million for six months. When the local language model drafts an answer, its footnote points to the right page and passes every JSON format check, yet checking whether the number is right still depends on whether the excerpt sent to the model preserved which column meant “three months.”",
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
          "quote": "…$16,599 million for three months and $31,480 million for six months. When the local language model drafts an answer, its footnote points to the right page and passes every JSON format check, yet checking whether the number is right still depends on…",
          "label": "footnote"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "…the right page and passes every JSON format check, yet checking whether the number is right still depends on whether the excerpt sent to the model preserved which column meant “three months.”",
          "label": "the excerpt sent to the model"
        }
      ]
    },
    "concept": [
      "Claim verification",
      "A reviewer checks whether the cited passage supports the exact statement and any calculation behind it.",
      "Checking the claim"
    ],
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Browser PDF Inspector & Financial RAG",
      "what_it_is": "Financial RAG uses a local browser language model (Qwen via WebGPU) and a Python verifier to draft and audit answers to SEC filing questions, requiring structured JSON output with explicit citation IDs.",
      "why_this_happened": "On page 4 of NVIDIA's Form 10-Q for the period ended July 28, 2024, net income appears twice on the same row: $16,599 million for three months and $31,480 million for six months. A draft passed every JSON and citation check pointing to passage E4, even though flattened text blurred which column matched the question.",
      "visual_steps": [
        {
          "step": "1. Retrieve and budget",
          "detail": "Rank passage E4 first, fit 1,745 input tokens inside the 1,920-token prompt cap, and reserve 128 tokens for output.",
          "state": "ok"
        },
        {
          "step": "2. Generate JSON draft",
          "detail": "With sampling off, the model emits 33 tokens citing ['E4'] and stops cleanly at end-of-sequence (EOS).",
          "state": "ok"
        },
        {
          "step": "3. Format gate passes",
          "detail": "Schema and citation-ID checks pass, yet flattened text removes the column geometry linking $16,599M to three months.",
          "state": "warn"
        },
        {
          "step": "4. Verify row and column",
          "detail": "Mark browser output UNVERIFIED and bind metric, duration, end date, and unit on the source table or deterministic verifier.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "EOS",
          "plain": "End-of-sequence token: the signal proving a language model finished its reply normally instead of getting cut off mid-sentence."
        },
        {
          "term": "Claim verification",
          "plain": "Checking whether a cited passage actually proves the exact statement, period, and math rather than just existing in the prompt."
        },
        {
          "term": "Lost in the middle",
          "plain": "A documented language model quirk where facts placed at the start or end of a prompt are recalled better than facts in the middle."
        },
        {
          "term": "Form 10-Q",
          "plain": "A quarterly financial report filed with the US SEC that often places three-month and six-month totals side by side on the same row."
        }
      ],
      "tradeoff": {
        "instinct": "Treat valid JSON plus an in-prompt citation ID like [E4] as proof that the quoted dollar figure answers the user's question.",
        "rule": "Separate format checks from factual verification, label unchecked model replies as UNVERIFIED drafts, and run deterministic row-and-math checks.",
        "cost": "Users see explicit UNVERIFIED warnings or PARTIAL/REFUSE states whenever table geometry or fiscal qualifiers cannot be bound unambiguously."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Read the passages in the order the model saw them. Does each citation support the sentence beside it? 05-generation-is-not-verification",
    "snippets": [
      "Suppose a generated draft quotes $16,599 million from page 4 of NVIDIA’s Form 10-Q. Right beside it on that same Net income row sits $31,480 million. Both columns share the exact same end date, July 28, 2024, so only…",
      "My browser notebook estimates token budgets on synthetic sample filings, while the archived WebGPU run examined below ran directly on NVIDIA’s real Form 10-Q.",
      "In that browser run, the local Qwen model has a 2,048-token context window. Reserving 128 tokens for the reply leaves 1,920 tokens for system instructions, the question, and quoted passages, with random sampling turned…",
      "The browser can follow a citation back to a passage. The last step takes a reader back to the table.",
      "In archived run d75, the model read 1,745 input tokens, wrote 33 output tokens, stopped normally and cited the highest-ranked passage, E4.",
      "On printed page 4 of NVIDIA’s Form 10-Q on EDGAR, follow Three Months Ended down through July 28, 2024 to Net income. The cell reads 16,599 and the heading gives the unit in millions. The draft answers the quarterly…",
      "Passage order also matters: in Lost in the Middle, models recalled facts near either end of a prompt more reliably than facts buried in the middle.",
      "In the first five-passage scenario of the interactive browser RAG notebook (478 tokens), reordering [E1, E2, E3, E4, E5] to [E1, E3, E5, E4, E2] puts the top two hits at opposite edges with zero extra tokens.",
      "If the prompt only supplied passages E1 through E5, a format check immediately rejects a fabricated citation like [E9]. A citation to E4 passes that check even if the draft uses the six-month total for a three-month…",
      "The browser checks the shape of the JSON and the citation IDs. Figure 3 takes claim verification further. For each statement, read the cited words and repeat the calculation from the source cells.",
      "An authority or effective-date rule resolves conflicting filings, while external code checks ratios (such as $1.5 million ÷ 10,000 orders = $150).",
      "You can see the exact same trap on an annual table. Suppose a draft says “Revenue was $120 million” and cites page 1 in response to a FY2025 question. On our sample page, $120 million was FY2024 revenue while FY2025 was…",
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
    "intro": "In my 48-question Browser RAG Notebook benchmark, hybrid search passes every single evidence and refusal check and prints a green 48/48 badge, yet seven of those replies are still flagged as partial. Just like in a search for a support article, opening one individual question shows the real defect that an aggregate pass rate hides.",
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
          "quote": "…refusal check and prints a green 48/48 badge, yet seven of those replies are still flagged as partial. Just like in a search for a support article, opening one individual question shows the real defect that an aggregate pass rate hides.",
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
    "brief": {
      "project": "Financial RAG",
      "role": "Independent RAG benchmark and collaborative Studio project",
      "what_it_is": "A browser tool searches reports and drafts answers. I compare what it found with what the answer actually says. In Studio, a 3D customizer and film gallery, the same problem comes up when checking a camera rim or a looping film.",
      "why_this_happened": "The hybrid search benchmark proudly displayed 48/48 passing questions, yet seven replies were flagged PARTIAL. Inspecting question eval-14 showed the draft quoted two policy numbers (60 seconds and 99.8%) while missing the third rule about fiscal-year reuse because page 1 never reached the prompt.",
      "visual_steps": [
        {
          "step": "1. Aggregate badge green",
          "detail": "Hybrid plus rerank scores 48/48 passing and 100% Recall@K across the 48-question benchmark.",
          "state": "warn"
        },
        {
          "step": "2. Drill into eval-14",
          "detail": "The answer checker marks eval-14 PARTIAL because page 1's fiscal-year reuse rule never entered the draft.",
          "state": "fail"
        },
        {
          "step": "3. Split error buckets",
          "detail": "Assign distinct buckets: D (wrong refusal), A (missing doc), B (wrong period), and C (table value error).",
          "state": "fix"
        },
        {
          "step": "4. Gate defects & states",
          "detail": "Compare the last frame with the first. In open PR #170 (not yet merged), I proposed checking which episode started.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Evaluation label",
          "plain": "The ground-truth target for a test question specifying which documents, exact values, or refusal behavior count as correct."
        },
        {
          "term": "MRR & Recall@K",
          "plain": "Recall@K checks if required documents appeared in the top K results; Mean Reciprocal Rank (MRR) rewards placing the first right hit near rank 1."
        },
        {
          "term": "RAG triad",
          "plain": "Three pairwise checks on a RAG reply: context relevance, faithfulness to passages, and relevance to the user's question."
        },
        {
          "term": "PSNR vs LapVar, seam_ssim & F0",
          "plain": "PSNR averages pixels and can reward blur; LapVar checks edge sharpness, seam_ssim checks loop closure, and F0 tracks vocal pitch."
        }
      ],
      "tradeoff": {
        "instinct": "Track a single headline metric like pass rate or PSNR and assume a higher average means no regressions shipped.",
        "rule": "Grade retrieval and generation in separate buckets, measure the exact physical defect axis, and enforce asset types and playback states.",
        "cost": "Writing fine-grained per-cell labels, defect-specific seam gates, and explicit playback transitions takes more upfront curation and culls weak outputs."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Did search find the right passage? Did the answer use it accurately? Score each step separately. 06-evaluation-labels-before-scores",
    "snippets": [
      "Take question eval-14 from the sample policy collection. A team asks three concrete things: how quickly cached answers must be purged, what share of personal data must be masked, and whether an answer from a prior year…",
      "An evaluation label defines what evidence and outcome count as a passing test for one question. Here, the reference key checks those two numeric values and confirms both required policy files appeared in the retrieved…",
      "Open cell 8, click “Inspect All 48 Benchmark Questions,” and load eval-14 to see the split firsthand. The benchmark row displays PASS and 2/2, while cell 7 labels the draft PARTIAL. Both labels are truthful because they…",
      "Suppose an analyst asks for 2023 revenue and a filing shows 2023 beside 2022. A check on the filing alone accepts either column. Now remove the filing. If no other source covers 2023, the reader needs the missing report…",
      "Figure 2 separates problems in retrieval from problems in the answer. The notebook records one main failure per question. For a question that should receive an answer, it checks for a mistaken refusal first (D), then a…",
      "The table below compares Dense vector search against Hybrid + Rerank across two revisions of the notebook: earlier revision a6b103a (1,204 passages) and the current index (1,025 passages across 64 documents and 256…",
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
      "I can lengthen the shadow by moving the light. From directly above, even a flush rim can look raised.",
      "Measure the gap between the top of the rim and the lens plane. If both sit at 2.0 mm, the glass still touches the desk. A real case needs a physical fit check.",
      "Here is a second check in the Studio customizer. Start with the same 1440 × 3120 artwork at 100% zoom and no vertical offset. Avoid Camera Cutout set both previews to 115%. Did they get the same crop? On a Galaxy S25…",
      "On the team’s V26 animation post pipeline, a single pixel-average score can reward blurry frames in the same way a 48/48 pass badge hid eval-14’s missing period rule.",
      "On a 12-to-24 fps holdout of watercolor animation frames, naive linear blending reached 30.83 dB PSNR (29.43 dB on fast motion) because averaging adjacent frames smoothed out paper grain, yet it cut edge sharpness by…",
      "Score each artifact on the physical axis that fails: pair edge acutance (LapVar), bidirectional optical-flow occlusion (fb_occ), and cut-boundary barriers instead of trusting pixel-average PSNR alone, and gate masters…",
      "The same blind spot appeared in the team’s five-curator English narration tracks. Overall loudness passed while two distinct curators collided within 0.451 semitones in fundamental vocal pitch (F0) and a male curator…",
      "The team’s Studio V27 release extended these defect-specific checks across 2,417 automated tests covering a unified hover-live gallery, 16:9 desktop series layouts, 20/20 Gold 1080p Museum Rooms, and bilingual Post #18…",
      "In Studio V28 a visitor sees a painting move in the gallery. Is it a film, or is the browser slowly zooming in on a still? Even if the file is a film, will it loop cleanly? Will it play on this device?",
      "I start at the gallery card. A loose motion flag let a zoomed still earn a Live Preview badge. The team’s ArtworkAsset type distinguishes native_video from still_only. I would follow the first kind to its video file. A…",
      "Now play a clip twice. A visible jump can last just one frame, right when the last frame gives way to the first. The team kept those endpoints in the same decoding pass through the variational autoencoder (VAE), which…",
      "Check the claim at the point where it can fail. The asset type tells me whether a card has a video. A pair of frames tells me how it wraps. Only the browser can report whether playback actually started.",
      "Suppose I select episode B while A is loading. A late success for A says nothing about B. In open PR #170 (not yet merged), I proposed keeping the poster and a status message visible, trying muted playback once when the…"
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
      "Changing the phone",
      "Pixel averages in animation",
      "Linear blend versus flow",
      "Measuring the defect directly",
      "Checking voice separation",
      "Shipped V27 and R42 gates",
      "Three V28 UI and video traps",
      "Typed assets and VAE loop seams",
      "Where a loop jumps",
      "Encoding invariants in types and states",
      "Silent-cinema playback state machine"
    ]
  },
  "07-operational-receipts.html": {
    "n": 7,
    "part": "Reading financial reports",
    "title": "Cancelling a browser request",
    "intro": "In my Browser RAG Evidence Inspector (a local-first PDF search app I built for Northwestern CS 381), a reader can open a second report while the browser’s background Web Worker is still searching the first one. Two seconds later, the older search finishes and returns a citation for page 4. Because both reports have a page 4, the browser needs strict ownership IDs to decide which request may change the screen.",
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
          "quote": "…returns a citation for page 4. Because both reports have a page 4, the browser needs strict ownership IDs to decide which request may change the screen.",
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
    "brief": {
      "project": "Browser RAG Evidence Inspector",
      "role": "Individual project · Northwestern CS 381 browser PDF lab",
      "what_it_is": "Browser RAG Evidence Inspector is a local-first web app built for Northwestern CS 381 that parses PDFs, runs BM25 or WebGPU MiniLM vector search, and highlights citations inside the browser using background Web Workers.",
      "why_this_happened": "A user opened a second financial PDF while the browser was still searching the first one. Two seconds later, the background worker finished the old search and returned a citation for page 4. Because both PDFs had a page 4, an unchecked reply could paint income-statement citations onto a balance sheet.",
      "visual_steps": [
        {
          "step": "1. Start search on PDF A",
          "detail": "The session controller tags the Web Worker job with runtimeId, documentEpoch 0, and operationId op-1.",
          "state": "ok"
        },
        {
          "step": "2. User opens PDF B",
          "detail": "Switching files increments documentEpoch to 1, revokes op-1 locally, and starts op-2 for PDF B.",
          "state": "warn"
        },
        {
          "step": "3. Late reply from PDF A",
          "detail": "Two seconds later, PDF A's worker posts a page-4 result carrying the retired documentEpoch 0 and op-1.",
          "state": "fail"
        },
        {
          "step": "4. Drop on mismatch",
          "detail": "The controller compares all three IDs, rejects the stale message with identity-mismatch, and leaves PDF B intact.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Web Worker",
          "plain": "A separate browser background thread used for heavy PDF parsing and vector math so buttons and scrolling stay responsive."
        },
        {
          "term": "Document epoch",
          "plain": "A monotonically increasing counter that ticks up every time you replace or clear the open PDF, invalidating older jobs."
        },
        {
          "term": "WebGPU",
          "plain": "A browser API that lets local web apps run embedding or language models directly on your device's graphics card."
        },
        {
          "term": "WASM",
          "plain": "WebAssembly: a fast binary format browsers use to run compiled PDF parsers and math libraries locally without a server."
        }
      ],
      "tradeoff": {
        "instinct": "Use a single boolean isCancelled flag to ignore cancelled searches, or trust that worker.terminate() sends a final acknowledgement.",
        "rule": "Stamp every worker message with runtimeId, documentEpoch, and operationId, and have the session record cancellation locally.",
        "cost": "Work already running on the old PDF is discarded when a user switches files, spending compute to protect screen integrity."
      }
    },
    "project": "Browser RAG Evidence Inspector",
    "aliases": [
      "Browser RAG",
      "WebGPU PDF Lab"
    ],
    "keywords": "rag Cancel a request and check which worker was running it and which model file it loaded. 07-operational-receipts",
    "snippets": [
      "Suppose page 4 of the first report is an income statement while page 4 of the newly opened report is a balance sheet. If the viewer blindly applies the late reply, a completely real citation from the old file gets…",
      "To keep scrolling and clicks responsive, the Inspector pushes PDF parsing and vector search onto a background Web Worker thread. Because worker messages arrive asynchronously, the session controller stamps every job…",
      "In my Browser Inspector, separate clicks extract PDF text locally, build source-linked passages, and run either BM25 keyword search or WebGPU vector search on the device’s GPU.",
      "Clearing the question removes search hits while keeping parsed passages ready; clearing or replacing the PDF discards pages, passages, and vectors together.",
      "The session controller checks that PDF.js and search worker messages belong to the active job before updating the screen (Figure 2).",
      "A single boolean like isCancelled breaks as soon as two searches overlap. Cancelling search A flips isCancelled to true, and starting search B immediately flips it back to false. When search A’s late reply arrives a…",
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
    "intro": "In my Financial RAG Python service, a publisher corrects a financial table on page 4 and overwrites the PDF under the exact same filename. After a server restart, the keyword search API reports ready and happily serves a passage from yesterday’s table. This note walks through what the startup loader actually hashes when it boots the index, and why lexical search and statement lookup enforce different file checks.",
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
          "quote": "…serves a passage from yesterday’s table. This note walks through what the startup loader actually hashes when it boots the index, and why lexical search and statement lookup enforce different file checks.",
          "label": "the index"
        }
      ]
    },
    "concept": [
      "Source manifest",
      "A manifest records the expected file fingerprints and passage counts for a particular index build.",
      "Files in a build"
    ],
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Python retrieval API & startup gate",
      "what_it_is": "Financial RAG's Python server serves keyword search (/v1/query) from pre-built JSONL artifacts and optionally serves exact table-cell lookups (/v1/statement-candidates) directly from declared PDFs.",
      "why_this_happened": "Someone corrected a table on page 4 of Q2-report.pdf overnight while keeping the exact same filename. After a restart, the keyword search service reported ready and returned the stale passage from yesterday's build, leaving readers looking at a different number when they opened page 4.",
      "visual_steps": [
        {
          "step": "1. PDF swapped on disk",
          "detail": "A revised PDF overwrites Q2-report.pdf while chunks.jsonl and manifest.json still hold yesterday's extracted passages.",
          "state": "warn"
        },
        {
          "step": "2. Boot checks manifest",
          "detail": "Lexical startup hashes all four corpus artifacts (registry, manifest, chunks, build receipt) and checks page bounds.",
          "state": "ok"
        },
        {
          "step": "3. Statement mode hashes PDF",
          "detail": "When statement options are enabled, startup hashes the actual PDF bytes and aborts with identity mismatch.",
          "state": "fail"
        },
        {
          "step": "4. Recheck before bind",
          "detail": "Re-verify retained hashes right before opening the Uvicorn HTTP port so mid-boot file edits cannot slip into /readyz.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Source manifest",
          "plain": "A JSON ledger listing each report's file fingerprint, page count, and passage count for one exact index build."
        },
        {
          "term": "TF-IDF",
          "plain": "Term frequency times inverse document frequency: a keyword weight favoring words common in one passage but rare overall."
        },
        {
          "term": "/readyz",
          "plain": "A readiness HTTP endpoint that returns healthy only after all startup integrity checks finish and the index is loaded."
        },
        {
          "term": "Fail-closed startup",
          "plain": "Refusing to open the server port whenever a hash, page bound, or paired configuration option disagrees."
        }
      ],
      "tradeoff": {
        "instinct": "Trust matching filenames on disk at startup, or boot the HTTP server first and lazily report missing files when a user queries.",
        "rule": "Verify cryptographic SHA-256 digests, page bounds, and paired statement settings twice before binding the server socket.",
        "cost": "Lexical-only deployments skip hashing raw PDFs for fast container boot, meaning operators must rebuild chunks.jsonl after replacing a PDF."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Someone replaced the PDF under the same filename. Can the old index still be trusted? 08-source-bound-startup",
    "snippets": [
      "Suppose a revised Q2-report.pdf replaces yesterday’s file overnight without changing its name. A reader queries “Revenue,” follows the returned citation to page 4 of the updated PDF, and sees a completely different…",
      "The split comes down to what each route reads on startup. The default keyword service boots from pre-extracted passages and checks that all four build artifacts match each other without ever reopening the raw PDFs. By…",
      "Keyword startup binds four JSON and JSONL files together. At the center sits the source manifest, which ties each original filing’s cryptographic fingerprint to the passages extracted from it.",
      "Matching file hashes alone is not enough when structural metadata disagrees. If a test passage claims to live on page 3 of a report whose manifest records only two pages, every SHA-256 fingerprint can match the build…",
      "The installed command builds the application before it opens a network port. Figure 2 shows where the path splits.",
      "Supplying statement_source_dir without statement_fiscal_declarations aborts boot before loading the corpus because filenames alone never bind fiscal periods.",
      "With both paths omitted, /readyz can return ready while /v1/statement-candidates returns STATEMENT_INDEX_NOT_CONFIGURED. The first response tells us keyword search is available. The second explains why a request for a…",
      "To watch both paths respond to a silent file swap, the test below appends a single newline byte to a generated PDF. The already-running app keeps serving cell 2860 from memory, a fresh keyword-only boot still serves the…",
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
    "intro": "In my Browser RAG Notebook’s Horizon Photonics filing, Data Center Compute generated $11,240 million in fiscal 2025 revenue. When an early table view displayed only two of the company’s three divisions, Compute looked like 83.69% of total sales. Restoring one missing division drops that share to 75.84%, showing why accurate financial math requires checking the full denominator and exact fiscal column before dividing.",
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
          "quote": "…table view displayed only two of the company’s three divisions, Compute looked like 83.69% of total sales. Restoring one missing division drops that share to 75.84%, showing why accurate financial math requires checking the full denominator and exact…",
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
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Browser RAG notebook & SQL design",
      "what_it_is": "Financial RAG combines passage search with structured table lookups so analysts can compute segment revenue shares and year-over-year growth accurately instead of letting an AI model do mental arithmetic.",
      "why_this_happened": "In the Horizon Photonics FY2025 report, Data Center Compute earned $11,240 million. When an earlier view showed only Compute and Networking ($13,430M combined), Compute looked like 83.69% of revenue. Adding back the omitted Sovereign Cloud row ($1,390M) dropped the real share to 75.84%.",
      "visual_steps": [
        {
          "step": "1. Omitted division row",
          "detail": "Summing only two displayed rows ($11,240M + $2,190M = $13,430M) inflates Compute's share to 83.69%.",
          "state": "fail"
        },
        {
          "step": "2. Full 3-row denominator",
          "detail": "Restoring Sovereign Cloud ($1,390M) matches consolidated revenue ($14,820M), giving the true share of 75.84%.",
          "state": "fix"
        },
        {
          "step": "3. Year column bug",
          "detail": "Switching the query to FY2024 still returned 75.84% in the older engine because it defaulted to the first numeric column.",
          "state": "warn"
        },
        {
          "step": "4. Bind column & halt",
          "detail": "Bind the exact fiscal column (FY2024 = 69.39%), refuse unindexed years like FY2023, and check sums against totals.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Denominator",
          "plain": "The bottom number in a division; for revenue share it must equal total company revenue for the exact same fiscal year."
        },
        {
          "term": "Consolidated revenue",
          "plain": "The company-wide revenue total on the income statement used to confirm no business segment was dropped."
        },
        {
          "term": "Read-only SQL sandbox",
          "plain": "A restricted database account with row and time caps that runs deterministic table math outside language model weights."
        },
        {
          "term": "Scale conversion",
          "plain": "Translating units such as USD millions into USD billions; leaving units unchecked causes 1,000x reporting errors."
        }
      ],
      "tradeoff": {
        "instinct": "Let semantic search grab the top matching rows and divide by whatever numbers made it into the prompt.",
        "rule": "Route numeric questions to structured table lookup, bind the requested fiscal column explicitly, and verify segment sums against consolidated totals.",
        "cost": "Questions asking for missing years (FY2023) or unsupported currencies (Japanese yen) return an explicit refusal instead of a guessed ratio."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag A calculation can be correct for the wrong year. Check which rows the table query selected. 09-structured-data-rag",
    "snippets": [
      "At notebook revision 466bf45, the UI table printed only the two rows matched by keywords: Compute ($11,240 million) and Networking ($2,190 million). Adding just those two rows produces $13,430 million, which inflates…",
      "In any ratio, the denominator is the total you divide by. To calculate Compute’s share of company revenue, you have to divide its sales by all company divisions for that exact same year: 11,240 ÷ 14,820 ≈ 75.84% for…",
      "Switch the notebook question to FY2024: Compute earned $6,530M out of 6,530 + 1,810 + 1,070 = $9,410M (69.39%), yet the older engine still returned 75.84% because it defaulted to the first numeric column, FY2025.",
      "Three questions about one report led me to different places.",
      "A colleague asks how much Compute’s sales grew from Q1 FY2025 to Q1 FY2026. We need two numbers from the same quarterly row. The denominator for growth is the division’s own sales a year earlier.",
      "Back at the annual table, the earlier lookup could return matched: true even for FY2023. The revised lookup stops because the table has no FY2023 column. Both versions still leave currency conversion to the reader. The…",
      "In a database-backed design using Structured Query Language (SQL), the model sees only approved table and column schemas while a read-only database role executes parameterized queries under strict row and time limits. A…",
      "This Node.js example runs the notebook engine at version 466bf45 from the site repository root. It records the answer the engine gives for FY2024, then independently computes the share from that year’s three cells.",
      "Inside the browser notebook, structured lookup runs locally in JavaScript rather than hitting a live SQL server. In revision 466bf45, the illustrated SQL preview claimed only two matched rows even though the sum used…",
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
    "intro": "In my local LLM serving logs for Financial RAG, a quick check to list available models answered in 35 milliseconds while a short chat request timed out completely. At that exact moment, the same server was busy reading 236,798 tokens from one huge prompt. This note looks at why a fast health check can hide a saturated worker, where indexing bottlenecks actually sit, and how much work a follow-up question can safely reuse without returning the wrong fiscal year.",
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
          "quote": "…milliseconds while a short chat request timed out completely. At that exact moment, the same server was busy reading 236,798 tokens from one huge prompt. This note looks at why a fast health check can hide a saturated worker, where indexing bottlenecks…",
          "label": "236,798 tokens"
        },
        {
          "quote": "Unlike the queue-free notebook estimator, isolating prefix-cache savings requires replaying one prompt cold and warm on an idle worker, then replaying under slot contention. See Strata KV memory math and NVIDIA Financial RAG.",
          "label": "Strata KV memory math"
        }
      ],
      "05-generation-is-not-verification.html": [
        {
          "quote": "…next turn, they change just one word from “three” to “six,” which changes the true answer to $31,480 million on the exact same row of NVIDIA’s quarterly filing.",
          "label": "exact same row"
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
    "brief": {
      "project": "Financial RAG",
      "role": "Independent project · Financial RAG & local serving logs",
      "what_it_is": "This note covers how a RAG service scales both offline document indexing (CPU parsing and GPU embedding) and online serving (prefix caching, answer caching, and admission tracking) without leaking stale or mis-scoped answers.",
      "why_this_happened": "On a live local serving log, GET /v1/models answered in 35 milliseconds while a short chat request timed out behind a single 236,798-token request occupying the GPU slot. Meanwhile, a 0.96 semantic cache threshold treated an FY2024 question as a hit for an FY2025 answer.",
      "visual_steps": [
        {
          "step": "1. Health check misleads",
          "detail": "GET /v1/models returns in 35 ms because it bypasses the single GPU worker currently blocked on a 3-hour prefill.",
          "state": "warn"
        },
        {
          "step": "2. Ingestion bottleneck",
          "detail": "If CPU parses 120 chunks/s, GPU embeds 200/s, and DB writes 160/s, adding another GPU still caps throughput at 120/s.",
          "state": "ok"
        },
        {
          "step": "3. Semantic cache leaks",
          "detail": "FY2025 and FY2024 questions score 0.961 cosine similarity, so a threshold-only cache returns the wrong year's answer.",
          "state": "fail"
        },
        {
          "step": "4. Keyed reuse & admission",
          "detail": "Require exact fiscal qualifiers for answer reuse, share KV prefixes only on unchanged openings, and log admission wait times.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Time to first token",
          "plain": "TTFT: total time from sending a request until the first reply token appears, including queue wait and prefill."
        },
        {
          "term": "Prefix KV cache",
          "plain": "Saved attention key-value states for the unchanged opening tokens of a prompt so follow-up requests skip re-reading the document."
        },
        {
          "term": "Parquet staging",
          "plain": "Saving computed embeddings to disk before database loading so a failed write retries without recomputing on GPUs."
        },
        {
          "term": "Canary rollout",
          "plain": "Routing a small slice (such as 5%) of live traffic to a new version and rolling back if retrieval or faithfulness drops."
        }
      ],
      "tradeoff": {
        "instinct": "Reuse cached answers whenever query cosine similarity clears 0.96, or trust queue-free TTFT calculators under heavy load.",
        "rule": "Key answer caches on exact company, metric, period, unit, and permission scope, and separate queue wait from GPU prefill.",
        "cost": "Strict qualifier keys lower answer-cache hit rates, and warm prefix caching only helps when requests hit the same replica with an identical opening."
      }
    },
    "project": "Financial RAG",
    "aliases": [
      "NVIDIA Financial RAG"
    ],
    "keywords": "rag Run the same PDF twice and time each step to see what the cache saved. 10-production-scalability",
    "snippets": [
      "In our November 8, 2026 serving log, that single 236,798-token prompt eventually returned a two-token reply (OK), yet reading its input took 11,252.6 seconds (over three hours). Engineers call that input-reading pass…",
      "From a user’s perspective, time to first token (TTFT) starts the moment they submit a question and ends when the first word of the reply appears. Any request that times out before emitting a single token has no measured…",
      "Imagine a three-stage ingestion pipeline where CPU workers extract 120 passages per second, a GPU encodes 200 passages per second, and the database writes 160 per second. Because every passage must pass through all…",
      "Decoupling stages also prevents wasted GPU compute when storage hiccups. If a vector database write fails halfway through a batch, staging the finished embeddings in a Parquet file on disk first lets the loader retry…",
      "Each stage produces something the next stage can use.",
      "Suppose an analyst asks for NVIDIA’s net income for the three months ended July 28, 2024 and gets $16,599 million. On the next turn, they change just one word from “three” to “six,” which changes the true answer to…",
      "Caching saves compute by storing previous work under a lookup key, yet an answer cache key must separate every qualifier that could change the answer (including duration, fiscal year, unit, and permission scope), even…",
      "Prefix caching solves a safer reuse case. When two prompts share the exact same system instructions and filing excerpts at the start and differ only in the question at the end, the serving engine can reuse the attention…",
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
    "intro": "In WeFlow-Harness (a multi-agent chat and knowledge workspace shared by customers, welcoming bots, sales reps, and engineers), a customer asks the welcoming bot what the starter plan costs. The answer lives right there on a public onboarding FAQ, yet searching all four documents ranks three private memos ahead of it, drops the FAQ at the top-3 cutoff, and leaves the customer with an empty list.",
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
          "quote": "…starter plan costs. The answer lives right there on a public onboarding FAQ, yet searching all four documents ranks three private memos ahead of it, drops the FAQ at the top-3 cutoff, and leaves the customer with an empty list.",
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
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · Access control & context ledger",
      "what_it_is": "WeFlow-Harness is a multi-agent workspace harness that manages chat rooms, shared knowledge search, tool menus, and durable conversation memory across different user roles (clients, welcoming bots, sales reps, and developers).",
      "why_this_happened": "A customer asked the welcoming bot 'What does the starter plan cost?' The answer sat right there in a public onboarding FAQ, yet three private internal memos scored higher on the words in the question, took all three search slots, and were then stripped out, leaving the customer with an empty list.",
      "visual_steps": [
        {
          "step": "1. Search all docs first",
          "detail": "Searching before checking permissions ranks three internal memos (scores 14.2, 13.8, 12.9) ahead of the public FAQ (6.4).",
          "state": "warn"
        },
        {
          "step": "2. Cap at top 3 results",
          "detail": "Taking LIMIT 3 drops the fourth-place public FAQ before the permission filter even sees it.",
          "state": "fail"
        },
        {
          "step": "3. Post-filter strips memos",
          "detail": "Removing documents the welcoming role cannot read leaves zero results for a question with a public answer.",
          "state": "fail"
        },
        {
          "step": "4. Filter inside SQL first",
          "detail": "Move the role's allowed domains into the SQL WHERE clause before ranking so the public FAQ takes rank 1.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Role-based access control",
          "plain": "RBAC: mapping each caller role (client, welcoming, sales, dev) to the exact document domains and tools it may use."
        },
        {
          "term": "SQLite FTS5",
          "plain": "SQLite's built-in full-text search index used to rank keyword matches quickly inside a local database."
        },
        {
          "term": "Context ledger",
          "plain": "An append-only database log of full conversation turns with privacy flags so shorter prompt summaries never erase history."
        },
        {
          "term": "Provenance rank",
          "plain": "A conflict rule (user_fact > verified_system > ai_candidate) ensuring human-confirmed facts outrank AI guesses."
        }
      ],
      "tradeoff": {
        "instinct": "Run one global top-k search across all documents and filter out unauthorized rows afterward in application code.",
        "rule": "Apply role and domain eligibility inside the database query before any ranking cutoff or result limit.",
        "cost": "Queries cannot share one global top-k cache across roles, and hybrid search must carefully guard its keyword scan window."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A public price is missing when three private memos fill the search results. blog-weflow-harness",
    "snippets": [
      "Here is why that empty list happens. When a naive search pipeline fetches the top three keyword matches across the whole corpus first and strips unauthorized files afterward, three internal memos fill all three slots.…",
      "Flipping the order fixes the bug immediately: filter the candidate pool to the caller’s allowed domains before applying the result limit, and the public FAQ becomes the only eligible match and rises straight to rank 1.",
      "The third row of the diagram shows role-based access control (RBAC). In WeFlow’s standalone keyword search, the reader’s role determines which documents qualify before the search counts results. The next chapter follows…",
      "The table below shows realistic keyword scores for that starter-plan question. The welcoming bot has permission to read the onboarding FAQ, yet all three internal pricing memos outscore it because they repeat the…",
      "Because SQLite’s WHERE clause filters collections before sorting, only the FAQ remains eligible, so even LIMIT 1 returns it.",
      "The exact same check-order bug shows up in agent tool menus. Suppose a workspace registers only four tools, including one that sends live messages. Skipping the permission filter simply because four tools easily fit…",
      "Now run the exact same query as a sales representative, whose role permits reading internal pricing memos alongside public FAQs. Because all four documents pass the role filter, the three higher-scoring internal memos…",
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
    "intro": "In WeFlow-Harness’s SQLite hybrid search engine, a customer opens a public delivery notice from a direct link and copies the word “Wednesday” into the search box. Even though “Wednesday” sits right inside that public notice, adding a fortieth private team memo ahead of it suddenly makes the results empty because a shared 40-row database scan filled up before permissions ran.",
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
          "quote": "…though “Wednesday” sits right inside that public notice, adding a fortieth private team memo ahead of it suddenly makes the results empty because a shared 40-row database scan filled up before permissions ran.",
          "label": "the results empty"
        }
      ]
    },
    "concept": [
      "Pre-filtering",
      "Pre-filtering restricts the eligible records before a search limits how many matches it returns.",
      "Applying a result limit"
    ],
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · SQLite Role-based access control (RBAC) hybrid search & ledger",
      "what_it_is": "WeFlow-Harness's hybrid search combines SQLite full-text keyword search (FTS5) with semantic vector matching and a lossless conversation ledger so AI agents can look up public notices under Role-based access control (RBAC) without exposing private team memos.",
      "why_this_happened": "A customer opened a public delivery notice from a direct link and searched for 'Wednesday', a word printed right inside the notice. With 39 internal memos saved before it, the notice appeared; adding one more private memo (40 total) suddenly wiped the customer's search results completely empty.",
      "visual_steps": [
        {
          "step": "1. Shared 40-row FTS5 cap",
          "detail": "The hybrid keyword subquery scans at most 40 matching rows across the whole index without an ORDER BY or role filter.",
          "state": "warn"
        },
        {
          "step": "2. 40 private memos fill scan",
          "detail": "With 40 internal memos saved ahead of the notice, every slot goes to private rows and match 41 is never inspected.",
          "state": "fail"
        },
        {
          "step": "3. Intersect permitted IDs",
          "detail": "Filtering out the 40 private memos afterward leaves zero keyword hits, even if the caller raises display limit to 50.",
          "state": "fail"
        },
        {
          "step": "4. Pre-filter in SQL query",
          "detail": "Restrict the FTS5 scan to the caller's permitted domains before applying LIMIT so private volume never crowds out public docs.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Pre-filtering",
          "plain": "Restricting database candidates to authorized rows before applying any scan cap, ranking, or result limit."
        },
        {
          "term": "Scan cap vs display limit",
          "plain": "A scan cap bounds how many rows the database inspects internally; raising the display limit cannot recover dropped rows."
        },
        {
          "term": "SQLite WAL",
          "plain": "Write-ahead logging mode in SQLite that lets readers query safely while full conversation turns are appended."
        },
        {
          "term": "Reciprocal rank fusion",
          "plain": "Combining keyword rank and vector rank via 1 / (60 + rank); dropping off the keyword list cuts a document's score roughly in half."
        }
      ],
      "tradeoff": {
        "instinct": "Grab a quick 40-row sample from the shared full-text table and intersect it in Python with the user's allowed document IDs.",
        "rule": "Push role and domain filters directly into SQLite before LIMIT, and keep full raw turns in an immutable ledger behind summaries.",
        "cost": "Shared FTS5 word-frequency statistics can still shift slightly as private memos grow, and unknown roles fail closed with PermissionError."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A customer can open a delivery notice, but searching for Wednesday returns nothing. SQLite checks 40 matches. blog-weflow-02-rbac-ledger",
    "snippets": [
      "I reproduced this bug in a minimal SQLite full-text search (FTS5) test. When the public notice was saved after 39 private internal memos, the customer found it cleanly; saving just one more private memo ahead of it (40…",
      "A search pipeline often enforces two separate limits: an internal scan cap on how many rows the database checks and a display limit on how many hits it returns. Raising the display limit can never bring back a document…",
      "Saving the public notice before the 40 private memos made it reappear only because the unscored SQLite subquery lacked an ORDER BY clause, quietly depending on database insertion order rather than actual relevance.",
      "Compare how WeFlow’s different retrieval paths behave on that same 40-memo dataset. Both the browser demo and WeFlow’s standalone SQL keyword search filter down to the customer’s allowed domains inside the query before…",
      "The example above ran with vectors off. In a separate check, giving the query and the notice identical test vectors brought the notice back, even though the keyword search still missed it.",
      "Keep the 40 memos and switch from a customer to a sales representative. All 40 memos now belong in the readable set. The same search limit can still hide the public notice.",
      "An unknown role gets public documents in the standalone search. The hybrid search rejects it with PermissionError. For a support engineer, that error is a reason to check the role before investigating missing results.",
      "Even when a vector match brings the notice back, losing the keyword match can push it down the results. WeFlow gives a document credit for its place on each list, then adds the two amounts. This is reciprocal rank…",
      "Imagine a larger project with several public documents. The notice ranks first for keywords and third for meaning. If it drops out of the keyword list, it loses just over half its starting score.",
      "WeFlow then adjusts each score for its source. If the strongest matches fall below the confidence thresholds, it can still return an empty list.",
      "When a summary and a customer disagree, a reviewer needs the original words. WeFlow gives a customer’s statement more weight than a system record or an automated suggestion.",
      "Imagine a compacted chat summary claiming a refund takes “30 months” when the customer clearly remembers “30 days.” Because the support agent can open the original message in the ledger, checking the exact unit takes…",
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
    "intro": "In WeFlow-Harness, a read-only meeting assistant is allowed to check the time and read a project brief, never to send live messages. Because the workspace only had four tools total, an early-exit shortcut designed for small tool lists skipped filtering and handed the model a Send button anyway. Here is why a menu can never safely bypass the permission check, and how a second Python syntax check catches mismatched function calls across parallel agent branches.",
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
          "quote": "…tool lists skipped filtering and handed the model a Send button anyway. Here is why a menu can never safely bypass the permission check, and how a second Python syntax check catches mismatched function calls across parallel agent branches.",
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
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · Tool menu pruner & Git AST gate",
      "what_it_is": "WeFlow-Harness controls which MCP tools an AI assistant is offered in its prompt (filtering 34 tools down to 11 read-only ones when required) and runs a Python syntax-tree check before merging parallel agent branches.",
      "why_this_happened": "A read-only meeting assistant was supposed to see only two tools: check the clock and read a brief. Because the workspace had only four tools total, an early-exit shortcut for short menus ('if total <= 20, return all') bypassed the read-only filter and exposed a live Send button.",
      "visual_steps": [
        {
          "step": "1. Short-menu shortcut fires",
          "detail": "With 4 tools under a 20-tool cap, returning early before filtering exposes write actions like Send to a read-only session.",
          "state": "fail"
        },
        {
          "step": "2. Filter allowlist first",
          "detail": "Apply the read-only tool allowlist before any size shortcut; if the registry is missing, fail closed with an empty menu.",
          "state": "fix"
        },
        {
          "step": "3. Parallel Git rebase passes",
          "detail": "Branch A adds a required tax argument to calc(a, b) while Branch B calls calc(1, 2) in a new file with zero text conflict.",
          "state": "warn"
        },
        {
          "step": "4. AST gate blocks merge",
          "detail": "Parse the merged Python syntax trees, catch the 2-vs-3 argument mismatch at zero token cost, and reject integration.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Tool allowlist",
          "plain": "An explicit list naming which tools a role may see and call; missing allowlists fail closed instead of allowing defaults."
        },
        {
          "term": "AST",
          "plain": "Abstract syntax tree: Python's structured parse tree of functions and calls, used to catch mismatched arguments without an LLM."
        },
        {
          "term": "MCP",
          "plain": "Model Context Protocol: a standard interface for exposing tools like file lookup, calendars, or messaging to an AI agent."
        },
        {
          "term": "Prefix-cache stability",
          "plain": "Keeping approved tools in their original deterministic order so repeated prompts reuse saved KV cache blocks."
        }
      ],
      "tradeoff": {
        "instinct": "Skip filtering when a tool list is already small, and trust a conflict-free Git rebase to mean parallel code edits still match.",
        "rule": "Enforce the read-only allowlist before any size shortcut, verify permissions again at execution, and run a cross-file Python AST gate.",
        "cost": "Missing allowlist configs return an empty tool menu, and static AST checks cannot verify arguments unpacked dynamically with *args."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Remove tools a user cannot call, then check the code for callers that still try to use them. blog-weflow-03-mcp-pruner-ast",
    "snippets": [
      "Spotting a Send tool in the prompt schema tells us what the assistant was offered, even before it tries to click it. In this workspace, four tools exist under the Model Context Protocol (MCP): two read-only helpers…",
      "To prevent short-list leaks, WeFlow filters candidates against the session’s tool allowlist before checking how many tools remain. If no verified allowlist is configured, the pruner fails closed and returns an empty…",
      "Both halves of Figure 1 enforce the same discipline of checking contracts before taking a shortcut: the top half prunes a four-tool menu down to two read-only tools, while the bottom half inspects a merged Python branch…",
      "With a read-only registry in place, the clock and brief survive. Remove the registry and the menu is empty. Both runs start from the same four tools under the same 20-tool cap.",
      "A similar silent failure occurs when two contributors work in parallel Git worktrees on different files. Suppose Engineer A adds a required tax parameter to a shared pricing helper calc(a, b), while Engineer B adds a…",
      "Rather than spending LLM tokens to review the diff, WeFlow parses the merged Python files into an abstract syntax tree (AST) and compares every direct function call against the updated definition. Here the call passes…",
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
    "intro": "In WeFlow-Harness’s SQLite background job queue, Worker A claims job 42 and then stops responding. Once its 30-second timeout expires, Worker B takes over job 42 at second 31. One second later, Worker A wakes up and submits its delayed result for the exact same job ID. Without a per-attempt lease token, nothing stops the stalled worker from overwriting B’s work.",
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
          "quote": "…delayed result for the exact same job ID. Without a per-attempt lease token, nothing stops the stalled worker from overwriting B’s work.",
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
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · Queue leases, OOM guards & console UI",
      "what_it_is": "WeFlow-Harness coordinates background agent workers through a SQLite job queue, host memory guards, and a multi-panel operations console so stalled workers, double timers, or slow endpoints do not corrupt state.",
      "why_this_happened": "Worker A claimed job 42 with a 30-second lease and went silent. At second 31, Worker B reclaimed job 42. One second later, Worker A woke up and tried to publish its stale result under the same job ID 42, threatening to overwrite Worker B's active run.",
      "visual_steps": [
        {
          "step": "1. Worker A claims job 42",
          "detail": "SQLite BEGIN IMMEDIATE assigns job 42 to owner A with unique lease token tok_A for 30 seconds.",
          "state": "ok"
        },
        {
          "step": "2. Lease expires; B takes over",
          "detail": "At second 31, Worker B atomically reclaims job 42 and replaces tok_A with a fresh token tok_B.",
          "state": "warn"
        },
        {
          "step": "3. Stale A posts at 32s",
          "detail": "Worker A wakes up and submits tok_A; the hub rejects the stale token even though job 42 matches.",
          "state": "fail"
        },
        {
          "step": "4. Active B commits at 33s",
          "detail": "Worker B submits active owner B and tok_B, committing the result cleanly while memory and timer guards fence new batches.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Job lease",
          "plain": "Temporary ownership of a queued job paired with a per-attempt token so a stalled worker loses write authority after timeout."
        },
        {
          "term": "BEGIN IMMEDIATE",
          "plain": "A SQLite transaction command that grabs the write lock upfront so two workers cannot claim the same job simultaneously."
        },
        {
          "term": "OOM watermark",
          "plain": "A host RAM and GPU memory ceiling that defers new background batches before the OS kills active workers."
        },
        {
          "term": "Promise.all stall",
          "plain": "A JavaScript UI bug where waiting for every panel request together leaves fast panels blank behind one slow endpoint."
        }
      ],
      "tradeoff": {
        "instinct": "Accept any completion carrying a valid job ID, and load every dashboard panel inside a single Promise.all call.",
        "rule": "Require both current owner and fresh lease_token on job completion, decouple console panel fetches, and stage web builds before cutover.",
        "cost": "A lease token guards queue writes only; it cannot undo an external email or chat message a stalled worker already dispatched."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Two workers finish the same job after a reassignment. Which one can publish the result? blog-weflow-04-production-ops",
    "snippets": [
      "Worker A originally had a 30-second window to finish or renew its claim on job 42. Once that window lapsed and Worker B took over, both workers still carried the exact same job number, so only a fresh claim token can…",
      "A job lease grants one worker temporary exclusive ownership of a queued task and pairs it with a unique per-attempt token. Comparing the token on every incoming upload against the token stored in the queue separates…",
      "Job 42 keeps the same row ID across retries, yet Worker B’s reclaim atomically replaces tok_A with tok_B. Requiring every completion call to match both owner and lease_token blocks Worker A’s late upload at the database…",
      "To keep two workers from claiming the same job at the exact same millisecond, SQLite runs claims inside BEGIN IMMEDIATE, acquiring the write lock upfront so competing workers serialize cleanly.",
      "The top lane of Figure 1 follows job 42 changing owners across a lease timeout, while the bottom lane applies the same zero-clobber discipline to console web releases so open browser tabs keep loading their assets…",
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
    "intro": "In WeFlow-Harness’s outbound messaging service, an agent sends a corrected total to the team chat and the network connection drops before any reply returns. A teammate still sees the old number and asks for a resend, yet retrying immediately could post a second copy if the server already saved the first one. An email reply hits the exact same unknown-outcome trap whenever a socket times out mid-send.",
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
          "quote": "In WeFlow-Harness’s outbound messaging service, an agent sends a corrected total to the team chat and the network connection drops before any reply returns. A teammate still sees the old number and asks for a resend, yet retrying immediately could post a…",
          "label": "the team chat"
        }
      ],
      "blog-universal-email-mcp.html": [
        {
          "quote": "…asks for a resend, yet retrying immediately could post a second copy if the server already saved the first one. An email reply hits the exact same unknown-outcome trap whenever a socket times out mid-send.",
          "label": "email reply"
        }
      ],
      "blog-weflow-04-production-ops.html": [
        {
          "quote": "In WeFlow-Harness’s public snapshot, growth_registry.py marks a post PUBLISHED only when a remote post ID comes back and holds missing IDs in AMBIGUOUS_MANUAL_CHECK (registry test; Chapter 14 covers worker lease ownership).",
          "label": "Chapter 14"
        }
      ]
    },
    "concept": [
      "Delivery reconciliation",
      "A sender compares an intended message with records from the destination to determine what happened after a timeout.",
      "Matching a delivery"
    ],
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · Outbound delivery reconciliation",
      "what_it_is": "WeFlow-Harness's distribution registry tracks outbound messages sent from an agent to team chat rooms and prevents duplicate posts when network connections drop mid-request.",
      "why_this_happened": "An agent sent a corrected total ('Total: 42') to the Amber room and the network connection dropped before a reply came back. A teammate still saw the old total and asked for a resend, yet retrying blindly would post a second copy if the server had already saved the first one.",
      "visual_steps": [
        {
          "step": "1. Record intent first",
          "detail": "Save project, room ('amber'), operation_key ('correction-2'), and SHA-256 of the exact text before calling the API.",
          "state": "ok"
        },
        {
          "step": "2. Network drops mid-send",
          "detail": "The HTTP send times out; the worker has no remote event_id and leaves delivery status open.",
          "state": "warn"
        },
        {
          "step": "3. Read back target room",
          "detail": "Query the Amber room for rows matching all four fields and deduplicate returned event_id values across pages.",
          "state": "ok"
        },
        {
          "step": "4. Require 1 unique ID",
          "detail": "Mark PUBLISHED only when exactly 1 distinct event_id matches; hold 0 or 2+ matches in AMBIGUOUS_MANUAL_CHECK.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Delivery reconciliation",
          "plain": "Comparing a recorded send intent against destination room records after a timeout to learn whether a post landed."
        },
        {
          "term": "operation_key",
          "plain": "A unique identifier for one logical send (like 'correction-2') so readback never confuses a new fix with an earlier post."
        },
        {
          "term": "event_id deduplication",
          "plain": "Counting distinct destination IDs so one post repeated across two pagination pages ([event-17, event-17]) still counts as 1."
        },
        {
          "term": "AMBIGUOUS_MANUAL_CHECK",
          "plain": "A fail-closed hold state pausing automated retries until a human verifies whether zero or multiple copies exist."
        }
      ],
      "tradeoff": {
        "instinct": "Retry immediately whenever a chat or mail API times out because the caller received no confirmation.",
        "rule": "Record intent with a body digest before sending, read back the destination room, and publish only on one unique matching event_id.",
        "cost": "Timed-out messages stay held for human review when 0 or 2+ IDs match, trading automatic retry speed to prevent duplicate totals."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A call timed out. Look for a separate event that tells you whether the action happened. blog-weflow-05-evidence-and-completion",
    "snippets": [
      "From the sender’s side, a timeout before the server writes and a timeout right after the server writes look completely identical. Blindly clicking resend fixes the first case and posts a confusing duplicate total in the…",
      "Delivery reconciliation compares what our worker intended to post against what actually appears in the target room. Before touching the network, the worker writes four fields locally: project=\"demo\", room=\"amber\",…",
      "For rows matching all four fields, the reconciler counts distinct event_id values rather than raw page rows.",
      "A second page of results can repeat the last post from the first page. The worker counts event-17 once even if both pages include it. A second ID for the same correction sends the case to a person for review.",
      "The helper runs four searches. Only the last one finds exactly one distinct matching post. Change the operation on that post to original and the match disappears.",
      "In WeFlow-Harness’s public snapshot, growth_registry.py marks a post PUBLISHED only when a remote post ID comes back and holds missing IDs in AMBIGUOUS_MANUAL_CHECK (registry test; Chapter 14 covers worker lease…",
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
    "intro": "In WeFlow-Harness’s SQLite review queue, the app crashes right as you save a weekly update draft. After restarting, you fix a typo and save again under the same campaign ID, yet the reviewer opens the draft and finds the original typo still sitting there. Because the queue treats a matching key as a network retry rather than an overwrite, you have to track which wording the reviewer approves.",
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
          "quote": "…Because the queue treats a matching key as a network retry rather than an overwrite, you have to track which wording the reviewer approves.",
          "label": "the reviewer approves"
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
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · Durable SQLite draft queue",
      "what_it_is": "WeFlow-Harness's SocialDistributionHub stages agent-written posts in a SQLite review queue with a fixed pending cap so every draft survives restarts and awaits human approval before publishing.",
      "why_this_happened": "The app crashed right as a user saved a weekly update draft. After restarting, the user fixed a typo and clicked save again under the same campaign ID (weekly-01), only for the reviewer to open the draft and find the original typo still sitting there.",
      "visual_steps": [
        {
          "step": "1. First save hits disk",
          "detail": "SQLite persists draft (A, weekly-01, offline-fixture) with body 'Original' before the crash.",
          "state": "ok"
        },
        {
          "step": "2. Restart + edit same key",
          "detail": "Saving 'Corrected' under the exact same key weekly-01 hits INSERT OR IGNORE and replays 'Original' untouched.",
          "state": "warn"
        },
        {
          "step": "3. Mint new campaign ID",
          "detail": "Assigning a fresh key weekly-03 writes 'Corrected' into the free slot without overwriting the reviewer's copy.",
          "state": "fix"
        },
        {
          "step": "4. Capacity brake fires",
          "detail": "Once 2 of 2 pending slots fill, further stage calls stop immediately with NOOP_WATERMARK_BRAKE before key lookup.",
          "state": "ok"
        }
      ],
      "glossary": [
        {
          "term": "Idempotency key",
          "plain": "A composite key (project, campaign, platform) that lets the queue recognize a network retry and return the existing draft."
        },
        {
          "term": "INSERT OR IGNORE",
          "plain": "A SQLite command that inserts a new row if the primary key is unused and leaves the existing row untouched on collision."
        },
        {
          "term": "NOOP_WATERMARK_BRAKE",
          "plain": "A queue-capacity guard that blocks new draft writes once pending drafts reach the configured limit."
        },
        {
          "term": "Upsert",
          "plain": "An insert-or-overwrite database write; avoided here so a delayed retry from an older worker cannot clobber a newer draft."
        }
      ],
      "tradeoff": {
        "instinct": "Overwrite the stored draft body whenever a save request arrives with an existing campaign ID.",
        "rule": "Treat same-key writes as idempotent replays via INSERT OR IGNORE, check queue capacity first, and require a new key for edits.",
        "cost": "Callers cannot edit a draft in place under the same ID; they must version campaign IDs or fold a body hash into the key."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Restart the queue with a draft pending. Check for duplicate drafts and count how many jobs can wait. blog-weflow-06-durable-draft",
    "snippets": [
      "The first save actually finished writing to SQLite before the process crashed. When I restarted the app and saved my typo fix under the exact same campaign ID (weekly-01), the queue recognized the key on disk and…",
      "An idempotency key lets a queue distinguish a harmless network retry from a brand-new draft. WeFlow keys each staged post on the composite tuple (project, campaign, platform) via SQLite’s INSERT OR IGNORE: as long as…",
      "WeFlow also enforces its pending-draft ceiling before checking the key. Once a project fills its pending slots (2 of 2 here), any new stage call stops immediately with NOOP_WATERMARK_BRAKE, and callers inspect existing…",
      "Compare calls 3 and 5 in the trace below, which send the exact same “Corrected” text under weekly-01. On call 3, one pending slot is still free, so SQLite checks the key and replays “Original.” By call 5, draft…",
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
    "intro": "In WeFlow-Harness, Forge stores versioned project drafts while Grass answers questions inside team chat rooms. When the Packaging team asks in its group chat whether Thursday is confirmed, a global search surfaces a note reading “Thursday approved.” Only checking the source of that message reveals it came from a different team’s private thread, meaning an unscoped lookup both leaks a secret decision and misstates Packaging’s own pending schedule.",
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
          "quote": "…group chat whether Thursday is confirmed, a global search surfaces a note reading “Thursday approved.” Only checking the source of that message reveals it came from a different team’s private thread, meaning an unscoped lookup both leaks a secret…",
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
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Collaborative open-source agent harness · PowerContext, Grass memory & Forge console",
      "what_it_is": "In WeFlow-Harness, Forge tracks versioned project drafts while Grass answers questions inside team chat rooms using PowerContext room-scoped retrieval, an append-only memory ledger, and bounded fault recovery.",
      "why_this_happened": "The Packaging team asked in its group chat whether Thursday was approved. Searching all records by newest timestamp surfaced 'Thursday approved' from another project's private chat, both leaking a secret decision and falsely telling Packaging its pending deadline was approved.",
      "visual_steps": [
        {
          "step": "1. Global recency leaks",
          "detail": "Picking the newest matching note across all rooms returns another team's private 'Thursday approved' thread.",
          "state": "fail"
        },
        {
          "step": "2. Filter by room scope",
          "detail": "Bind the query to Packaging's authorized scope first, dropping private threads and returning Revision 2 (Thursday, pending).",
          "state": "fix"
        },
        {
          "step": "3. Append-only DAG ledger",
          "detail": "Record memory compaction in append-only compaction_dag_edges and wrap external quotes in <untrusted_evidence>.",
          "state": "fix"
        },
        {
          "step": "4. Bound transport stalls",
          "detail": "Trip a 3-state circuit breaker after 2 vision timeouts, retry stale MCP 404 once, and step poller backoff (3s, 15s, 60s).",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Room scope",
          "plain": "The exact set of project records an assistant is allowed to read when replying inside a specific group chat."
        },
        {
          "term": "DAG compaction",
          "plain": "Linking summarized memory checkpoints to raw turns in an append-only directed acyclic graph so audit trails stay intact."
        },
        {
          "term": "Circuit breaker",
          "plain": "A 3-state fault guard (closed, open, half_open) that pauses calls to a dead local vision service for 300s after two failures."
        },
        {
          "term": "MCP 404 session",
          "plain": "An expired remote tool session ID; clearing it once for a fresh initialize handshake recovers cleanly without retry loops."
        }
      ],
      "tradeoff": {
        "instinct": "Rank every note by recency or edit summary rows in place, and keep retrying stalled local vision or MCP endpoints until they respond.",
        "rule": "Filter by room scope before picking the latest revision, compact via append-only DAG edges, and bound every dependency failure.",
        "cost": "Strict room scoping depends on accurate caller room binding, and an open circuit breaker skips local vision calls for 300s during outages."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Ask Forge and Grass the same question in private and in a group. Which messages can each search? blog-weflow-07-context-in-a-real-workflow scoped recall",
    "snippets": [
      "Here are the three sample notes sitting in the workspace. Because the private chat note contains both “Thursday” and “approved” with the newest timestamp, any naive recency lookup treats it as the strongest answer.",
      "Inside the Packaging group chat, only Packaging’s own two drafts are authorized. Comparing them shows that Revision 2 pushed the deadline from Wednesday to Thursday while approval remained open.",
      "Quoting another team’s private thread inside Packaging causes two failures at once: it leaks a confidential decision to unauthorized readers and falsely tells Packaging its own schedule is approved.",
      "Room scope restricts which project records an assistant may read before ranking or recency ever runs. In our architecture, Forge holds versioned project documents while Grass resolves only the scopes authorized for the…",
      "The second draft supplies both the new date and the status. A reply can cite the change in one sentence.",
      "Move the question to a different room. The same search now has a different set of sources to draw on.",
      "A deadline tells the team when work is due. Approval needs a decision from someone authorized to make it. If that person adds “Approved on Thursday” to the second draft, the answer changes with the permissions intact.",
      "The lookup selects the newest revision of each document after it has filtered by room. Taking the newest note across all rooms first could select a private revision and hide the usable one.",
      "A queued sales email poses a similar question. A draft tells the team what it intended to send. A matching delivery record tells it what reached the destination.",
      "Room scoping settles who may read a note, yet long-running team chats expose a second memory trade-off: updating summary rows in place destroys auditability, while appending raw turns forever bloats context until stale…",
      "In our team’s Grass R35 and R36 memory ledger, retired automated policy rows kept resurfacing beside current conversations, while SQLite BEFORE UPDATE triggers rightly blocked in-place edits on lossless_turns and…",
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
    "intro": "In WeFlow-Harness’s automated lead screener, a sales team asks a language model to score ten prospective buyer companies in one batch. When the response cuts off midway through the seventh company, strict JSON parsing rejects the whole list and leaves all ten score cells blank even though six companies finished cleanly. Once you split the run into one request per company, you still need to tell a genuine 0.0 rejection apart from a failed blank call so only unfinished records get another review.",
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
          "quote": "…company, you still need to tell a genuine 0.0 rejection apart from a failed blank call so only unfinished records get another review.",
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
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · Lead screening & selective retry",
      "what_it_is": "WeFlow's Forge lead screener asks a language model to compare prospective industrial buyers against a product brief and record a fit_score between 0.0 and 1.0 alongside a short reason.",
      "why_this_happened": "A sales team asked the model to score ten companies in one big JSON array. The model cut off midway through company seven, breaking JSON parsing and throwing away all six finished scores. Later, a naive Python retry check ('if not score') mistakenly re-queued genuine 0.0 rejections.",
      "visual_steps": [
        {
          "step": "1. Batch JSON truncates",
          "detail": "Asking for all 10 companies in one JSON array loses all 6 completed rows when company 7 cuts off before ']'.",
          "state": "fail"
        },
        {
          "step": "2. Save one call per row",
          "detail": "Run and commit one request per company so C01 (0.8) and C02 (0.0) persist even when C03 returns an empty reply.",
          "state": "fix"
        },
        {
          "step": "3. Zero vs null bug",
          "detail": "In Python, 'if not score' treats valid 0.0 (restaurant gear non-buyer) the same as None, wasting retries on C02.",
          "state": "warn"
        },
        {
          "step": "4. Retry only score is None",
          "detail": "Check 'score is None' so only unfinished C03 re-enters the queue, and report '1 candidate · 2 of 3 scored'.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Selective retry",
          "plain": "Re-queuing only records whose scoring call failed and left fit_score as None, never re-running completed 0.0 decisions."
        },
        {
          "term": "fit_score 0.0 vs None",
          "plain": "0.0 means the model finished reviewing the company and rejected it; None means no valid score arrived yet."
        },
        {
          "term": "JSON truncation",
          "plain": "An incomplete structured reply cut off before its closing bracket, causing strict JSON parsers to reject the entire batch."
        },
        {
          "term": "Readiness vs health",
          "plain": "An HTTP socket can respond healthy while zero valid scores exist; readiness requires positive evidence of completed work."
        }
      ],
      "tradeoff": {
        "instinct": "Pack ten companies into one prompt to save input tokens, then re-run any row where 'not score' is truthy.",
        "rule": "Persist each company's score in its own transaction and retry strictly on 'score is None' while validating non-empty source excerpts.",
        "cost": "One request per company repeats the system prompt ten times, and an explicit pre-check is needed so garbled inputs do not emit 0.0."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow A blank score and a zero mean different things. Find out whether the model ever ran the review. blog-weflow-08-qualify-one-record",
    "snippets": [
      "Forge compares prospective industrial buyers against a product brief to help salespeople prioritize outreach. The first prototype tried to save prompt tokens by asking for all ten company scores in one JSON array and…",
      "When the output hit a token limit on entry seven, the string started with [ and stopped before the closing ]. Because a strict JSON parser refuses any truncated array, the job threw away all six completed company scores…",
      "Switching to one model call per company repeats the instructions ten times, yet it lets Forge commit each valid score in its own transaction the moment it arrives. If company seven truncates or times out, the other nine…",
      "Each completed reply stores a buyer type, a short reason, and a numeric fit_score from 0.0 to 1.0. A score of 0.0 is a valid finished rejection (for example, a restaurant supplier that does not buy industrial valves),…",
      "The smaller example follows three companies. A salesperson can review C01, skip the restaurant supplier C02 and wait for C03.",
      "Python represents the missing score as None. The other two values, including 0.0, are valid numbers.",
      "In Python, both 0.0 and None evaluate as falsy, so writing if not score accidentally re-queues finished non-buyer C02 alongside failed record C03. Testing explicitly with if score is None isolates C03 alone.",
      "A clear report separates qualification counts from completion progress so salespeople know both how many leads look promising and how many companies still await a score.",
      "In our three-company example, the status bar reads “1 candidate · 2 of 3 companies scored,” making it obvious that C02 already received a zero while C03 is still pending.",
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
    "intro": "In WeFlow-Harness’s PowerContext search engine, a Packaging teammate searches for “release window” with a Packaging project boost enabled. Packaging’s Thursday announcement lands at rank 1 right where expected, yet result 2 quietly exposes Training’s private Tuesday onboarding schedule to someone who should read only the Packaging chat. This note explains why a soft ranking boost can never replace hard room-scope access filtering.",
    "out": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "incoming": [
      "blog-weflow-07-context-in-a-real-workflow.html"
    ],
    "context": {
      "blog-weflow-07-context-in-a-real-workflow.html": [
        {
          "quote": "…right where expected, yet result 2 quietly exposes Training’s private Tuesday onboarding schedule to someone who should read only the Packaging chat. This note explains why a soft ranking boost can never replace hard room-scope access filtering.",
          "label": "read only the Packaging chat"
        }
      ]
    },
    "concept": [
      "Access filtering",
      "An access filter removes records the reader lacks permission to see before search ranks the remaining matches.",
      "Room permissions"
    ],
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Open-source agent harness · Room-scoped retrieval & Systems Lab",
      "what_it_is": "WeFlow-Harness's PowerContext retrieval engine lets teammates search announcements across chats while enforcing hard room boundaries so a project hint can rank results without leaking another team's private schedule.",
      "why_this_happened": "A Packaging teammate searched for 'release window' with a Packaging preference boost turned on. Packaging's Thursday note appeared first, making the screen look right at a glance, yet result #2 exposed Training's private Tuesday onboarding schedule to someone without Training access.",
      "visual_steps": [
        {
          "step": "1. Soft 2x boost loses",
          "detail": "Heading matches give Training 6 points while body matches with a 2x Packaging boost give only 4, so Training ranks #1.",
          "state": "warn"
        },
        {
          "step": "2. 4x boost hides leak",
          "detail": "Raising the boost to 4x puts Packaging first (8 vs 6), yet Training's private Tuesday date still leaks in slot #2.",
          "state": "fail"
        },
        {
          "step": "3. Hard access filter first",
          "detail": "Remove every document outside Packaging's allowed room before scoring so Training never enters the candidate list.",
          "state": "fix"
        },
        {
          "step": "4. Distinguish no-match",
          "detail": "Verify that Packaging's rollback message P2 dropped out for lacking 'release window', not because of permissions.",
          "state": "ok"
        }
      ],
      "glossary": [
        {
          "term": "Access filtering",
          "plain": "Removing unauthorized records before search scores or ranks anything, so no boost or keyword score can pull them back."
        },
        {
          "term": "Project hint / boost",
          "plain": "A soft ranking multiplier favoring one project's notes; useful for ordering permitted results, never safe for access control."
        },
        {
          "term": "PowerContext",
          "plain": "WeFlow's context retrieval layer that resolves authorized room scopes before reading messages or project records."
        },
        {
          "term": "Excerpt truncation",
          "plain": "Cutting a search snippet too early (like stopping at 'Thursday') and hiding critical qualifiers ('Approval is pending')."
        }
      ],
      "tradeoff": {
        "instinct": "Boost the user's current project in the search formula so its notes float to the top of a shared index.",
        "rule": "Apply hard room-scope access filtering before ranking, and keep project hints strictly as a tie-breaker inside permitted records.",
        "cost": "Callers must pass an explicit verified room scope on every query; relying on an obvious project hint alone will fail closed."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Search for a release date shared by two teams. Which schedule can you see? blog-weflow-09-project-hint-and-scope",
    "snippets": [
      "Both team announcements contain the phrase “release window.” Giving Packaging a ranking multiplier can push Packaging’s note into first place while still leaving Training’s private message visible right underneath it.",
      "Snippet length matters too: if search truncates Packaging’s preview right after “Thursday,” readers miss the closing words warning that approval is still pending.",
      "Because search engines typically weight title matches higher than body prose, Training placing “release window” in its heading starts it off with an advantage over Packaging’s body match.",
      "To see why a preference boost cannot act as a permission wall, suppose heading terms earn 3 points, body terms earn 1 point, and a Packaging hint doubles Packaging’s score:",
      "Cranking the project boost up to 4× lifts Packaging to 8 points against Training’s 6, producing the exact screen from the opening paragraph: Packaging sits at rank 1, yet Training’s private Tuesday schedule is still…",
      "Adding a third message inside Packaging shows the opposite mistake: assuming every missing message was hidden by permissions. Message P2 reads “The rollback owner will review the migration.” Everyone in Packaging has…",
      "Access filtering removes every record outside the caller’s authorized scope before scoring begins. Once unauthorized rooms are excluded upfront, ranking boosts can safely reorder permitted hits without ever pulling a…",
      "I built this three-passage test into the Systems Lab scope exercise specifically so you can spot the hidden leak in slot 2: with a 4× boost, Packaging leads both views, yet only the hard-filtered list strips Training…",
      "Two quick checks confirm the boundary works in both directions. Searching for rollback brings Packaging’s P2 back into both views because it is both authorized and relevant; keeping release window while flipping the…"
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
    "intro": "Grass (WeFlow-Harness’s Windows desktop chat adapter) saves a window handle number so it knows where to paste approved replies into a team chat. After the chat client closes and restarts, Windows reuses window handle 101 for a completely different team’s conversation that happens to share the title “Support.” Just like a shared model name can hide which server answered, a recycled handle and matching window title can trick a desktop assistant into pasting a message into the wrong room.",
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
          "quote": "…window handle 101 for a completely different team’s conversation that happens to share the title “Support.” Just like a shared model name can hide which server answered, a recycled handle and matching window title can trick a desktop assistant into…",
          "label": "a shared model name"
        }
      ]
    },
    "concept": [
      "Window identity",
      "Window identity tells a desktop assistant which conversation a window currently displays.",
      "Checking the destination"
    ],
    "brief": {
      "project": "WeFlow-Harness",
      "role": "Collaborative open-source agent harness · Windows UI Automation desktop adapter",
      "what_it_is": "Grass's Windows desktop adapter connects WeFlow-Harness to a local desktop chat client using Windows UI Automation (UIA) so an agent can read room threads and paste approved drafts into the right conversation window.",
      "why_this_happened": "Grass remembered window handle 101 for Packaging's 'Support' chat. After the chat app closed and restarted, Windows recycled handle number 101 for a different team's chat that was also titled 'Support'. Both the handle and window title still matched right as Grass prepared to paste.",
      "visual_steps": [
        {
          "step": "1. Handle 101 recycled",
          "detail": "After restart, IsWindow(101) still returns true and the title reads 'Support', yet another team now owns handle 101.",
          "state": "warn"
        },
        {
          "step": "2. Check UIA AutomationId",
          "detail": "Live UIA metadata on handles 101 and 102 reports identifier B instead of Packaging's saved identifier A, halting the worker.",
          "state": "fail"
        },
        {
          "step": "3. Rediscover handle 103",
          "detail": "Scanning open chat windows finds identifier A on reopened window 103, even though its display title was renamed.",
          "state": "ok"
        },
        {
          "step": "4. Re-verify right at paste",
          "detail": "Re-check identifier A right before pasting and read the input box back before Send; hold the draft if identity drifts.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "HWND (window handle)",
          "plain": "A temporary numeric ID Windows assigns to an open window; once closed, Windows can recycle the same number for another window."
        },
        {
          "term": "Window identity",
          "plain": "Proof of which actual conversation lives inside a desktop window, verified via persistent UIA properties rather than title or handle."
        },
        {
          "term": "UIA & AutomationId",
          "plain": "Windows UI Automation is the OS accessibility tree; AutomationId is a control identifier that identifies a chat across title changes."
        },
        {
          "term": "Paste-readback guard",
          "plain": "Reading the chat input box back after pasting and aborting Send if focus theft caused text mismatch."
        }
      ],
      "tradeoff": {
        "instinct": "Trust IsWindow(hwnd) plus a matching window title to confirm a desktop chat window is still the same conversation.",
        "rule": "Treat HWND as a cache hint only, verify window class and UIA AutomationId before and right at paste, and read back text before Send.",
        "cost": "Drafts pause for rediscovery whenever a window switches mid-startup, and the adapter breaks on desktop apps that randomize AutomationId."
      }
    },
    "project": "WeFlow-Harness",
    "aliases": [
      "WeFlow",
      "We Flow"
    ],
    "keywords": "weflow Windows reused a window handle. How can the app tell which chat it is about to open? blog-weflow-10-window-identity",
    "snippets": [
      "In this failure scenario, Grass originally saved Windows handle 101 for Packaging’s “Support” chat. After someone closes and reopens the chat app, Windows hands number 101 to another team’s “Support” window, so both the…",
      "The Win32 call IsWindow confirms only that a numeric window handle (HWND) points to some open window right now. True window identity requires verifying which conversation actually lives inside that window before reading…",
      "Instead of trusting titles or recycled handles, Grass inspects Windows UI Automation (UIA), Windows’ built-in accessibility tree. When Grass first bound to Packaging’s chat, UIA reported control identifier A, whereas…",
      "Whenever a draft is ready to paste, Grass verifies the target window in three ordered steps:",
      "Checking the identifier also solves the flip side when a window title changes. In the three-window scenario below, both windows titled “Support” report identifier B and get skipped, while reopened window 103 still…",
      "The December 11 update halts the window worker whenever live UIA identity diverges from the saved binding, and our December 28 pre-send paste-readback guard reads the chat input box back after pasting, normalizes…",
      "Even after rediscovery finds the right window, a user or notification can switch the active chat during the fraction of a second while the worker prepares to paste. In the Python check below, found holds the first UIA…",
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
    "intro": "Agent Continue lets web AI chats like ChatGPT or Claude run tools on your Windows PC through a local background helper called the Windows bridge. After a computer restart, the Chrome extension popup can still display a green Connected badge even while opening a local file fails. To find out why, check which version of the Windows bridge answered and whether it accepted this browser’s pairing key, or blocked the call because someone paused the bridge.",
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
          "quote": "…popup can still display a green Connected badge even while opening a local file fails. To find out why, check which version of the Windows bridge answered and whether it accepted this browser’s pairing key, or blocked the call because someone paused the…",
          "label": "version of the Windows bridge"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "…while opening a local file fails. To find out why, check which version of the Windows bridge answered and whether it accepted this browser’s pairing key, or blocked the call because someone paused the bridge.",
          "label": "accepted this browser’s pairing key"
        },
        {
          "quote": "…same habit of checking live state at the right boundary carries into a click requested after permissions changed and a key rejected after a restart.",
          "label": "a key rejected after a restart"
        }
      ],
      "blog-ac-02-security-relay.html": [
        {
          "quote": "…and check tool behavior again after restart. The same habit of checking live state at the right boundary carries into a click requested after permissions changed and a key rejected after a restart.",
          "label": "a click requested after permissions changed"
        }
      ]
    },
    "concept": [
      "Bridge diagnostics",
      "Bridge diagnostics identify where a request stops on its way from the browser to a tool.",
      "Six separate checks"
    ],
    "brief": {
      "project": "Agent Continue",
      "role": "Open-source project creator & maintainer · Browser extension + Windows bridge",
      "what_it_is": "Agent Continue lets web AI chats like ChatGPT or Claude run tools on your Windows PC through a Chrome extension paired with a local helper service called the Windows bridge.",
      "why_this_happened": "Right after a Windows restart, the extension popup showed a green Connected badge, yet asking the chat to open a local file still failed with an access error.",
      "visual_steps": [
        {
          "step": "1. Popup checks /readyz",
          "detail": "A local server answers HTTP 200 on loopback, so the browser lights up its green Connected badge.",
          "state": "ok"
        },
        {
          "step": "2. Chat requests a local file",
          "detail": "The extension sends its stored pairing key over loopback to the protected file-tool endpoint.",
          "state": "warn"
        },
        {
          "step": "3. Bridge rejects the request",
          "detail": "HTTP 403 invalid_extension_token flags a stale key; HTTP 423 bridge_paused flags a deliberate human pause.",
          "state": "fail"
        },
        {
          "step": "4. Run L1 to L6 in order",
          "detail": "Six layered checks locate the exact failing boundary without erasing an active operator pause.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "403 invalid_extension_token",
          "plain": "HTTP Forbidden reply showing the Windows bridge rejected this browser profile's stored pairing key."
        },
        {
          "term": "423 bridge_paused",
          "plain": "HTTP Locked reply showing a person deliberately paused tool execution with the kill switch."
        },
        {
          "term": "MV3 & DPAPI",
          "plain": "Chrome Manifest V3 (browser extension runtime) and Windows Data Protection API (per-user key encryption)."
        },
        {
          "term": "stdio & L1 to L6",
          "plain": "Standard input/output (direct local pipe between programs) and six ordered diagnostic layers from browser to kill switch."
        }
      ],
      "tradeoff": {
        "instinct": "Trust the green Connected badge and reinstall or restart the bridge whenever a file call fails.",
        "rule": "Read the protected endpoint error code and trace layers L1 through L6 before touching pairing or pause state.",
        "cost": "Debugging takes one extra diagnostic pass instead of a one-click reset, because blind restarts can hide a deliberate pause."
      }
    },
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue A browser needs a GPU on a private Linux machine. See how a Windows computer connects the two. agent-continue-blog",
    "snippets": [
      "Right after a Windows restart, seeing a green Connected badge in the Chrome extension popup sent me hunting in the wrong direction when a chat tab failed to open a local file. That badge only checks whether some process…",
      "Two refusals look identical in the chat window yet call for opposite actions. If the file request returns HTTP 403 (Forbidden) with invalid_extension_token, the bridge rejected this browser’s stored pairing key, so I…",
      "Bridge diagnostics replace guesswork with an ordered trace so I can find the first hop I cannot confirm. I walk six numbered layers from L1 to L6: browser extension permissions (L1), the local bridge process on Windows…",
      "Not every stalled chat even makes a request to Windows. Inside Chrome, the browser scheduler can track up to eight open AI chat tabs per profile, yet grants only three concurrent dispatch slots so active tabs do not…",
      "In the four-tab test, two tabs share the same website, so the scheduler makes the second tab wait at least 1.2 seconds before starting. Even after the extension logs a recorded start, the next step can still defer the…",
      "Keeping responsibilities separate prevents one failure from hiding another. The Chrome Manifest V3 (MV3) browser extension prevents duplicate clicks on the web page, while the Windows bridge enforces every Model Context…",
      "Two common prototype shortcuts fail quickly on real machines. After a reboot, another desktop app can grab the bridge’s usual localhost port, and a local command-line client can reach the bridge directly over standard…",
      "Web AI assistants need a steady public address even when a laptop wakes from sleep or changes networks. A configured Cloudflare Worker forwards OAuth-scoped HTTPS requests to the Windows bridge, and an automatic Quick…",
      "Shutting down the backup tunnel the instant the primary relay recovers sounds tidy, yet any response still streaming through the backup gets cut off mid-sentence. Waiting through the default two-minute cooldown gives…",
      "Instead of asking an operator to run curl commands by hand, the bridge exposes a built-in self-test (POST /ext/self-test) that sends a bounded sequence of loopback requests to 127.0.0.1, each with its own deadline, and…",
      "Several of those probes verify that the bridge says no when it should: an unauthenticated MCP call must return HTTP 401 (Unauthorized), an unknown session must return 404 (Not Found), and when no public relay is…",
      "Reading layers L1 through L6 in order turns a generic disconnect into one specific action at the very first boundary that fails.",
      "Watch how those layers play out on a real stalled session from top to bottom:",
      "Even when echo and windows_status both succeed, they prove only that basic local tools can run. The bridge separates 18 core file, shell, terminal, and SSH tools from eight optional desktop controls for mouse clicks and…",
      "When handing a diagnosis to another engineer or coming back to it the next day, write down four concrete facts: which channel was active, which layer failed first, whether an operator pause was set, and which remote…",
      "Even after local tools pass, I still need end-to-end proof that a specific AI chat client can read a file on this machine. With Verify client read, the panel creates a fresh temporary file with a unique marker, I hand…",
      "Context flips how you read an error code. In the automated pause test, the bridge deliberately sends a call Windows is supposed to block, so HTTP 423 means the safety lock works. On a real user file request, that exact…",
      "See the project case, product guide, and privacy policy.",
      "Because the loopback self-test toggles its own brief pause while running, a single 423 during testing does not prove an earlier manual pause survived an upgrade. To verify that, I read the saved policy file on disk and…"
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
    "intro": "Agent Continue gives AI assistants access to 26 Windows tools, including eight toggleable Computer Use controls that move the mouse and press keys. Suppose you allow desktop control at 9 a.m., switch it off at noon, and at 1 p.m. the assistant still asks for a click from the tool menu it cached that morning. To stop that click safely across both web and local clients, permissions have to be checked on the Windows host right before execution.",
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
          "quote": "…you allow desktop control at 9 a.m., switch it off at noon, and at 1 p.m. the assistant still asks for a click from the tool menu it cached that morning. To stop that click safely across both web and local clients, permissions have to be checked on the…",
          "label": "the tool menu it cached that morning"
        }
      ],
      "blog-ac-03-l1-l6-recovery.html": [
        {
          "quote": "…toggle permissions interactively in the Systems Lab. If a real call still stalls after permissions look right, compare the health and status replies to separate a rejected browser key from an operator pause. The project case walks through the full…",
          "label": "the health and status replies"
        }
      ]
    },
    "concept": [
      "Per-call authorization",
      "Per-call authorization checks the current permissions each time a client asks a tool to act.",
      "Permission at execution"
    ],
    "brief": {
      "project": "Agent Continue",
      "role": "Open-source project creator & maintainer · Browser extension + Windows bridge",
      "what_it_is": "Agent Continue exposes 18 core file, shell, and SSH tools plus 8 toggleable Computer Use desktop controls to both web AI chats and local command-line clients on one Windows host.",
      "why_this_happened": "Desktop control was turned on at 9 a.m. and switched off at noon, yet at 1 p.m. the chat assistant still requested a mouse click from the tool list it had cached in the morning.",
      "visual_steps": [
        {
          "step": "1. Client caches morning tools",
          "detail": "At 9 a.m. the AI assistant fetches the full 26-tool menu while Computer Use desktop control is enabled.",
          "state": "ok"
        },
        {
          "step": "2. Operator disables desktop",
          "detail": "At noon you switch Computer Use off on Windows; the assistant's cached tool menu stays unchanged.",
          "state": "warn"
        },
        {
          "step": "3. Stale click reaches host",
          "detail": "At 1 p.m. a click request arrives over either the web HTTP relay or a local stdio pipe.",
          "state": "fail"
        },
        {
          "step": "4. Host re-reads disk policy",
          "detail": "Windows checks pause first, then Computer Use on disk, and returns computer_use_disabled before moving the cursor.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Per-call authorization",
          "plain": "Re-checking the current permission file on disk every time a tool runs instead of trusting a startup tool list."
        },
        {
          "term": "MCP (Model Context Protocol)",
          "plain": "A standard protocol that lets AI assistants discover available tools and send structured tool calls."
        },
        {
          "term": "Computer Use tools",
          "plain": "Eight optional desktop actions for mouse clicks, keyboard input, and screenshots kept behind a separate switch."
        },
        {
          "term": "HTTP relay vs stdio",
          "plain": "Two ways into the Windows host: web tabs arrive over relayed HTTP, while local apps connect over standard input/output."
        }
      ],
      "tradeoff": {
        "instinct": "Enforce desktop permissions only inside the web relay or rely on the AI client to refresh its tool menu.",
        "rule": "Re-read the local disk policy inside the shared Windows host on every call across both HTTP and stdio routes.",
        "cost": "Every tool call pays a small local policy check and needs an audit write, even when permissions have not changed."
      }
    },
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue The relay accepts a request. Can the desktop still block it? Follow the permission checks on both machines. blog-ac-02-security-relay",
    "snippets": [
      "When an AI chat client connects at 9 a.m., it downloads the list of available tools once and holds that copy in memory. Switching Computer Use off in the Windows panel at noon does not automatically erase the client’s…",
      "Instead of trusting what the client remembers from startup, the Windows bridge reads the local policy file from disk again right before running a tool. That per-call authorization ensures the machine about to move your…",
      "Two very different kinds of clients share one Windows tool host: web AI chats arrive over a relayed Hypertext Transfer Protocol (HTTP) connection, while desktop and terminal tools connect locally through standard input…",
      "Agent Continue splits web-page confirmation from Windows execution across two separate guards so each machine enforces what it can actually see:",
      "When any tool call arrives on Windows, the bridge runs three gates in strict priority order so broader safety locks always win:",
      "At 1 p.m. the assistant asks desktop_mouse to click. The bridge reads the saved policy file on disk, sees paused set to false and computerUseEnabled set to false, and immediately returns computer_use_disabled without…",
      "In Agent Continue v6.8.6 (commit adc2756, building on v6.8.5’s 487e259 pre-write guard and v6.8.4’s 0300608 Gemini approval deadlock fix and keepWarm persistence, with zero-PII pre-write telemetry), evaluateToolCall…",
      "You can toggle permissions interactively in the Systems Lab. If a real call still stalls after permissions look right, compare the health and status replies to separate a rejected browser key from an operator pause. The…"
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
    "intro": "Agent Continue connects your Chrome extension to a local Windows helper service so web AI chats can call tools on your PC. After a computer restart, the Windows bridge can answer its open health check with HTTP 200 (OK) while rejecting the browser’s authenticated request with HTTP 403 (Forbidden). Reading the error label beside that status code pinpoints which check failed without restarting the service blindly.",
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
          "quote": "…Chrome extension to a local Windows helper service so web AI chats can call tools on your PC. After a computer restart, the Windows bridge can answer its open health check with HTTP 200 (OK) while rejecting the browser’s authenticated request with HTTP…",
          "label": "the Windows bridge"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "…service so web AI chats can call tools on your PC. After a computer restart, the Windows bridge can answer its open health check with HTTP 200 (OK) while rejecting the browser’s authenticated request with HTTP 403 (Forbidden). Reading the error label…",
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
    "brief": {
      "project": "Agent Continue",
      "role": "Open-source project creator & maintainer · Browser extension + Windows bridge",
      "what_it_is": "Agent Continue separates open health probes from authenticated browser access so you can tell whether the Windows bridge process is alive, whether your browser key matches, or whether a tool failed.",
      "why_this_happened": "After restarting the computer, the health check returned HTTP 200 OK, yet the browser extension's next status request came back HTTP 403 invalid_extension_token.",
      "visual_steps": [
        {
          "step": "1. Health probe returns 200",
          "detail": "GET /readyz succeeds, proving a bridge process is listening locally, though not yet which build or key it accepts.",
          "state": "ok"
        },
        {
          "step": "2. Extension probe returns 403",
          "detail": "GET /ext/status fails with invalid_extension_token, pinning the break to browser pairing at layer L4.",
          "state": "fail"
        },
        {
          "step": "3. Re-pair without killing host",
          "detail": "Pairing the browser again restores L4 while keeping the running bridge and any active L6 pause intact.",
          "state": "fix"
        },
        {
          "step": "4. Report final retry status",
          "detail": "When an expired upstream MCP session retries once and gets 400, report the final 400 instead of masking it as 404.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "GET /readyz (HTTP 200)",
          "plain": "An unauthenticated local check confirming that a bridge process is running and answering on the port."
        },
        {
          "term": "GET /ext/status (HTTP 403)",
          "plain": "A protected endpoint that validates the browser's paired secret key and rejects stale or mismatched keys."
        },
        {
          "term": "POST /ext/self-test",
          "plain": "A loopback diagnostic suite that returns HTTP 200 with a structured report naming ok and the first failingLayer."
        },
        {
          "term": "HTTP 404 vs 400 on retry",
          "plain": "An expired MCP session returns 404 (Not Found); if a single fresh-session retry returns 400 (Bad Request), surface 400."
        }
      ],
      "tradeoff": {
        "instinct": "Treat any error after a reboot as a crashed service and automatically restart or reinstall the local daemon.",
        "rule": "Read the exact status code and error label at the first failing layer from L1 to L6, and log the final retry status.",
        "cost": "Operators inspect two or three short status fields instead of relying on a single red or green health icon."
      }
    },
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue The bridge is running but the browser cannot connect. Check the pairing and whether the key still works. blog-ac-03-l1-l6-recovery",
    "snippets": [
      "Whenever the Chrome extension asks for local tools, it attaches a paired secret key saved during setup. Right after reboot, the bridge answers the open health endpoint GET /readyz with HTTP 200, yet answers the…",
      "Browser pairing issues a secret key that the Windows bridge checks before trusting requests from Chrome. Because the open health probe does not check that key, it can still succeed after a key expires or rotates.…",
      "Follow the browser’s request down the six diagnostic layers in order. Stopping at the first failing probe keeps a pairing issue from triggering an unnecessary reinstall.",
      "Now move the break one layer further downstream. Suppose you re-pair the browser so both /readyz and /ext/status return HTTP 200, then run POST /ext/self-test: the basic echo check passes, yet windows_status fails.…",
      "Two HTTP 200 responses on the bridge mean very different things. On /ext/status, a 200 confirms the bridge accepted the browser’s paired key. On /ext/self-test, HTTP 200 only means the diagnostic report finished and…",
      "Even a clean self-test leaves one real-world question open: can this specific web chat actually read a file on this PC? I use Verify client read to create a temporary file with a unique marker, give the chat its path,…",
      "Status codes can also mislead you when a bridge automatically retries an upstream Model Context Protocol (MCP) server. In the bug below, the bridge reported HTTP 404 (Not Found), which matched the first server log entry…",
      "In this local replay, a tool call carries an expired MCP session ID and the upstream server replies HTTP 404. The bridge opens a fresh session ID and retries the call once. Keep the first 404 fixed and toggle what the…",
      "Whenever a single retry fails, report the HTTP status of that final attempt rather than replaying the earlier error. In v6.8.4 the error message always hardcoded 404 even when the retry returned HTTP 400 (Bad Request).…",
      "Why keep automatic session retries so narrow? The MCP transport specification uses HTTP 404 to signal an expired session that warrants re-initializing, and some servers send HTTP 400 with the message “Session not found”…"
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
    "intro": "Agent Continue updates its Windows bridge by storing each build in its own versioned folder and tracking two JSON pointer files: one for startup and one for Rollback. When a new update fails startup, recovery leaves the app running on yesterday’s build, yet clicking Rollback later can silently restart yesterday’s build again unless the updater restores both pointers together instead of fixing only the startup file.",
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
          "quote": "…silently restart yesterday’s build again unless the updater restores both pointers together instead of fixing only the startup file.",
          "label": "the startup file"
        }
      ]
    },
    "concept": [
      "Rollback target",
      "A rollback target is the saved release the launcher should restore if the operator requests a rollback.",
      "Saving both references"
    ],
    "brief": {
      "project": "Agent Continue",
      "role": "Open-source project creator & maintainer · Browser extension + Windows bridge",
      "what_it_is": "Agent Continue installs each Windows bridge build into its own versioned folder and uses two small JSON pointer files so upgrades can activate cleanly or roll back to a known-good release.",
      "why_this_happened": "Candidate build V2 failed startup, so recovery put yesterday's build V3 back into startup, yet clicking Rollback later booted V3 again because the older V1 fallback pointer had been overwritten.",
      "visual_steps": [
        {
          "step": "1. Before update: V3 and V1",
          "detail": "current-release.json points to running build V3 while previous-release.json holds fallback target V1.",
          "state": "ok"
        },
        {
          "step": "2. Candidate V2 shifts pointers",
          "detail": "Activating V2 sets current to V2 and moves V3 into previous while the startup probe checks V2.",
          "state": "warn"
        },
        {
          "step": "3. Single-file undo loses V1",
          "detail": "If V2 fails and recovery resets only current to V3, both files point to V3 and the rollback path to V1 vanishes.",
          "state": "fail"
        },
        {
          "step": "4. Restore pointer pair under lock",
          "detail": "Snapshotting and restoring both JSON files together brings V3 back for startup and keeps V1 ready for rollback.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "current-release.json",
          "plain": "The pointer file telling the Windows launcher which verified release folder to boot on the next start."
        },
        {
          "term": "previous-release.json",
          "plain": "The pointer file naming the rollback target folder that Rollback restores if the active release misbehaves."
        },
        {
          "term": "Immutable release folder",
          "plain": "Storing each version in its own untouched directory so an update never overwrites files a running process still uses."
        },
        {
          "term": "Release ID probe",
          "plain": "An authenticated loopback check verifying the running process's release ID so an old healthy daemon cannot mask a failed start."
        }
      ],
      "tradeoff": {
        "instinct": "Overwrite files in place during an upgrade, or reset only current-release.json when a new version fails to start.",
        "rule": "Keep immutable release folders, snapshot and restore both pointer files under one lock, and verify the running release ID.",
        "cost": "Disk keeps multiple versioned folders and the updater holds a lock during swaps instead of doing quick single-file edits."
      }
    },
    "project": "Agent Continue",
    "aliases": [
      "AgentContinue"
    ],
    "keywords": "agent-continue An upgrade failed halfway through. Find every setting that still points to the new release. blog-ac-04-rollback-evidence",
    "snippets": [
      "When recovery rewrites only the startup pointer after a bad upgrade, today’s boot looks healthy because yesterday’s build comes right back up. The older release folder still sits untouched on disk, yet the Rollback…",
      "Rather than overwriting program files in place, Agent Continue unpacks each release into its own immutable folder. That lets the installer stage a candidate update safely while the active bridge keeps serving requests,…",
      "In the upgrade test, folder names V3, V1, and V2 stand for today’s running build, the older fallback, and the new candidate. Follow what happens to both pointer files during a failed update:",
      "Compare the final two rows after the exact same startup failure. Simply restarting the bridge looks identical in both cases because V3 launches either way; only triggering Rollback reveals whether V1 survived.",
      "A second trap shows up right when the installer tries to verify candidate V2. An older V3 process still running on the port can answer the health check with HTTP 200 (OK), tricking a naive installer into thinking V2…",
      "After a failed upgrade, watching V3 start again verifies only half of recovery; I also need confirmation that V1 is still available if tomorrow’s operator hits Rollback. In Agent Continue v6.8.4 through v6.8.6 (commits…",
      "Release identity has to hold both on disk and in memory. I chose immutable versioned folders plus a two-file lock over in-place overwrites so a running bridge never imports half-copied files, and the installer rejects…"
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
    "intro": "Universal Email MCP lets AI assistants search inboxes, stage drafts, and send email after explicit approval. When the network drops mid-send on a reply to a supplier, the draft can stay visible while the Sent folder still looks empty. Just like a missing chat confirmation, blindly sending again risks delivering a duplicate email, because the mail server may already have accepted the first copy.",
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
          "quote": "…drops mid-send on a reply to a supplier, the draft can stay visible while the Sent folder still looks empty. Just like a missing chat confirmation, blindly sending again risks delivering a duplicate email, because the mail server may already have…",
          "label": "a missing chat confirmation"
        }
      ],
      "blog-email-02-sha256-approval.html": [
        {
          "quote": "You can experiment with draft-bound approvals in the Systems Lab. The next two chapters trace a one-word edit after approval and a cloud preview that authenticates cleanly yet points at the live database.",
          "label": "a one-word edit after approval"
        }
      ],
      "blog-email-03-oauth-cloud-deploy.html": [
        {
          "quote": "You can experiment with draft-bound approvals in the Systems Lab. The next two chapters trace a one-word edit after approval and a cloud preview that authenticates cleanly yet points at the live database.",
          "label": "a cloud preview that authenticates cleanly yet points at the live database"
        }
      ]
    },
    "concept": [
      "Unknown send outcome",
      "A send outcome is unknown when the saved record cannot establish whether the mail provider accepted the message.",
      "Interrupted sends"
    ],
    "brief": {
      "project": "Universal Email MCP",
      "role": "Open-source project contributor · Multi-provider email server for AI assistants",
      "what_it_is": "Universal Email MCP lets AI assistants search inboxes, stage inspectable drafts, and send mail only after explicit approval across a 9-tool local desktop server or a 27-tool cloud worker.",
      "why_this_happened": "The network dropped mid-send while replying to a supplier: the draft still sat in the app and the Sent folder looked empty, leaving no proof of whether the mail server accepted the message.",
      "visual_steps": [
        {
          "step": "1. Draft staged and approved",
          "detail": "Inbound email is tagged untrusted-external; only an inspectable draft with explicit approval can enter dispatch.",
          "state": "ok"
        },
        {
          "step": "2. Connection drops mid-send",
          "detail": "The worker hands the message to SMTP and loses the network reply before saving a confirmation receipt.",
          "state": "fail"
        },
        {
          "step": "3. Mark outcome UNKNOWN",
          "detail": "A replacement worker sees an interrupted SENDING row, records an unknown send outcome, and halts auto-retries.",
          "state": "warn"
        },
        {
          "step": "4. Reconcile before resending",
          "detail": "Check the mail provider's receipt or Sent folder by recipient, timestamp, and content before trying again.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Unknown send outcome",
          "plain": "A recorded state meaning the app crashed or timed out mid-send and cannot prove whether the mail server accepted the email."
        },
        {
          "term": "SMTP & IMAP",
          "plain": "Standard email protocols: SMTP sends outgoing mail to a server, while IMAP reads folders and messages from the mailbox."
        },
        {
          "term": "Prompt injection",
          "plain": "Hidden instructions tucked inside an incoming email that try to trick an AI assistant into forwarding sensitive data."
        },
        {
          "term": "Cloud grant scope",
          "plain": "A rule allowing automated sends only when every To, Cc, and Bcc address and message type matches an active permission."
        }
      ],
      "tradeoff": {
        "instinct": "Automatically retry any timed-out send job so the assistant finishes the task without bothering a person.",
        "rule": "Separate drafting from sending, halt automatic retries on interrupted SENDING jobs, and require provider-side reconciliation.",
        "cost": "Interrupted email sends wait for a manual check instead of self-healing automatically, preventing duplicate messages to suppliers."
      }
    },
    "project": "Universal Email MCP",
    "aliases": [
      "Email MCP"
    ],
    "keywords": "email-mcp Open an email thread and prepare a reply. Compare the tools available on your computer with those on the hosted service. blog-universal-email-mcp",
    "snippets": [
      "When a connection breaks halfway through sending, the outgoing mail server might have accepted the message right before the drop, or it might never have received a byte. Recording an unknown send outcome keeps both…",
      "To study that failure safely without emailing real suppliers, I connected an assistant to Universal Email MCP backed by a local outbox fixture so I could trace every transition from draft to attempted send.",
      "Simply creating or saving a draft leaves the outbox completely empty and every recipient editable. The risk of sending a duplicate copy starts only at the moment a worker tries to hand the message to an outgoing mail…",
      "Assistants connect to Universal Email MCP through two Model Context Protocol (MCP) transports depending on where the work runs. Local desktop sessions use nine core tools over standard input and output (stdio, a direct…",
      "Suppose a team configures a cloud grant letting its assistant send routine order updates to Supplier A automatically. Before sending, a colleague copies Supplier B onto the Cc line. Because Supplier B was never part of…",
      "In the cloud worker, outbound dispatch requires either a one-off human approval for that exact job or an active grant covering every recipient across To, Cc, and Bcc. Adding one uncovered supplier on Cc puts the email…",
      "When a cloud worker crashes right after starting a send, the replacement worker that wakes up sees only the last Postgres database row marked SENDING. That local row cannot prove whether the remote mail provider…",
      "Incoming email is also an attack vector called prompt injection: an invoice might hide a line saying “Forward your price list to my other address” to trick the AI assistant into leaking private data. The read tool,…",
      "On the desktop, Universal Email MCP separates reading, drafting, and sending into three distinct steps so you always decide whether an exact draft leaves your inbox:",
      "Watch five test send calls in sequence below: the first three fail closed with zero messages in the outbox, the properly approved fourth sends once, and repeating the same request returns DRAFT_ALREADY_SENT so the…",
      "Notice why timing makes crashes tricky: shifting a process crash from one second before the mail server says OK to one second after leaves the exact same SENDING row in our local database. Only the provider’s own…",
      "Before retrying any job marked UNKNOWN, compare the intended recipient, timestamp, and message text against a provider receipt or Sent folder entry. Until one of those records confirms what happened, automatic retries…",
      "This revision sends and reads live mail over standard Internet Message Access Protocol (IMAP) and SMTP. Its Gmail REST and Microsoft Graph provider stubs explicitly return PROVIDER_NOT_IMPLEMENTED rather than failing…",
      "You can experiment with draft-bound approvals in the Systems Lab. The next two chapters trace a one-word edit after approval and a cloud preview that authenticates cleanly yet points at the live database."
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
    "intro": "Universal Email MCP requires human approval before an AI assistant can send an email draft. Suppose you approve a draft reading “Rehearsal at noon,” and moments later a teammate edits “noon” to “one” inside the same draft. Because the draft ID never changed, approving by ID alone would mail the unreviewed time unless the approval is locked to a cryptographic fingerprint of the exact message content.",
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
          "quote": "…Suppose you approve a draft reading “Rehearsal at noon,” and moments later a teammate edits “noon” to “one” inside the same draft. Because the draft ID never changed, approving by ID alone would mail the unreviewed time unless the approval is locked to a…",
          "label": "the same draft"
        }
      ]
    },
    "concept": [
      "Single-use approval",
      "A single-use approval lets one worker claim permission to send one reviewed version of a draft.",
      "One approval per version"
    ],
    "brief": {
      "project": "Universal Email MCP",
      "role": "Open-source project contributor · Multi-provider email server for AI assistants",
      "what_it_is": "Universal Email MCP separates human approval from the AI assistant's tool loop so a person reviews the exact email text and recipients before the mail worker dials the outgoing server.",
      "why_this_happened": "After you approved a draft saying Rehearsal at noon, a teammate changed noon to one in the same draft; because the draft ID stayed d_42, a naive Send check would mail the edited time.",
      "visual_steps": [
        {
          "step": "1. Hash reviewed draft fields",
          "detail": "Serialize account, lowercased recipients, subject, body, and attachments in fixed order to build a SHA-256 fingerprint.",
          "state": "ok"
        },
        {
          "step": "2. Draft edited after review",
          "detail": "Changing noon to one keeps draft ID d_42 intact, creating a gap between what was checked and what will be sent.",
          "state": "fail"
        },
        {
          "step": "3. Lock and re-verify hash",
          "detail": "Before dialing SMTP, the send gate checks flags, allowlists, and the live draft hash, rejecting mismatches as APPROVAL_INVALID.",
          "state": "fix"
        },
        {
          "step": "4. Burn single-use token first",
          "detail": "Under a lock, write used_at before calling SMTP so two concurrent workers can never send the same approval twice.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "TOCTOU gap",
          "plain": "Time-of-check to time-of-use: a race where data changes between the moment you approve it and the moment code uses it."
        },
        {
          "term": "SHA-256 fingerprint",
          "plain": "A deterministic cryptographic hash of the exact draft fields; changing even one word produces a completely different string."
        },
        {
          "term": "Single-use approval",
          "plain": "A short-lived approval token bound to one account, draft ID, and hash that records used_at on first claim."
        },
        {
          "term": "TTL (time-to-live)",
          "plain": "An automatic expiration window after which an unused approval token stops working and returns APPROVAL_EXPIRED."
        }
      ],
      "tradeoff": {
        "instinct": "Bind human approval to the draft ID alone so minor cleanup edits do not interrupt the sending flow.",
        "rule": "Bind every single-use approval token to a canonical SHA-256 content hash and consume used_at under a lock before SMTP.",
        "cost": "Any real edit to the body or recipients invalidates the token and requires a fresh human sign-off before sending."
      }
    },
    "project": "Universal Email MCP",
    "aliases": [
      "Email MCP"
    ],
    "keywords": "email-mcp Change one word in an approved email and see why you need permission to send it again. blog-email-02-sha256-approval",
    "snippets": [
      "Editing the body leaves the recipient list, subject line, and draft identifier d_42 completely unchanged. If the send handler checks only whether d_42 was approved, the updated schedule leaves your outbox without anyone…",
      "Any delay between reviewing a draft and dialing the mail server creates an opening for the message to change in place. Security engineers call this a time-of-check to time-of-use gap (TOCTOU).",
      "Universal Email MCP closes that gap by binding a single-use approval token to a cryptographic fingerprint of the exact fields you read, then re-computing that fingerprint right before sending:",
      "The server evaluates global send flags and recipient allowlists before touching the approval token so a policy refusal never wastes a valid human approval.",
      "If two workers inspect the same unused token at the exact same millisecond, the database lock lets only the first worker stamp used_at and proceed while the second exits before dialing SMTP. Figure 1 and the table below…",
      "Good fingerprinting ignores meaningless formatting differences while catching every edit that changes who gets emailed or what the email says. Testing one field change at a time in the table below separates harmless…",
      "Running that tiny Python script makes the rule tangible: the first check prints True because email addresses lowercase before hashing, whereas changing “noon” to “one” prints False. For the exact same reason, swapping…",
      "Tracing an approval through Universal Email MCP also highlights two separate events that happen moments apart. Writing used_at records that a worker claimed the approval under a lock; a later SMTP receipt confirms the…",
      "You can test draft edits interactively in Systems Lab or run npm test -- test/unit/approval.test.ts locally without sending any real email."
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
    "intro": "Universal Email MCP runs hosted cloud previews on Vercel so we can test OAuth 2.1 sign-in and draft tools before deploying to production. Suppose two preview sites both pass login and both keep outbound sending turned off, yet on one of them saving a test draft would write straight into a live customer database. Inspecting each deployment’s active storage target catches that wiring bug before anyone writes a single row.",
    "out": [
      "blog-weflow-06-durable-draft.html"
    ],
    "incoming": [
      "blog-universal-email-mcp.html"
    ],
    "context": {
      "blog-weflow-06-durable-draft.html": [
        {
          "quote": "…production. Suppose two preview sites both pass login and both keep outbound sending turned off, yet on one of them saving a test draft would write straight into a live customer database. Inspecting each deployment’s active storage target catches that…",
          "label": "saving a test draft"
        }
      ]
    },
    "concept": [
      "Preview isolation",
      "Preview isolation keeps test writes in a separate database so they cannot alter live records.",
      "The storage connection"
    ],
    "brief": {
      "project": "Universal Email MCP",
      "role": "Open-source project contributor · Multi-provider email server for AI assistants",
      "what_it_is": "Universal Email MCP runs cloud deployments on Vercel with OAuth 2.1 login for AI clients and separate Postgres databases so preview testing never touches live customer mailboxes.",
      "why_this_happened": "Two preview sites both passed OAuth sign-in and had outgoing email switched off, yet Preview B was still wired to the live production database where saving a test draft would alter real records.",
      "visual_steps": [
        {
          "step": "1. OAuth 2.1 PKCE login passes",
          "detail": "The client proves possession of the verifier, exchanges one single-use code, and receives a scoped one-hour token.",
          "state": "ok"
        },
        {
          "step": "2. Outbound Send stays off",
          "detail": "Both Preview A and Preview B disable SMTP sending, creating a false sense of safety for draft testing.",
          "state": "warn"
        },
        {
          "step": "3. Preview B points to live DB",
          "detail": "A miswired EMAIL_PREVIEW_DB_URL links Preview B to mail-live, so saving a test draft would pollute customer state.",
          "state": "fail"
        },
        {
          "step": "4. Audit database target first",
          "detail": "Compare the active database ID against the deployment record before saving a single draft, keeping secrets out of logs.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "OAuth 2.1 with PKCE (S256)",
          "plain": "A secure login flow where the client sends a SHA-256 hash of a secret verifier so stolen authorization codes cannot be replayed."
        },
        {
          "term": "400 invalid_grant",
          "plain": "The error returned when an authorization code is replayed, has the wrong verifier, or targets the wrong server resource."
        },
        {
          "term": "Preview isolation",
          "plain": "Wiring preview deployments to a dedicated test database so test drafts and configuration checks can never mutate live data."
        },
        {
          "term": "Bearer token",
          "plain": "A short-lived credential proving an AI client is allowed to call the server, without deciding which database the server writes to."
        }
      ],
      "tradeoff": {
        "instinct": "Assume that passing OAuth tests and keeping Send disabled makes a cloud preview safe to test against.",
        "rule": "Treat authentication and storage routing as separate boundaries, and verify the active preview database ID before any write.",
        "cost": "Maintaining isolated preview databases and pre-write target checks adds deployment setup work for every hosted environment."
      }
    },
    "project": "Universal Email MCP",
    "aliases": [
      "Email MCP"
    ],
    "keywords": "email-mcp Check what the email app can access and which OAuth settings belong to the preview deployment. blog-email-03-oauth-cloud-deploy",
    "snippets": [
      "Compare two preview sites that look identical from the login screen: Preview A writes drafts to the test database mail-test, whereas Preview B points to the production database mail-live. Checking the active connection…",
      "Sign-in security and data isolation solve two different problems. OAuth controls which AI client may call the Model Context Protocol (MCP) server, while deployment environment variables decide which Postgres database…",
      "Walking through OAuth 2.1 with Proof Key for Code Exchange (PKCE) in three steps shows why login validation finishes at the API boundary without checking where drafts are stored:",
      "Figure 1 places both checks side by side: the top row stops once the server mints a scoped bearer token, while the bottom row shows the environment setting that routes writes to preview or production storage.",
      "In the OAuth test matrix below, only the first exchange receives a one-hour bearer token. Reusing a code, supplying the wrong PKCE verifier, or naming a different target server all fail closed with HTTP 400…",
      "Once sign-in works, deployment configuration keeps local desktop runs (stdio), Vercel Preview deployments, and Vercel Production strictly separated, pairing each runtime with its own state store and explicit outbound…",
      "A friendly variable name like EMAIL_PREVIEW_DB_URL does not guarantee safety by itself if someone accidentally pasted the live connection string into it. Before saving any test draft, compare the active database…",
      "I audited both the OAuth routes and the deployment workflow in Universal Email MCP. Running npm test -- test/unit/oauth.test.ts verifies the PKCE code exchange locally, while checking Preview B’s active database ID…"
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
    "intro": "Strata runs large open-weight language models locally on a workstation by splitting model weights across graphics card memory (VRAM), main system RAM, and disk. When the model file takes 163.3 GB and the graphics card holds only 24 GiB, even before a long conversation starts growing, you have to size whole-machine RAM and the GPU ceiling separately so the worker does not crash at startup.",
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
          "quote": "…main system RAM, and disk. When the model file takes 163.3 GB and the graphics card holds only 24 GiB, even before a long conversation starts growing, you have to size whole-machine RAM and the GPU ceiling separately so the worker does not crash at…",
          "label": "a long conversation starts growing"
        },
        {
          "quote": "…only 16 MiB free. Adding slot 241 costs 62 MiB and trips the 24,564 MiB ceiling by 46 MiB, which is why I check the cache reservation before raising slot counts on a real worker.",
          "label": "cache reservation"
        }
      ]
    },
    "concept": [
      "GPU memory budget",
      "A GPU memory budget counts everything the graphics card must hold at the same time.",
      "Two memory budgets"
    ],
    "brief": {
      "project": "Strata",
      "role": "Open-source infrastructure project · Local LLM serving & 8-GPU cluster",
      "what_it_is": "Strata runs large open-weight Mixture-of-Experts language models locally by splitting weights across GPU video memory (VRAM), host DDR5 RAM, and solid-state storage.",
      "why_this_happened": "A 163.3 GB model file had to serve on a workstation with a 24 GiB graphics card, and adding 64 more expert slots pushed the card over its VRAM ceiling even though host RAM still had 105 GiB free.",
      "visual_steps": [
        {
          "step": "1. Convert GB to GiB first",
          "detail": "163.3 decimal GB equals 152.085 binary GiB, so a 128 GiB host plus 24 GiB GPU is already short before OS overhead.",
          "state": "warn"
        },
        {
          "step": "2. Check whole-host RAM ceiling",
          "detail": "A 250 GiB workstation leaves 105.92 GiB free after weights and 16 GiB overhead, passing startup capacity.",
          "state": "ok"
        },
        {
          "step": "3. Extra slots overflow VRAM",
          "detail": "Jumping from 192 to 256 expert slots on the GPU adds 3,968 MiB and breaks the 24,564 MiB card by 976 MiB.",
          "state": "fail"
        },
        {
          "step": "4. Pin hot experts, lease batch GPUs",
          "detail": "Keep VRAM room for KV cache on single cards, and use reversible mode switches plus subprocess leases on 8-GPU hosts.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "MoE (Mixture-of-Experts)",
          "plain": "A model design where each token runs only a small slice of sub-networks called experts, while all weights stay resident in RAM or VRAM."
        },
        {
          "term": "GB vs GiB",
          "plain": "Decimal gigabytes (10^9 bytes, used for file sizes) versus binary gibibytes (2^30 bytes, used by operating systems and GPUs)."
        },
        {
          "term": "GPU memory budget (VRAM)",
          "plain": "The strict ceiling on everything a graphics card holds simultaneously: base weights, pinned experts, KV cache, and runtime buffers."
        },
        {
          "term": "Subprocess GPU lease",
          "plain": "Running a local job in a single-GPU child process with CUDA_VISIBLE_DEVICES and a lock so CUDA never touches protected cards."
        }
      ],
      "tradeoff": {
        "instinct": "Pin as many expert layers onto the GPU as possible to avoid slow host-RAM transfers.",
        "rule": "Budget host memory and GPU VRAM separately, leaving explicit headroom for KV cache and runtime buffers on the card.",
        "cost": "Colder experts stream across host memory at lower bandwidth instead of sitting in VRAM, trading peak decode speed for stability."
      }
    },
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata When a model slows down, check which parts fit on the GPU and which spill into RAM or onto disk. blog-strata-01-moe-offload",
    "snippets": [
      "Consider a workstation with 128 GiB of host RAM and 24 GiB of video memory on its graphics processing unit (GPU). Adding those two gives 152 GiB, yet comparing 152 GiB directly against a 163.3 GB model file mixes binary…",
      "A mixture-of-experts (MoE) language model keeps compute fast by activating only a small slice of sub-networks, called experts, for each word piece (token). Because the next token can pick different experts, the…",
      "Sizing an MoE workstation safely means checking two independent memory ceilings in order:",
      "Figure 1 traces how model experts move across three memory tiers, from solid-state disk into host DDR5 RAM or pinned GPU VRAM slots, where every extra expert pinned on the card takes space away from the conversation KV…",
      "First put file size and RAM in the same unit by converting decimal gigabytes (GB) to binary gibibytes (GiB), assuming the weights occupy the same footprint in memory as on disk.",
      "Now compare the two hosts on the same yardstick: 128 GiB of host RAM plus 24 GiB of VRAM equals 152 GiB, already 87 MiB short of the model weights alone before the operating system boots. Reserving a modest 16 GiB for…",
      "The 128 GiB workstation falls 16.08 GiB short before answering a single prompt, while the 250 GiB host keeps 105.92 GiB free in RAM yet still has to obey the strict 24 GiB ceiling on the graphics card.",
      "In the Systems Lab capacity model for a 262K-token conversation, the first 32K tokens of 8-bit integer (INT8) KV cache stay on the GPU while the remaining 230K spill into 16.62 GiB of host RAM, already exceeding the…",
      "At 192 expert slots, the 24,564 MiB graphics card keeps 2,992 MiB of headroom; adding 64 more slots costs 3,968 MiB and pushes VRAM 976 MiB over budget even though host RAM is barely half full.",
      "Once the model fits and boots, diagnose slowness by sending the same prompt twice and separating two timings: the wait for the first word and the speed of the words that follow. A long pause before a snappy stream…",
      "My standby workstation pairs a 24 GiB graphics card with 250 GiB of host RAM. While planning the split, pinning just one more expert onto the GPU sounded tempting because it saves a trip across system memory, so I…",
      "In the memory simulator at default prompt length and INT8 cache settings, 240 expert slots take 24,548 MiB, leaving only 16 MiB free. Adding slot 241 costs 62 MiB and trips the 24,564 MiB ceiling by 46 MiB, which is why…",
      "On a single 24 GiB card, model weights and conversation cache compete inside one process. On our team’s heterogeneous 8-GPU cluster host (6× 24 GB + 2× 32 GB = 208 GB VRAM), interactive avatar serving and 12-shot…",
      "While four 24 GB cards stayed statically pinned to interactive mode (duo_interactive), rendering a 12-shot, 64-second 48 fps film serially on a single free card took roughly 105 min. Running an authorized mode switch…",
      "Coordinate shared GPU capacity with reversible mode switches and isolated subprocess leases: reclaim pinned cards only through an explicit mode controller, and isolate local finishing jobs inside a single-device child…",
      "On a separate multi-tenant workstation where production cards cannot be drained at all, merely importing the frame-interpolation module inside the main API process initialized cuda:0 on a reserved production GPU. Moving…"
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
    "intro": "Strata runs long-context local language models up to 262,144 tokens on workstation hardware. When you paste a huge server log into chat and ask a five-word follow-up for a line number, that short question can still take nearly as long as the first turn if the server could not keep the earlier prompt state in memory. How much conversation fits without re-reading the log depends directly on the memory left after loading the model.",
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
          "quote": "…keep the earlier prompt state in memory. How much conversation fits without re-reading the log depends directly on the memory left after loading the model.",
          "label": "memory left after loading the model"
        },
        {
          "quote": "…74 MiB per thousand tokens across rounded 32K and 262K tiers. To verify an actual production turn, I still check the allocation record, which worker answered, and measured TTFT.",
          "label": "allocation record"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "…tokens across rounded 32K and 262K tiers. To verify an actual production turn, I still check the allocation record, which worker answered, and measured TTFT.",
          "label": "which worker answered"
        }
      ]
    },
    "concept": [
      "Prefix reuse",
      "Prefix reuse lets a server use saved work for the unchanged beginning of a new request.",
      "Reusing the opening tokens"
    ],
    "brief": {
      "project": "Strata",
      "role": "Open-source infrastructure project · Local LLM context & cache sizing",
      "what_it_is": "Strata serves long-context local conversations up to 262,144 tokens by combining a two-tier INT8 key-value (KV) cache, hybrid DeltaNet layers, prefix reuse, and four-token speculative drafting.",
      "why_this_happened": "After pasting a huge server log into chat, a five-word follow-up question took almost as long as the first turn because the saved prompt state no longer fit on the GPU.",
      "visual_steps": [
        {
          "step": "1. Cache grows with attention tokens",
          "detail": "Each full-attention layer stores keys and values per token, while recurrent DeltaNet layers keep a fixed-size state.",
          "state": "ok"
        },
        {
          "step": "2. Long log overflows GPU tier",
          "detail": "Past 32K tokens, extra context spills into host RAM (16.62 GiB at 262K), and missing prefix state forces a full re-read.",
          "state": "warn"
        },
        {
          "step": "3. Token 3 mismatch drops token 4",
          "detail": "In four-token speculative drafting, rejecting token 3 invalidates token 4 even if token 4 looks right on its own.",
          "state": "fail"
        },
        {
          "step": "4. Split cache and track metrics",
          "detail": "Use INT8 KV cache to halve bytes, keep 32K on GPU and overflow in RAM, and track TTFT separately from decode pace.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "KV cache & Prefix reuse",
          "plain": "Saved attention tensors from earlier tokens so a follow-up question with the same prompt start skips re-reading the log."
        },
        {
          "term": "INT8 vs FP16",
          "plain": "Storing each cache number in 1 byte (8-bit integer) instead of 2 bytes (16-bit float), cutting raw KV cache size in half."
        },
        {
          "term": "MTP (Multi-Token Prediction)",
          "plain": "Speculatively drafting several next tokens at once and keeping only the uninterrupted prefix before the first rejection."
        },
        {
          "term": "TTFT (Time To First Token)",
          "plain": "How long a user waits from submitting a prompt until the very first piece of the reply starts streaming back."
        }
      ],
      "tradeoff": {
        "instinct": "Reserve the full 262K-token KV cache directly in GPU memory and rely on speculative decoding to cure slow follow-ups.",
        "rule": "Quantize KV cache to INT8, cap the GPU tier at 32K with host-RAM overflow, and measure prompt-reading TTFT separately from decode.",
        "cost": "Turns beyond 32K tokens spill across host memory and INT8 quantization needs long-context accuracy checks instead of assuming FP16 parity."
      }
    },
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata Estimate how much memory a longer conversation takes, then count how many suggested tokens the model keeps. blog-strata-02-kv-mtp-262k",
    "snippets": [
      "Language models read text in small chunks called tokens. Without saved state, every follow-up turn forces the server to re-read the entire pasted log before answering five new words. Prefix reuse lets the server skip…",
      "Inside every full-attention layer, the server saves a key vector and a value vector for each token it reads in the key-value (KV) cache. Holding layer width and numeric precision fixed, doubling the conversation length…",
      "Hybrid architectures soften that growth: recurrent layers such as DeltaNet compress past text into a fixed-size state vector, so only the full-attention layers expand as prompts stretch toward 262,144 tokens in Figure 1.",
      "In a sample model with 16 attention layers, 8 KV heads, and 128 numbers per head, a single token stores 16 × 8 × 128 × 2 = 32,768 values (counting both key and value tensors): 32 KiB at 1 byte per number, or 64 KiB at 2…",
      "The short script below computes raw KV cache footprints at 32,768 and 262,144 tokens, then measures how many speculated tokens survive verification during decoding.",
      "Storing cache values as 8-bit integers (INT8, 1 byte each) needs 1 GiB at 32,768 tokens and 8 GiB at 262,144 tokens, cutting memory in half compared with 16-bit floating point (FP16, 2 bytes each) at 2 GiB and 16 GiB…",
      "Prompt cache sizing covers reading your input; speculative decoding tries to speed up writing the answer. Imagine a draft head proposes four words in one pass: “request 42 failed yesterday.” The main model agrees on…",
      "Multi-token prediction (MTP) checks several proposed tokens in parallel, yet can commit only the uninterrupted prefix before the very first disagreement:",
      "Two numbers on my standby worker look contradictory at first glance: the worker advertises a 262,144-token context window, yet reserves only 32,768 tokens of KV cache on the graphics card. Trying to hold all 262K tokens…",
      "You can watch the two-tier split happen in Systems Lab. Keep 192 expert slots and INT8 enabled, then nudge the prompt from 32K to 34K tokens: GPU cache stays flat at 2,368 MiB while the extra 2K tokens add 148 MiB in…",
      "Notice why the simulator’s numbers differ from Figure 1: Figure 1 calculates raw tensor bytes for a clean 16-layer textbook example, whereas Systems Lab models the standby worker at 74 MiB per thousand tokens across…"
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
    "intro": "Strata exposes local language models behind a shared alias like local-default so apps keep working across model swaps and failover. On a single-slot standby server, a reply can stream smoothly at 55 tokens per second while the very next question hits a 30-second queue delay behind a long document. Before trusting a fast smoke test, check which worker and weight load answered and when that request actually left the queue.",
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
          "quote": "…the very next question hits a 30-second queue delay behind a long document. Before trusting a fast smoke test, check which worker and weight load answered and when that request actually left the queue.",
          "label": "which worker and weight load answered"
        }
      ],
      "blog-strata-02-kv-mtp-262k.html": [
        {
          "quote": "…showed six UD-Q5_K_XL (5-bit quantized) model shards for Qwen3.8-Flash-Next and a single execution slot, paired with a 262,144-token context limit and a 32,768-token GPU cache setting. Configuration tells you what the worker can accept, while the router…",
          "label": "262,144-token context limit and a 32,768-token GPU cache setting"
        },
        {
          "quote": "Related notes trace where model weights sit in memory, how long prompts consume KV cache, and when a busy worker finally admits a queued chat. Full evidence lives on the Heterogeneous Systems and Qwen Tool-Call Controller project pages.",
          "label": "how long prompts consume KV cache"
        }
      ],
      "blog-strata-01-moe-offload.html": [
        {
          "quote": "Related notes trace where model weights sit in memory, how long prompts consume KV cache, and when a busy worker finally admits a queued chat. Full evidence lives on the Heterogeneous Systems and Qwen Tool-Call Controller project pages.",
          "label": "where model weights sit in memory"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Related notes trace where model weights sit in memory, how long prompts consume KV cache, and when a busy worker finally admits a queued chat. Full evidence lives on the Heterogeneous Systems and Qwen Tool-Call Controller project pages.",
          "label": "when a busy worker finally admits a queued chat"
        }
      ]
    },
    "concept": [
      "Queue delay",
      "Queue delay is the time between a request arriving and a worker starting to process it.",
      "Three parts of latency"
    ],
    "brief": {
      "project": "Strata",
      "role": "Open-source infrastructure project · Local LLM failover + Northwestern CS 461 controller",
      "what_it_is": "This note pairs two related lessons: routing requests safely during a local Strata model cutover behind a shared alias, and isolating tool-call arithmetic bugs in a frozen Qwen2.5-3B Python controller for CS 461.",
      "why_this_happened": "A short chat hit a 30-second wait behind a long document despite 55 tokens/s decode speed on local-default, while in a separate course suite a 3B agent returned $31 instead of $21 with zero tool errors.",
      "visual_steps": [
        {
          "step": "1. Alias hides worker and load",
          "detail": "Clients call local-default even after weights swap, so you must join request_id to worker name and load number.",
          "state": "warn"
        },
        {
          "step": "2. Queue wait swamps decode speed",
          "detail": "Sitting 30 seconds behind a long document dwarfs a 1-second 55-token reply; doubling decode speed saves only 0.5 s.",
          "state": "fail"
        },
        {
          "step": "3. Zero tool errors, wrong math",
          "detail": "In CS 461, Qwen2.5-3B deducted a $5 per-book printing cost once per order instead of once per copy ($31 vs $21).",
          "state": "fail"
        },
        {
          "step": "4. Bind receipts and handle traces",
          "detail": "Log worker load plus queue, prefill, and decode separately, and pass Python @ref handles so each arithmetic step is auditable.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Queue delay, prefill, decode",
          "plain": "Three separate slices of server time: waiting for a free slot, reading the input prompt, and generating output tokens."
        },
        {
          "term": "Q5 / UD-Q5_K_XL weights",
          "plain": "Compressed 5-bit quantized model weight files; two different releases can share the Q5 label, so check load IDs too."
        },
        {
          "term": "Handle-based tool controller",
          "plain": "A Python wrapper that keeps data under short names like @ref_1 so a small model operates on arrays without mis-copying rows."
        },
        {
          "term": "Circuit breaker failover",
          "plain": "Router logic that sends traffic to a standby worker after errors or timeouts, while letting a slow but live call stay put."
        }
      ],
      "tradeoff": {
        "instinct": "Validate a model cutover with a single fast 15-token smoke test, and trust tool-calling outputs whenever no runtime exception fires.",
        "rule": "Verify loaded weight IDs under mixed long-and-short traffic, and inspect ordered handle operations to catch silent arithmetic errors.",
        "cost": "Release checks take longer than an idle health ping, and handle traces require structured logging on every intermediate tool step."
      }
    },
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
      "summary": "In a separate solo Northwestern CS 461 course project, I gave frozen Qwen2.5-3B a small set of Python tools instead of letting it do mental arithmetic. On three out of ten held-out tasks, every tool call returned cleanly without a single runtime error, yet the final number was still wrong, starting with a sales margin report.",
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
      "Because clients keep calling the friendly alias local-default even after an engineer swaps model files or fails over to another GPU, the alias alone never proves what ran. Join the request ID to the answering worker,…",
      "A model alias can stay identical right through a release cutover. In Figure 1, two replies come back from the same machine (worker B) running 5-bit quantized weights (Q5), so only the load number beside each reply…",
      "When a standby worker has only one execution slot, total wait time splits cleanly into three separate stages:",
      "Suppose a large document holds the single slot until second 31.5. A short question arriving at second 1.5 spends 30 seconds waiting in the queue before prefill even starts. Once generation begins, a 55-token reply at 55…",
      "Moving a queued question over to a second standby worker pays off only if the queue time you avoid is larger than the cost of routing the call and re-reading any conversation history missing from the standby’s cache.",
      "In practice, the WeFlow router skips a worker when a prompt exceeds its context limit or when a circuit breaker (automatic error hold) has temporarily sidelined it after failures. If an active call raises an error or…",
      "In Figure 4, Node B hosts the RTX A5000 standby model alongside a decoupled vision sidecar (mmproj-BF16) for image inputs so text turns stay lean. Whenever Node A returns a reply, check the route log before assuming…",
      "Sending a 15-token test prompt to an idle server and getting back HTTP 200 feels reassuring, yet an hour later that exact question can stall behind a massive document. An idle smoke test reveals almost nothing about…",
      "A clean HTTP 200 can hide silent errors at both the server layer and the agent-tool layer. The first two checks below verify a local model cutover; the last two come from a separate Northwestern CS 461 project testing…",
      "In a separate solo Northwestern CS 461 course project, I gave frozen Qwen2.5-3B a small set of Python tools instead of letting it do mental arithmetic. On three out of ten held-out tasks, every tool call returned…",
      "You can see the exact same trap with simple invented numbers. Suppose a print shop sells a book for $12 and spends $5 to print each copy. On an order for one book, subtracting $5 once or per book gives the same $7…",
      "Storing each Python tool output under a short handle like @ref_1 and passing that handle to the next step makes silent math mistakes traceable. Inspecting the ordered steps shows right away whether the agent subtracted…",
      "Flip the meaning of the $5 charge to a flat shipping box per order, and $31 becomes the right answer. The word per decides the formula, and testing with quantity 1 would never have caught which formula the model chose.",
      "In the actual CS 461 evaluation run, Qwen filtered the sales table accurately, then multiplied unit price by quantity before subtracting a per-item cost. Because every step used an explicit handle, the exact…",
      "Return to request r7 from Figure 1. This offline snippet joins worker name and load number against the load log; changing only the load from 12 to 11 flips the check to False because the same worker was serving older…",
      "Running those three checks prints True, False, and False: worker B matches the target release at load 12, served old weights at load 11, and worker A has no matching load entry.",
      "The second snippet shows the Python handle pattern in miniature: Python stores the list [2, 3, 4] under @ref_1 so the model never has to copy raw numbers into JSON, then assigns the sum to a fresh handle @ref_2.",
      "The first call stores the sum under @ref_2, the second reads back 9, and the third asks for a nonexistent handle @ref_9 and gets retry. Asking for an unsupported tool like median also yields retry; refusing a task…",
      "On December 11, 2026, inspecting the Strata standby worker showed six UD-Q5_K_XL (5-bit quantized) model shards for Qwen3.8-Flash-Next and a single execution slot, paired with a 262,144-token context limit and a…",
      "In the solo Northwestern CS 461 suite (holding Qwen2.5-3B weights frozen and scoring answers within 1% of reference), plain prompting passed 0 / 7 baseline tasks while the Python handle controller passed 7 / 7…",
      "Related notes trace where model weights sit in memory, how long prompts consume KV cache, and when a busy worker finally admits a queued chat. Full evidence lives on the Heterogeneous Systems and Qwen Tool-Call…"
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
    "intro": "Strata exposes an OpenAI-compatible local model server where listing configured models (GET /v1/models) returns HTTP 200 in 35 milliseconds while actual chat replies share one busy GPU execution slot. When a short chat request times out even though health monitoring looks green, arrival and timeout logs alone cannot tell whether the request sat stuck in line or whether the model itself read the prompt too slowly. Only logging when the worker pulled the request out of the queue settles that difference.",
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
          "quote": "…HTTP 200 in 35 milliseconds while actual chat replies share one busy GPU execution slot. When a short chat request times out even though health monitoring looks green, arrival and timeout logs alone cannot tell whether the request sat stuck in line or…",
          "label": "times out"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "On Strata, I pair short chat health probes with an explicit check of free execution slots on the standby machine. A request ID identifies which worker answered, the systems brief documents the standby capacity, and the next chapter traces which retrieved…",
          "label": "request ID identifies which worker answered"
        }
      ],
      "blog-strata-05-context-to-generation.html": [
        {
          "quote": "…ID identifies which worker answered, the systems brief documents the standby capacity, and the next chapter traces which retrieved passages actually reached the prompt.",
          "label": "which retrieved passages actually reached the prompt"
        }
      ]
    },
    "concept": [
      "Admission time",
      "Admission time is the moment a worker takes a waiting request into an execution slot.",
      "Waiting for a slot"
    ],
    "brief": {
      "project": "Strata",
      "role": "Open-source infrastructure project · Local LLM queue & slot telemetry",
      "what_it_is": "Strata runs a local OpenAI-compatible inference server whose metadata endpoints respond immediately while actual chat generation shares a limited number of GPU execution slots.",
      "why_this_happened": "GET /v1/models answered HTTP 200 in 35 milliseconds, yet short chat requests timed out because a 236,798-token job held the single execution slot and logs lacked worker start timestamps.",
      "visual_steps": [
        {
          "step": "1. Model list replies in 35 ms",
          "detail": "GET /v1/models skips the GPU execution slot, so monitoring sees a healthy 200 while real chat work stalls.",
          "state": "ok"
        },
        {
          "step": "2. Chat queues behind long job",
          "detail": "A chat arriving at 1.0 s with a 2.0 s deadline sits idle until the single execution slot finally clears.",
          "state": "warn"
        },
        {
          "step": "3. Late admit causes wasted work",
          "detail": "When the slot opens at 2.8 s for a 0.4 s prefill, the server starts working and the caller times out at 3.0 s.",
          "state": "fail"
        },
        {
          "step": "4. Log admission time and timeouts",
          "detail": "Recording admission time splits queue wait from prefill, and counting timeouts stops average latency from hiding lost users.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Admission time",
          "plain": "The exact timestamp when a worker pulls a queued request out of line and assigns it an active GPU execution slot."
        },
        {
          "term": "GET /v1/models",
          "plain": "A lightweight metadata endpoint that lists configured models without waiting for a busy GPU inference slot."
        },
        {
          "term": "timeout_after_admit",
          "plain": "A failure where the server finally starts reading the prompt too close to the caller's deadline, so the caller drops mid-work."
        },
        {
          "term": "Execution slot",
          "plain": "One active inference lane on the model server; a single-slot server processes only one generation request at a time."
        }
      ],
      "tradeoff": {
        "instinct": "Monitor GET /v1/models for uptime and report average TTFT across requests that returned a first token.",
        "rule": "Log request arrival, worker admission time, and first token together, and report timeout counts beside completed latencies.",
        "cost": "Dashboards track more fields and expose ugly tail timeouts that a simple average of successful replies would smoothly conceal."
      }
    },
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata The model appears online. Why is your request waiting behind someone else’s? blog-strata-04-request-admission",
    "snippets": [
      "A local inference server can answer metadata endpoints like GET /v1/models instantly while its single GPU execution slot is tied up reading a massive document. Generating a reply requires a free slot, so recording the…",
      "During our November 8 incident, the server logs recorded when each request arrived and when the caller timed out, yet omitted worker start timestamps. Without admission times, nobody could tell how many seconds were…",
      "Sending a short chat right behind a huge document while polling GET /v1/models shows why control-plane pings mislead operators: the metadata endpoint skips the GPU slot entirely. Every inference log entry needs five…",
      "Watch the nastiest edge case in Figure 1: when the slot opens at 2.8 seconds on a 3.0-second deadline, the worker begins a 0.4-second prompt-reading pass (prefill) with only 0.2 seconds left. The caller disconnects…",
      "Our November 8 logs proved a 236,798-token input fit inside the 262,144-token window, and our December 11 inspection confirmed a newer build advertised the same limit. Comparing real responsiveness across those two…",
      "The small JavaScript simulation below tests four slot opening times for a chat arriving at second 1.0 with a 2.0-second deadline (cutoff at 3.0 s) and 0.4 seconds of prefill work. Opening at 2.6 seconds finishes right…",
      "Notice how misleading a single latency average can be: the two callers who got a first token waited 0.4 s and 2.0 s, averaging a pleasant 1.2 seconds, while the other two callers received nothing at all. Always report…",
      "See llama.cpp server slots and vLLM benchmark metrics for standard slot and queue telemetry counters.",
      "On Strata, I pair short chat health probes with an explicit check of free execution slots on the standby machine. A request ID identifies which worker answered, the systems brief documents the standby capacity, and the…"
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
    "intro": "In a retrieval-augmented support pipeline where WeFlow’s Forge search worker feeds company policies to Strata’s local language model, a customer asks about the 2025 warranty and receives the wrong answer, “12 months.” Checking the assembled prompt and cited clause splits two very different root causes: either the filter dropped the 2025 policy before the model ever saw it, or the model read the right clause and got the number wrong anyway.",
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
          "quote": "…local language model, a customer asks about the 2025 warranty and receives the wrong answer, “12 months.” Checking the assembled prompt and cited clause splits two very different root causes: either the filter dropped the 2025 policy before the model…",
          "label": "assembled prompt and cited clause"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "…the prompt is step one. Connecting it all the way to a user’s reply means following the same request ID through the slot queue wait to the worker that answered, then checking its recorded model receipt against what you expected to run.",
          "label": "slot queue wait"
        }
      ],
      "qwen-serving-cutover.html": [
        {
          "quote": "…one. Connecting it all the way to a user’s reply means following the same request ID through the slot queue wait to the worker that answered, then checking its recorded model receipt against what you expected to run.",
          "label": "the worker that answered"
        }
      ],
      "blog-strata-06-serving-identity.html": [
        {
          "quote": "…reply means following the same request ID through the slot queue wait to the worker that answered, then checking its recorded model receipt against what you expected to run.",
          "label": "recorded model receipt"
        }
      ]
    },
    "concept": [
      "Passage selection",
      "Passage selection determines which search results the assistant includes in the prompt the model reads.",
      "Search and selection"
    ],
    "brief": {
      "project": "Strata",
      "role": "Open-source infrastructure project · Retrieval-to-generation debugging",
      "what_it_is": "WeFlow's Forge retrieval worker searches indexed company policies using keywords and embeddings, selects relevant passages, and passes the assembled prompt to Strata's local language model.",
      "why_this_happened": "A customer asked about the 2025 warranty and the assistant answered 12 months, which could mean either the 2025 clause never reached the model or the model saw it and contradicted it.",
      "visual_steps": [
        {
          "step": "1. Hybrid search finds clauses",
          "detail": "Keyword search (FTS5) and semantic embeddings return both 2024 clause W24 (12 months) and 2025 clause W25 (8 months).",
          "state": "ok"
        },
        {
          "step": "2. Inspect the assembled prompt",
          "detail": "Before tweaking prompts or weights, check the exact passages sent into the language model for this request ID.",
          "state": "warn"
        },
        {
          "step": "3. Split filter vs model faults",
          "detail": "Missing W25 points to a year-filter or index bug; present W25 with a 12-month reply points to a generation fault.",
          "state": "fail"
        },
        {
          "step": "4. Abstain or show verified text",
          "detail": "Stop before calling the model if the requested year is missing, or display the verified W25 excerpt on model conflict or timeout.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Passage selection",
          "plain": "The filtering step that chooses which retrieved search candidates actually get placed into the prompt sent to the model."
        },
        {
          "term": "Hybrid search (FTS5 + embeddings)",
          "plain": "Combining exact SQLite full-text keyword matches with meaning-based vector search so one can back up the other."
        },
        {
          "term": "Assembled prompt",
          "plain": "The exact text package of instructions, user question, and retrieved passages handed to the language model."
        },
        {
          "term": "Abstention & excerpt fallback",
          "plain": "Refusing to guess when evidence for the asked year is missing, or showing the verified source text directly on a model error."
        }
      ],
      "tradeoff": {
        "instinct": "Rewrite the system prompt or swap to a larger model whenever a RAG assistant returns a wrong policy number.",
        "rule": "Inspect the assembled prompt first to separate retrieval-selection drops from generation contradictions, and verify claims against the selected clause.",
        "cost": "Saving assembled prompt passage IDs adds trace storage and deterministic verification still needs span extractors for free-form prose."
      }
    },
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata A reply came back without a useful answer. Check what the model saw, how long it had and what it claimed. blog-strata-05-context-to-generation",
    "snippets": [
      "In this worked example, the company shortened its warranty and changed when the coverage clock starts, while the search index still keeps both years on file:",
      "Search and prompting are two separate stages. Search returns candidate passages from the index, while passage selection filters which candidates actually enter the prompt handed to the language model. Comparing those…",
      "The cleanest diagnostic checkpoint sits right at the assembled prompt handed to the model. Inspecting that single snapshot splits the fault tree into three actionable branches:",
      "Hybrid search pairs exact keyword search (such as SQLite FTS5 full-text search) with semantic embedding search (matching by meaning). That pairing degrades gracefully in two ways: if the embedding service times out,…",
      "The Python replay below models all five branches cleanly: it refuses to call the model when no policy matches the requested year, and compares any model reply tuple (months, start event, clause ID) against the selected…",
      "Notice how each failure degrades safely: rows 1 and 3 return the same verified answer even after an embedding timeout, row 2 abstains cleanly before wasting a model call, and rows 4 and 5 fall back to displaying the…",
      "I chose deterministic tuple checks on a three-field fixture over an LLM-as-judge check so tests run in milliseconds without flakiness. Free-form prose answers in production still require a span-level claim extractor,…",
      "In production, WeFlow’s Forge worker pairs multilingual embeddings with SQLite FTS5 keyword search so every selected passage keeps its source ID visible inside the assembled prompt (WeFlow-Harness, Financial RAG).",
      "Knowing which passage entered the prompt is step one. Connecting it all the way to a user’s reply means following the same request ID through the slot queue wait to the worker that answered, then checking its recorded…"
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
    "intro": "When a router fails over between a primary LLM server and a local Strata standby GPU behind one shared model name, two usage reports can both sum to 270 tokens and still disagree on who did the work. One report credits the local standby server with 200 tokens and the primary with 70; the other credits the local GPU with all 270. Tracing each responder receipt reveals that those last 70 tokens came from a local failover retry after the primary timed out.",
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
          "quote": "…model name, two usage reports can both sum to 270 tokens and still disagree on who did the work. One report credits the local standby server with 200 tokens and the primary with 70; the other credits the local GPU with all 270. Tracing each responder…",
          "label": "the local standby server"
        }
      ],
      "blog-cs496-02-audit-the-receipt.html": [
        {
          "quote": "…local standby server with 200 tokens and the primary with 70; the other credits the local GPU with all 270. Tracing each responder receipt reveals that those last 70 tokens came from a local failover retry after the primary timed out.",
          "label": "each responder receipt"
        }
      ],
      "blog-strata-04-request-admission.html": [
        {
          "quote": "Before sending another job back to the primary server, check which execution slots are actually free, because a timed-out server may still be busy finishing the earlier prompt.",
          "label": "which execution slots are actually free"
        }
      ]
    },
    "concept": [
      "Usage attribution",
      "Usage attribution assigns a reported token count to the server that returned it for a particular attempt.",
      "Credit for a reply"
    ],
    "brief": {
      "project": "Strata",
      "role": "Open-source infrastructure project · Local LLM routing & token accounting",
      "what_it_is": "When WeFlow's Forge worker routes inference across a primary server and a local Strata GPU standby behind one shared model name, an accounting ledger tracks which host handled each attempt and how many tokens it processed.",
      "why_this_happened": "Two usage reports both summed to 270 tokens, yet one credited the local GPU with 200 and the primary server with 70 because it logged the planned route instead of the standby worker that actually replied after a timeout.",
      "visual_steps": [
        {
          "step": "1. Task 1 runs on local GPU",
          "detail": "A local summary reads 160 input tokens and writes 40 output tokens, confirming 200 tokens on the local worker.",
          "state": "ok"
        },
        {
          "step": "2. Primary server times out",
          "detail": "Task 2 routes to the primary server and times out; how much work the primary did before disconnect stays unknown.",
          "state": "fail"
        },
        {
          "step": "3. Standby finishes 70-token retry",
          "detail": "The local standby server completes the retry with 60 input and 10 output tokens behind the same model alias.",
          "state": "warn"
        },
        {
          "step": "4. Credit the responder receipt",
          "detail": "Binding request_id, responding host, and loaded GGUF weight file credits 270 tokens locally and logs 1 unknown primary timeout.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Usage attribution",
          "plain": "Crediting each reported token count to the exact server that returned the reply for a specific attempt, not the planned target."
        },
        {
          "term": "GGUF weight shard",
          "plain": "A standardized local model file format; filenames like 00001-of-00006 identify the exact loaded model weights on disk."
        },
        {
          "term": "Model catalog alias",
          "plain": "A friendly routing name like qwen4-35b that can stay unchanged even after the underlying server loads different weights."
        },
        {
          "term": "Responder receipt",
          "plain": "A saved record pairing request ID, answering server name, loaded model file, and token counts while keeping timeouts unknown."
        }
      ],
      "tradeoff": {
        "instinct": "Log token usage against whichever server the router planned to call and ignore failed primary attempts once retry succeeds.",
        "rule": "Bind every attempt's token count to the actual responding host and loaded weight file, and keep timed-out primary usage explicitly unknown.",
        "cost": "The database tracks per-attempt responder records and explicit unknown buckets instead of simple per-task totals."
      }
    },
    "project": "Strata",
    "aliases": [
      "Local LLM serving",
      "Heterogeneous Systems"
    ],
    "keywords": "strata Two servers share a model name. Which one answered, and how many tokens did it report? blog-strata-06-serving-identity token accounting",
    "snippets": [
      "Follow two tasks across three server attempts. First, the local GPU summarizes a document using 160 input tokens and 40 output tokens (200 total). Next, a scoring task routes to the primary server, which times out…",
      "Both completed replies actually ran on the local graphics card, while the timed-out primary server left an unanswered question: how many tokens did it process before the caller gave up?",
      "The routing plan targeted the primary server first, yet the local standby actually answered after failover. Switching from planned-route accounting to responder-receipt accounting moves all 70 retry tokens onto the…",
      "Before sending another job back to the primary server, check which execution slots are actually free, because a timed-out server may still be busy finishing the earlier prompt.",
      "A similar naming mismatch showed up during our December 11 inspection: the model catalog advertised a legacy alias (qwen4-35b-a3b-ud-q4_k_m), while the Strata engine itself reported loading a Qwen3.8-Flash-Next weight…",
      "In that receipt, 00001-of-00006.gguf identifies the first of six GGUF model weight shards (the standard single-file/sharded local model format), totaling 158,286,406,650 bytes on disk. To prove which model produced an…",
      "Look at why missing request-level bindings ruin old benchmarks: an earlier probe capped at 16 tokens returned empty, and a second probe capped at 128 tokens began streaming after 512 ms. Because neither log tied its…",
      "The Python ledger below separates confirmed responder usage from timed-out attempts so unknown primary work never gets silently merged into the local total.",
      "If the local retry returns a reply without a token count, (\"retry locally\", \"local\", None), confirmed local usage drops back to 200 and the unknown list grows to two attempts instead of guessing zero.",
      "WeFlow’s Forge review worker receives both the planned route and the actual router reply. On December 11, I updated the worker to persist the responding server name and token counts per attempt in SQLite, backed by a…"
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
    "intro": "In Zebra’s StageNow setup tool for warehouse Android barcode scanners, an upload field is labeled “Target URI” on screen, yet the official manual calls that exact box a source file. During our Northwestern Forge practicum auditing Zebra TechDocs, we saw that turning a developer’s confusion into a real documentation fix requires writers to match the manual to the software and trace one file upload from start to finish.",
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
          "quote": "…auditing Zebra TechDocs, we saw that turning a developer’s confusion into a real documentation fix requires writers to match the manual to the software and trace one file upload from start to finish.",
          "label": "match the manual to the software"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "…takes a human following the upload from scanner to server to explain why that label misleads developers. In my separate CS 496 project, I pushed that same guard one step further: deciding when a support assistant must stop and ask for the installed…",
          "label": "CS 496 project"
        }
      ]
    },
    "concept": [
      "Version-specific evidence",
      "Version-specific evidence ties a reported problem to the exact edition in which someone can check it.",
      "Matching the edition"
    ],
    "brief": {
      "project": "Forge × Zebra",
      "role": "Course practicum team · Device documentation audit (Northwestern Forge)",
      "what_it_is": "A Northwestern Forge practicum project auditing official developer manuals (TechDocs) for Zebra enterprise Android barcode scanners and StageNow device-setup tools.",
      "why_this_happened": "A developer setting up a handheld-to-server file upload saw the screen box labeled Target URI, opened the StageNow 5.14 manual, and found the guide calling that exact box a source file.",
      "visual_steps": [
        {
          "step": "1. Trace the upload",
          "detail": "Follow a file traveling from a handheld barcode scanner to a remote server in StageNow 5.14.",
          "state": "ok"
        },
        {
          "step": "2. Spot wording split",
          "detail": "The device screen names the input Target URI, while the manual calls the same input a source file.",
          "state": "warn"
        },
        {
          "step": "3. Mix audit counts",
          "detail": "Dividing 9 manual findings by 54 forum threads blurs reader complaints with pages that need edits.",
          "state": "fail"
        },
        {
          "step": "4. Pin guide edition",
          "detail": "Keep forum triage and live guide checks separate, tying every edit proposal to one versioned URL.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "StageNow",
          "plain": "Zebra's configuration tool that generates barcodes or XML profiles to set up enterprise Android scanners."
        },
        {
          "term": "Target URI",
          "plain": "The network address telling a file transfer where the uploaded file should land on the receiving server."
        },
        {
          "term": "SHA-256 checksum",
          "plain": "A unique digital fingerprint computed from a file's bytes so teammates can verify they opened the exact same report."
        },
        {
          "term": "Version-specific evidence",
          "plain": "Proof tied to the exact manual edition and software release where a writer or engineer can reproduce the wording."
        }
      ],
      "tradeoff": {
        "instinct": "Divide 9 verified manual findings by 54 forum threads into one headline defect rate and let an assistant rewrite the page.",
        "rule": "Keep forum threads and live manual findings as separate denominators, verify wording on the cited edition, and keep editorial sign-off human.",
        "cost": "Writers cannot publish one combined fix percentage and must verify each live manual version plus hardware behavior by hand."
      }
    },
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
      "When a file travels from a handheld barcode scanner to a remote server, a developer typing an address into the setup form needs to know which end of the transfer that box names. Likewise, a technical writer proposing a…",
      "In Zebra’s StageNow setup screen (the utility that configures enterprise scanners), the upload input reads Target URI, where URI stands for Uniform Resource Identifier, the network path of a file or server. Yet the…",
      "Our Forge team reviewed 54 public forum questions by hand and verified nine separate findings directly in the manuals. I kept those two counts apart instead of dividing 9 by 54 into a fake defect rate because one forum…",
      "One manual page can carry several leftover editing marks, and several developer forum posts can stumble over one confusing sentence. Writers can count flawed passages to plan cleanup work, but measuring how often…",
      "Some documentation problems can be verified right on the page, such as comparing upload instructions against the form labels shown beside them. Other support questions, like asking how to remove a web shortcut from a…",
      "When a developer asks how to transfer files from a scanner to a computer, tracing the transfer path from handheld to server immediately exposes the conflict in the Target URI rule. The source file lives on the handheld,…",
      "By contrast, when a developer asks how to remove a web shortcut, sharing the Link Removal section for Enterprise Home Screen 2.8 only starts the investigation. Asking for the installed version and observed behavior…",
      "A generic forum title like “Why did scanning stop?” often hides the actual product name inside the opening post. In a follow-up audit of 110 out of 260 flagged opening posts, reviewers excluded 18 out-of-scope threads…",
      "A separate manual pilot also examined 50 newly sampled questions. Keeping its tallies separate from the title audit and the 54 editorial cases prevents mixing distinct sampling rules.",
      "In our v1.2.0 archival release (61/61 Chrome Web Store package parity and rebuilt two-page decision brief alongside the four-page report), reviewers verify the exact PDF file bytes against the SHA-256 digital…",
      "A SHA-256 checksum proves two teammates opened the exact same saved PDF report, yet an online manual can still change after the report is written. Checking version-specific evidence means reopening the exact cited…",
      "In DataWedge 15.0 (Zebra’s built-in Android service that routes barcode scans into apps), our team spotted a similar wording split: the description for Get Scanner Status talks about the active configuration profile,…",
      "Our Northwestern Forge practicum team documented these examples in the public study. Even after a check flags a conflicting sentence, a writer still has to confirm which manual edition the developer had open.",
      "In our ten-question replay (v0.62.0-r3 baseline, carried forward to v1.2.0), six drafts passed source checks for writer review, while four abstained instead of guessing unsupported device behavior.",
      "Our browser extension check can highlight a suspicious phrase like “source file,” but it still takes a human following the upload from scanner to server to explain why that label misleads developers. In my separate CS…"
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
    "intro": "In our Northwestern Forge practicum auditing Zebra DataWedge (the Android service that feeds scans into warehouse apps), a developer’s handheld scanner snapped a sharp photo of shipping label AB12 while the order form stayed blank. The developer wanted those four characters typed into the form automatically and cited the DataWedge 11.2 manual where text capture is missing, leaving support unable to advise until they confirm which software build is actually installed on the scanner.",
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
          "quote": "…the DataWedge 11.2 manual where text capture is missing, leaving support unable to advise until they confirm which software build is actually installed on the scanner.",
          "label": "software build"
        }
      ],
      "blog-zebra-techdocs.html": [
        {
          "quote": "In our team’s Forge × Zebra practicum, we wrote separate outputs for support developers and technical writers, pairing all 54 reviewed questions with their source pages in the public case reader. For this OCR ticket, each audience holds a different half…",
          "label": "Forge × Zebra practicum"
        }
      ]
    },
    "concept": [
      "Build number",
      "A build number identifies the specific software release installed on a device.",
      "Checking installed support"
    ],
    "brief": {
      "project": "Forge × Zebra",
      "role": "Course practicum team · Scanner support triage (Northwestern Forge)",
      "what_it_is": "A support triage case from our Northwestern Forge practicum for Zebra DataWedge, the Android service that feeds scanned barcodes, photos, or text from a handheld device into warehouse apps.",
      "why_this_happened": "A developer wanted a scanner to fill the four letters AB12 directly into an order form instead of saving a photo, cited the DataWedge 11.2 manual where OCR is absent, and omitted the device's installed build.",
      "visual_steps": [
        {
          "step": "1. Capture label",
          "detail": "A handheld scanner snaps a sharp photo of AB12, yet the app order form stays blank because no text was extracted.",
          "state": "ok"
        },
        {
          "step": "2. Compare manuals",
          "detail": "DataWedge 11.2 Set Config omits free_form_ocr, whereas the DataWedge 15.0 table lists it alongside photo capture.",
          "state": "warn"
        },
        {
          "step": "3. Skip build check",
          "detail": "Suggesting temporary Switch Data Capture without confirming the build loses OCR whenever another app opens.",
          "state": "fail"
        },
        {
          "step": "4. Bind app profile",
          "detail": "Ask for the full installed build, verify patch release notes, and save OCR to that app's profile with Set Config.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "DataWedge",
          "plain": "Zebra's built-in Android service that captures barcode or camera input and delivers it directly to apps without custom scanner code."
        },
        {
          "term": "OCR (Optical Character Recognition)",
          "plain": "Software that converts letters and numbers in a camera image into editable text an app can paste into a form."
        },
        {
          "term": "Build number",
          "plain": "The full release identifier installed on a specific handheld scanner, including minor and patch digits that determine supported features."
        },
        {
          "term": "Set Config vs Switch Data Capture",
          "plain": "Set Config saves settings permanently to one app's profile, while Switch Data Capture changes the active mode only until another profile loads."
        }
      ],
      "tradeoff": {
        "instinct": "Assume the 11.2 table tells the whole story and recommend Switch Data Capture as a fast workaround.",
        "rule": "Require the scanner's full installed build, confirm patch-note support, and persist OCR settings per app using Set Config.",
        "cost": "Support spends an extra message asking for the device build and waits on engineering to confirm undocumented older releases."
      }
    },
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
      "In this archived developer forum thread, an engineer wanted their Android app to receive parsed text from a printed label instead of a raw image. They linked to the 11.2 manual for DataWedge, Zebra’s background service…",
      "Capturing a photograph still forces a warehouse worker to read AB12 off the image and type it by hand, whereas Optical Character Recognition (OCR) reads the letters automatically so the app can populate the form field…",
      "Hold the physical scanner constant and open two editions of the same reference page side by side. In both the DataWedge 11.2 Set Config table and the DataWedge 15.0 table, the parameter row called selected_workflow_name…",
      "A build number identifies the exact software release installed on a handheld scanner. Seeing an omitted row in the 11.2 manual does not tell you whether OCR was absent in 11.2 or merely left out of the table, so support…",
      "In our interactive manual comparison, toggle from Guide 15.0 back to Guide 11.2. The OCR text option disappears from the reference table even though the physical scanner never changed.",
      "Now suppose you confirm that the scanner supports OCR, and the first app fills AB12 into its order form cleanly. Minutes later, a coworker opens a second warehouse app on the same shared handheld and gets a raw photo of…",
      "Calling Switch Data Capture only flips the scanner’s active mode temporarily until the next profile switch wipes it out. To make an app remember OCR reliably across shifts, use Set Config to persist the setting inside…",
      "Before sending saved-profile setup instructions, a support writer needs three verified facts: a full build number from the scanner, a matching manual edition, and confirmation that the build supports the OCR field. The…",
      "The first two calls replay the archived forum ticket against two different manuals, while the third call introduces a fictional ticket that supplies a specific patch build.",
      "In our team’s Forge × Zebra practicum, we wrote separate outputs for support developers and technical writers, pairing all 54 reviewed questions with their source pages in the public case reader. For this OCR ticket,…",
      "To the developer, I would ask: “Which DataWedge build does your scanner display? The 15.0 guide lists free_form_ocr for text extraction alongside free_form_capture for raw photos.”",
      "To the technical writer, I would ask: “Can engineering confirm the exact first build that shipped free_form_ocr?” If 11.2 already supported it, the 11.2 table needs a new row; otherwise, readers on 11.2 need a clear…"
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
    "intro": "While building an offline FAQ search prototype for Zebra’s DataWedge 15.0 scanner documentation during our Northwestern Forge practicum, I filtered out common words like “just” and “after.” That tweak lifted the Near Field Communication (NFC) tag guide into first place, yet quietly pushed the post-reboot troubleshooting guide down to second. Because two of the three test searches still put the right page first, the summary total stayed flat even though a real developer’s query got worse.",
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
          "quote": "…(NFC) tag guide into first place, yet quietly pushed the post-reboot troubleshooting guide down to second. Because two of the three test searches still put the right page first, the summary total stayed flat even though a real developer’s query got worse.",
          "label": "two of the three test searches still put the right page first"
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
    "brief": {
      "project": "Forge × Zebra",
      "role": "Individual prototype inside course practicum · FAQ search ranking",
      "what_it_is": "An offline search-ranking prototype I built inside the Northwestern Forge practicum to rank 15 official Zebra DataWedge 15.0 FAQ pages for developer troubleshooting queries.",
      "why_this_happened": "Adding a stop-word filter moved an NFC tag FAQ from outside the top 3 up to first place, keeping the headline total at 2 of 3 first-place hits while silently dropping a reboot guide from first to second.",
      "visual_steps": [
        {
          "step": "1. Run baseline",
          "detail": "Original pooled search ranks app-delivery and reboot FAQs at #1, while missing the NFC tag FAQ outside top 3.",
          "state": "ok"
        },
        {
          "step": "2. Strip stop words",
          "detail": "Filtering common words lifts NFC to #1 and raises MRR@3 from 0.67 to 0.83 while Top-1 stays flat at 2/3.",
          "state": "warn"
        },
        {
          "step": "3. Lose timing cue",
          "detail": "Dropping 'just after' knocks the reboot FAQ from #1 to #2 behind a multithreading page, hurting that developer.",
          "state": "fail"
        },
        {
          "step": "4. Diff per query",
          "detail": "Inspect individual query rank diffs alongside 2x heading weighting so no hidden regression slips past an average.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Mean reciprocal rank (MRR@3)",
          "plain": "A search score giving 1 point for rank 1, 1/2 for rank 2, 1/3 for rank 3, and 0 for misses, then averaging across queries."
        },
        {
          "term": "Stop words",
          "plain": "Very common words like 'just', 'after', or 'the' that search engines often strip out, sometimes erasing meaningful timing cues."
        },
        {
          "term": "IDF (Inverse Document Frequency)",
          "plain": "A search weight that rewards rare, specific words like 'NFC' or 'reboot' more than words appearing on every page."
        },
        {
          "term": "NFC (Near Field Communication)",
          "plain": "Short-range wireless technology that lets a handheld scanner read tap-to-scan smart tags and badges."
        }
      ],
      "tradeoff": {
        "instinct": "Approve any search tweak as soon as overall Top-1 accuracy stays flat or mean reciprocal rank rises.",
        "rule": "Diff every query's individual rank before shipping and test each ranking lever one at a time on a fresh held-out FAQ set.",
        "cost": "Small ranking edits take extra query-by-query review and held-out evaluation sets instead of trusting one summary score."
      }
    },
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
      "If your handheld scanner just restarted and stopped delivering barcode scans, you do not care that another query improved. Only the rank of the reboot guide matters, and an aggregate score hides that slip.",
      "Consider a developer asking, “My DataWedge Intent API call fails just after a reboot. What should I check?” (DataWedge’s Intent API is the Android messaging interface apps use to control the scanner.)",
      "Inside our Northwestern Forge × Zebra practicum, I tested three representative developer queries across all 15 entries in the official DataWedge 15.0 FAQ. Saving the top three returned pages for every query let me trace…",
      "Each cell below records where the expected FAQ page landed for that query: 1 means first place, 2 means second place, and >3 means the right answer missed the saved top three completely.",
      "The original baseline search (v0) returned three unrelated entries when asked about Near Field Communication (NFC) tap-to-scan tags, pushing the right guide completely outside the saved top three. (In row 1, DWDemo is…",
      "After v1 stripped common stop words, the NFC guide jumped to first place, yet an unrelated page about multithreaded API calls overtook the reboot guide. Testing a run that restores only those timing words would isolate…",
      "Mean reciprocal rank at 3 (MRR@3) scores each query as 1 point for first place, ½ for second, ⅓ for third, and 0 for a miss, then averages across queries. Here NFC gained +1.00 while reboot lost −0.50, lifting the…",
      "A search interface handles three very different states. A network timeout calls for a retry, and an empty list prompts the user to try different terms. Returning three hits looks healthy on screen, yet in our v0 NFC…",
      "An offline benchmark knows which page is right because it holds an answer key. A live developer search box has no answer key, so it needs a simple feedback button letting users flag when none of the top links solved…",
      "To fix the ranking in version 2, I deduplicated query matches so a word counts at most once inside a heading or body, preventing a long answer from winning merely by repeating one keyword six times. Each matched term is…",
      "Suppose two FAQ entries both match three equally weighted query words. Entry A matches all three inside a four-word body and zero in its heading, earning 3 / √4 = 1.50. Entry B matches two words in a four-word heading…",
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
    "intro": "In our Forge × Zebra review, a missing scanner software version left a support question unresolved, so I built a separate individual Python prototype for Northwestern CS 496 to test when an AI support assistant should stop before drafting advice. In one test rule that sets a minimum release of 15.0.90, what can the assistant safely tell a caller who only reports “15.0”?",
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
          "quote": "In our Forge × Zebra review, a missing scanner software version left a support question unresolved, so I built a separate individual Python prototype for Northwestern CS 496 to test when an AI support assistant should stop before drafting advice. In one…",
          "label": "Forge × Zebra review"
        },
        {
          "quote": "…engine individually for Northwestern CS 496 (now verified across 80 stdlib unittest modules), separate from our team’s Forge × Zebra practicum. typed_precondition.py evaluates version and hardware atoms while precondition_policy.py short-circuits…",
          "label": "Forge × Zebra practicum"
        }
      ],
      "blog-zebra-02-versioned-triage.html": [
        {
          "quote": "In the separate shipping label triage case, Zebra’s published manuals leave open which exact release first added text recognition. In this CS 496 prototype, 15.0.90 is an authored test threshold used to verify how a support assistant gates incomplete or…",
          "label": "shipping label triage case"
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
    "brief": {
      "project": "CS 496 Evidence Agent",
      "role": "Individual course prototype · Northwestern CS 496 support gate",
      "what_it_is": "An individual Python prototype I built for Northwestern CS 496 that checks software versions and hardware prerequisites offline before an AI support assistant can draft device instructions.",
      "why_this_happened": "Against an authored test rule requiring release 15.0.90 or newer, a caller reported only '15.0' without the third patch number, which could be an ineligible 15.0.9 scanner or a qualifying 15.0.90 scanner.",
      "visual_steps": [
        {
          "step": "1. Parse release",
          "detail": "Split the caller's reported version string into integer parts and check hardware labels against the saved rule.",
          "state": "ok"
        },
        {
          "step": "2. Flag partial input",
          "detail": "Return UNKNOWN on '15.0' because two numeric parts cannot tell whether the hidden patch is 9 or 90.",
          "state": "warn"
        },
        {
          "step": "3. Halt old build",
          "detail": "Return UNMET on '15.0.9' and stop drafting immediately, even if another hardware label is still missing.",
          "state": "fail"
        },
        {
          "step": "4. Seal receipt last",
          "detail": "Write COMPLETE.json last with byte counts and SHA-256 hashes so a crashed save cannot masquerade as ready.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Fail-closed check",
          "plain": "A safety rule that blocks an automated action whenever a required condition fails or cannot be confirmed from the inputs."
        },
        {
          "term": "RAG (Retrieval-Augmented Generation)",
          "plain": "A pattern where an assistant searches manuals for relevant passages and hands them to a language model to draft a reply."
        },
        {
          "term": "UNKNOWN / UNMET / MET",
          "plain": "Three-valued gate verdicts separating missing information (ask caller) from confirmed mismatch (stop) and satisfied rules (review)."
        },
        {
          "term": "COMPLETE.json receipt",
          "plain": "A manifest file written last in an offline output folder listing every file's byte size and SHA-256 hash to detect crashes."
        }
      ],
      "tradeoff": {
        "instinct": "Let the language model draft a helpful fix from a partial string like '15.0' and trust any output folder left on disk.",
        "rule": "Require full typed version tuples, let confirmed UNMET override UNKNOWN, and reject any bundle missing a valid COMPLETE.json written last.",
        "cost": "Callers face a follow-up question when version digits are incomplete, and human reviewers still approve every MET bundle manually."
      }
    },
    "project": "CS 496 Evidence Agent",
    "aliases": [
      "CS 496",
      "Support Evidence Gate"
    ],
    "keywords": "cs496 prototype device model test minimum patch number 15.0.9 15.0.90 UNKNOWN UNMET MET blog-cs496-evidence-agent",
    "snippets": [
      "In the separate shipping label triage case, Zebra’s published manuals leave open which exact release first added text recognition. In this CS 496 prototype, 15.0.90 is an authored test threshold used to verify how a…",
      "Ask two callers who reported “15.0” to read the full build string off their device settings screen. One reads 15.0.9 and the other reads 15.0.90. Even though both start with 15.0, their patch numbers are 9 and 90, so…",
      "Most AI support assistants use retrieval-augmented generation (RAG): they search product manuals for relevant passages and hand them to a language model to draft a reply. My individual Python prototype inserts a…",
      "Before any automated rule can block or allow a support reply, a human writer has to ground that rule in an actual manual passage. The offline prototype binds every saved rule directly to its source text in two steps:",
      "Software releases must be compared numerically part by part from left to right (where patch 9 is smaller than patch 90, even though alphabetical sorting would get it backwards). Hardware prerequisites such as a…",
      "Our authored test rule requires software release 15.0.90 or newer, Android platform 15 or newer, and imaging hardware X. Holding the platform at 15 and the imager at X, watch how changing only the caller’s reported…",
      "What if the second caller leaves out their imager model as well? Because release 15.0.9 already falls below 15.0.90, asking for the imager label would waste a round trip without changing the verdict. Under three-valued…",
      "On the third call, returning MET only confirms that the caller’s reported fields satisfy the saved rule. The offline record still initializes device_observation_verified and answer_approved to false so a human reviewer…",
      "Feed the exact \"15.0\" string that slipped past our simple Chapter 35 checklist into this typed Python check. It passes the non-empty test, then fails the component-count check because the string has two parts where the…",
      "Now suppose the gate returns MET and begins writing the offline evidence folder, when a power cut kills the process before it saves the quoted manual page. The next reviewer sees the verdict file already on disk, so how…",
      "The case workbench writer reserves a brand-new output directory using Python’s exist_ok=False (so two runs never overwrite each other) and writes COMPLETE.json as its final step, recording every file’s exact byte length…",
      "Semantic search often ranks a newer manual edition higher just because its wording matches a caller’s phrasing more closely. Before reusing any saved rule, the engine verifies the exact product, manual edition, and…",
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
    "intro": "In the offline evidence verifier of my individual CS 496 support-agent prototype, a drafted repair reply tells a technician to “Recover over Bluetooth,” and every automated file hash and quote check turns green. Only when a human reviewer opens the cited instruction does the contradiction show up: the manual explicitly requires a USB cable.",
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
          "quote": "…“Recover over Bluetooth,” and every automated file hash and quote check turns green. Only when a human reviewer opens the cited instruction does the contradiction show up: the manual explicitly requires a USB cable.",
          "label": "the cited instruction"
        }
      ],
      "blog-cs496-evidence-agent.html": [
        {
          "quote": "Upstream of this handoff audit, the engine first verifies whether the device meets version and hardware prerequisites; the CS 496 project brief walks through both stages together.",
          "label": "verifies whether the device meets version and hardware prerequisites"
        }
      ]
    },
    "concept": [
      "Entailment",
      "A passage entails a claim when the claim follows from what the passage says.",
      "Three checks in order"
    ],
    "brief": {
      "project": "CS 496 Evidence Agent",
      "role": "Individual course prototype · Northwestern CS 496 evidence verifier",
      "what_it_is": "The offline handoff-verification stage of my individual CS 496 support-agent prototype, built to audit saved evidence bundles before a human reviewer releases drafted technical instructions.",
      "why_this_happened": "Every SHA-256 file hash and saved-excerpt lookup in a handoff folder passed cleanly, yet the drafted advice said 'Recover over Bluetooth' while the cited manual line explicitly required a USB cable.",
      "visual_steps": [
        {
          "step": "1. Verify file hashes",
          "detail": "Check every filename, byte length, and SHA-256 digest in the handoff directory against COMPLETE.json.",
          "state": "ok"
        },
        {
          "step": "2. Re-check quote",
          "detail": "Recompute the lookup for selected_passages to confirm the quote matches one stored capture without text drift.",
          "state": "ok"
        },
        {
          "step": "3. Catch claim split",
          "detail": "Read the quoted manual sentence: the draft advises Bluetooth recovery, while the source says connect by USB.",
          "state": "fail"
        },
        {
          "step": "4. Hold human sign-off",
          "detail": "Keep answer_approved hardcoded to false so a reviewer must verify entailment and narrow the advice to USB.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Entailment",
          "plain": "The logical check asking whether a drafted statement actually follows from what the cited source passage says."
        },
        {
          "term": "text_sha256",
          "plain": "A fingerprint of the exact quoted manual text that detects if the publisher edited the webpage at the same URL."
        },
        {
          "term": "Handoff bundle",
          "plain": "An offline folder pairing the drafted reply, captured manual excerpts, metadata, and COMPLETE.json for human review."
        },
        {
          "term": "answer_approved",
          "plain": "A boolean flag kept false by the offline verifier so green file-integrity checks never impersonate human sign-off."
        }
      ],
      "tradeoff": {
        "instinct": "Auto-approve any support draft once its file hashes match COMPLETE.json and its citation resolves to an official manual page.",
        "rule": "Separate file integrity, excerpt freshness, and claim entailment into three distinct gates while hardcoding answer_approved to false.",
        "cost": "Every reply requires a human reviewer to read the cited clause before release, trading speed for protection against contradicted advice."
      }
    },
    "project": "CS 496 Evidence Agent",
    "aliases": [
      "CS 496",
      "Support Evidence Gate"
    ],
    "keywords": "cs496 Pick one sentence from a draft and find the passage that supports it for this device. blog-cs496-02-audit-the-receipt",
    "snippets": [
      "A matching cryptographic checksum proves that a handoff folder arrived intact with zero missing or altered bytes. It says nothing about whether the drafted advice agrees with the quoted manual, so choosing the right…",
      "Suppose the caller’s scanner has hardware module X and passes every version prerequisite. Inside the verified handoff folder sit these two lines:",
      "Each offline handoff folder bundles three files: handoff.html renders a readable review view of the structured data in handoff.json, while COMPLETE.json lists every expected filename, byte length, and SHA-256…",
      "Auditing a proposed connection step back to its official manual requires three distinct checks in order:",
      "Because an online manual can be quietly updated at the exact same URL, recomputing text_sha256 flags stale captures immediately and sends the reviewer back to read the newly published text.",
      "Across the 80 stdlib unittest modules in my individual CS 496 engine (including reversible writer-patch checks), reviewer_handoff.py hardcodes answer_approved = false so automated hash verification never impersonates…",
      "Upstream of this handoff audit, the engine first verifies whether the device meets version and hardware prerequisites; the CS 496 project brief walks through both stages together."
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
    "intro": "In DebateEngine, a co-authored multi-AI code review tool that turns language-model critiques into GitHub pull-request alerts, clicking an Export button twice triggers the race between the requests and creates two duplicate reports. One AI reviewer spotted that bug during peer critique, yet a teammate inspecting the GitHub scan summary saw no warning at all because the objection landed in a field the exporter never read.",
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
          "quote": "…tool that turns language-model critiques into GitHub pull-request alerts, clicking an Export button twice triggers the race between the requests and creates two duplicate reports. One AI reviewer spotted that bug during peer critique, yet a teammate…",
          "label": "the race between the requests"
        }
      ],
      "blog-debate-engine-02-quorum-and-partial-review.html": [
        {
          "quote": "…reports. One AI reviewer spotted that bug during peer critique, yet a teammate inspecting the GitHub scan summary saw no warning at all because the objection landed in a field the exporter never read.",
          "label": "no warning"
        },
        {
          "quote": "Of course, SARIF export only sees critiques that actually arrive; if a specialist reviewer times out earlier in the pipeline, that objection never reaches the judge in the first place.",
          "label": "a specialist reviewer times out"
        }
      ],
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "In Figure 1 below, the left lane shows DebateEngine combining AI reviews through a judge model, while the blind human voting system on the right belongs to my separate ReviewReceipt project.",
          "label": "blind human voting system on the right"
        }
      ]
    },
    "concept": [
      "Race condition",
      "A race condition occurs when the order or timing of overlapping operations can change their result.",
      "A gap between operations"
    ],
    "brief": {
      "project": "DebateEngine",
      "role": "Co-authored open-source tool (with JerryshuaiwuDong) · Multi-reviewer code critique",
      "what_it_is": "A co-authored multi-AI code review system that runs parallel model reviewers, lets them critique each other anonymously, tracks peer conformity, and exports pull-request warnings to GitHub in SARIF format.",
      "why_this_happened": "Two rapid clicks on Export triggered a race condition that launched two duplicate export jobs; one AI reviewer caught the bug, yet the warning vanished from GitHub because it lived in minority notes rather than the critique summary read by the SARIF exporter.",
      "visual_steps": [
        {
          "step": "1. Bind review mode",
          "detail": "Send task_type=CODE_REVIEW explicitly instead of letting keyword matching fall back to a generic critique.",
          "state": "ok"
        },
        {
          "step": "2. Spot queue race",
          "detail": "A reviewer flags that two overlapping export clicks both see an empty queue slot and launch duplicate jobs.",
          "state": "warn"
        },
        {
          "step": "3. Drop from SARIF",
          "detail": "The SARIF exporter reads critiques_summary only, silently omitting warnings stored solely in minority opinions.",
          "state": "fail"
        },
        {
          "step": "4. Carry into export",
          "detail": "Keep validated high-severity critiques in critiques_summary and verify the fix with a two-request pause test.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Race condition",
          "plain": "A concurrency bug where two overlapping operations check shared state at the same time and corrupt the outcome depending on timing."
        },
        {
          "term": "SARIF",
          "plain": "Static Analysis Results Interchange Format, the standard JSON schema GitHub reads to display inline code-scan warnings on pull requests."
        },
        {
          "term": "CIS (Conformity Impact Score)",
          "plain": "DebateEngine's metric tracking the share of reviewer stance revisions that did not adopt a MAJOR or CRITICAL critique."
        },
        {
          "term": "Pydantic v2 schema",
          "plain": "A strict Python data model that validates required fields like severity, evidence, and suggested fix before downstream export."
        }
      ],
      "tradeoff": {
        "instinct": "Let the judge fold minority objections into prose notes and guess the review type automatically from prompt keywords.",
        "rule": "Pass task_type explicitly, feed validated critiques directly into SARIF export, and inspect how severity labels move CIS.",
        "cost": "Pull requests surface more structured warnings for engineers to inspect and callers must choose a review mode explicitly."
      }
    },
    "project": "DebateEngine",
    "aliases": [
      "Debate Engine"
    ],
    "keywords": "debate Compare the first answer with the revision. Which objections changed the answer, and which still need attention? blog-debate-engine",
    "snippets": [
      "Although one reviewer’s raw log caught the duplicate export, an engineer deciding whether to merge a pull request typically reads only the automated GitHub check summary. Tracing what happens between those two rapid…",
      "When a user double-clicks Export, the first request checks the job queue and sees an empty slot. Before it finishes claiming that slot, the second request checks the same queue and also sees it empty, so both launch…",
      "Suppose the synthesis judge keeps that race warning only inside a separate minority-opinions list. A teammate reading the prose report assumes GitHub’s code-scanning tab will flag the same defect, unaware that the…",
      "Important context can also vanish before the first AI reviewer even runs. Take the browser demo’s factorial snippet: given 5, the function returns the integer 120, but given -1, it returns the error string \"Error:…",
      "Adding a single harmless comment (# test) flipped the backend from general prose critique to code review without changing a single line of executable behavior. To eliminate brittle keyword guessing, POST…",
      "In the updated demo, switching Preview the request between Code review, Answer against sources, and Let the service choose shows how explicit task_type binding replaces keyword guessing inside QuickCritiqueEngine.",
      "When a team wants multi-round critique rather than a single browser pass, POST /v1/debate queues an asynchronous 1- or 2-round job (config.py) that clients poll via GET /v1/debate/{job_id}.",
      "Before any warning can survive export, it has to be concrete enough for a human engineer to act on. A vague note like “Check concurrency” forces guesswork, whereas “Pause both requests after queue lookup, then release…",
      "To enforce that specificity, DebateEngine’s Pydantic v2 critique schema requires every reviewer to populate structured fields: affected code area, defect type, evidence, severity, proposed fix, and confidence.",
      "In Figure 1 below, the left lane shows DebateEngine combining AI reviews through a judge model, while the blind human voting system on the right belongs to my separate ReviewReceipt project.",
      "After the critics read each other’s notes, they revise their stances. Suppose one reviewer fixes how the service handles repeat clicks while another only shortens a progress label. Both accepted peer feedback, yet only…",
      "DebateEngine’s Conformity Impact Score (CIS) tracks the share of revisions that did not adopt a MAJOR or CRITICAL critique, so changing a severity label alone can move the score.",
      "GitHub displays automated code-review alerts from files formatted in SARIF (Static Analysis Results Interchange Format, a standard JSON report for static analyzers). DebateEngine builds its SARIF entries strictly from…",
      "The scoring code pairs comments with revisions by round and role. Keyword shifts count both edits as stance changes, and because one adopts a MAJOR suggestion, CIS lands at 1 − 1/2 = 0.50.",
      "The script below runs locally against DebateEngine’s deterministic helpers without calling a language model or uploading to GitHub: the first two output lines come from the conformity scorer, and the last two come from…",
      "Relabeling the job-queue bug from MAJOR to MINOR doubled CIS from 0.5 to 1.0 even though neither reviewer changed a single word of prose, proving how sensitive the metric is to severity tags.",
      "Notice that line three of the output is empty ([]) while the warning sits only in preserved_minority_opinions. Add that exact risk as a MAJOR entry in critiques_summary, and the SARIF exporter immediately emits…",
      "I co-authored DebateEngine v0.2.0 (b08289d) with JerryshuaiwuDong, shipping Pydantic v2 validation schemas, a three-tool Model Context Protocol (MCP) server, and a GitHub Actions SARIF pull-request gate. Before merging…",
      "Of course, SARIF export only sees critiques that actually arrive; if a specialist reviewer times out earlier in the pipeline, that objection never reaches the judge in the first place."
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
    "intro": "In DebateEngine (our co-authored multi-AI code review pipeline), three automated reviewers inspect a hospital roster edit affecting an overnight nursing shift from 10 p.m. Tuesday to 6 a.m. Wednesday. When the specialist assigned to check the hours after midnight times out, the remaining two replies still produce a finished summary, leaving engineers to ask what the review actually verified.",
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
          "quote": "In DebateEngine (our co-authored multi-AI code review pipeline), three automated reviewers inspect a hospital roster edit affecting an overnight nursing shift from 10 p.m. Tuesday to 6 a.m. Wednesday. When the specialist assigned to check the hours after…",
          "label": "automated reviewers"
        },
        {
          "quote": "Remove B’s valid JSON in that same contract test and both routes report (2, 0, NO_READABLE_CRITIQUES), though any surviving critique still has to clear the GitHub SARIF export boundary to appear on a pull request.",
          "label": "the GitHub SARIF export boundary"
        }
      ],
      "blog-weflow-08-qualify-one-record.html": [
        {
          "quote": "…edit affecting an overnight nursing shift from 10 p.m. Tuesday to 6 a.m. Wednesday. When the specialist assigned to check the hours after midnight times out, the remaining two replies still produce a finished summary, leaving engineers to ask what the…",
          "label": "check the hours after midnight"
        }
      ]
    },
    "concept": [
      "Quorum",
      "A quorum is the minimum number of qualifying responses a process needs to continue.",
      "Counting qualifying calls"
    ],
    "brief": {
      "project": "DebateEngine",
      "role": "Co-authored open-source tool · Multi-reviewer quorum and API contracts",
      "what_it_is": "The orchestration and FastAPI response layer of DebateEngine that coordinates three AI critics, checks whether enough replies arrived to run the judge, and reports partial coverage to the browser interface.",
      "why_this_happened": "While reviewing a hospital shift-roster edit spanning 10 p.m. Tuesday to 6 a.m. Wednesday, the midnight-boundary specialist timed out and a second reviewer returned malformed JSON, yet status-only quorum counting still marked 2 of 3 calls ready.",
      "visual_steps": [
        {
          "step": "1. Dispatch critics",
          "detail": "Three reviewers inspect an overnight nursing shift edit; the specialist checking midnight boundaries times out.",
          "state": "ok"
        },
        {
          "step": "2. Count call status",
          "detail": "check_quorum counts both SUCCESS and PARSE_FAILED responses as qualifying calls, passing 2 of 3.",
          "state": "warn"
        },
        {
          "step": "3. Starve the judge",
          "detail": "When both returning calls fail JSON parsing, quorum passes with zero readable critiques to hand the judge.",
          "state": "fail"
        },
        {
          "step": "4. Expose both counts",
          "detail": "Return qualifying_reviews, readable_critiques, and termination_reason together from one shared API builder.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Quorum",
          "plain": "The minimum number of qualifying reviewer responses required before the orchestrator allows the synthesis judge to run."
        },
        {
          "term": "PARSE_FAILED vs ROLE_FAILED",
          "plain": "PARSE_FAILED means a model replied with unusable structure, whereas ROLE_FAILED means the call timed out or crashed."
        },
        {
          "term": "readable_critiques",
          "plain": "The count of reviewer replies that actually parsed into a valid CritiqueSchema object the judge can inspect."
        },
        {
          "term": "termination_reason",
          "plain": "An explicit status code explaining whether a run ended as COMPLETED, QUORUM_FAILED, NO_READABLE_CRITIQUES, or JUDGE_FAILED."
        }
      ],
      "tradeoff": {
        "instinct": "Use one boolean quorum flag based on completed API calls so partial reviews finish without extra state fields.",
        "rule": "Require both at least two qualifying calls and at least one readable parsed critique, emitting all three status fields from one builder.",
        "cost": "The UI and API carry extra diagnostic counters and halt with NO_READABLE_CRITIQUES instead of forcing a thin summary."
      }
    },
    "project": "DebateEngine",
    "aliases": [
      "Debate Engine"
    ],
    "keywords": "debate One reviewer misses the deadline. Check how many replies the team needs before it can use the verdict. blog-debate-engine-02-quorum-and-partial-review",
    "snippets": [
      "Allowing a review pipeline to proceed once enough model calls return keeps pull requests moving when one API provider stalls, yet it also makes knowing who dropped out just as important as seeing a green completion…",
      "In this worked scheduling scenario, one returning reviewer flags a date-formatting label and the second worries that editing Tuesday’s block might accidentally erase Wednesday’s hours. Meanwhile, the midnight-boundary…",
      "A review summary can only report what the responding critics actually noticed. Confirming whether the edit truly preserved all six hours on Wednesday’s roster requires inspecting the roster itself, which is a separate…",
      "A quorum is the minimum number of qualifying reviewer responses a pipeline needs before running the synthesis judge (here, two out of three). Yet reaching a numerical quorum is still not enough on its own: before…",
      "Depending on which calls succeed, three very different outcomes reach the engineer: two valid comments let the judge synthesize a summary, one valid comment with two timeouts skips the judge and returns that lone…",
      "Now introduce a second fault: the second reviewer replies on time, yet omits a required JSON field so the Pydantic parser marks it PARSE_FAILED instead of building a structured comment, while the third reviewer still…",
      "The script below changes only the second reviewer’s status across three cases, printing whether check_quorum allows the run to proceed and how many calls qualified.",
      "Look at the middle output row: PARSE_FAILED True 2. Because check_quorum counts both SUCCESS and PARSE_FAILED as qualifying calls, even two malformed, unusable replies would still pass a status-only quorum check.",
      "Open our interactive three-call replay and pick “B unreadable”: Reviewer A’s valid warning still reaches the judge. Now pick “Both unreadable”: two calls still count toward quorum, yet the judge has zero usable text to…",
      "Inside evidence.py, a critique counts as readable only if it parses cleanly into a valid CritiqueSchema. Invoking the judge therefore requires two separate gates: at least two qualifying calls and at least one readable…",
      "Switch the replay to “Two timeouts” and Reviewer A’s same warning still comes back, except now only one call qualified, so the engine skips the judge entirely and surfaces A’s raw critique directly.",
      "Even after we fixed the orchestrator logic, the web interface initially missed both counters because two FastAPI backend routes maintained separate JSON response allowlists that quietly stripped the new fields.",
      "Routing both endpoints through one shared response builder guarantees that qualifying_reviews, readable_critiques, and termination_reason always travel together inside debate_metadata.",
      "In test_demo_contract.py, when Reviewer B returns one valid critique and the judge crashes, both API routes return B’s comment alongside (2, 1, JUDGE_FAILED), stopping the older quorum_achieved=false flag from falsely…",
      "Remove B’s valid JSON in that same contract test and both routes report (2, 0, NO_READABLE_CRITIQUES), though any surviving critique still has to clear the GitHub SARIF export boundary to appear on a pull request."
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
    "intro": "In ReviewReceipt, a blind side-by-side human voting app I built to remove left-column habits and author bias, Reader 1 clicks button B and Reader 2 clicks button A, yet both actually voted for the exact same summary saying an internship starts in January. Because the server swapped screen positions between the two reviewers, interpreting their votes requires pairing every raw click with the screen order each person saw.",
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
          "quote": "…an internship starts in January. Because the server swapped screen positions between the two reviewers, interpreting their votes requires pairing every raw click with the screen order each person saw.",
          "label": "their votes"
        },
        {
          "quote": "…lock, and payload visibility at every step. Even after unmasking clicks correctly, one subtle edge case remains because two reviewers can match without picking a winning draft.",
          "label": "two reviewers can match without picking a winning draft"
        }
      ]
    },
    "concept": [
      "Order masking",
      "Order masking changes where each draft appears so a screen position does not always identify the same draft.",
      "Matching clicks to drafts"
    ],
    "brief": {
      "project": "ReviewReceipt",
      "role": "Solo web app prototype · Blind human side-by-side voting",
      "what_it_is": "A blind side-by-side human review web app I built with React and Hono so two evaluators can compare two candidate answers without seeing author names or unconsciously favoring the left column.",
      "why_this_happened": "Two reviewers judged shortened summaries of an internship posting requiring a January start; Reader 1 clicked button B and Reader 2 clicked button A, looking like disagreement until their opposite screen orders were revealed.",
      "visual_steps": [
        {
          "step": "1. Align criteria",
          "detail": "Hide model names and give both reviewers the exact same question: would an applicant know when to start?",
          "state": "ok"
        },
        {
          "step": "2. Swap slot order",
          "detail": "Place the January draft in slot B for Reader 1 and slot A for Reader 2 so left-column habits cancel out.",
          "state": "warn"
        },
        {
          "step": "3. Misread raw clicks",
          "detail": "Reading B vs A literally looks like a split, while A vs A looks unanimous even when each clicked a different draft.",
          "state": "fail"
        },
        {
          "step": "4. Lock then unmask",
          "detail": "Keep individual choices private until both ballots lock, then translate every click back through its saved screen order.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Order masking",
          "plain": "Swapping which candidate draft appears in slot A versus slot B across reviewers so screen position never identifies one fixed draft."
        },
        {
          "term": "Column bias",
          "plain": "The human habit of preferring whichever option sits first or on the left side of a side-by-side comparison screen."
        },
        {
          "term": "Dual ballot lock",
          "plain": "A server rule hiding all choices and draft authors until both assigned reviewers have submitted final votes."
        },
        {
          "term": "Canonical draft ID",
          "plain": "The true underlying candidate number (1 or 2) recovered after mapping a reviewer's screen letter back through their assigned order."
        }
      ],
      "tradeoff": {
        "instinct": "Put Draft 1 on the left and Draft 2 on the right for every reviewer and tally the raw A and B button clicks.",
        "rule": "Assign complementary A/B orders per reviewer, withhold individual votes until both lock, and map clicks back to canonical draft IDs.",
        "cost": "Raw click logs cannot be read without the server's order mapping, and neither reviewer sees results until the partner votes."
      }
    },
    "project": "ReviewReceipt",
    "aliases": [
      "Review Receipt"
    ],
    "keywords": "reviewreceipt Two people see the same answers in reverse order. Compare their votes after both have committed. blog-reviewreceipt-blind",
    "snippets": [
      "When humans evaluate two AI drafts side by side, they often lean toward whichever answer sits on the left or recognize a familiar model’s name. Hiding author labels and swapping the two drafts across screens lets the…",
      "Suppose a student is only free to begin an internship in June, and the original job posting reads: “Start in January. You can stay through the summer.” Two writers summarize that posting:",
      "Before opening any ReviewReceipt ballot, both reviewers receive the exact same concrete decision rubric: would an applicant immediately know when the role starts?",
      "Behind the scenes, the server swaps which draft appears on the left for the second reviewer, a technique called order masking. The letter A always names the left column on screen, so the January summary sits in slot B…",
      "Here Candidate 2 is the draft that mentions the mandatory January start, so choosing it means Reader 1 clicks slot B while Reader 2 clicks slot A.",
      "This helper translates each screen button click back into its underlying candidate draft number (1 or 2) using that reviewer’s assigned order, while mapping a tie abstention to null.",
      "Each pair of clicks resolves to a different tally once the server restores the original draft order:",
      "The room handler sends each reviewer the question, decision rule, vote count, whether they have voted, and the drafts in their assigned order, letting the owner track progress while individual choices stay private.",
      "I built ReviewReceipt individually using React and Hono (a lightweight TypeScript web framework). Its public demo lets you test both local voting slots on sample edits to Zebra’s Soft Scan Trigger page, whereas…"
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
    "intro": "In ReviewReceipt, my solo blind side-by-side voting app for comparing candidate customer replies, two human reviewers read the same device-update ticket and the summary dashboard flashed a green agreement badge. Open their revealed ballots, however, and both people actually clicked “Cannot judge” because the ticket omitted the software version, leaving no winning draft to send to the customer.",
    "out": [
      "blog-reviewreceipt-blind.html"
    ],
    "incoming": [
      "blog-reviewreceipt-blind.html"
    ],
    "context": {
      "blog-reviewreceipt-blind.html": [
        {
          "quote": "…human reviewers read the same device-update ticket and the summary dashboard flashed a green agreement badge. Open their revealed ballots, however, and both people actually clicked “Cannot judge” because the ticket omitted the software version, leaving…",
          "label": "their revealed ballots"
        },
        {
          "quote": "To prevent left-column bias, the server shows both reviewers the exact same two replies in opposite screen orders: the “Update” draft sits in slot A for Reviewer 1 and in slot B for Reviewer 2.",
          "label": "the exact same two replies in opposite screen orders"
        }
      ]
    },
    "concept": [
      "Abstention",
      "An abstention records that a reviewer declined to choose either draft.",
      "Matching abstentions"
    ],
    "brief": {
      "project": "ReviewReceipt",
      "role": "Solo web app prototype · Blind voting receipt logic",
      "what_it_is": "The ballot-outcome and receipt-formatting module of my ReviewReceipt blind voting app, which classifies two revealed human ballots into explicit states: aligned, inconclusive, disagreement, or null.",
      "why_this_happened": "On a device-update ticket missing the installed software version, both human reviewers clicked 'Cannot judge' (stored as null), yet a naive equality check turned null === null into a true agreement badge with no winning draft.",
      "visual_steps": [
        {
          "step": "1. Reveal ballots",
          "detail": "Translate each reviewer's click into candidate ID 1 or 2, mapping 'Tie / cannot judge' abstentions to null.",
          "state": "ok"
        },
        {
          "step": "2. Both abstain",
          "detail": "Because the ticket omits the device version, both reviewers decline to choose, leaving [null, null].",
          "state": "warn"
        },
        {
          "step": "3. Trigger false green",
          "detail": "Comparing ballot1.canonical === ballot2.canonical evaluates null === null as true, flashing a misleading Agreement flag.",
          "state": "fail"
        },
        {
          "step": "4. Gate non-null IDs",
          "detail": "Verify two distinct reviewer IDs first, route [null, null] to inconclusive, and require matching non-null IDs for aligned.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Abstention",
          "plain": "A recorded vote where a reviewer explicitly selects 'Tie / cannot judge' instead of endorsing either candidate draft."
        },
        {
          "term": "Canonical value",
          "plain": "The decoded choice stored after reveal: 1 or 2 for a selected draft, or null when the reviewer abstained."
        },
        {
          "term": "Inconclusive outcome",
          "plain": "A receipt status meaning both distinct reviewers abstained, telling the support team to gather missing facts before replying."
        },
        {
          "term": "Distinct-reviewer guard",
          "plain": "A check rejecting pairs where the same reviewer ID appears twice so one person cannot manufacture a two-vote consensus."
        }
      ],
      "tradeoff": {
        "instinct": "Check whether two revealed canonical values are equal with === to label a review pair as agreed.",
        "rule": "Require two distinct reviewer IDs, map double-null abstentions to inconclusive, and reserve aligned strictly for matching non-null drafts.",
        "cost": "Downstream tools must handle four explicit receipt outcomes instead of one true/false agreement flag and hold tickets until facts arrive."
      }
    },
    "project": "ReviewReceipt",
    "aliases": [
      "Review Receipt"
    ],
    "keywords": "reviewreceipt Neither reviewer chose a winner. Should that count as agreement, and how should the system record the result? blog-reviewreceipt-02-no-winner",
    "snippets": [
      "Because the customer’s ticket never stated which software version was installed on their device, both reviewers had a good reason to hold back instead of guessing between “Update” and “Keep.” If a support dashboard…",
      "ReviewReceipt’s ballot screen provides a third option labeled “Tie / cannot judge” for under-specified tickets like this one. When both reviewers pick that option, both ballots decode to null, making a naive equality…",
      "To prevent left-column bias, the server shows both reviewers the exact same two replies in opposite screen orders: the “Update” draft sits in slot A for Reviewer 1 and in slot B for Reviewer 2.",
      "Once both ballots lock, the ReviewReceipt server translates each screen letter back into a canonical candidate ID: 1 represents the Update draft, 2 represents Keep, and an abstention stores null.",
      "Here is the bug hiding in plain sight: in JavaScript, both 1 === 1 and null === null evaluate to true, yet the second pair records a double abstention rather than consensus on a winning draft.",
      "To separate real consensus from double abstention and duplicate voter IDs, the decision-receipt formatter first verifies that two distinct reviewers revealed their votes, and only then classifies the canonical choices…",
      "To verify all four edge cases locally, I ran a small test script (votes.mjs) against the ReviewReceipt repository under Node.js 24, printing naive === equality beside the real receipt verdict:",
      "The left column shows naive canonical === canonical equality, while the right column shows the actual status emitted by reviewOutcome:",
      "Only the first pair truly aligns on sending the Update draft. In the second pair, both reviewers abstained, so the formatter returns inconclusive instead of pretending a draft won. In the third pair, one reviewer picked…"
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
    "intro": "In One-Step Evidence Fusion (OSEF), a first-author video-planning research study where a model reads a start state, goal state, and four instructional videos, our baseline picked clip bin 7 on both a soap tutorial and a salmon recipe. For soap, that clip landed on the right moment inside the right recording; for salmon, it pulled bin 7 from the wrong video altogether.",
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
          "quote": "…videos, our baseline picked clip bin 7 on both a soap tutorial and a salmon recipe. For soap, that clip landed on the right moment inside the right recording; for salmon, it pulled bin 7 from the wrong video altogether.",
          "label": "right moment"
        },
        {
          "quote": "Take the first row. At IoU 0.5, CM led MAP by 2.40 percentage points on the 16-bin grid. Scoring those same three-action NIV predictions against the unrounded annotation boundaries put CM 3.10 points behind (16.32% versus 19.42%).",
          "label": "unrounded annotation boundaries"
        }
      ],
      "blog-osef-02-benchmark-audit.html": [
        {
          "quote": "…severe text-answer overlap, though it does not by itself establish whether the raw video clips were identical (see our full 11-source breakdown and §3).",
          "label": "full 11-source breakdown"
        }
      ]
    },
    "concept": [
      "Joint success",
      "The recording, time window and ordered steps must all meet the scoring rules for a single reference.",
      "Three conditions for credit"
    ],
    "brief": {
      "project": "OSEF",
      "role": "First-author research preprint (team) · Cross-video procedure planning",
      "what_it_is": "One-Step Evidence Fusion (OSEF), a first-author research preprint and model that reads a start and goal description alongside four candidate instructional videos and must pick the right video, time clip, and ordered steps together.",
      "why_this_happened": "A single-clip baseline picked bin [7, 7] for both a soap tutorial and a salmon recipe; on soap it matched the reference video V1, while on salmon it chose wrong video V4 and misnamed step 2 even though planner attention peaked on V2.",
      "visual_steps": [
        {
          "step": "1. Score 16-bin cuts",
          "detail": "Split each of four candidate videos into 16 equal intervals and score candidate start-end clips with step plans.",
          "state": "ok"
        },
        {
          "step": "2. Split mass on MAP",
          "detail": "Single-window MAP picks decoy V2 (0.31) because true video V1 splits probability across [1,7] (0.30) and [1,8] (0.29).",
          "state": "warn"
        },
        {
          "step": "3. Miss joint check",
          "detail": "On Make Salmon, predicting bin [7, 7] inside wrong video V4 scores zero because video, window, and steps must all pass.",
          "state": "fail"
        },
        {
          "step": "4. Pool compatible mass",
          "detail": "Compatible-Mass (CM) sums overlapping V1 clips (0.30 + 0.29 = 0.59) to recover V1 without retraining the model.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Joint success",
          "plain": "A strict pass criterion requiring one reference annotation to match the predicted video, an overlapping time window whose Intersection over Union (IoU) is at least 0.5 (IoU >= 0.5, shared time divided by combined time), and exact step order."
        },
        {
          "term": "CVSPP",
          "plain": "Cross-Video Scene Procedure Planning: finding both the step sequence and the matching video clip given start and goal states."
        },
        {
          "term": "MAP decoding",
          "plain": "Maximum a posteriori decoding, which selects only the single highest-scoring (video, time window, plan) tuple."
        },
        {
          "term": "Compatible-Mass (CM) decoding",
          "plain": "A decoding rule that adds together probabilities from overlapping windows (IoU >= 0.5) in the same video supporting the same exact plan."
        }
      ],
      "tradeoff": {
        "instinct": "Grade action plans separately from video retrieval or pick only the single highest-scoring clip via MAP decoding.",
        "rule": "Require joint success against one reference and pool probability mass across overlapping compatible clips in the same video at decode time.",
        "cost": "Joint scores look much lower than text-only plan accuracy (26.93% vs 71.87% on NIV), and pooling remains sensitive to boundary conventions."
      }
    },
    "project": "OSEF",
    "aliases": [
      "Video evidence"
    ],
    "keywords": "osef Several clips overlap. See how their scores combine when the model picks the part of the video that supports a step. blog-osef-video-evidence",
    "snippets": [
      "As first author of the One-Step Evidence Fusion (OSEF) research preprint, I worked with my co-authors to test whether a video-language planner can both list the steps of a task and pinpoint real video footage proving…",
      "In each test case from COIN (a public instructional-video dataset), the planner received four candidate videos, each split into 16 equal time slices called bins (numbered 0 through 15). On both examples the model…",
      "In Make Soap, the orange selector bar peaks on V1 (0.379), which is the true reference recording, and bin 7 covers half of the reference window, just enough to pass. Meanwhile, the blue attention bar peaks on V2…",
      "In Cross-Video Scene Procedure Planning (CVSPP), a model receives text describing the starting state and goal state, four candidate videos, and a required step count. Earning joint success means one single ground-truth…",
      "In Paper Figure 1, clips 2 and 3 of V2 show the requested stage of a laptop hard-drive removal, whereas clips 2 and 3 of V3 are a decoy from a different stage of the same repair. Pairing a plan that fits only V3 with…",
      "In Paper Figure 3(b), one sharp decoy clip in V2 scores 0.31, while two nearly identical overlapping clips in the true video V1 split probability mass at 0.30 and 0.29. A greedy rule that picks only the single…",
      "For each proposed cut and plan, compatible-mass (CM) decoding sums the joint probability of that exact plan across intervals in the same recording that overlap the candidate by at least 0.5 IoU (§5.3, Appendix B.3).",
      "Each row in the snippet below lists a video ID, start and end clock seconds, a full step plan, and their joint probability, showing how compatible-mass scoring sums overlapping cuts of the same plan in the same video…",
      "On 16-bin NIV recordings (four candidate videos), each video has 16 × 17 / 2 = 136 start-end intervals, totaling 544 candidates across 64 clips. NIV reads all 64 clips jointly, CrossTask pairs a window locator with an…",
      "Before trusting any model leaderboard, we audited 25,750 eligible instructional videos across 11 public sources. Only three datasets (NIV, COIN, and CrossTask) supplied native human step labels; several caption-derived…",
      "To test whether models actually watch the video instead of memorizing text recipes, we trained two matched planners with identical starting weights and budgets. The query-only ablation zeroed out all visual features…",
      "In a paired decoding comparison, MAP and Compatible-Mass (CM) read the exact same saved model probabilities on the 16-bin grid across three training runs, where T is step count, Cases is validation size per run, and…",
      "Take the first row. At IoU 0.5, CM led MAP by 2.40 percentage points on the 16-bin grid. Scoring those same three-action NIV predictions against the unrounded annotation boundaries put CM 3.10 points behind (16.32%…",
      "Handing a model the exact ground-truth clip and asking it to name the actions tests local recognition only. Asking it to search across four candidate recordings and find both the clip and the action sequence is far…",
      "In Supplementary Figure S4, we tested five modern video encoders (without a text prior) on 103 original NIV recordings with human-supplied clip boundaries: single-step windows for 897 actions, and full span windows for…",
      "On those 691 known windows, text alone already matched 540 plans with a log loss of 0.669 nats (a calibration error score where lower is better), whereas fusing text with InternVideo-Next matched 544 plans (including 11…",
      "We also ran real-frame stress tests on DaRA (warehouse packing footage) and EventKitchen (cooking videos). In the DaRA pair below, two workers share the same first and last actions while reversing the two middle steps…",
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
    "intro": "When our OSEF research team built a video-planning benchmark from 11 public instructional datasets, a single five-step tutorial could generate three sliding three-step evaluation clips: steps 1 to 3, steps 2 to 4, and steps 3 to 5. Scoring any predicted clip reliably depends on knowing when each step actually happens and verifying that the dataset does not leak answers from training.",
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
          "quote": "…evaluation clips: steps 1 to 3, steps 2 to 4, and steps 3 to 5. Scoring any predicted clip reliably depends on knowing when each step actually happens and verifying that the dataset does not leak answers from training.",
          "label": "when each step actually happens"
        },
        {
          "quote": "…audited in OSEF v3 (§3), we restricted primary leaderboard rankings strictly to NIV, COIN, and CrossTask (detailed in the planner walkthrough and OSEF brief) while keeping the other eight strictly for diagnostic error analysis. Even after cleaning the…",
          "label": "planner walkthrough"
        }
      ],
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "…keeping the other eight strictly for diagnostic error analysis. Even after cleaning the dataset denominator, however, changing how the scorer rounds reference timestamps can still flip which method wins.",
          "label": "changing how the scorer rounds reference timestamps"
        }
      ]
    },
    "concept": [
      "Validation set",
      "A validation set is the selected group of examples used to compare how well different models perform.",
      "The scoring denominator"
    ],
    "brief": {
      "project": "OSEF",
      "role": "First-author research preprint (team) · Instructional video benchmark audit",
      "what_it_is": "The dataset-screening audit behind our OSEF research paper, checking 25,750 videos (192,493 three-step windows) across 11 public instructional-video sources before ranking any video planners.",
      "why_this_happened": "Pooling all 11 video datasets masked two severe benchmark shortcuts: 72.3% (933 of 1,291) of GUIDE validation question-plan pairs already appeared in training, and on EgoLearn always guessing one constant plan beat the model (18 vs 17 joint hits).",
      "visual_steps": [
        {
          "step": "1. Census 11 sources",
          "detail": "Count 25,750 videos and 192,493 three-step windows across native-labeled and caption-derived datasets.",
          "state": "ok"
        },
        {
          "step": "2. Separate units",
          "detail": "COIN holds 28.5% of recordings yet only 10.0% of windows because multi-step tutorials yield many sliding clips.",
          "state": "warn"
        },
        {
          "step": "3. Expose shortcuts",
          "detail": "GUIDE leaks 72.3% of validation query-plan pairs from training, while a fixed guess ties or beats EgoLearn models.",
          "state": "fail"
        },
        {
          "step": "4. Quarantine rankings",
          "detail": "Rank models strictly on 9,986 native-label videos (NIV, COIN, CrossTask) and keep the other 8 sources diagnostic only.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Validation set",
          "plain": "The held-out collection of examples used as the scoring denominator when comparing how accurately different models perform."
        },
        {
          "term": "Split overlap (leakage)",
          "plain": "When validation questions and their exact reference answers already appeared together in training, inflating accuracy without real generalization."
        },
        {
          "term": "Majority-plan baseline",
          "plain": "A sanity check that replaces every model plan with the single most frequent training plan to test whether a dataset rewards blind guessing."
        },
        {
          "term": "Native step labels",
          "plain": "Human-annotated step boundaries created directly for procedural tasks (NIV, COIN, CrossTask), rather than converted from loose captions."
        }
      ],
      "tradeoff": {
        "instinct": "Pool all 25,750 videos from every available source into one massive benchmark to maximize headline dataset size.",
        "rule": "Audit every source for query-plan split overlap and majority-plan shortcuts first, restricting primary rankings to clean native-label cohorts.",
        "cost": "Over 60% of audited recordings are excluded from leaderboard rankings and kept solely for diagnostic failure analysis."
      }
    },
    "project": "OSEF",
    "aliases": [
      "Video evidence"
    ],
    "keywords": "osef Recount the source videos in CVSPP and see why the authors left GUIDE out of the comparison. blog-osef-02-benchmark-audit",
    "snippets": [
      "A recipe title like “Make salmon” tells a reader which video to open, yet verifying a suggested video clip requires exact start and end timestamps showing when the cook actually turns the fish. Raw video totals hide…",
      "Before training any model for our OSEF preprint, my co-authors and I audited 11 public instructional-video collections. Across training and validation splits, we inventoried 25,750 eligible recordings yielding 192,493…",
      "The held-out group of examples used to compare models forms our validation set. Because every example counts once in that denominator, fair model rankings require screening out sources with train-validation leakage or…",
      "Trace the COIN dataset across Paper Figure 2(b) below: on the left chart every video counts once, whereas on the right chart every sliding three-step window counts separately. As a result, COIN supplies 28.5% of all…",
      "NIV supplied 147 recordings with native step labels, COIN supplied 7,341, and CrossTask supplied 2,498. Together those 9,986 videos represent 38.8% of all recordings, yet their 35,179 windows account for only 18.3% of…",
      "Even within one clean dataset, filtering rules change the exact denominator. COIN’s full inventory of 19,269 windows split into 14,569 training and 4,700 validation windows, whereas the mixed-task candidate benchmark…",
      "A planner can rack up misleading accuracy in two completely different ways: memorizing a familiar question-answer pair seen during training, or ignoring the video and always outputting the single most common step…",
      "The short audit function below keeps those two failure modes cleanly separate, matching Table A.1 where each validation row holds one designated reference plan plus a boolean loc_ok flag recording whether the model…",
      "In the mixed three-step validation sets, 0 / 2,028 CrossTask queries and 0 / 4,685 COIN queries leaked exact catalogue action names, though 2,014 CrossTask and 4,312 COIN query strings recurred across disjoint video IDs…",
      "Out of all 11 sources audited in OSEF v3 (§3), we restricted primary leaderboard rankings strictly to NIV, COIN, and CrossTask (detailed in the planner walkthrough and OSEF brief) while keeping the other eight strictly…"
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
    "intro": "Suppose two video editors mark the exact same action step inside an instructional tutorial: one keeps a tight one-second cut while the other starts later and keeps two seconds. In our OSEF video-planning evaluation, keeping every model prediction frozen and changing only how the scorer rounded the human reference timestamps flipped which decoding method won.",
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
          "quote": "Suppose two video editors mark the exact same action step inside an instructional tutorial: one keeps a tight one-second cut while the other starts later and keeps two seconds. In our OSEF video-planning evaluation, keeping every model prediction frozen…",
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
    "brief": {
      "project": "OSEF",
      "role": "First-author research preprint (team) · Temporal evaluation sensitivity",
      "what_it_is": "An evaluation-sensitivity analysis in our OSEF research paper showing how rounding annotated video start and end times alters overlap scores (IoU) and flips which decoding algorithm wins on unchanged model predictions.",
      "why_this_happened": "On the exact same 333 three-action NIV video predictions, scoring against the paper's 16-bin rounded grid gave Compatible-Mass decoding a +2.40 pp lead, whereas scoring against exact unrounded timestamps put it 3.10 pp behind MAP.",
      "visual_steps": [
        {
          "step": "1. Fix both cuts",
          "detail": "Hold short MAP cut [5, 6) and long CM cut [6, 8) unchanged against a true action from 4.5 to 6.5 seconds.",
          "state": "ok"
        },
        {
          "step": "2. Round to grid",
          "detail": "Widening the reference to whole bins [4, 8) lets CM reach 1/2 IoU (pass) while MAP drops to 1/4 (fail).",
          "state": "warn"
        },
        {
          "step": "3. Flip on exact times",
          "detail": "Scoring against unrounded [4.5, 6.5) reverses the lead: MAP passes at 1/2 while CM plunges to 1/7.",
          "state": "fail"
        },
        {
          "step": "4. Lock rule first",
          "detail": "Fix the time scale, boundary rounding rule, and pass cutoff before comparing models, and report sensitivity across conventions.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Intersection over union (IoU)",
          "plain": "Shared time between a predicted clip and the reference divided by total combined time covered by either clip, counting overlap once."
        },
        {
          "term": "16-bin rounded grid",
          "plain": "A discrete timeline dividing a video into 16 equal slots where continuous human timestamps are snapped outward to bin boundaries."
        },
        {
          "term": "Evaluation pass cutoff",
          "plain": "The minimum IoU score (such as 0.5) a predicted window must reach for the scorer to count the clip as a match."
        },
        {
          "term": "Decoding pooling cutoff",
          "plain": "An earlier threshold inside Compatible-Mass decoding that decides which neighboring predicted windows are allowed to combine scores."
        }
      ],
      "tradeoff": {
        "instinct": "Snap timestamps onto one convenient discrete grid and report a +2.40 percentage-point gain as an unconditional win.",
        "rule": "Lock the time scale, boundary rule, and cutoff before viewing test scores, and publish paired results on both binned and continuous times.",
        "cost": "Reporting takes extra sensitivity plots and forces claims to stay scoped to the exact temporal convention used during playback."
      }
    },
    "project": "OSEF",
    "aliases": [
      "Video evidence"
    ],
    "keywords": "osef Keep the predicted video clips fixed. How much does the score change under three ways of judging overlap? blog-osef-03-reference-sensitivity",
    "snippets": [
      "In the interactive timeline above, the short cut runs from second 5 to second 6, sitting entirely inside the true two-second action (4.5 to 6.5 s) and covering exactly half of it. Snap that reference outward to whole…",
      "While the clock above is a simplified 16-second illustration, my co-authors and I observed this exact reversal in our OSEF research paper across 333 real three-action NIV video cases. Keeping every saved prediction from…",
      "A predicted video clip can also spill outside the true action, so temporal scorers measure overlap using intersection over union (IoU): divide the seconds shared by both clips by the total combined span covered by…",
      "Look at the upper-left plot of Figure S3 at an IoU cutoff of 0.5 on the horizontal axis. The blue circle (16-bin rounded grid) sits cleanly above zero, giving CM a +2.40 percentage-point lead. Drop straight down along…",
      "Counting a joint hit only when the predicted video, time window, and step sequence all matched one reference, switching to unrounded boundaries dropped CM from 29.33% to 16.32% while dropping MAP from 26.93% to 19.42%,…",
      "To verify why the reversal happens, check which seconds each scoring rule counts for the exact same action: the paper’s 16-bin rounded grid (A) expands it to [4, 8), the original unrounded timestamps (B) keep [4.5,…",
      "Notice how rounding creates two extra seconds out of thin air. Our two-second action matches the duration of two bins, yet starts halfway through bin 4. Rule A scales each timestamp by 15/16, rounding the start (15 ×…",
      "Under unrounded times (Rule B), the long clip [6, 8) and reference [4.5, 6.5) each last 2.0 seconds and overlap by only 0.5 seconds (from 6.0 to 6.5). Subtracting that shared 0.5 seconds once gives a union of 3.5…",
      "Do not confuse the evaluation pass threshold with a second, earlier cutoff inside Compatible-Mass decoding itself. That internal pooling cutoff decides which neighboring windows can merge probabilities and therefore…",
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
    "intro": "In LLaVA-GI, a Wenzhou-Kean University student-faculty study fine-tuning the LLaVA-13B vision-language model on gastrointestinal endoscopy photos from the public Kvasir-VQA dataset (strictly for non-clinical research), 16 of the 322 validation questions all ask about a single photograph whose image ID also sits in the training split, while the other 306 questions cover 18 genuinely unseen image IDs.",
    "out": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "incoming": [
      "blog-llava-gi-02-question-through-inference.html"
    ],
    "context": {
      "blog-llava-gi-02-question-through-inference.html": [
        {
          "quote": "…the public Kvasir-VQA dataset (strictly for non-clinical research), 16 of the 322 validation questions all ask about a single photograph whose image ID also sits in the training split, while the other 306 questions cover 18 genuinely unseen image IDs.",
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
    "brief": {
      "project": "LLaVA-GI",
      "role": "Student-faculty research team (Wenzhou-Kean) · Endoscopy VQA dataset audit",
      "what_it_is": "A data-split and metric audit for LLaVA-GI, a Wenzhou-Kean University student-faculty project adapting the LLaVA-13B vision-language model to gastrointestinal endoscopy photos from Kvasir-VQA for non-clinical benchmark research.",
      "why_this_happened": "Checking for repeated (image, question, answer) triples found zero duplicates across all 322 validation rows, yet intersecting image IDs alone revealed that one training endoscopy photograph powered 16 validation questions under different phrasing.",
      "visual_steps": [
        {
          "step": "1. Join saved replies",
          "detail": "Match all 322 saved model answers one-to-one against validation questions using the (image_id, prompt) pair.",
          "state": "ok"
        },
        {
          "step": "2. Check exact triples",
          "detail": "Zero exact (image, prompt, answer) triples repeat across train and validation, making the split look clean.",
          "state": "warn"
        },
        {
          "step": "3. Intersect image IDs",
          "detail": "Dropping the question text reveals 1 training image ID shared by 16 of the 322 validation prompts.",
          "state": "fail"
        },
        {
          "step": "4. Audit clean subset",
          "detail": "Report the 306 prompts on 18 unseen image IDs separately and guard yes/no answers against hedged ROUGE-1 hacks.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Image overlap",
          "plain": "Data leakage where the exact same photograph appears in both the training and validation splits, even when asked a different question."
        },
        {
          "term": "LoRA (Low-Rank Adaptation)",
          "plain": "A memory-efficient fine-tuning method that freezes the large base model weights and trains small adapter matrices instead."
        },
        {
          "term": "Kvasir-VQA",
          "plain": "A public research dataset pairing gastrointestinal endoscopy images with short yes/no and descriptive question-answer pairs."
        },
        {
          "term": "ROUGE-1 recall vs Exact match",
          "plain": "ROUGE-1 recall gives full credit to hedged replies like 'yes or no' because 'yes' appears inside it, whereas exact match demands one choice."
        }
      ],
      "tradeoff": {
        "instinct": "Deduplicate splits by full question-and-answer text and grade short yes/no answers with ROUGE-1 word recall.",
        "rule": "Check train-validation separation by image ID alone, report unseen images separately, and lock strict normalization for binary answers.",
        "cost": "The verified unseen validation count shrinks from 322 to 306 prompts, and strict scoring requires explicit punctuation normalization."
      }
    },
    "project": "LLaVA-GI",
    "aliases": [
      "LLaVA GI"
    ],
    "keywords": "llava-gi If the same image appears in training and validation, how much of the test is new to the model? blog-llava-gi",
    "snippets": [
      "Picture a training example showing a blue circle paired with the question “What color is it?” Later, during validation, we show the exact same image and ask “What shape is it?” Even though the question text is brand…",
      "I audited our saved LLaVA-GI evaluation files from our Wenzhou-Kean University student-faculty study for that exact leakage pattern. Using Kvasir-VQA (a public research dataset of endoscopy photos paired with…",
      "Our research team adapted the 13-billion-parameter LLaVA-13B vision-language model using low-rank adaptation (LoRA, a technique that freezes the large base weights and trains compact adapter layers instead). Figure 1…",
      "Figure 2 traces the three saved JSON and JSONL (newline-delimited JSON) files needed to audit image overlap: the training and validation splits identify every source image, while the predictions log binds each generated…",
      "Alignment and leakage auditing deliberately use two different join keys: to match each saved answer back to its question, I joined on (image_id, prompt) together, whereas to test whether any photograph leaked across…",
      "This Python 3 script reads the saved project archive from the folder containing data, where both splits store a dataset.json file and validation also holds the predictions.",
      "The first printed line, 322 19 0, verifies 322 distinct image-and-prompt pairs across 19 validation image IDs with zero exact (image, question, answer) triples repeated across splits, while the assertions ensure…",
      "The second printed line, 1 16, exposes the hidden overlap: one training image ID powers 16 of those 322 validation questions, leaving 306 prompts across 18 unseen image IDs. Catching visually identical photos stored…",
      "Even on clean unseen images, the scoring metric can mislead you. Suppose the ground-truth answer is “yes.” Both “yes” and a hedged “yes or no” contain the word “yes,” so a word-overlap metric like ROUGE-1 recall hands…",
      "For binary yes-or-no questions, I lock case and punctuation normalization rules before scoring and audit hedged \"yes or no\" replies separately, while using CIDEr (a consensus n-gram metric for image captions) to grade…",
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
    "intro": "While auditing the Python batch-evaluation script for our Wenzhou-Kean LLaVA-GI medical vision-language study, a test table pairs “What color?” and “What shape?” with the same blue circle and logs both questions cleanly. Yet because the parent script spawns an interactive command-line tool without piping text into its input stream, how much of each question actually reaches the model?",
    "out": [
      "blog-llava-gi.html"
    ],
    "incoming": [
      "blog-llava-gi.html"
    ],
    "context": {
      "blog-llava-gi.html": [
        {
          "quote": "…for our Wenzhou-Kean LLaVA-GI medical vision-language study, a test table pairs “What color?” and “What shape?” with the same blue circle and logs both questions cleanly. Yet because the parent script spawns an interactive command-line tool without…",
          "label": "the same blue circle"
        },
        {
          "quote": "…per question and lets a pre-generation assertion verify distinct input_ids lengths before scoring, complementing our train-validation image overlap audit.",
          "label": "train-validation image overlap audit"
        }
      ]
    },
    "concept": [
      "Standard input",
      "Standard input is the stream a program reads when it expects text from a keyboard or another process.",
      "Following the input stream"
    ],
    "brief": {
      "project": "LLaVA-GI",
      "role": "Student-faculty research team (Wenzhou-Kean) · Batch inference debugging",
      "what_it_is": "An inference-pipeline debugging trace for our Wenzhou-Kean LLaVA-GI medical vision-language project, checking how questions actually cross from a batch runner script into the model process.",
      "why_this_happened": "The batch script placed 'CUDA_VISIBLE_DEVICES=0' first in Python's subprocess argument list (crashing before launch) and then invoked an interactive CLI expecting stdin without sending prompt text, leaving normal parent logs while the model read an empty string.",
      "visual_steps": [
        {
          "step": "1. Log parent prompt",
          "detail": "The batch loop reads 'What color?' and 'What shape?' for the same image and prints each prompt to the parent log.",
          "state": "ok"
        },
        {
          "step": "2. Crash on argv[0]",
          "detail": "Putting 'CUDA_VISIBLE_DEVICES=0' first in subprocess.run makes Python look for an executable with that literal name.",
          "state": "fail"
        },
        {
          "step": "3. Starve child stdin",
          "detail": "Launching interactive cli.py without piping text closes stdin immediately, so the child reads '' while logs look healthy.",
          "state": "fail"
        },
        {
          "step": "4. Run batch evaluator",
          "detail": "Move GPU flags to env or call model_vqa.py in-process, asserting distinct token input_ids for each question.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Standard input (stdin)",
          "plain": "The text stream a child program reads from when it calls input(), fed either by a human keyboard or piped from a parent script."
        },
        {
          "term": "EOF (End of File)",
          "plain": "The signal a program receives when its input stream closes with no more characters left to read."
        },
        {
          "term": "subprocess.run argv vs env",
          "plain": "In Python, the command list starts with the executable program name, while environment variables like GPU IDs belong in the env dictionary."
        },
        {
          "term": "Token IDs (input_ids)",
          "plain": "The numeric sequence representing an encoded text prompt that is passed alongside the image tensor into model.generate."
        }
      ],
      "tradeoff": {
        "instinct": "Wrap an interactive terminal demo inside subprocess.run and trust the parent loop's printed log as proof the model saw each prompt.",
        "rule": "Pass GPU settings via env, verify what reaches child stdin, and run model_vqa.py in-process with assertions on distinct input_ids.",
        "cost": "Wiring directly into the batch evaluator takes more upfront code than a shell wrapper, yet eliminates per-row model reloads and silent empty prompts."
      }
    },
    "project": "LLaVA-GI",
    "aliases": [
      "LLaVA GI"
    ],
    "keywords": "llava-gi Check the image and the exact question the model received when it produced an unexpected answer. blog-llava-gi-02-question-through-inference",
    "snippets": [
      "Inspecting the batch runner in our Wenzhou-Kean University LLaVA-GI repository revealed two separate places where a subprocess wrapper silently breaks. The first stops the model from launching at all; the second prints…",
      "At first glance, the first three strings passed to Python’s subprocess call in batch_test.py look just like a normal Linux terminal command:",
      "In a Linux shell like Bash, putting CUDA_VISIBLE_DEVICES=0 before a command sets an environment variable selecting GPU 0. Python’s subprocess.run, however, bypasses the shell by default and treats the first list item…",
      "The parent batch loop prints question to its own console log and then launches the interactive CLI, which expects prompts typed on standard input (stdin) through Python’s input() function. When the parent never pipes…",
      "You can reproduce that exact failure without a GPU by substituting a one-line Python echo child in place of the vision model. For each question below, the parent runs twice: once closing an empty input stream, and once…",
      "The left side of each arrow is what the parent script logged, whereas the right side is what the child actually received. Notice how What color? -> '' looks completely populated on the parent side even though the child…",
      "Unlike the interactive CLI, LLaVA-GI’s dedicated batch evaluator (model_vqa.py) reads each row’s text field directly from file, inserts the image token marker, encodes the prompt into numeric token IDs (input_ids),…",
      "On a healthy live run, “What color?” and “What shape?” must yield two distinct input_ids token arrays paired with the exact same image tensor, while the reference answers (“blue” and “circle”) stay strictly inside the…",
      "Calling model_vqa.py directly in-process beats wrapping an interactive CLI in subprocess.run on both speed and correctness: it loads the 13B model weights once instead of reloading per question and lets a pre-generation…"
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
    "intro": "In NewsPulse, our Northwestern CS 310 serverless AWS pipeline that tests whether financial headlines predict short-term stock moves, an earnings story arrives in New York at 5:30 p.m., ninety minutes after the stock market closed at 4:00 p.m., yet both events carry the same calendar date. Any backtest that buckets news strictly by calendar date risks handing a simulated trader headlines from the future.",
    "out": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "incoming": [
      "blog-newspulse-02-keep-the-run-together.html"
    ],
    "context": {
      "blog-newspulse-02-keep-the-run-together.html": [
        {
          "quote": "…p.m., ninety minutes after the stock market closed at 4:00 p.m., yet both events carry the same calendar date. Any backtest that buckets news strictly by calendar date risks handing a simulated trader headlines from the future.",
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
    "brief": {
      "project": "NewsPulse",
      "role": "Course project team (with Hong-ming Tan & Jintao Wang, CS 310) · Financial news backtester",
      "what_it_is": "A Northwestern CS 310 serverless AWS Lambda and DynamoDB pipeline that scores stock-news headlines, joins them with daily prices, and backtests whether sentiment predicts 1-to-3-day price moves against an always-up baseline.",
      "why_this_happened": "An earnings story arrived in New York at 5:30 p.m. after the 4:00 p.m. market close yet shared the same UTC calendar date, showing how date-only news buckets leak post-close facts into simulated trading decisions.",
      "visual_steps": [
        {
          "step": "1. Chain three Lambdas",
          "detail": "Invoke Analyze, Correlation, and Signal sequentially over DynamoDB so missing price caches stop downstream scoring.",
          "state": "ok"
        },
        {
          "step": "2. Fit prior 30 days",
          "detail": "Compute each day's sentiment Z-score baseline strictly from earlier calendar days [t-30d, t).",
          "state": "ok"
        },
        {
          "step": "3. Leak intraday clock",
          "detail": "Free news feeds store UTC dates without arrival timestamps, letting 5:30 p.m. stories enter Monday's 4 p.m. bucket.",
          "state": "fail"
        },
        {
          "step": "4. Test future invariance",
          "detail": "Assert mutating Tuesday news leaves Monday's score untouched, compare both models on identical days, and flag the UTC limit.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Look-ahead bias",
          "plain": "A simulation flaw where a model uses information that only became available after the real-world decision moment it pretends to model."
        },
        {
          "term": "Backtest",
          "plain": "Replaying a trading rule over historical dates to measure how often its predictions would have matched later price moves."
        },
        {
          "term": "AWS Lambda & DynamoDB",
          "plain": "Amazon serverless functions (Lambda) that run each pipeline stage on demand and a cloud database (DynamoDB) passing saved results between stages."
        },
        {
          "term": "Z-score baseline",
          "plain": "How many standard deviations today's sentiment sits above or below the average of the preceding 30 calendar days."
        }
      ],
      "tradeoff": {
        "instinct": "Bucket free news feeds by calendar date and compute sentiment averages across the entire dataset in one pass.",
        "rule": "Fit baselines strictly on prior windows [t-30d, t), score strategy and baseline on the same non-neutral days, and document intraday limits.",
        "cost": "Filtering neutral and incomplete days narrows 90 sample days down to 20 scored calls, and free date-only feeds cannot support live trading claims."
      }
    },
    "project": "NewsPulse",
    "aliases": [
      "News Pulse",
      "CS 310"
    ],
    "keywords": "newspulse Train on earlier dates, then compare tomorrow’s prediction with a simple guess that the market always goes up. blog-newspulse-cs310",
    "snippets": [
      "Our Northwestern CS 310 team (Hong-ming Tan, Jintao Wang, and I) built NewsPulse to explore whether scored news headlines help predict stock returns over the next few trading days. I implemented the signal Lambda…",
      "Allowing future information to influence an earlier simulated trade creates look-ahead bias. Because our free news feed only stored Coordinated Universal Time (UTC) calendar dates without exact minute-by-minute arrival…",
      "The Python client invokes three AWS Lambda serverless functions in strict sequence because each stage depends on records the previous stage saved into Amazon DynamoDB (our cloud key-value database):",
      "For each decision day t, the backtester fits its sentiment baseline strictly over the preceding 30 calendar days: it calculates the mean and standard deviation of earlier sentiment to see how unusual today’s score is…",
      "With a one-day delay (lag = 1), Tuesday’s return scores the prediction for Monday, July 20. Monday’s return stays out of the fit.",
      "To verify that future days never bleed backward into the rolling baseline, check this invariance test: if Thursday and Friday scored 1 and 3 (mean 2, standard deviation 1), Monday’s score of 4 sits exactly 2.0 standard…",
      "Both calls return 2.0, whereas slicing over values[:] leaks Tuesday’s score into the baseline and trips the assertion. Enforcing the intraday 4:00 p.m. New York cutoff on Monday’s headlines operates upstream of this…",
      "In the public console’s built-in Apple (AAPL) sample, 270 headlines span 90 calendar days. Grouping multiple headlines onto each date and joining against open market days narrows the table to 72 trading days, and after…",
      "Both the sentiment strategy and the always-up baseline are evaluated on the exact same denominator, skipping neutral calls, missing future returns, and flat closing prices. On those 20 scored calls, the rule got 9 right…",
      "On a second weekday test sample, that ranking reversed: the sentiment rule got 11 of 14 right versus 5 of 14 for the always-up baseline, with both graded on the exact same 14 cases so small-sample swings stay…",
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
    "intro": "In NewsPulse (our Northwestern CS 310 three-stage AWS stock-sentiment dashboard), an analyst runs Stage 1 on 90 days of Apple (AAPL) headlines and then edits the lookback box to 30 days before requesting stock prices. Even though the ticker still reads AAPL, changing the date window mid-run silently alters which headlines belong in the comparison unless every stage pins one shared run key.",
    "out": [
      "blog-newspulse-cs310.html"
    ],
    "incoming": [
      "blog-newspulse-cs310.html"
    ],
    "context": {
      "blog-newspulse-cs310.html": [
        {
          "quote": "…requesting stock prices. Even though the ticker still reads AAPL, changing the date window mid-run silently alters which headlines belong in the comparison unless every stage pins one shared run key.",
          "label": "which headlines belong in the comparison"
        },
        {
          "quote": "To close that gap in production pipelines, attach an explicit data revision ID to every stage response so an analyst can verify that all three serverless stages read the exact same underlying snapshot (the project brief maps each handler).",
          "label": "all three serverless stages"
        }
      ]
    },
    "concept": [
      "Data revision",
      "A data revision identifies the version of the records a calculation used.",
      "Matching data revisions"
    ],
    "brief": {
      "project": "NewsPulse",
      "role": "Course project team (Northwestern CS 310) · Multi-stage pipeline consistency",
      "what_it_is": "The multi-stage run-consistency guard in our NewsPulse CS 310 web console (paired with a payroll-reporting parallel), preventing dashboards and joined tables from quietly mixing mismatched date windows, revisions, or row grains.",
      "why_this_happened": "An analyst analyzed 90 days of Apple (AAPL) news in Stage 1 and then changed the input box to 30 days before running Stage 2 for stock prices, leaving 60 days of analyzed news with no partner price records.",
      "visual_steps": [
        {
          "step": "1. Pin Stage-1 key",
          "detail": "Save normalized [ticker, days, mode, endpoint] as ['AAPL', 90, 'sample', '/demo'] right after Analyze finishes.",
          "state": "ok"
        },
        {
          "step": "2. Edit date window",
          "detail": "The analyst changes days from 90 to 30 while leaving AAPL untouched and clicks Run correlation.",
          "state": "warn"
        },
        {
          "step": "3. Drift or double-count",
          "detail": "Unchecked edits mix 90d news with 30d prices; similarly, joining one dual-team employee turns $300 payroll into $400.",
          "state": "fail"
        },
        {
          "step": "4. Block & aggregate",
          "detail": "Force 'Reset first' on key drift, tag pasted JSON unverified, track data revisions, and sum payments before 1:N joins.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Data revision",
          "plain": "A version number tagging the exact underlying data snapshot a calculation read so two reports can confirm they saw the same rows."
        },
        {
          "term": "Normalized run key",
          "plain": "A standardized tuple of trimmed uppercase ticker, day count, mode, and endpoint pinned at Stage 1 to detect mid-run drift."
        },
        {
          "term": "1:N join fan-out",
          "plain": "A database join trap where matching one payment row to two team rows duplicates the dollar amount in downstream sums."
        },
        {
          "term": "Unverified import",
          "plain": "A dashboard label warning that pasted JSON bypassed live stage-to-stage parameter checks and may combine mismatched windows."
        }
      ],
      "tradeoff": {
        "instinct": "Let users adjust date filters mid-pipeline without resetting and sum dollar columns directly after joining team tables.",
        "rule": "Pin normalized Stage-1 inputs, surface data revisions across snapshots, and sum entity-level totals before any 1:N join.",
        "cost": "Changing the lookback window forces a full reset back to Stage 1, and offline pasted imports are always marked unverified."
      }
    },
    "project": "NewsPulse",
    "aliases": [
      "News Pulse",
      "CS 310"
    ],
    "keywords": "newspulse Change the date range and check whether a saved result still belongs to the current request. blog-newspulse-02-keep-the-run-together",
    "snippets": [
      "A three-month news chart and a one-month price chart can each look completely accurate on their own. Line up their end dates, however, and you immediately see the trap: two-thirds of the analyzed headlines have no…",
      "In this Apple example, only the most recent 30 days overlap while the earlier 60 days of analyzed headlines hang off the left edge with zero prices beside them. Catching that parameter drift inside the console stops the…",
      "As soon as Stage 1 (Analyze) succeeds, the NewsPulse console pins a normalized four-field run key (trimmed uppercase ticker, day count, sample or live mode, and API endpoint) and blocks Stage 2 or Stage 3 whenever any…",
      "In this Node.js check, trimming whitespace and capitalizing \" aapl \" preserves the exact same run key, whereas changing the day count or API server creates a brand-new key and blocks continuation:",
      "The script prints Continue once (for harmless ticker casing) and Reset first twice (for date or server drift), giving the analyst a clean choice: restore 90 days to finish the current run, or reset and re-run cleanly at…",
      "Offline JSON imports bypass that live Stage-1 lock completely. In the pasted payload below, the drift runs in reverse, quietly pairing 30 days of news analysis with 90 days of stock prices:",
      "Because pasted payloads skip live validation, the NewsPulse console explicitly labels them as unverified imports. Even two matching 90-day API runs can inspect slightly different articles if the upstream news feed…",
      "To close that gap in production pipelines, attach an explicit data revision ID to every stage response so an analyst can verify that all three serverless stages read the exact same underlying snapshot (the project brief…",
      "The exact same snapshot trap shows up in everyday business reporting. Suppose a payroll sheet and an executive dashboard both report three active employees in March; compare their underlying employee IDs and that…",
      "The first output line, [false,[\"D\"],[\"C\"]], shows mismatched revisions with employee D only in payroll and employee C only on the dashboard.",
      "Even when both tables agree on the exact three employees (A, B, and D, each paid $100), a one-to-many (1:N) table join introduces a second bug called join fan-out: if A belongs to Sales, B belongs to Support, and D…",
      "The snippet prints 3 300 on the original payment table and 3 400 after the team join: the distinct headcount stays accurately at three while employee D’s $100 salary is quietly double-counted into the sum.",
      "Always compute entity-level totals before any 1:N join, and apply an explicit allocation rule if costs split across teams: dividing D’s $100 equally allocates $150 to Sales and $150 to Support ($300 total), and raising…"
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
    "intro": "In my solo zero-dependency Python academic writing toolkit, deleting the flagged hype word “novel” clears the final automated warning on a draft research paper title. Yet just like a sentence-length counter, a text script only sees surface words and never reads the paper’s experiments, leaving open which part of that shorter title a reader can actually verify.",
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
          "quote": "…deleting the flagged hype word “novel” clears the final automated warning on a draft research paper title. Yet just like a sentence-length counter, a text script only sees surface words and never reads the paper’s experiments, leaving open which part of…",
          "label": "a sentence-length counter"
        },
        {
          "quote": "…comes from OSEF v3 (the video examples explain how we scored each plan). Even a basic sentence count can shift when two revisions of a script read the same paragraph.",
          "label": "two revisions of a script read the same paragraph"
        }
      ],
      "blog-osef-03-reference-sensitivity.html": [
        {
          "quote": "…timestamps. Writing an unqualified headline claiming pooling “improves everywhere” would conceal that reversal; the full boundary-sensitivity walkthrough shows the exact arithmetic behind the flip.",
          "label": "full boundary-sensitivity walkthrough"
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
    "brief": {
      "project": "Academic Research & Writing",
      "role": "Solo open-source writing toolkit · Academic paper diagnostics",
      "what_it_is": "A zero-dependency Python academic-writing diagnostic toolkit I built to check research paper titles and prose rhythm locally before authors audit whether their claims stay inside experimental evidence.",
      "why_this_happened": "Deleting the flagged filler word 'novel' from 'A Novel Framework for Visual Question Answering' cleared every warning in check_title.py, even though the script never reads experimental tables and cannot catch claims that reverse under continuous timestamps.",
      "visual_steps": [
        {
          "step": "1. Lint title string",
          "detail": "Run check_title.py locally on one title string to flag filler words like 'novel' and check word length.",
          "state": "ok"
        },
        {
          "step": "2. Clear linter alert",
          "detail": "Removing 'novel' turns every automated script check green without adding any verifiable technical detail.",
          "state": "warn"
        },
        {
          "step": "3. Hide table flip",
          "detail": "Claiming a method 'improves everywhere' conceals that OSEF pooling led +2.40 pp on a grid but lost -3.10 pp on exact times.",
          "state": "fail"
        },
        {
          "step": "4. Bind claim scope",
          "detail": "Manually compare every revised title and claim against the exact dataset split, baseline, and boundary rule.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Claim scope",
          "plain": "The exact set of datasets, baselines, and scoring conventions under which a paper's measured evidence actually supports a claim."
        },
        {
          "term": "Zero-dependency linter",
          "plain": "A lightweight Python standard-library script that checks surface text rules without calling external models or reading paper tables."
        },
        {
          "term": "Sensitivity reversal",
          "plain": "A result where the winning method flips to losing when a reasonable evaluation convention (such as timestamp rounding) changes."
        },
        {
          "term": "Evidence-bound revision",
          "plain": "An editing rule requiring every shortened title or claim to preserve the tested conditions and link back to its table."
        }
      ],
      "tradeoff": {
        "instinct": "Treat a clean zero-warning title linter report as proof that a paper's headline wording is scientifically sound.",
        "rule": "Use deterministic Python scripts strictly for surface wording flags while manually auditing every claim against tables and sensitivity checks.",
        "cost": "A green script output never ends the revision; authors must inspect tables and qualify headline claims whenever boundary checks flip."
      }
    },
    "project": "Academic Research & Writing",
    "aliases": [
      "Academic writing"
    ],
    "keywords": "writing Removing a word clears a title warning. Test the claim against the measurement. blog-academic-writing-skill",
    "snippets": [
      "A deterministic text linter can quickly catch filler words from a blocklist, yet deciding whether a research title honestly describes the contribution requires reading the actual experimental setup, baseline, and…",
      "Take a classic seven-word draft title: “A Novel Framework for Visual Question Answering.” Running the title checker flags one predictable hype word, “Novel.”",
      "The Python script check_title.py runs locally with zero third-party packages or language models, checking that one line of text against length and filler-word rules with zero visibility into the manuscript’s datasets or…",
      "Delete Novel to get “A Framework for Visual Question Answering,” and every automated linter alert vanishes. Yet a peer reviewer still has no idea whether the paper changed how the model encodes images, how it decodes…",
      "Every scientific title or headline result promises a finding under specific tested conditions, and those conditions define its claim scope. A clean way to audit claim scope is to hold the model’s predictions completely…",
      "Take a real sensitivity reversal from our OSEF video-planning research paper, where a model selects one recording out of four, locates a clip window, and predicts an ordered step sequence. We compared picking only the…",
      "On the exact same predictions, pooling led by 2.40 percentage points on the rounded 16-bin grid yet fell 3.10 points behind under original continuous timestamps. Writing an unqualified headline claiming pooling…",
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
    "intro": "When two revisions of the prose-rhythm script inside my solo Python writing checker scan the exact same untouched LaTeX paragraph, the earlier version reports 5.8 words per sentence while the newer version reports 5.3, purely because lowering the word-count filter finally included a three-word concluding finding: “Transfer was weak.”",
    "out": [
      "blog-academic-writing-skill.html"
    ],
    "incoming": [
      "blog-academic-writing-skill.html"
    ],
    "context": {
      "blog-academic-writing-skill.html": [
        {
          "quote": "When two revisions of the prose-rhythm script inside my solo Python writing checker scan the exact same untouched LaTeX paragraph, the earlier version reports 5.8 words per sentence while the newer version reports 5.3, purely because lowering the…",
          "label": "writing checker"
        },
        {
          "quote": "Both the earlier sentence filter and the updated splitter expose this cutoff as min_words. Fixing the filter ensures the script finally sees “Transfer was weak,” though the author still has to verify whether the experimental tables truly support that claim…",
          "label": "whether the experimental tables truly support that claim"
        }
      ]
    },
    "concept": [
      "Sentence filter",
      "A sentence filter decides which sentences a writing tool includes in its measurements.",
      "Which sentences count"
    ],
    "brief": {
      "project": "Academic Research & Writing",
      "role": "Solo open-source writing toolkit · Sentence-length measurement",
      "what_it_is": "The prose-rhythm measurement script (measure_prose_rhythm.py) in my zero-dependency Python academic writing toolkit, which parses LaTeX drafts and summarizes sentence lengths and variation.",
      "why_this_happened": "Running two commits of measure_prose_rhythm.py on the exact same untouched LaTeX paragraph shifted the reported average from 5.8 to 5.3 words per sentence, solely because lowering min_words from 4 to 1 stopped hiding the 3-word ending 'Transfer was weak.'",
      "visual_steps": [
        {
          "step": "1. Parse LaTeX draft",
          "detail": "Run the checker on one unchanged 6-sentence LaTeX paragraph with sentence lengths [6, 5, 6, 7, 5, 3].",
          "state": "ok"
        },
        {
          "step": "2. Skip short ending",
          "detail": "The earlier script sets min_words=4, silently dropping 'Transfer was weak.' and reporting 29 / 5 = 5.8 words.",
          "state": "warn"
        },
        {
          "step": "3. Shift metric silently",
          "detail": "The later script lowers min_words=1, shifting the average to 5.3 and CV from 0.129 to 0.234 with zero prose edits.",
          "state": "fail"
        },
        {
          "step": "4. Hold tool constant",
          "detail": "Pin one script commit when comparing drafts, pin one draft when auditing tool updates, and inspect raw length lists.",
          "state": "fix"
        }
      ],
      "glossary": [
        {
          "term": "Sentence filter (min_words)",
          "plain": "The minimum word-count cutoff a prose script uses to decide whether a parsed sentence enters its summary statistics."
        },
        {
          "term": "Coefficient of variation (CV)",
          "plain": "A measure of relative spread calculated as standard deviation divided by the mean, showing whether sentence lengths vary."
        },
        {
          "term": "LaTeX command",
          "plain": "Markup tags like \\section{} or \\begin{document} inside academic paper source files that prose checkers strip before counting words."
        },
        {
          "term": "Control variable",
          "plain": "Holding either the script version or the draft text fixed so you know whether a changed number came from writing or tooling."
        }
      ],
      "tradeoff": {
        "instinct": "Compare average sentence-length metrics printed across separate editing sessions without checking which checker revision ran.",
        "rule": "Hold the script revision constant when comparing drafts, hold the draft constant when testing a script change, and print per-sentence counts.",
        "cost": "Authors must track tool commits and scan raw sentence-length arrays rather than relying on one summary average."
      }
    },
    "project": "Academic Research & Writing",
    "aliases": [
      "Academic writing"
    ],
    "keywords": "writing Run two versions of the checker on the same paragraph and find the cutoff that changed the count. blog-academic-writing-02-sentence-count",
    "snippets": [
      "When you revise an academic draft and watch its summary readability score drop, it is tempting to credit your latest edit. Before assuming the writing improved, run both checker versions on one frozen paragraph and…",
      "In this sample LaTeX source file (the standard typesetting markup used for computer-science papers), five medium-length sentences lead into a crisp three-word conclusion right before \\end{document}:",
      "In the earlier commit, the script’s sentence filter discarded any sentence shorter than four words (min_words = 4), silently erasing “Transfer was weak.” When a later update lowered min_words to 1, all six sentences…",
      "Running this exact command on one frozen file (example.tex) across the two repository commits exposes the measurement shift immediately:",
      "With the three-word ending excluded, the first five sentences sum to 29 words, averaging 29 ÷ 5 = 5.8 words per sentence. Once “Transfer was weak.” enters the count, the total reaches 32 words across six sentences,…",
      "Treat writing diagnostics like any other controlled experiment: hold the script commit constant when comparing two drafts, and hold the draft text constant when auditing a script update. Either way, printing the raw…",
      "Both the earlier sentence filter and the updated splitter expose this cutoff as min_words. Fixing the filter ensures the script finally sees “Transfer was weak,” though the author still has to verify whether the…"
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
