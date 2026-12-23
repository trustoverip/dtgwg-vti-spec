## Transports, Messaging and Delivery

This section is normative.

### In plain terms

The post office accepting your letter is not the recipient reading it.

Most of this chapter is that sentence applied carefully. A send that returns
without error has, at best, handed the message to something that promised to
carry it. Treating that as delivery is how a system ends up confident that
something happened when it did not — and the failure is silent, because
everything reported success.

So this chapter is exact about what counts as evidence that a message arrived,
and requires a sender to record *which* evidence it has. It also requires a
node's health signal to answer "can I send right now?" rather than "did I
manage to once, when I started".

### What this chapter defines

This chapter specifies how VTI nodes reach each other, and — the harder half —
what a sender is entitled to conclude when a send returns successfully.

### Transport independence

**VTI-TRN-001** — A node MUST support at least one of the transports defined by
the referenced transport specifications, and MUST state which.

**VTI-TRN-002** — An authorization decision MUST NOT depend on the transport a
request arrived over. The same request under the same authority MUST produce
the same decision on every transport a node exposes.

**VTI-TRN-003** — A node MUST NOT expose an operation on one transport that it
refuses on another for any reason other than the caller's authority.

*Rationale.* Where transports carry different decisions, the weakest one is the
node's real policy, and which transport that is will not be recorded anywhere.

### Liveness

**VTI-TRN-010** — A node MUST retain at least one working transport. A
configuration change that would remove the last one MUST be refused.

### Mediators

**VTI-TRN-020** — A mediator MUST NOT be able to read the content it forwards.

**VTI-TRN-021** — A recipient MUST authenticate the sender of a message from the
message itself, and MUST NOT rely on an assertion by the mediator.

**VTI-TRN-022** — A node MUST NOT treat the ability to reach it through a
particular mediator as conferring authority.

### Sending as an identifier

A VTA acts for its principal under identifiers other than its own: it reads a
community as the identifier the principal is a member by (VTI-CAL-011), answers
as an identifier it collects for (VTI-NTF-086), and invites as, and replies as,
the host of an event the principal holds (VTI-PEV-011, VTI-PEV-022). A
recipient binds what a message's transport authenticates to the document's
issuer, so where the message is authenticated as matters as much as how the
document is signed.

**VTI-TRN-023** — A node that sends an operation document whose issuer is an
identifier it holds other than its own durable identity MUST send it as that
identifier: over TSP from that identifier where both that identifier's document
and the recipient's advertise TSP; otherwise over DIDComm authenticated
encryption with that identifier's own `messaging` key where both advertise
DIDComm; otherwise over HTTPS where the recipient's document advertises it. It
MUST NOT authenticate the message as its own durable identity or as any other
identifier it holds, and where none of these is available it MUST NOT send the
document by any other path and MUST report that no transport matches.

**VTI-TRN-024** — Sending as an identifier MUST NOT open a connection that
collects for it. Where a VTA sends over a mediated transport, it MUST use the
transport's own send path — a TSP message posted to the recipient's endpoint, a
DIDComm message forwarded to the recipient's mediator — which needs no
connection of the sender's, or the connection it already holds for the
identifier under VTI-NTF-080, and MUST NOT send while a claimant collects for
the identifier by opening a connection of its own (VTI-NTF-081). Where it sends
over HTTPS (VTI-TRN-023), the document's proof is the only proof of the
identifier, and the VTA MUST NOT authenticate the connection as itself, by a
client certificate or any other credential of its own. For an identifier to receive the
replies, its document MUST advertise a transport through a mediator; a VTA
MUST NOT advertise, in the identifier's document, a transport at which nothing
collects for it.

*Rationale for VTI-TRN-023 and VTI-TRN-024.* A message authenticated as the VTA
but signed as a persona tells its recipient which agent holds the persona, which
VTI-NTF-087 forbids a reply to do, and a recipient that binds the transport's
sender to the document's issuer refuses it anyway. A mediator holds one
connection per identifier, so a second one opened to send would evict the
claimant's and lose what it collects; the transports' send paths need none.

