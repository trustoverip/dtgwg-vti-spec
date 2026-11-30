## Events Hosted by a Person

This section is normative.

### In plain terms

A member wants six friends round for dinner on Friday, or a study group to meet
on Thursdays. No community is involved: the people are the member's own
contacts, and the event is the member's own.

The member's agent holds the event, as one of the member's own identifiers —
the persona the member uses with those friends. It tells each friend the member
invites that there is an event they may come to, and nothing else. A friend's
own agent answers by registering, signed, to the member's agent; the member's
agent keeps the guest list, releases the address only to those coming, and
answers each registration with a signed reply the friend keeps.

The member's agent takes registrations only from the people the member
invited. Anyone else gets nothing, and the work it does for a stranger is
bounded as any node's is.

### What this chapter defines

This chapter specifies **events hosted by a person**: events a VTA holds for its
principal, outside any community, the invitations it sends, the registrations it
accepts from invitees, and what it shows to whom.

A VTA is not required to host events. A VTA that does MUST satisfy the
requirements of this chapter. Where this chapter refers to a requirement of the
Community Events chapter (VTI-EVT-*), the requirement applies to the VTA as it
applies there to a community, with the event's **host** — the persona identifier
the event is held under — in place of the community, and the principal in place
of the community's hosts.

The chapter adds no authority model. A party managing the principal's events does
so with the standing it has in the trust context the event belongs to
(VTI-CTX-*). An invitee's standing extends to that one event and nothing else,
and confers nothing at the VTA.

### Holding an event

**VTI-PEV-001** — A VTA MUST hold each event in the trust context of the persona
identifier it is held under (the **host**), and MUST NOT disclose an event, its
invitations or its registrations held in one context to a party without
authority in that context (VTI-CAL-001).

**VTI-PEV-002** — An event's time, kind, roster setting, registration settings,
access details and lifecycle MUST follow VTI-EVT-004 – 006, VTI-EVT-031 – 038,
VTI-EVT-050 – 054 and VTI-EVT-060 – 063, read as this chapter's opening says. The
roster setting MUST be `visible` or `hidden`; a VTA MUST NOT offer `anonymous`.

**VTI-PEV-003** — Only a party with authority in the host's context MUST be able
to create, change, publish, cancel or delete an event, invite to it, or decide its
registrations. An invitee MUST NOT be able to do any of these.

*Rationale for VTI-PEV-002.* Anonymous registration rests on a class credential a
community issues to many members (VTI-EVT-212); a person's event has no class, and
an "anonymous" guest list of six friends hides nothing.

### Invitations

**VTI-PEV-010** — A VTA MUST invite only a party the principal names, and only
one that is a **contact** of the host in its trust context: a party with which the
principal holds a verifiable relationship credential under the host, or one the
principal has recorded as a contact in that context.

**VTI-PEV-011** — A VTA MUST invite by an `event` notification (VTI-NTF-064 –
067, VTI-NTF-068) addressed to the invitee's identifier, naming the host as the
thing's holder and the invitee's opening operation (`vta/events/invitee/show`),
signed as the host. It MUST record the invitation before sending it.

**VTI-PEV-012** — A VTA MUST issue a new revision of an invitation's notification
on every change of the event's `sequence`, and MUST withdraw it when the event is
cancelled, when the principal revokes the invitation, or when the invitee ceases
to be a contact of the host.

**VTI-PEV-013** — A VTA MUST NOT invite a party on its own account: every
invitation MUST be one a party with authority in the host's context made.

*Rationale for VTI-PEV-010.* An invitation tells its recipient that the host
holds an event and that the recipient may come. Sending one to a party the
principal never met would disclose the host to a stranger and make the
principal's agent a source of unsolicited messages.

### Registration by invitees

**VTI-PEV-020** — A VTA MUST accept an invitee operation (`vta/events/invitee/*`)
only as a signed Trust Task addressed to the host, whose proven signer is the
identifier an invitation in force names, for the event the invitation names. It
MUST answer every other sender, and every event the sender was not invited to,
as if the event did not exist.

**VTI-PEV-021** — A VTA MUST charge every invitee operation to the budget it keeps
for senders without standing (VTI-TRN-029), whatever the invitee's relationship
with the principal, and MUST NOT charge it to a budget kept for clients of the
principal.

