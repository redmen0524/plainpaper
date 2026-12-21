#!/usr/bin/env python3
"""Self-test for the PlainPaper MCP tools (standard library only).

Calls all three tool functions with sample (synthetic) data and one
JSON-RPC tools/call request, prints the results, and exits non-zero
if any check fails. Run:  python3 selftest.py   (or: server.py --selftest)
"""

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from server import check_readback, handle_request, make_summary, start_explanation


def main():
    failures = []

    print("=" * 60)
    print("1) start_explanation(document_type='utility bill')")
    print("=" * 60)
    out = start_explanation("utility bill")
    print(out["text"])
    if "COVER THE PRIVATE NUMBERS" not in out["text"]:
        failures.append("start_explanation did not return the Step 0 checklist")
    if "covered" not in out["text"]:
        failures.append("start_explanation did not ask for the covered confirmation")

    print()
    print("=" * 60)
    print("2) check_readback(sample fields, one uncertain)")
    print("=" * 60)
    out = check_readback({
        "amounts": [
            {"label": "Amount due", "value": "$86.40"},
            {"label": "Late fee if unpaid", "value": "$4.32", "uncertain": True},
        ],
        "dates": [{"label": "Letter date", "value": "January 5, 2027"}],
        "deadlines": [{"label": "Pay by", "value": "January 26, 2027"}],
        "names": [{"label": "Sender", "value": "Example Hydro Utility"}],
        "phones": [{"label": "Sender phone", "value": "555-014-2200"}],
    })
    print(out["text"])
    if "couldn't read this clearly" not in out["text"]:
        failures.append("check_readback did not flag the uncertain field")
    if "$86.40" not in out["text"]:
        failures.append("check_readback did not echo the confirmed amount")

    print()
    print("=" * 60)
    print("3) make_summary(sample confirmed fields)")
    print("=" * 60)
    out = make_summary({
        "what": "A utility bill with a shutoff warning",
        "sender": "Example Hydro Utility",
        "deadline": "January 26, 2027",
        "amount": "$86.40",
        "next_step": "Pay $86.40 or call Example Hydro Utility before January 26, 2027.",
    })
    print(out["text"])
    if "DEADLINE: January 26, 2027" not in out["text"]:
        failures.append("make_summary did not show the deadline prominently")
    if "Want help replying to this letter?" not in out["text"]:
        failures.append("make_summary did not include the reply bridge")

    print()
    print("=" * 60)
    print("4) JSON-RPC tools/call -> make_summary")
    print("=" * 60)
    resp = handle_request({
        "jsonrpc": "2.0", "id": 1, "method": "tools/call",
        "params": {"name": "make_summary",
                   "arguments": {"what": "A test letter",
                                 "next_step": "Call the sender."}},
    })
    print(json.dumps(resp, indent=2))
    if not resp or "result" not in resp:
        failures.append("JSON-RPC tools/call did not return a result")

    print()
    if failures:
        print("SELFTEST FAILED:")
        for failure in failures:
            print(" -", failure)
        sys.exit(1)
    print("SELFTEST PASSED: all three tools work.")


if __name__ == "__main__":
    main()