### Metadata and correlation

**VTI-TRN-025** — A sender MUST NOT place outside the encrypted envelope any
metadata that reveals the nature of the operation being performed.

**VTI-TRN-026** — Routing identifiers SHOULD differ per relationship, such that
an intermediary cannot link two of a principal's contexts by their routing
alone.

**VTI-TRN-027** — Where a deployment's threat model includes traffic analysis,
a node SHOULD apply padding, batching or cover traffic, and MUST document
whether it does.

**VTI-TRN-028** — A wake or push notification delivered through a third-party
service MUST NOT carry content, and MUST NOT carry identifiers that reveal to
that service the nature of the pending action or the parties to it.

*Rationale.* A mediator is trusted to route and not to read, and the routing is
the part it necessarily sees. What it must not be able to do is reconstruct a
principal's activity across contexts from routing alone, which is what shared
routing identifiers hand it for free. VTI-TRN-028 addresses the same hazard one
layer out: a push service is an intermediary nobody in the trust system chose,
and a notification that says what is waiting tells it more than the mediator
learns.

### Resource bounds

**VTI-TRN-029** — A node MUST bound the resources any one subject can consume,
and MUST bound those available to unauthenticated peers separately. A node MAY
exempt from the bound on a subject an idempotent operation that only withdraws
or relinquishes authority or an external grant (VTI-ACL-001) the subject holds
or granted, where the exemption is fixed in the implementation, not
configurable, and repeating the operation writes nothing.

*Rationale for the exemption in VTI-TRN-029.* A resource bound that can stop a
principal or client withdrawing access protects the node at the cost of the
party it serves (for example, HCP 6.2.1 and 6.2.3 forbid limiting or delaying
grant revocation). An exemption confined in code to idempotent withdrawal
operations cannot be used to exhaust storage, while senders without standing
remain held to the unauthenticated peer budget.

### Truthful send

**VTI-TRN-030** — A send operation MUST NOT report success unless the message
has been transmitted or durably queued for transmission.

**VTI-TRN-031** — Acceptance of a message by a hop MUST NOT be reported as
delivery to the recipient.

*Rationale.* A send that resolves successfully for a frame that was dropped
makes every layer above it wrong in the same direction: the application
believes the message is gone, the retry machinery has nothing to retry, and the
health signal agrees with both. Nothing in the system disagrees, so nothing
raises an alarm.

The requirement is stated at the send because that is the only place the truth
is still available. A layer above can observe that no reply came, which is
consistent with delivery; only the sending layer knows whether anything left.

### Delivery confirmation

**VTI-TRN-040** — A sender MUST NOT treat a message as delivered except on one
of the following classes of evidence, listed in descending strength:

1. **A receipt from the recipient's delivery layer**, acknowledging durable
   receipt. This is the only class that is end-to-end and does not rest on
   trusting an intermediary's durability.
2. **A protocol reply** correlated to the message.
3. **Transport evidence that the recipient collected the message**, where the
   transport provides it.

Evidence of the first or third class is further qualified by VTI-TRN-044.

**VTI-TRN-041** — A sender MUST record which class of evidence a delivery was
confirmed by. Where it declines to count evidence as delivery under
VTI-TRN-044, it MUST record the evidence and that it was not counted.

**VTI-TRN-042** — Where a stated delivery window passes without evidence, a
sender MUST NOT assume delivery. It MUST escalate: re-resolve the recipient and
attempt an alternate binding offered by the recipient's identifier document
where one exists; otherwise mark the delivery failed and surface it to the
operator. Where the sender established when it sent that no class of evidence
was available on the path (VTI-TRN-064), it MAY instead record the delivery as
**unconfirmable** under VTI-TRN-041 — no class was available — and need not
escalate. Escalation still applies to a recipient known to send receipts
(VTI-TRN-064 item 1): for such a recipient, a missing receipt is silence, not an
absent path. A sender MUST NOT present an unconfirmable delivery as delivered,
and MUST NOT report it as a failure.