**VTI-PEV-022** — A VTA MUST answer a registration, a change of one and a
withdrawal with a signed reply naming the event, the registration's status and
the roster setting it was made under (VTI-EVT-092). The invitee's agent keeps it
as a receipt (VTI-CAL-030).

**VTI-PEV-023** — A VTA MUST let an invitee withdraw at any time (VTI-EVT-037),
and MUST keep an invitee's registration when the invitation is revoked, marking it
removed only where the principal removes it.

**VTI-PEV-024** — A VTA MUST release the event's access details only to an
invitee whose registration is going, from the time the access details state
(VTI-EVT-060), and the roster only as the roster setting allows (VTI-EVT-053).
Under `visible`, in place of an entry identifier, a VTA MUST show each other
`going` or `maybe` registration by the display name its registrant gave when
registering, or by none, and MUST NOT show any registrant's identifier.

*Rationale for VTI-PEV-024.* An invitee's identifier is often pairwise — one the
invitee uses with the host alone. Showing it to the other guests would link the
invitee across relationships the invitee kept apart.

### The invitee's calendar

**VTI-PEV-030** — An invitee's VTA that keeps a calendar MUST read a host's events
for its principal only with `vta/events/invitee/mine/list`, signed as the
identifier the invitation names, and only from a host whose invitation or receipt
it holds and only where its principal turned reading on for that context
(VTI-CAL-010, VTI-CAL-011). It MUST show such events in the tiers VTI-CAL-020
states, a held invitation never opened by the agent itself (VTI-CAL-021).

**VTI-PEV-031** — A VTA serving `vta/events/invitee/mine/list` MUST answer only
the registrations of the signer, for the host addressed, with the event summary
VTI-EVT-092 states, including any suggested reminders (VTI-CAL-041).

*Rationale.* Reading by the invitee's identifier, from a host whose invitation the
agent already holds, is the path communities use (VTI-CAL-011), so one rule covers
both and nothing is learnt by the host that the registration did not already say.
A receipt alone would freeze the event as it was when the invitee registered; a
moved dinner must reach the invitee's calendar.

### Answering an invitation

**VTI-PEV-032** — A VTA that holds `event` notifications inviting its principal to
events hosted by a person (VTI-PEV-011) MUST let a party with authority in the
context of the invited identifier list them: each with its host, its event, the
invited identifier, its revision, whether it is in force, withdrawn or lapsed,
and the status of any registration the VTA holds a receipt for. It MUST NOT
answer them to a party without authority in that context (VTI-CAL-001).

**VTI-PEV-033** — A VTA MUST open a held invitation (`vta/events/invitee/show`),
register its principal for the event, change that registration, or withdraw it
(`vta/events/invitee/register`, `invitee/withdraw`) only at the request of a party
with authority in the context of the invited identifier (VTI-CAL-021,
VTI-PEV-042), and only for an invitation in force or an event it holds a receipt
for.

**VTI-PEV-034** — A VTA MUST send each such operation as the invited identifier
(VTI-TRN-023, VTI-TRN-024), addressed to the host the invitation names, and MUST
NOT send it as its own durable identity or as any other identifier it holds. It
MUST give a resent request the same document identifier as the first, so that a
host that already took it answers it as already done.

**VTI-PEV-035** — A VTA MUST keep the host's signed reply to a registration, a
change or a withdrawal as a receipt (VTI-PEV-022, VTI-CAL-030), and MUST report a
host's refusal to the party that asked, with the host's error code, without
retrying it on its own account.

**VTI-PEV-036** — A VTA MUST audit each such request by the invitation and
event it names and MUST NOT audit an answer, a display name or access details
(VTI-PEV-043).

**VTI-PEV-037** — When a VTA answers its principal's request to register, change
or withdraw, it MUST answer the event as the invitee's view the host shows
(`vta/events/invitee/show`), read from the host for that request, with the
registration and the host's signed reply laid over it. It MUST NOT answer the
event from the host's reply alone, which states only a receipt's summary of it
(VTI-PEV-022), and MUST NOT read the view without the request that asked for it.

*Rationale for VTI-PEV-033.* An invitation tells the principal that a person holds
an event they may come to; opening it tells the host the principal looked, and
registering commits them. Both are the principal's to decide, as they are for a
community's events, and an assistant acting for the principal does so with the
standing it holds in the context, never on the agent's own account.

