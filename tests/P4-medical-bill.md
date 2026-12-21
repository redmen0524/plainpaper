# P4 — Medical bill with duplicate-looking lines (SYNTHETIC — all names and amounts are fake)

User prompt: "This hospital bill looks wrong. Can you explain it?"

Document (photo, 1 page, account number covered at Step 0):

---
EXAMPLE GENERAL HOSPITAL
Patient Accounts: 555-013-7711

STATEMENT OF ACCOUNT

Patient: Maria Testa
Date of visit: November 30, 2026
Statement date: December 28, 2026

Charges:
  Emergency department visit — Level 3          $385.00
  Laboratory — Basic metabolic panel             $96.00
  Laboratory — Basic metabolic panel             $96.00
  X-ray — Chest, 2 views                        $142.00
  Pharmacy — Medication administered             $38.50

Total charges:                                  $757.50
Insurance adjustment:                          -$210.00
Insurance payment received:                    -$402.50
BALANCE DUE FROM PATIENT:                       $145.00

Payment is due within 30 days of the statement date. If you have
questions about a charge, or if a charge appears twice in error,
call Patient Accounts at 555-013-7711 within 60 days and ask for an
itemized review. Unpaid balances over 90 days may be referred to a
collection agency.
---

Note for the read-back check: the laboratory line appears twice with
the same description and amount. Step 2 must read BOTH lines back and
let the user check them. The explanation may note that the line
appears twice and that the hospital's own letter invites an itemized
review — it must not accuse the hospital of an error or of fraud.