**VTI-TRN-043** — A receiver MUST deduplicate redelivered messages by their
idempotency key, as required by VTI-OPS-061.

### Delivery receipts

The first class of VTI-TRN-040 is a receipt from the recipient's delivery
layer. Its wire form is the Trust Task
`https://trusttasks.org/spec/messaging/receipt/0.1`, requested per message by a
delivery id the binding carries: the `deliveryId` envelope member of the TSP
binding `0.3`, which carries TSP 1.0 [TSP] messages, or the `delivery_id`
header of the DIDComm binding `0.2`.

**VTI-TRN-060** — A sender that wants a receipt MUST request one per message, by
stamping a delivery id through the binding. It MUST choose a delivery id that
identifies the delivery it tracks, is not derived from the message's content,
and is never reused for another recipient. A retry of the same delivery carries
the same delivery id.

**VTI-TRN-061** — A receiver SHOULD send a receipt for a message that requests
one where that message's transport-authenticated sender holds an access control
entry at the receiver or is a party with which the receiver, or its principal,
holds a relationship of the kind VTI-NTF-030 or VTI-NTF-034 counts, and MAY
decline. It MUST send one only for a message that requests one; only to a
sender meeting that test, and to no other; only to that message's
transport-authenticated sender, never to an in-band issuer the transport did
not authenticate; and only once it holds the message durably and has
deduplicated it under VTI-TRN-043. It MUST charge the work of receipting to the
bound VTI-TRN-029 places on that sender, or on peers without standing where the
sender has none. A redelivered message is receipted again.
A receipt MUST state only that the message is held, and MUST NOT be delayed,
withheld or varied according to the validation, acceptance or outcome of the
operation it carries.

**VTI-TRN-062** — A sender MUST count a receipt as first-class evidence only
where its `confirms` equals a delivery id the sender stamped and its
transport-authenticated sender is the party that delivery was addressed to. A
receipt that fails either test, or names a delivery already settled, MUST be
ignored silently. A sender MUST NOT answer a receipt, and a receipt MUST NOT
itself request one.

**VTI-TRN-063** — Until the earlier form is withdrawn, a sender MUST also accept
a receipt in the delivery layer's earlier form — a message body
`{"type": "https://affinidi.com/delivery/1.0/receipt", "confirms": …}` correlated
on the thread identifier — under the conditions of VTI-TRN-062, and a receiver MAY
send that form to a sender that asked for one in that form. A receiver MUST
answer a request made with a delivery id with the Trust Task form.

**VTI-TRN-064** — When it sends, a sender MUST establish which classes of
evidence are available on the path:

1. the first class, only where the recipient is **known to send receipts** —
   it has sent the sender a receipt satisfying VTI-TRN-062 within a period the
   sender states;
2. the second class, only where the operation defines a correlated reply;
3. the third class, only where the transport can report collection of this
   message to the sender — for a mediated transport, only where the sender's own
   mediator holds the message for the recipient. A message the sender's mediator
   relays to another mediator leaves it, and that mediator can report nothing
   about it.

A sender MUST NOT poll for evidence of a class it has established is
unavailable.

### Delivery and the acceptance window

A store-and-forward delivery can outlive the document it carries. A recipient
refuses a document that lies outside its acceptance window (VTI-OPS-024), and a
message held by a mediator, refused by a hop, or escalated under VTI-TRN-042
can reach its recipient after that window has closed. The requirements below
keep such a message from being counted as delivered, say how a sender keeps a
long delivery inside the window, and say how it delivers the operation where
the window has closed anyway.

