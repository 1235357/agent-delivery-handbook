"""Deterministic synthetic gates for Harbor Print Works storefront delivery.

All shop domains, SKUs, phone models ("Slate-6", "Slate-6 Pro", "Slate-7"),
provenance records, and webhook secrets are fictional teaching fixtures.
"""
from contextlib import contextmanager
from dataclasses import asdict, dataclass
import hashlib
import hmac
import json
from pathlib import Path
import re
import sqlite3

PENDING_SHIPPING_ESTIMATE = "Shipping estimate pending supplier verification"
DEFAULT_ALLOWED_SHOPS = frozenset({
    "harbor-print-works.example",
    "eu.harbor-print-works.example",
})
MIN_PRINT_DPI = 300
_HEX64 = re.compile(r"^[0-9a-f]{64}$")
_DOMAIN = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$")


def _nonempty(value: str, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"Expected non-empty string for {field}")
    return value.strip()


def _strict_int(value: int, field: str, minimum: int = 1) -> int:
    if type(value) is not int or value < minimum:
        raise ValueError(f"Expected integer >= {minimum} for {field}")
    return value


@dataclass(frozen=True)
class SupplierProvenance:
    sku: str
    region: str
    origin: str
    dispatch_window: str
    evidence_ref: str
    verified: bool = False


@dataclass(frozen=True)
class FulfillmentClaim:
    sku: str
    region: str
    claimed_origin: str | None = None
    claimed_window: str | None = None

    def __post_init__(self) -> None:
        _nonempty(self.sku, "sku")
        _nonempty(self.region, "region")


@dataclass(frozen=True)
class FulfillmentDecision:
    allowed: bool
    status: str
    sku: str
    region: str
    origin: str
    estimate: str
    reason: str
    evidence_ref: str | None = None


def evaluate_fulfillment(
    claim: FulfillmentClaim,
    provenance: SupplierProvenance | None,
) -> FulfillmentDecision:
    """Gate A: refuse hardcoded warehouse origin or ETA strings without verified provenance."""
    if type(claim) is not FulfillmentClaim:
        raise TypeError("Expected a FulfillmentClaim")
    has_claim = claim.claimed_origin is not None or claim.claimed_window is not None
    fail_status = "refused_fallback" if has_claim else "fallback"

    def refuse(reason: str) -> FulfillmentDecision:
        return FulfillmentDecision(
            allowed=False,
            status=fail_status,
            sku=claim.sku,
            region=claim.region,
            origin="Unverified",
            estimate=PENDING_SHIPPING_ESTIMATE,
            reason=reason,
            evidence_ref=None,
        )

    if provenance is None:
        return refuse("missing_provenance")
    if type(provenance) is not SupplierProvenance:
        raise TypeError("Expected SupplierProvenance or None")
    if type(provenance.verified) is not bool or not provenance.verified:
        return refuse("unverified_provenance")
    if (
        not isinstance(provenance.origin, str)
        or not provenance.origin.strip()
        or not isinstance(provenance.dispatch_window, str)
        or not provenance.dispatch_window.strip()
        or not isinstance(provenance.evidence_ref, str)
        or not provenance.evidence_ref.strip()
    ):
        return refuse("incomplete_provenance")
    if provenance.sku != claim.sku:
        return refuse("sku_mismatch")
    if provenance.region != claim.region:
        return refuse("region_mismatch")
    if claim.claimed_origin is not None and claim.claimed_origin.strip() != provenance.origin.strip():
        return refuse("hardcoded_origin_mismatch")
    if claim.claimed_window is not None and claim.claimed_window.strip() != provenance.dispatch_window.strip():
        return refuse("hardcoded_window_mismatch")

    return FulfillmentDecision(
        allowed=True,
        status="verified",
        sku=claim.sku,
        region=claim.region,
        origin=provenance.origin.strip(),
        estimate=provenance.dispatch_window.strip(),
        reason="verified_provenance_match" if has_claim else "verified_provenance_supplied",
        evidence_ref=provenance.evidence_ref.strip(),
    )