*Rationale for VTI-PEV-034.* The host accepts an invitee operation only from the
identifier its invitation names (VTI-PEV-020). An invitee's identifier is often
one it uses with the host alone; answering from any other identifier would be
refused, and would link the invitee's identifiers if it were not.

*Rationale for VTI-PEV-037.* A host's reply to a registration is a receipt: it
binds what was agreed — the event, its sequence, the registration — and is kept
as proof (VTI-PEV-035), so it states a summary of the event rather than the
invitee's whole view of it. The principal asked about an event and expects to
see it as an invitee does, its time and place included, so the VTA reads that
view from the host with the same request; it reads it only then, because reading
it tells the host the principal looked (VTI-PEV-033).

### Finding a time

A principal may ask the people they would meet when they are free before holding
an event: the host's VTA proposes candidate times, and each invitee's agent — or
the invitee — answers each one `yes`, `ifNeedBe` or `no`. It is a community's
scheduling poll (VTI-EVT-270 – 276) held by a person, across whatever communities
the parties share or none. Its answers are about the invitees' calendars, so the
rules that keep a community's poll from becoming a view of a member's calendar
(VTI-CAL-062 – 066) hold here too.

**VTI-PEV-050** — A VTA MUST hold each request to find a time in the trust context
of the persona that holds it (the host, VTI-PEV-001), with between 2 and 30
candidate times, each a start in an IANA time zone and a duration, the invitees,
and a voters setting — `visible`, `hostsOnly` or `hidden` — fixed when the request
is made. Only a party with authority in the host's context MUST be able to make,
read, close or delete one (VTI-PEV-003).

**VTI-PEV-051** — A VTA MUST invite to a request only parties the principal names,
and only as VTI-PEV-010 allows an invitation to an event; it MUST tell each by a
`findTime` notification (VTI-NTF-078) issued as the host (VTI-NTF-021), with the
proof VTI-NTF-006 states for a persona, sent as the host (VTI-TRN-023,
VTI-TRN-024). It MUST withdraw that notification when the request closes or the
invitee is removed from it.

**VTI-PEV-052** — A VTA MUST accept a find-time operation
(`vta/findtime/invitee/*`) only as a signed Trust Task addressed to the host, whose
proven signer is an invitee the request names, for the request it names; it MUST
answer every other sender, and every request the sender is not invited to, as if
the request did not exist, and MUST charge every such operation to the budget for
senders without standing (VTI-PEV-021).

**VTI-PEV-053** — A VTA MUST show an invitee the request's title, candidate times
and voters setting, and the other invitees' answers only as the voters setting
allows: under `visible`, each other invitee by the display name they answered
with, or by none, never by an identifier (VTI-PEV-024); under `hostsOnly` and
`hidden`, none. It MUST show an invitee their own answers and whether they were
given by the invitee or by the invitee's agent.

**VTI-PEV-054** — An answer MAY state that the invitee's agent gave it. A VTA MUST
keep who gave each invitee's answers, MUST tell it to that invitee alone, and MUST
count both alike. Once an invitee has answered a request themselves, a VTA MUST
refuse an answer stated as their agent's for that request, and an agent's answer
MUST replace only answers the agent gave (VTI-EVT-276).

**VTI-PEV-055** — A VTA MUST show the host every invitee's answers under `visible`
and `hostsOnly`, and under `hidden` only the count of each answer for each
candidate time; it MUST NOT show the host who gave an answer, agent or invitee.

**VTI-PEV-056** — Closing a request MAY name the candidate time chosen, in which
case the VTA MUST make a draft event of that time held by the host (VTI-PEV-001),
which the host then publishes and invites to as any other (VTI-PEV-010 –
VTI-PEV-013); closing MUST NOT invite anyone by itself. A closed request MUST take
no answer.

**VTI-PEV-057** — A VTA MUST delete a request's answers a period after it closes
that the principal sets, by default 30 days, keeping only the count of each answer
for each candidate time, and MUST audit a request's creation, each invitation and
its withdrawal, and its closing by reference, never a title, a candidate time or an
answer (VTI-PEV-043).

### Answering a request to find a time

**VTI-PEV-060** — A VTA MAY answer a request to find a time (VTI-PEV-050) for its
principal only where the principal has chosen to let it for that host — the
identifier that sent the `findTime` notification — in the trust context of the
invited identifier, and MUST stop when the principal withdraws the choice. Where
the principal has not chosen, the VTA MUST NOT answer, and MUST hold the request
for the principal (VTI-PEV-063). Withdrawing the choice MUST leave the answers
already given as they stand.

