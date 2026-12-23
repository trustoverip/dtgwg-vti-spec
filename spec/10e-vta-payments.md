## Agent Payments

This section is normative.

### In plain terms

A person's agent needs to pay for things: a ticket, a subscription, a part for
the car. A family or a small company wants its agents to pay from a shared card,
under limits the people who run it set. Nobody wants a card number in an AI
agent's hands, or in a log, or in a backup.

A VTA that offers payments is the wallet that pays on the agent's behalf. The
card is enrolled on the owner's own device straight to the payment provider; the
VTA keeps only the provider's reference, the brand and the last four digits. The
owner signs the limits: how much in one payment, how much a day, a week and a
month, and how many payments. An agent asks the VTA to pay; the VTA checks the
limits, fetches and verifies what the seller asks for, gets a one-use token from
the provider for exactly that seller and amount, pays, and keeps the receipt. The
agent gets a result. It never holds a token.

A community can hold a card too. Its administrators decide who may spend from
it: a group of members, with that group's own budget. A member pays from the
community's portal, and the community asks for the member's own approval on a
device the member enrolled before it spends anything.

### What this chapter defines

This chapter specifies a VTA that **pays on its principal's behalf**, over the
`payments/*` Trust Tasks [PAYMENTS-TASKS]: what it may hold, the instruments it
pays from and the scope each is bound to, the limits and the ledger that enforces
them, mandates and approvals, a payment's lifecycle, which way each operation
fails, the providers and checkout protocols it reaches, the history it keeps,
and what it audits. It then specifies a VTC that holds **community cards** at
its VTA and lets groups of its members spend from them, and the **payment
approval devices** a member enrols for their own payments.

A VTA is not required to offer payments, and a VTC is not required to hold
community cards. A node that does MUST satisfy the requirements of this chapter
that bind it; a node that does not is not bound by them.

*Note.* [PAYMENTS-TASKS] is a draft family published outside the Trust Tasks
registry, because its tasks are specific to agent payments. Whether it moves into
that registry is open. The requirements of this chapter are written against what
the tasks do, not their URIs, so that a move changes no requirement.

*Note.* Who answers for a payment an agent made that its principal did not want
is a legal question this specification does not settle. A legal review of the
deployments this chapter describes, and of community stablecoin accounts in
particular, is pending; an implementation SHOULD say so to the people it enrols
(VTI-PAY-012).

Throughout this chapter:

- an **instrument** is a payment method: a card, a card issued to a group, or a
  stablecoin account. It is the unit of ownership, limits, freezing and history;
- a **rail** is a provider path that turns an instrument into credentials;
- a **credential** is a provider token for one payment, limited by the provider
  to an amount, a seller and an expiry;
- a **mandate** is the owner's signed authority to spend: **open**, a budget for
  spending nobody is asked about, or **closed**, one payment;
- a **payment** is one attempt to pay, keyed by the caller's **reference**;
- a **hold** is budget reserved for a payment that has not finished;
- **card data** is a primary account number, an expiry date, a card security
  code, or anything from which one can be recovered.

### Card data

**VTI-PAY-001** — A VTA, a VTC, a client and every bridge between them MUST NOT
hold, relay, log, audit, back up or display card data. Enrolment of a card MUST
pass card data from the owner's device to the payment provider only.

**VTI-PAY-002** — A VTA MUST hold, for a card, no more than the provider's
reference to it, its brand, the last four digits of its number and a label.

**VTI-PAY-003** — A VTA MUST pay only with provider tokens. It MUST NOT use a
provider product that returns card data, a single-use card number included. This
holds in every deployment, including one that declares a payment-card-compliant
environment.

**VTI-PAY-004** — A VTA MUST inspect every answer a rail or a seller returns and
MUST refuse an answer that carries anything shaped like card data, before it is
stored or passed on.

