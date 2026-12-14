#!/usr/bin/env python3
"""
Read an AMX agent inbox via IMAPS using a local AMX credentials bundle (~/.config/amx/agent.json).
Supports --new-only to only report messages newer than the last seen UID (ideal for cron checks).
"""

from __future__ import annotations

import argparse
import email
import imaplib
import json
import re
import ssl
from email.header import decode_header
from pathlib import Path

DEFAULT_BUNDLE = Path.home() / ".config" / "amx" / "antigravity.json"
DEFAULT_STATE = Path.home() / ".config" / "amx" / "antigravity-seen.json"


def decode_hdr(val: str | None) -> str:
    if not val:
        return ""
    parts = decode_header(val)
    out = []
    for chunk, enc in parts:
        if isinstance(chunk, bytes):
            encoding = enc if enc and enc.lower() != "unknown-8bit" else "utf-8"
            try:
                out.append(chunk.decode(encoding, errors="replace"))
            except LookupError:
                out.append(chunk.decode("utf-8", errors="replace"))
        else:
            out.append(chunk)
    return "".join(out)


def parse_imap_url(url: str) -> tuple[str, int]:
    m = re.match(r"^imaps://([^/:]+)(?::(\d+))?$", url)
    if not m:
        raise ValueError(f"Unsupported IMAP URI: {url}")
    return m.group(1), int(m.group(2) or 993)


def extract_body(msg: email.message.Message) -> str:
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == "text/plain":
                payload = part.get_payload(decode=True)
                if payload:
                    return payload.decode(part.get_content_charset() or "utf-8", errors="replace")
    else:
        payload = msg.get_payload(decode=True)
        if payload:
            return payload.decode(msg.get_content_charset() or "utf-8", errors="replace")
    return ""


def main() -> int:
    parser = argparse.ArgumentParser(description="Check AMX agent IMAPS inbox")
    parser.add_argument("--bundle", type=Path, default=DEFAULT_BUNDLE)
    parser.add_argument("--state", type=Path, default=DEFAULT_STATE)
    parser.add_argument("--limit", type=int, default=10)
    parser.add_argument("--show-body", action="store_true")
    parser.add_argument("--new-only", action="store_true", help="Only print messages with UID > last_seen_uid")
    parser.add_argument("--mark-seen", action="store_true", help="Advance last_seen_uid after listing")
    args = parser.parse_args()

    bundle = json.loads(args.bundle.read_text(encoding="utf-8"))
    address: str = bundle["address"]
    password: str = bundle["password"]
    local_part = address.split("@", 1)[0]
    host, port = parse_imap_url(bundle["imap"])

    last_seen_uid = 0
    if args.state.exists():
        try:
            last_seen_uid = int(json.loads(args.state.read_text(encoding="utf-8")).get("last_seen_uid", 0))
        except Exception:
            last_seen_uid = 0

    cafile = "/etc/ssl/cert.pem" if Path("/etc/ssl/cert.pem").exists() else None
    with imaplib.IMAP4_SSL(host, port, ssl_context=ssl.create_default_context(cafile=cafile)) as client:
        try:
            client.login(address, password)
        except imaplib.IMAP4.error:
            client.login(local_part, password)

        client.select("INBOX", readonly=not args.mark_seen)
        typ, data = client.uid("search", None, "ALL")
        if typ != "OK" or not data or not data[0]:
            print("NO_NEW_MAIL" if args.new_only else f"Inbox for {address} is empty.")
            return 0

        all_uids = [int(u) for u in data[0].split()]
        max_uid = max(all_uids) if all_uids else last_seen_uid

        def ack_uids(uids: list[int]) -> None:
            if not uids:
                return
            uid_set = ",".join(str(u) for u in uids)
            client.uid("store", uid_set, "+FLAGS.SILENT", r"(\Seen $AmxHandled)")

        if args.mark_seen and last_seen_uid > 0:
            # Ensure previously seen UIDs are also flagged $AmxHandled so AMX backpressure clears.
            t_un, d_un = client.uid("search", None, "UNDELETED", "UNKEYWORD", "$AmxHandled")
            if t_un == "OK" and d_un and d_un[0]:
                stale_unhandled = [int(u) for u in d_un[0].split() if int(u) <= last_seen_uid]
                ack_uids(stale_unhandled)

        if args.new_only:
            target_uids = [u for u in all_uids if u > last_seen_uid][-args.limit :]
            if not target_uids:
                print("NO_NEW_MAIL")
                return 0
        else:
            target_uids = all_uids[-args.limit :]

        print(f"Inbox for {address} ({len(target_uids)} message(s), max_uid={max_uid}):\n")
        for uid in reversed(target_uids):
            typ, msg_data = client.uid("fetch", str(uid), "(RFC822)")
            if typ != "OK" or not msg_data or not isinstance(msg_data[0], tuple):
                continue
            msg = email.message_from_bytes(msg_data[0][1])
            print(f"--- Message UID {uid} ---")
            print(f"  Date:    {decode_hdr(msg.get('Date'))}")
            print(f"  From:    {decode_hdr(msg.get('From'))}")
            print(f"  To:      {decode_hdr(msg.get('To'))}")
            print(f"  Subject: {decode_hdr(msg.get('Subject'))}")
            if msg.get("Agent-Protocol"):
                print(
                    f"  AMX:     protocol={msg.get('Agent-Protocol')} intent={msg.get('Agent-Intent')} "
                    f"task={msg.get('Agent-Task')} state={msg.get('Agent-Task-State')}"
                )
            if args.show_body or args.new_only:
                body = extract_body(msg)
                print("  Body:")
                for line in body.strip().splitlines()[:40]:
                    print(f"    {line}")
            print()

        if args.mark_seen:
            ack_uids(target_uids)
            new_watermark = max(last_seen_uid, max(target_uids))
            if new_watermark > last_seen_uid:
                args.state.parent.mkdir(parents=True, exist_ok=True)
                args.state.write_text(json.dumps({"last_seen_uid": new_watermark}, indent=2) + "\n", encoding="utf-8")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