def sign_webhook_payload(secret: bytes, raw_body: bytes, *, prefix: bool = True) -> str:
    """Compute an HMAC-SHA256 webhook signature over raw body bytes."""
    if not isinstance(secret, (bytes, bytearray)) or not secret:
        raise ValueError("Webhook secret must be non-empty bytes")
    if not isinstance(raw_body, (bytes, bytearray)):
        raise TypeError("raw_body must be bytes")
    digest = hmac.new(bytes(secret), bytes(raw_body), hashlib.sha256).hexdigest()
    return f"sha256={digest}" if prefix else digest


def normalize_shop_domain(value: str) -> str | None:
    if not isinstance(value, str):
        return None
    candidate = value.strip().lower()
    if not _DOMAIN.fullmatch(candidate):
        return None
    return candidate


@dataclass(frozen=True)
class WebhookDecision:
    accepted: bool
    status: str
    event_id: str
    shop_domain: str
    topic: str
    triggered_actions: int
    total_dispatches: int
    payload_sha256: str | None
    reason: str


class WebhookGate:
    """Gate B: verify shop allowlist, HMAC-SHA256 signature, and SQLite event_id idempotency."""

    def __init__(
        self,
        db_path: str | Path,
        secret: bytes,
        allowed_shops: frozenset[str] | set[str] | tuple[str, ...] = DEFAULT_ALLOWED_SHOPS,
    ) -> None:
        if not isinstance(secret, (bytes, bytearray)) or not secret:
            raise ValueError("Webhook secret must be non-empty bytes")
        normalized = set()
        for shop in allowed_shops:
            clean = normalize_shop_domain(shop)
            if not clean:
                raise ValueError(f"Invalid allowlisted shop domain: {shop!r}")
            normalized.add(clean)
        if not normalized:
            raise ValueError("allowed_shops must not be empty")
        self.secret = bytes(secret)
        self.allowed_shops = frozenset(normalized)
        self.db = sqlite3.connect(db_path, isolation_level=None, timeout=10)
        self.db.row_factory = sqlite3.Row
        self.db.executescript(
            """
            PRAGMA foreign_keys=ON;
            CREATE TABLE IF NOT EXISTS webhook_events(
                event_id TEXT PRIMARY KEY,
                shop_domain TEXT NOT NULL,
                topic TEXT NOT NULL,
                payload_sha256 TEXT NOT NULL,
                status TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS dispatch_log(
                dispatch_id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_id TEXT NOT NULL UNIQUE,
                shop_domain TEXT NOT NULL,
                topic TEXT NOT NULL,
                action TEXT NOT NULL,
                payload_sha256 TEXT NOT NULL,
                FOREIGN KEY(event_id) REFERENCES webhook_events(event_id)
            );
            """
        )

    def close(self) -> None:
        self.db.close()

    def __enter__(self) -> "WebhookGate":
        return self

    def __exit__(self, *_exc) -> None:
        self.close()

    @contextmanager
    def _write(self):
        self.db.execute("BEGIN IMMEDIATE")
        try:
            yield
            self.db.commit()
        except BaseException:
            self.db.rollback()
            raise

    def total_dispatches(self) -> int:
        row = self.db.execute("SELECT COUNT(*) FROM dispatch_log").fetchone()
        return int(row[0])

    def dispatch_history(self) -> list[dict[str, str]]:
        rows = self.db.execute(
            "SELECT dispatch_id, event_id, shop_domain, topic, action, payload_sha256 "
            "FROM dispatch_log ORDER BY dispatch_id"
        ).fetchall()
        return [dict(row) for row in rows]

    def _verify_hmac(self, raw_body: bytes, signature: str) -> bool:
        if not isinstance(signature, str):
            return False
        token = signature.strip()
        if token.lower().startswith("sha256="):
            token = token[7:]
        token = token.lower()
        if not _HEX64.fullmatch(token):
            return False
        expected = hmac.new(self.secret, raw_body, hashlib.sha256).hexdigest()
        return hmac.compare_digest(expected, token)

    def process(
        self,
        *,
        raw_body: bytes,
        signature: str,
        shop_domain: str,
        event_id: str,
        topic: str,
        action: str = "catalog_revalidate",
    ) -> WebhookDecision:
        clean_event = _nonempty(event_id, "event_id")
        clean_topic = _nonempty(topic, "topic")
        clean_action = _nonempty(action, "action")
        if not isinstance(raw_body, (bytes, bytearray)):
            raise TypeError("raw_body must be bytes")
        body_bytes = bytes(raw_body)

        clean_shop = normalize_shop_domain(shop_domain)
        if not clean_shop or clean_shop not in self.allowed_shops:
            return WebhookDecision(
                accepted=False,
                status="rejected_shop",
                event_id=clean_event,
                shop_domain=clean_shop or str(shop_domain).strip(),
                topic=clean_topic,
                triggered_actions=0,
                total_dispatches=self.total_dispatches(),
                payload_sha256=None,
                reason="shop_not_in_allowlist",
            )

        if not self._verify_hmac(body_bytes, signature):
            return WebhookDecision(
                accepted=False,
                status="rejected_hmac",
                event_id=clean_event,
                shop_domain=clean_shop,
                topic=clean_topic,
                triggered_actions=0,
                total_dispatches=self.total_dispatches(),
                payload_sha256=None,
                reason="invalid_hmac_signature",
            )

        try:
            parsed = json.loads(body_bytes.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            parsed = None
        if not isinstance(parsed, dict):
            return WebhookDecision(
                accepted=False,
                status="rejected_payload",
                event_id=clean_event,
                shop_domain=clean_shop,
                topic=clean_topic,
                triggered_actions=0,
                total_dispatches=self.total_dispatches(),
                payload_sha256=None,
                reason="invalid_json_object",
            )

        payload_sha256 = hashlib.sha256(body_bytes).hexdigest()

        with self._write():
            existing = self.db.execute(
                "SELECT shop_domain, topic, payload_sha256 FROM webhook_events WHERE event_id=?",
                (clean_event,),
            ).fetchone()
            if existing is not None:
                count = self.total_dispatches()
                same_envelope = (
                    existing["shop_domain"] == clean_shop
                    and existing["topic"] == clean_topic
                    and existing["payload_sha256"] == payload_sha256
                )
                if same_envelope:
                    return WebhookDecision(
                        accepted=False,
                        status="rejected_duplicate",
                        event_id=clean_event,
                        shop_domain=clean_shop,
                        topic=clean_topic,
                        triggered_actions=0,
                        total_dispatches=count,
                        payload_sha256=payload_sha256,
                        reason="duplicate_event_id_replayed",
                    )
                return WebhookDecision(
                    accepted=False,
                    status="rejected_conflict",
                    event_id=clean_event,
                    shop_domain=clean_shop,
                    topic=clean_topic,
                    triggered_actions=0,
                    total_dispatches=count,
                    payload_sha256=payload_sha256,
                    reason="event_id_reused_with_mismatched_payload",
                )

            self.db.execute(
                "INSERT INTO webhook_events(event_id, shop_domain, topic, payload_sha256, status) "
                "VALUES (?, ?, ?, ?, 'processed')",
                (clean_event, clean_shop, clean_topic, payload_sha256),
            )
            self.db.execute(
                "INSERT INTO dispatch_log(event_id, shop_domain, topic, action, payload_sha256) "
                "VALUES (?, ?, ?, ?, ?)",
                (clean_event, clean_shop, clean_topic, clean_action, payload_sha256),
            )
            count = self.total_dispatches()

        return WebhookDecision(
            accepted=True,
            status="processed",
            event_id=clean_event,
            shop_domain=clean_shop,
            topic=clean_topic,
            triggered_actions=1,
            total_dispatches=count,
            payload_sha256=payload_sha256,
            reason="verified_and_dispatched_once",
        )


@dataclass(frozen=True)
class ShellSpec:
    device_model: str
    mesh_id: str
    template_revision: str
    canvas_width_px: int
    canvas_height_px: int
    available: bool = True


DEFAULT_SHELLS: dict[str, ShellSpec] = {
    "Slate-6": ShellSpec("Slate-6", "mesh-slate6-r2", "shell-2026-04", 1800, 3600, True),
    "Slate-6 Pro": ShellSpec("Slate-6 Pro", "mesh-slate6pro-r2", "shell-2026-04", 1950, 3900, True),
}


@dataclass(frozen=True)
class PrintOrder:
    order_id: str
    sku: str
    device_model: str
    design_id: str
    design_revision: int
    expected_design_revision: int
    artwork_sha256: str
    dpi: int
    safe_area_ok: bool


@dataclass(frozen=True)
class PrintManifestDecision:
    approved: bool
    status: str
    order_id: str
    requested_model: str
    bound_model: str | None
    mesh_id: str | None
    manifest_sha256: str | None
    manifest: dict | None
    reason: str


def evaluate_print_manifest(
    order: PrintOrder,
    shell_catalog: dict[str, ShellSpec] | None = None,
) -> PrintManifestDecision:
    """Gate C: bind design revision, exact modeled device shell, >=300 DPI, and safe area."""
    if type(order) is not PrintOrder:
        raise TypeError("Expected a PrintOrder")
    order_id = _nonempty(order.order_id, "order_id")
    sku = _nonempty(order.sku, "sku")
    requested_model = _nonempty(order.device_model, "device_model")
    design_id = _nonempty(order.design_id, "design_id")
    catalog = DEFAULT_SHELLS if shell_catalog is None else shell_catalog

    def reject(
        status: str,
        reason: str,
        *,
        bound_model: str | None = None,
        mesh_id: str | None = None,
    ) -> PrintManifestDecision:
        return PrintManifestDecision(
            approved=False,
            status=status,
            order_id=order_id,
            requested_model=requested_model,
            bound_model=bound_model,
            mesh_id=mesh_id,
            manifest_sha256=None,
            manifest=None,
            reason=reason,
        )

    if (
        type(order.design_revision) is not int
        or type(order.expected_design_revision) is not int
        or order.design_revision < 1
        or order.expected_design_revision < 1
        or order.design_revision != order.expected_design_revision
    ):
        return reject(
            "rejected_revision",
            f"design_revision={order.design_revision} does not match expected={order.expected_design_revision}",
        )

    # Exact lookup only: never substitute "Slate-6" for an unmodeled shell such as "Slate-7".
    shell = catalog.get(requested_model)
    if shell is None or not shell.available or shell.device_model != requested_model:
        return reject(
            "rejected_unmodeled_shell",
            f"no modeled device shell for {requested_model}; silent fallback refused",
        )

    if type(order.dpi) is not int or order.dpi < MIN_PRINT_DPI:
        return reject(
            "rejected_low_dpi",
            f"artwork dpi={order.dpi} is below minimum {MIN_PRINT_DPI}",
            bound_model=shell.device_model,
            mesh_id=shell.mesh_id,
        )

    if order.safe_area_ok is not True:
        return reject(
            "rejected_safe_area",
            "artwork extends outside verified safe print area",
            bound_model=shell.device_model,
            mesh_id=shell.mesh_id,
        )

    if not isinstance(order.artwork_sha256, str) or not _HEX64.fullmatch(order.artwork_sha256):
        return reject(
            "rejected_artwork",
            "artwork_sha256 must be a 64-character lowercase SHA-256 hex digest",
            bound_model=shell.device_model,
            mesh_id=shell.mesh_id,
        )

    manifest = {
        "artwork_sha256": order.artwork_sha256,
        "canvas_px": [
            _strict_int(shell.canvas_width_px, "canvas_width_px"),
            _strict_int(shell.canvas_height_px, "canvas_height_px"),
        ],
        "design_id": design_id,
        "design_revision": order.design_revision,
        "device_model": shell.device_model,
        "dpi": order.dpi,
        "mesh_id": shell.mesh_id,
        "order_id": order_id,
        "safe_area_ok": True,
        "sku": sku,
        "template_revision": _nonempty(shell.template_revision, "template_revision"),
    }
    encoded = json.dumps(manifest, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    manifest_digest = hashlib.sha256(encoded).hexdigest()

    return PrintManifestDecision(
        approved=True,
        status="ready_for_print",
        order_id=order_id,
        requested_model=requested_model,
        bound_model=shell.device_model,
        mesh_id=shell.mesh_id,
        manifest_sha256=manifest_digest,
        manifest=manifest,
        reason="all_print_manifest_checks_passed",
    )


def decision_dict(decision) -> dict:
    """Serialize any gate decision dataclass into plain JSON-friendly primitives."""
    return asdict(decision)