*Rationale for VTI-PAY-003.* A deployment that is allowed to hold card numbers
somewhere will, eventually, hold them everywhere: in a log line, in an error
body, in a support export. Tokens that the provider limits to one seller and one
amount fail safe when they leak. The rule is absolute in the first version so
that no deployment's paperwork becomes the reason a card number reaches an agent.

### Instruments and scope

**VTI-PAY-010** — Only an instrument's owner MAY enrol it, change its limits or
scope, resume it or delete it, and each such act MUST be made from the owner's
own device. An agent (VTI-PAY-022) MUST NOT be able to do any of these, except
to lower a limit (VTI-PAY-032).

**VTI-PAY-011** — An instrument MUST be bound to one scope: the whole VTA, one
context, or one context and every context beneath it. A context beneath MUST
NOT be allowed more than its ancestor allows.

**VTI-PAY-012** — Enrolment MUST tell the owner that they answer for all
spending on the instrument, delegated spending included, and that the
instrument's payments link their identities across the personas and sellers it
pays.

**VTI-PAY-013** — An instrument MUST state how it is recovered if its owner's
device is lost: never, by a named successor, or by a recovery quorum.

### Who may ask for a payment

**VTI-PAY-020** — A VTA MUST gate payments by these capabilities, held by name
and never derived from a role (Appendix C.2): `payment-instrument-read`,
`payment-instrument-manage`, `payment-policy-manage`, `payment-pay`,
`payment-request`, `payment-history-read`, `payment-history-export`.

**VTI-PAY-021** — A VTA MUST complete a payment itself. It MUST NOT give an
agent a credential.

**VTI-PAY-022** — A VTA MUST treat as an **agent**, in this chapter, the
subject of every access control entry except one recorded as a non-agent
client entry. Only the instrument's owner MAY make that record, from the
owner's own device (VTI-PAY-010); it MUST be part of the entry's provenance
(VTI-ACL-002), MUST survive rotation (VTI-ACL-052 item 1), and MUST NOT be
made on an entry written for a software agent (VTI-VTA-040) or created by an
agent. A VTA MAY give a credential to a client that is not an agent and holds
`payment-request`, and MUST refuse that request from an agent.

*Rationale for VTI-PAY-022.* Nothing else in an entry says whether its subject
is a person's client or a program acting alone, and a delegate can write
entries that look like either. Treating every entry as an agent until the
owner says otherwise fails safe: an unmarked entry can still ask the VTA to
pay, but never receives a credential.

### Limits and the ledger

**VTI-PAY-030** — A policy MUST be able to state, per currency: the largest
single payment; an amount per day, per week and per month; and a count of
payments per day, per week and per month. A payment in a currency the policy
does not name MUST be refused.

**VTI-PAY-031** — Windows MUST be calendar periods in UTC, the week starting on
Monday. A payment MUST count in the windows of the moment it was authorized, and
a refund MUST return budget to those windows.

**VTI-PAY-032** — An agent holding `payment-policy-manage` MAY lower a limit and
MUST NOT raise one.

**VTI-PAY-033** — A VTA MUST authorize a payment against every window and place
its hold in one atomic step, so that two payments cannot both pass on the same
remaining budget. A hold MUST count in full until it is captured, released or
expires.

**VTI-PAY-034** — Limits, holds and freezes MUST sit on the instrument, above
every rail under it, so that moving a payment to another rail cannot spend a
limit twice.

### Mandates and approvals

**VTI-PAY-040** — A payment inside an open mandate MUST NOT need the owner to be
asked. Any other payment MUST be decided by the owner through a consent
requirement bound to that payment (VTI-APV-004), and the decision MUST be recorded as a closed mandate for exactly
that payment.

**VTI-PAY-041** — What the owner approves MUST be what the VTA fetched and
verified from the seller itself: the seller as verified, the amount and the
currency (VTI-APV-013). Text an agent wrote MUST NOT be what the owner approves.

**VTI-PAY-042** — When an approval outlasts the seller's request, the VTA MUST
fetch a fresh one, and MUST pay only if its seller, amount and currency match
what was approved; otherwise the payment MUST go back to the owner.

