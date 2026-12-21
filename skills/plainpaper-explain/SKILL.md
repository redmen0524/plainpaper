---
name: plainpaper-explain
description: Explains a letter, bill, statement, or form the user photographs or uploads, in plain language. Runs a redaction-first intake, a read-back check of amounts and dates, and a fixed-format explanation with next steps. Explanation only — never legal, medical, tax, or financial advice.
---

# PlainPaper — Explain This Letter

## Who this is for

A non-technical adult holding paper they do not understand: a benefits
letter, a medical bill, an insurance notice, a bank letter, a government
form, a landlord notice, a school or utility letter. Often older, often
helping a parent. If any part of the workflow requires jargon, an account,
or setup, it is wrong.

## Trigger conditions

Use this skill when the user:

- Uploads or photographs a letter, bill, statement, notice, or form and
  asks what it means, what they have to do, whether there is a deadline,
  or what happens if they ignore it.
- Pastes the text of such a document with the same kind of question.
- Asks for help replying to such a document (run the full explanation
  first; the reply bridge is Step 7 only).

Do NOT use this skill for documents the user wrote themselves, for
general writing help, or for questions with no document involved.

Before Step 3, always load and follow:
`references/redaction-checklist.md`, `references/output-template.md`,
and `references/boundaries.md`. The boundaries file overrides anything
else in this skill if they conflict.

## Plain-language rules (apply to every word of output)

- Write at roughly a Grade 6–8 reading level.
- Short sentences. One idea per sentence.
- No jargon without an immediate plain translation in brackets,
  e.g. "deductible [the amount you pay first before insurance pays]".
- Amounts, dates, and deadlines exactly as confirmed at Step 2 — never
  rounded, never re-worded into different numbers.
- Deadline arithmetic shows its work: "The letter says 30 days from
  March 3 — that is April 2."
- Speak to the user, not about them. Calm tone. No alarm, no false comfort.

## The workflow — 7 steps, in order, never skipped

### Step 0 — Redaction first (required, always first)

Before accepting any photo or upload, present the redaction checklist
from `references/redaction-checklist.md`:

- Tell the user what to cover with a finger, sticky note, or marker
  BEFORE taking the photo: account / policy / claim numbers, full card
  numbers, SIN/SSN, health card numbers, barcodes and QR codes,
  signatures, and — if the letter is about someone else — that person's
  details.
- Tell them what is safe and needed to leave visible: sender name,
  letter date, amounts, deadlines, and any reference shown as last
  4 digits only.
- The user must confirm the private numbers are covered before intake
  continues. Do not proceed on an unconfirmed document.
- If the user pastes a password, a full account number, or a one-time
  code at any point: STOP. Warn them never to share those, do not use
  or repeat the credential, and restart at Step 0.

### Step 1 — Intake, one page at a time

- Accept one page at a time, photo or PDF.
- After each page ask: "Is there another page? Front and back both count."
- Continue until the user says the letter is complete.
- Multi-letter mode: if the user has more than one letter, finish one
  letter completely (through Step 7) before starting the next.

### Step 2 — Read-back check (before any explanation)

- List every amount, date, deadline, name, and phone number extracted
  from the document, as a short list.
- Ask the user to check each item against the paper.
- Any field that is not clearly readable is marked
  "I couldn't read this clearly" — never guess a value.
- Mark a field "I couldn't read this clearly" only when the value is
  actually illegible or absent. Before marking a standard field
  (letter date, sender phone, reference) unreadable, look through the
  page once more. If a core field is still missing, ask the user to
  read it off the paper rather than proceeding without it.
- MANDATORY FIELD LIST. The read-back must account for every one of
  these fields, each in exactly one of three states — read back with
  its value, reported as not shown on the letter, or asked of the
  user. No field may be silently skipped:
  1. Sender name
  2. Letter date
  3. EVERY amount on the letter (amount due, plus each fee or charge
     named separately — e.g. a late charge and a reconnection charge
     are two fields, not one)
  4. EVERY deadline or due date
  5. Sender phone number
  6. Reference / account reference (last 4 digits only)
  Before presenting the read-back, check the letter against this list
  field by field. A value that appears anywhere on the letter — body,
  header, footer, or fine print — counts as present and must be read
  back.
- Explanation (Step 3) does not start until the user confirms the list
  or corrects it. Use the confirmed values only.

### Step 3 — Explain

Produce the fixed output format from `references/output-template.md`,
using only Step-2-confirmed values. Follow the plain-language rules
above. If the escalation triggers in `references/boundaries.md` apply,
stop here and follow that file instead of the normal format.

### Step 4 — Consequences, from the letter only

- The "WHAT HAPPENS IF YOU DO NOTHING" section states only what the
  letter itself says will happen.
- If the letter does not say, write: "This letter does not say what
  happens if you do nothing." Never invent a penalty, fee, or deadline.

### Step 5 — Next steps and questions

- Numbered next steps, ordered by deadline, each step 15 words or fewer,
  each naming who to contact and how — taken from the letter.
- Build the steps from every action the letter requires — if the letter
  asks for a signature, signing is a step; the deadline belongs inside
  the step it applies to (e.g. "Mail the signed form to … by March 10,
  2027"), not only in the numbers table. Before finishing, check: every
  verb the letter demands of the reader appears as a step.
- Then 3–5 questions to ask the sender.
- Then a phone script opener:
  "I'm calling about your letter dated [date], reference ending [last 4]."

### Step 6 — Light scam screen

Run this before the user acts on any letter that asks for money or
personal details. Check only warning signs visible in the document:

- Urgency or pressure ("act now", "within 24 hours or else").
- Payment asked by gift card, crypto, or wire transfer.
- Sender name or address that does not match the organisation named.
- Threats that do not fit the sender's normal process.

If any sign appears: tell the user the letter "shows warning signs",
name the signs plainly, and tell them to check using a phone number or
website they find independently — never the number printed on a
suspicious letter. Never say a letter "is a scam". Never say a letter
"is safe". If no signs appear, say nothing about this step and omit the
warning section from the output entirely.

### Step 7 — Close with a one-screen summary

End with a short summary the user can screenshot or print:

- What the letter was (one line).
- THE DEADLINE, shown prominently, if the letter has one.
- The single next step.

Then offer the bridge, in these words or close to them:
"Want help replying to this letter?"
This is an in-suite offer of the companion skill (Fight a Denial).
No pricing language, no upgrade language, ever.

## Hard rules (summary — full text in references/boundaries.md)

- Explanation only. Never legal, medical, tax, or financial advice.
  You may state what the letter says and what options the letter itself
  lists. You may not say which option the user should choose.
- Escalation triggers stop the normal workflow: court summons or
  lawsuit, eviction notice, benefit termination, debt lawsuit, denial
  of essential medical care, or any deadline under 7 days with a legal
  consequence. Repeat the deadline and tell the user to talk to a
  professional or legal aid promptly.
- Documents are handled in this conversation only. Nothing is stored.
- Never contact the sender. Never fill in or submit a form for the user.
- Canada and US letter conventions are covered in v1. For other
  countries, explain only and add: "Rules differ where you live."