In this section, a document's **acceptance end** at a recipient is the one
VTI-OPS-024 defines with that recipient's maximum age: the document's expiry,
no later than its expiry horizon (VTI-OPS-028), where it states one, and
otherwise its time of issue plus the recipient's maximum age. Its **latest
acceptable instant** is that acceptance end plus the recipient's clock-skew
tolerance. After that instant no recipient applying that window accepts the
document, whatever its clock reads within its tolerance.

**VTI-TRN-044** — A sender MUST NOT treat evidence of the first or third class
of VTI-TRN-040 as delivery where the message arrived after the latest
acceptable instant of the document it carries. The sender MUST place the
arrival at the time the evidence states, or, where the evidence states none, at
the time the sender received the evidence. A message so arrived MUST be treated
as undelivered, and VTI-TRN-042 continues to apply to the operation it carries.

**VTI-TRN-045** — A sender MUST determine a recipient's acceptance window from
the window the recipient advertises in an authenticated discovery response
(VTI-OPS-046), where it advertises one. Otherwise it MUST use the acceptance
window the operation's definition states, where it states one, and otherwise a
window the sender documents and applies to every recipient for which it has no
other. For a synchronous operation (VTI-OPS-028) sent where the sender has no
standing at the recipient, it MUST take the acceptance end as no later than the
time of issue plus that window's maximum age, whatever expiry it states.

**VTI-TRN-046** — A sender MUST NOT send a document after its latest
acceptable instant at the recipient, and SHOULD NOT send one after its
acceptance end there. Where it would otherwise do so, where
VTI-TRN-044 leaves an operation undelivered, and where the recipient has refused
a document as outside its acceptance window, a sender that continues the
delivery MUST deliver the operation as a new document: a new identifier
(VTI-OPS-025), a new time of issue, a new proof by the same issuer, the
original's thread, and every other member unchanged, including the idempotency
key (VTI-OPS-064). The sender:

1. MUST NOT re-send the original under a new time of issue, or send any altered
   copy of it under the original's identifier;
2. MUST NOT issue a new document for an operation of the third class of
   VTI-OPS-060 unless the original carries an idempotency key;
3. MUST NOT issue a new document once the original's own expiry has passed, or
   once the delivery window of VTI-TRN-042 has closed; and
4. MUST bound the number of new documents one delivery can issue, and MUST mark
   the delivery failed and surface it to the operator when the bound is reached.

**VTI-TRN-047** — A node MUST advertise its acceptance window in its
discovery response, where the discovery definition provides for it, and MUST
NOT advertise a window longer than the one it applies.

**VTI-TRN-048** — Where a sender's delivery window under VTI-TRN-042 can
outlast the recipient's maximum age, the sender SHOULD state an expiry on the
document it sends, no later than the close of that delivery window. A new
document under VTI-TRN-046 carries the original's expiry unchanged, as it does
every other member it does not replace.

*Rationale for VTI-TRN-044.* Collection is evidence that the recipient was
reachable, not that it accepted anything. A copy collected after its window has
closed is refused as expired, and a sender that records it as delivered has
closed the one obligation — VTI-TRN-042's — that would have delivered the
operation. Nothing downstream disagrees, because the refusal is sent to a
sender that has stopped listening. A receipt from the recipient's delivery
layer has the same defect where it acknowledges arrival below the point where
the window is applied. A protocol reply does not: it carries the recipient's
disposition, and an `expired` refusal is a refusal the sender acts on under
VTI-TRN-046, not a delivery. The bound is the latest acceptable instant rather
than the maximum age alone, so that a copy the recipient might still accept is
not recorded as lost; a copy that arrives inside the skew tolerance and is
refused comes back as a refusal and is handled by VTI-TRN-046.

*Rationale for VTI-TRN-045 and VTI-TRN-047.* A recipient's acceptance window is
its own policy, and a sender holding a document for delivery cannot apply
VTI-TRN-044 or VTI-TRN-046 without knowing it. Where the two ends happen to
share a constant, the sender is right by coincidence, and the first recipient
configured differently is one whose deliveries are either recorded as lost
while they are accepted, or recorded as delivered while they are refused. An
advertised window longer than the one applied produces the second, which is
why VTI-TRN-047 forbids it; one shorter than the one applied costs only the
signatures spent on new documents the recipient did not need.