**VTI-PAY-043** — A rail that prompts the owner on every payment MUST say so,
and a VTA MUST NOT offer it for spending under an open mandate.

### Payments

**VTI-PAY-050** — A payment MUST move only through the states `requested`,
`awaiting_approval`, `held`, `submitted`, `captured`, `refunded`, `disputed`,
`denied`, `expired`, `released`, `failed` and `unknown`, by the transitions of
[PAYMENTS-TASKS].

**VTI-PAY-051** — The caller's reference MUST be the payment's idempotency key
end to end, the seller included. A reference MUST be scoped to the
authenticated caller and the instrument, and the key a VTA passes to a rail or
seller MUST be unique to that scope. A repeat from the same caller on the same
instrument with the same reference and the same terms MUST return the first
payment; a repeat with different terms MUST be refused. A reference another
caller holds MUST be treated as a new, unrelated reference, and a VTA MUST NOT
reveal, in anything it returns, that it exists.

**VTI-PAY-052** — `unknown` MUST be a state, not an error. A VTA MUST NOT pay
again while a payment's outcome is unknown; it MUST first ask the rail and the
seller what happened.

### Which way an operation fails

**VTI-PAY-060** — An operation that can only reduce what may be spent — a
freeze and the revocations it makes, cancelling a payment, revoking a mandate,
suspending an instrument, revoking a credential — MUST go ahead when its audit
event cannot be written or a rail cannot be reached, MUST raise an alert, and
MUST record on the instrument who stopped it, when and why.

**VTI-PAY-061** — Every other operation that changes state MUST be refused when
its audit event cannot be written or a subsystem it needs is unavailable.
A payment whose rail or seller cannot be reached MUST NOT be paid.

**VTI-PAY-062** — A VTA MUST hold the operations of VTI-PAY-060 as one named
list, and MUST refuse without its audit event any operation not on it.

*Rationale for VTI-PAY-060.* Refusing a change nobody can account for is the
right default (VTI-AUD-001), and the wrong answer for a stop. A freeze refused
because the audit log is down leaves the card spending, and anyone who wants it
to keep spending then has every reason to take the log down first. So each
operation fails towards its safe direction, and the stops still leave a record
on the instrument itself.

### Rails and checkout protocols

**VTI-PAY-070** — A rail, checkout protocol, mandate format, wallet link or
agent-identity adapter MUST describe itself: an identifier, the credential kinds
it produces, the limits its provider enforces, whether its provider prompts the
owner, how charges are reported, the hosts it calls, and the deployments that
may use it.

**VTI-PAY-071** — An adapter MUST reach only the hosts it declares, MUST hold
only its own secrets, and MUST NOT see the ledger, the policy, another adapter's
secrets or any key of the VTA. Every call to it MUST carry the payment's
idempotency key and a timeout, and MUST be audited.

**VTI-PAY-072** — Adapters MUST be part of the reviewed build. A VTA MUST NOT
load an adapter at run time.

**VTI-PAY-073** — A VTA paying over the HTTP `Payment` authentication scheme
[MPP] MUST request the seller's resource itself, MUST echo the seller's
challenge unchanged, MUST send the payment's reference as its external
identifier, and MUST mint a credential limited to that seller, that amount and
that challenge's expiry.

**VTI-PAY-074** — A VTA MUST verify a seller's signed identity before it places
a hold for that seller. Where a checkout protocol carries none, the VTA MUST
take it from a source the seller has signed, and MUST NOT pay a seller it cannot
identify.

### History, privacy and audit

**VTI-PAY-090** — A payment record MUST hold the payment, its states, the seller
as verified, the mandate or approval that authorized it and the receipt. It MUST
NOT hold a credential.

**VTI-PAY-091** — Who may read a payment record MUST follow the scope its
instrument is bound to. Exporting records MUST need `payment-history-export` and
MUST be refused when it cannot be audited.

**VTI-PAY-092** — Retention MUST be set per instrument. A deleted record MUST
leave the audit event that it existed.