**VTI-PEV-061** — A VTA MUST learn of a request only from a `findTime`
notification (VTI-NTF-078) addressed to an identifier it holds for its principal,
and MUST read the request only with `vta/findtime/invitee/show`, signed as that
identifier and addressed to the host (VTI-TRN-023, VTI-TRN-024). It MUST NOT ask a
host for requests in any other way.

**VTI-PEV-062** — A VTA MUST compute each candidate time's answer as VTI-CAL-064
states, from the entries it holds for the principal in the context of the invited
identifier and in any other context the principal's choice names, and MUST send
one answer per candidate time and nothing else (VTI-CAL-066), stated as its own,
signed as the invited identifier. It MAY send them again when the principal's
calendar changes, while the request is open and the choice stands, and MUST stop
once the principal has answered the request themselves or the request has closed.

**VTI-PEV-063** — A VTA MUST let a party with authority in the context of an
invited identifier list the requests held for it, read one, and answer it
(`vta/findtime/invited/*`), sending the principal's answers as the invited
identifier, stated as the principal's, with the same document identifier on a
resend (VTI-PEV-034). It MUST NOT read a request from the host, or answer one, on
its own account except as VTI-PEV-060 allows.

*Rationale for VTI-PEV-050 – VTI-PEV-057.* A request to find a time is a scheduling
poll a person holds, so it takes the poll's rules: the voters setting is fixed when
made because the invitees answer on the strength of it, and the host decides what
happens after, by making an event as any other. Its invitees are the host's own
contacts, as an event's are, and every operation from them is charged to the
budget for senders without standing because nothing they hold at the VTA confers
anything there.

*Rationale for VTI-PEV-060 – VTI-PEV-063.* An answer computed from a calendar
tells the asker that the principal is busy or free at those times. The choice is
per host, and off until made, because a person asking is a narrower and more
personal audience than a community, and the principal decides whom their agent
answers for them. Only one word per time leaves the VTA, as for a community's poll
(VTI-CAL-066): the host learns whether a time suits, never why.

### What a VTA never does

**VTI-PEV-040** — A VTA MUST NOT open an event to, answer an invitee operation
from, or disclose an event to a party no invitation in force names.

**VTI-PEV-041** — A VTA MUST NOT disclose who was invited, beyond what the roster
setting shows registrants, and MUST NOT disclose any registrant's answers to
anyone but the principal.

**VTI-PEV-042** — A VTA MUST NOT register its principal for another's event, send
an invitation, or act on a held invitation on its own account.

**VTI-PEV-043** — A VTA MUST audit the creation, publication, cancellation and
deletion of an event, each invitation and its revocation, and each decision, by
reference, and MUST NOT audit a title, an answer or access details.

### Operations

*This section is informative.* The catalogue tasks that carry this chapter are
the `vta/events/*` family:

| Task | Sent by | Requirements |
|---|---|---|
| `vta/events/create`, `update`, `publish`, `cancel`, `delete` | the principal's client | VTI-PEV-001 – 003 |
| `vta/events/list`, `show` | the principal's client | VTI-PEV-001 |
| `vta/events/invitations/send`, `invitations/revoke` | the principal's client | VTI-PEV-010 – 013 |
| `vta/events/registrations/list`, `registrations/decide` | the principal's client | VTI-PEV-003, 024 |
| `vta/events/invitee/show`, `invitee/register`, `invitee/withdraw`, `invitee/access/show` | an invitee | VTI-PEV-020 – 024 |
| `vta/events/invitee/mine/list` | an invitee's VTA | VTI-PEV-030, 031 |
| `vta/events/invited/list`, `invited/show`, `invited/respond` | the invitee's client, to the invitee's own VTA | VTI-PEV-032 – 037 |
| `vta/findtime/create`, `show`, `list`, `close`, `delete` | the principal's client | VTI-PEV-050, 051, 055 – 057 |
| `vta/findtime/invitee/show`, `invitee/answer` | an invitee, or an invitee's VTA, to the host | VTI-PEV-052 – 054, 061, 062 |
| `vta/findtime/invited/list`, `invited/show`, `invited/answer` | the invitee's client, to the invitee's own VTA | VTI-PEV-063 |
| `vta/findtime/settings/set`, `settings/show` | the invitee's client, to the invitee's own VTA | VTI-PEV-060 |