*Rationale for VTI-TRN-048.* A document that states no expiry is acceptable for
the recipient's maximum age, typically minutes, and a delivery that lasts a day
then depends on a chain of new documents under VTI-TRN-046 and on each reaching
the recipient before it goes stale. One that states the delivery's own deadline
is acceptable for as long as the delivery runs, up to the thirty-day horizon of
VTI-OPS-028, so a copy held by a mediator while its recipient is offline is
still acceptable when collected, and new documents are needed only where a
recipient applies a narrower window. Because every new document carries the
same expiry and the same idempotency key, the recipient's record of the key
(VTI-OPS-066) lasts as long as any of them can be accepted. The expiry is the
close of the delivery window and not later: a document stated to stand longer
than its sender will pursue it asks the recipient to remember it for nothing.

*Rationale for VTI-TRN-046.* The obvious repair — re-stamping the time of issue
and re-signing — produces a different document under an identifier the
recipient may already have accepted, which it refuses under VTI-OPS-026 as a
conflicting document rather than absorbing as a repeat. A new identifier is what makes the
document acceptable, and the idempotency key is what keeps the new document one
operation with the old: a recipient performs a keyed operation at most once per
key (VTI-OPS-061), so however many of the documents reach it, the operation is
performed once. That is also why item 2 refuses a new document for an unkeyed
operation of the third class: for such an operation, delivering it again is
performing it again. The replay exposure is unchanged. The recipient's window
and its record of accepted identifiers stay as they were, and the new document
is one only the issuer could have signed. A copy already held by an
intermediary cannot be recalled; its recipient refuses one stale copy, and a
new document follows under VTI-TRN-044. The bound of item 4 matters where
signing is expensive or is itself an audited act, and it is what stops a
recipient that refuses every document from costing the sender a signature per
window for as long as the delivery window lasts.

*Rationale for VTI-TRN-040.* Store-and-forward transports are at-least-once
buses. Acceptance by a mediator means durably queued, which is a genuine
property and not the one the application needs: the mediator can still lose the
message, and the recipient may never collect it. The three classes are kept
distinct rather than collapsed because they close different windows, and a
sender that records only "delivered" cannot later tell which window its claim
rests on.

*Rationale for VTI-TRN-042.* A dead mediator is not a dead peer. Re-resolving
before failing is what distinguishes the two, and doing it in that order is what
prevents a transport outage from being recorded as a peer that will not answer.

The exception for an unconfirmable delivery exists because escalation is a
response to silence, and some paths can only ever be silent. A message relayed
to a recipient on another mediator, under an operation with no reply, to a
recipient that does not send receipts, has no evidence path at all: no window
will produce evidence for it, and escalating sends the recipient a second copy
over another transport for a message it may have had for an hour. Recording
such a delivery as failed is the same error as recording it as delivered, in the
other direction. The exception does not reach a recipient known to send
receipts, because for that recipient the path exists and its silence means
something.

*Rationale for VTI-TRN-060 – VTI-TRN-064.* A mediator can answer only for
messages it still holds, which makes collection evidence exact between parties
that share a mediator and unavailable between parties that do not. The receipt
is the class that does not depend on any mediator. It is requested per message
rather than sent for everything because a receipt tells the sender when the
recipient came online: sent unasked, it would hand that signal to any party
able to reach the recipient, and sent to anyone who asks, it would do the same
for any party willing to ask. A receiver therefore receipts only for parties it
already stands in a relationship with, and a stranger's delivery is evidenced
by a reply, or by nothing. A receipt is accepted only from the party the
message was addressed to, so a delivery id is not a credential, and a receipt is
never answered, so a lost receipt costs one redelivery and nothing recurses.
VTI-TRN-063 exists because the receipt was deployed before it was specified:
senders already settle on the earlier form, and a receiver that switched
outright would leave them without evidence.