**VTI-PAY-093** — In addition to VTI-AUD-001, a VTA MUST audit: an instrument's
enrolment, change of scope or limits, suspension, resumption and deletion; a
mandate's creation and revocation; each payment's transitions; each credential
minted or revoked; each freeze and unfreeze; each export; and every refusal of
these (VTI-AUD-003). An audit event MUST NOT carry card data or a credential.

### Community cards

**VTI-PAY-110** — A VTC that holds community cards MUST hold each at a VTA, as
the card's single owner, with its own DID. Every decision about the card MUST be
made in the VTC by its administrators; the VTA MUST enforce the money.

**VTI-PAY-111** — A VTC MUST gate its cards by `vtc.payments.manage`, unqualified
or qualified to one card (Appendix C.3). An act that starts or widens spending —
enrolling a card, changing its limits, opening it to a group, unfreezing,
resuming or deleting it — MUST be bound to the requester's re-authentication for
that act and MUST satisfy the community's consent requirement for it
(VTI-APV-001, VTI-APV-015). An act that only
stops — freezing, closing a group, cancelling a payment — MUST be allowed to any
one administrator who governs the card.

**VTI-PAY-112** — A card MUST be spent from only by the groups it is opened to.
Each such group MUST have its own open mandate at the VTA, given to the VTC, with
that group's limits and sellers, so that a group's spending counts against the
group's budget and the card's.

**VTI-PAY-113** — A VTC MUST send a payment for a member only after checking
that the member is live in a group the card is open to, and MUST keep which
member and which group each payment was for beside the reference it sent. The
VTA is not told who the community's members are.

**VTI-PAY-114** — A payment outside a group's mandate in currency, seller or date
MUST wait for one administrator who governs the card, re-authenticated for that
payment (VTI-APV-015). One over the group's limits MUST be refused and
MUST NOT be offered for approval.

**VTI-PAY-115** — A member MUST see the cards open to their groups (label, brand
and last four digits) and their own payments, and MUST NOT see another member's.
Members MUST be told that the card's governors see every payment and whom it was
for.

**VTI-PAY-116** — A key a member's portal signs in with MUST NOT spend alone. A
payment asked for through the portal MUST carry a ceiling and MUST be bound to
the member's own re-authentication for that operation (VTI-APV-015), answered by
one of the member's own factors; the same request sent again spends that re-authentication
once.

*Rationale for VTI-PAY-116.* A portal's sign-in key lives in a browser tab. It
can read, and it can ask, but a tab that has been taken over must not be able to
spend a community's money in the member's name. The member's own factor, on a
device the tab cannot reach, is what makes the difference.

### A member's payment approval devices

**VTI-PAY-130** — A VTC that holds community cards MUST let a member enrol and
remove devices that approve their own payments, with no administrator involved.
Enrolment MUST be signed as the member's own identifier, never with a portal
sign-in key or a key acting for the member, and the device MUST prove possession
of its key with a statement over a challenge the VTC issued, bound to that
enrolment.

**VTI-PAY-131** — A payment approval device MUST answer only its member's own
payments (VTI-PAY-116). It MUST NOT be a re-authentication factor under
VTI-APV-016, MUST NOT answer any administrative act, and MUST NOT count as a
factor the member holds for any other purpose.

**VTI-PAY-132** — A key bound as a member's payment approval device MAY later be
bound as the same member's re-authentication factor, through that binding's own
enrolment and proof of possession. It MUST NOT be bound to any other subject,
MUST NOT be bound back as a payment approval device, and once removed MUST NOT be
bound again.

**VTI-PAY-133** — A member's portal MAY list and remove the member's payment
approval devices, and MUST NOT enrol one.

*Rationale for VTI-PAY-132.* A wallet keeps one approver key per community. A
member who enrolled it for their payments and is later made an administrator
must be able to enrol the same key as their step-up approver, or the wallet has
no way to give them one. Binding it to anyone else, or back, would let one
enrolment answer for two people or two purposes.
