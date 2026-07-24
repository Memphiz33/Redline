# Test Briefs for Redline QA

Paste each of these into the app separately and compare the output.
They're designed to hit different risk levels so you can confirm the
tool actually differentiates, not just flags everything red.

---

## 1. High risk (should score high, multiple red flags)

```
Project Brief - Website Redesign

We need a full website redesign for our company. Deliverables include
homepage, about page, services page, and contact page, plus any
additional pages we decide we need along the way.

Designer will provide unlimited revisions until the client is fully
happy with the design. All work, drafts, and unused concepts become
the exclusive property of the client immediately upon creation.

Payment will be made after the client reviews and approves the final
website. Project should be completed within 4 days.

Designer agrees not to take on any similar web design work for other
clients for 12 months after this project.
```

Expect: high overall score, flags on unlimited revisions, IP transfer,
vague/late payment terms, unrealistic 4-day deadline, and the broad
12-month non-compete.

---

## 2. Medium risk (a couple of real issues, not a disaster)

```
Freelance Copywriting Agreement

Client hires Writer to produce 10 blog posts (800-1000 words each) on
topics provided by Client. Writer will deliver one post per week over
10 weeks.

Payment: $150 per post, paid within 30 days of each delivery via bank
transfer. Writer may make up to 2 rounds of revisions per post at no
extra charge; additional revisions billed at $30/hour.

Either party may terminate this agreement with 2 weeks written notice.
Writer retains rights to use completed work in their portfolio.
```

Expect: lower score, maybe one flag (e.g. no late-payment fee
specified, or no kill fee for in-progress posts if terminated
mid-week) but overall reads as a fair agreement.

---

## 3. Low risk / clean contract (should mostly pass)

```
Freelance Logo Design Agreement

Client hires Designer to create a logo package: 1 primary logo, 2
alternate versions, and a brand color palette.

Fee: $800 total. 50% ($400) due upfront and non-refundable upon
signing. Remaining $400 due within 15 days of final delivery, with a
5% late fee added for every 15 days overdue.

Designer will provide up to 3 rounds of revisions. Additional rounds
billed at $75/round.

Full ownership of final approved logo transfers to Client upon receipt
of final payment. Either party may cancel with 7 days written notice;
Client forfeits upfront payment if cancelling after work has begun.
```

Expect: low score, few or no flags — this one has kill fee, clear
payment terms, capped revisions, and reasonable IP transfer timing.

---

## 4. Edge case: not a contract at all

```
Hey, just checking if you're free for a call tomorrow at 3pm to talk
about the project timeline. Let me know!
```

Expect: score of 0, empty flags array, summary noting this isn't a
recognizable contract/brief.