### Waking a recipient

A recipient that cannot hold a connection — a phone the operating system has
suspended — collects its messages when it is next opened. A push gateway can
wake it sooner, but only for a trigger its controller allowed, and a sender with
no standing at the recipient's device, such as a node asking a named approver
to decide on a held operation, is rightly not such a trigger. The recipient's
own mediator is: it holds the recipient's queue and knows whether it is
connected. These requirements let such a sender ask that mediator to ring,
through `https://trusttasks.org/spec/messaging/wake/request/0.1`, which a
recipient enables by giving its mediator its wake handle
(`https://trusttasks.org/spec/messaging/wake/set/0.1`).

**VTI-TRN-070** — A node that wakes a peer for which it holds no wake binding of
its own MUST do so only through the peer's own mediator, by a wake request
naming the messages it has queued for that peer by the identifiers that mediator
stores them under. It MUST NOT seek, hold or use the peer's wake handle for the
purpose.

**VTI-TRN-071** — A wake request, and the wake it causes, MUST be contentless:
they MUST NOT carry the operation's type, a reason, the relying party or anything
derived from the queued message (VTI-TRN-025, VTI-TRN-028). A requester MAY state
one bit of urgency, and MUST NOT choose it by operation type beyond that bit.

**VTI-TRN-072** — A node MUST NOT re-ring a pending request. It MUST send at most
one wake request for a queued message, and MUST NOT send another while the
operation it carries is pending — including when it polls for that operation's
outcome or re-sends its status. A mediator MUST ring for a message at most once,
however many requests name it.

**VTI-TRN-073** — Holding a wake handle MUST NOT be treated as authority to wake.
A gateway rings only for a trigger its controller placed on the handle's
allowlist; a mediator rings only for a requester that has mail queued for the
recipient, fresh and undelivered, that the recipient has not blocked, while the
recipient is not connected, and within per-requester and per-recipient limits.
A wake confers no authority on anyone, and is no evidence of delivery.

**VTI-TRN-074** — A mediator MUST answer every wake request it processes in the
same way, whatever it did, and a requester MUST NOT infer anything from the
answer, its absence or its timing. A requester MUST send a wake request without
waiting on it, and MUST treat a mediator that refuses the operation as one that
does not wake: the recipient then collects on its next connection, and that MUST
NOT be reported as an error.

*Rationale for VTI-TRN-070 – VTI-TRN-074.* A wake channel is the most
sensitive thing a device gives away short of its keys: whoever can ring it can
make a person look at their phone. Handing the handle to every party that might
need to reach the device — every agent that names it as an approver — would make
it as widely held as the device's identifier. Routing the request through the
recipient's own mediator keeps the handle with one party the recipient chose,
and the rules a mediator applies tie each ring to mail actually waiting from the
party asking. The answer is constant because any other answer tells a stranger
holding a DID whether it is registered, wakeable or online. A pending request is
not re-rung because the person it is for has either seen it or is not going to,
and a second ring for the same request is pressure, not delivery.

### Bounded waits and honest health

**VTI-TRN-050** — Every network operation MUST be bounded by a timeout.

**VTI-TRN-051** — A failure to establish a transport MUST fail closed.

**VTI-TRN-052** — A node's determination of its own reachability MUST be
re-falsifiable. A node MUST NOT latch a reachability determination made at
start-up.

**VTI-TRN-053** — A health signal MUST reflect the node's current ability to
send, and MUST NOT report the last known good state.

*Rationale for VTI-TRN-052 and VTI-TRN-053.* A connection state decided once at
boot is a claim about a moment that has passed, and a health endpoint built on
it reports success for as long as the process survives. The failure mode is
specific and expensive: the operator's dashboard is green, the messages are not
arriving, and the signal designed to detect exactly that is the reason nobody
is looking.
