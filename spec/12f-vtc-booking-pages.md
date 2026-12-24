## Community Booking Pages

This section is normative.

### In plain terms

A member who mentors newcomers wants people to book half an hour with her. She
publishes a page in her community: thirty-minute calls on Tuesday and Thursday
afternoons in her own time zone, a day's notice, no more than three a day.
Members of the community book straight in. People from a partner community can
book too, once they show they belong to it, but a call with them waits for her
to accept. Anyone else may ask through a link she hands out, and every such
request waits for her.

The page never says why a slot is not free. Her own agent, which knows her week
across every community she belongs to, tells the community only that she is busy
then — merged into quarter hours, with no title, no place and no community — so
nobody learns where else she spends her time. A booking is an ordinary event the
community holds for the two of them: the call link reaches them when it is
accepted, both of their agents remind them, and each keeps the community's
signed reply.

### What this chapter defines

This chapter specifies how a community lets a member offer **booking pages**:
pages where others book time with that member. It builds on Community Events
(VTI-EVT-*): a booking is an event, and every requirement of that chapter holds
for it except where this chapter says otherwise.

A VTC is not required to offer booking pages. A VTC that offers them MUST offer
events and MUST satisfy the requirements of this chapter.

### Pages

**VTI-BKG-001** — A booking page MUST belong to one active member of the community
that holds it (its **host**), and MUST name at least one meeting type. A VTC MUST
let a member keep a page only in a community they are an active member of, and
MUST let only the host change or delete it.

**VTI-BKG-002** — A VTC MUST let any active member create a page for themselves,
subject to the community's events policy (VTI-EVT-080), which MAY require a group
or a role or refuse pages, and MUST NOT let a member create a page for anyone else.

**VTI-BKG-003** — Deleting a page, or its host leaving the community, MUST cancel
every booking on it that has not yet started, and each booker MUST be told by the
cancellation (VTI-EVT-006, VTI-EVT-092). A booking that has started or ended
stands.

**VTI-BKG-004** — A page MUST be addressable by a link (Trigger Links, VTI-LNK-*)
that a host may hand to parties outside the community. A VTC MUST NOT list a page
to anyone the page's tiers do not admit.

### Meeting types

**VTI-BKG-010** — A meeting type MUST state its length as a whole number of minutes
and MAY state a place, questions a booker answers, and a description. Its place
MUST be treated as an event's access details: released only to the parties of a
booking that is accepted (VTI-EVT-060), never on the page.

**VTI-BKG-011** — A meeting type's questions MUST be answered as an event's are
(VTI-EVT-034), and the answers MUST be read by the host only.

### Availability

**VTI-BKG-020** — A page's availability MUST be stated as weekly windows of local
time in the host's IANA time zone, with dated exceptions that add or remove time,
in the shape of iCalendar availability (RFC 7953): an exception overrides the
weekly windows on its date.

**VTI-BKG-021** — A page MAY state, per meeting type or for the page: buffers before
and after a booking, a minimum notice, a horizon beyond which nothing is offered,
a daily cap, and a limit of bookings per booker in a period. A VTC MUST apply
every one of them when it offers and when it books a slot.

**VTI-BKG-022** — A slot MUST be offered only where it fits wholly inside the
availability, clear of buffers around every booking on the host's pages in the
community whose booker is `going` or `pending` — save a pending booking that
yields to the booker's tier (VTI-BKG-051) — of the host's events in the
community, and of the busy time the host's agent supplied (VTI-BKG-040).

### Tiers

**VTI-BKG-030** — A page MUST state, per meeting type, which of three **tiers** may
book it, and for each tier that may: the windows it is offered, its minimum
notice, whether its bookings need the host's approval, and its limit:

- `members`: active members of the community, optionally narrowed by a rule in
  the language of an event's audience (VTI-EVT-020);
- `known`: parties the community knows without their being members — a member of
  a partner community proving it by credential, as VTI-EVT-130 – VTI-EVT-135
  state for events, or a party with a relationship in force with the community;
- `guests`: any party identified by its own identifier and signing its own
  requests, as VTI-EVT-151 states for guests of an event.

**VTI-BKG-031** — A VTC MUST place a booker in the most trusted tier — `members`,
then `known`, then `guests` — that the booker **proves**: by its membership, by a
presentation verified before the page is looked up (VTI-EVT-133), or by a
relationship the community's records hold. It MUST NOT place a booker in a tier on
the booker's word.

**VTI-BKG-032** — A `guests` tier MUST need the host's approval unless the host
turned approval off for it, and a VTC MUST charge every operation a guest sends to
the bounds for senders without standing (VTI-TRN-029).

*Rationale for VTI-BKG-031.* A tier is a promise the host made about who gets
which hours. A booker asserting a tier would let anyone book the hours a host
kept for members.

### Busy time without disclosure

**VTI-BKG-040** — A host's agent MAY supply the host's busy time to a page, at the
host's standing choice (VTI-CAL-060), with `vtc/booking/busy/put`. Each supply
MUST replace the last; the intervals MUST be merged, widened to whole quarter
hours, extend at most ninety days ahead and state nothing else (VTI-CAL-061). A
VTC MUST accept a supply only from a host of the page — its owner, or an accepted
host of a team page (VTI-BKG-061) — signed as that host's membership identifier,
and MUST discard what a host supplied when they withdraw it, leave the page, or the
page is deleted.

**VTI-BKG-041** — A VTC MUST NOT tell a booker, a host's other pages or any other
party why a slot is not offered, and MUST NOT disclose supplied busy time except
as the absence of slots.

*Rationale.* The community learns only that the host is busy at a time; the
booker learns only which slots are free. Neither learns where else the host spends
the time, which is the member's to keep.

### Bookings

**VTI-BKG-050** — A booking MUST be an event held by the community (VTI-EVT-001): an
unlisted meeting, with a hidden roster (VTI-EVT-050), an audience of the booking's
hosts and the booker only, the booking's hosts as its hosts (VTI-BKG-067), and the booker registered as `going` — or
`pending` where the tier needs approval. Every requirement of Community Events
holds for it: access details, receipts (VTI-EVT-092), the member's calendar,
reminders fired by each party's agent (VTI-EVT-040), changes and cancellation.
A VTC MUST answer the booking's audience as the scope `parties`, which admits the
event's parties alone, and MUST NOT answer it as open to every member.

*Rationale for VTI-BKG-050.* A reader of an event alone must be able to tell who
it is for. An audience of `members` on an event only two people may see would be
untrue, so the audience names its parties, as the events family does from
`vtc/events/show` and `vtc/events/list` 0.5 on; no creating or updating request can
name it, because only a booking makes such an event.

**VTI-BKG-051** — A VTC MUST book a slot only if it is still offered to the
booker's tier when the booking is made, deciding so under one lock with every
other booking of each host it would book (VTI-RES-021), and MUST refuse a second
booking of the same slot with `slotTaken`, offering the next free slots. A VTC
MUST NOT hold a slot while a booker answers questions. A booking that is
`pending` MUST hold its slot until a host decides it, except that a pending
booking in the `guests` tier MUST NOT hold a slot against a booker in the
`members` tier: where such a booker books the slot, a VTC MUST decline the
guest's pending booking, telling the guest only that the slot is no longer
available (VTI-BKG-041). A VTC MUST bound, at limits it states, the pending
bookings one booker holds on a page and the pending bookings in the `guests`
tier a page holds, and MUST refuse a booking that would exceed either with
`pendingLimitReached`.

**VTI-BKG-052** — A booker MUST be able to reschedule their own booking to another
slot offered to their tier, and to cancel it, while the tier's minimum notice
allows; a host MUST be able to cancel any booking on their page at any time. A
reschedule MUST be answered with a new receipt and MUST raise the booking event's
`sequence`.

**VTI-BKG-053** — A VTC MUST refuse a booking of a page by a party who hosts
it.

### Team pages

**VTI-BKG-060** — A page MAY be a team page: its owner, the member who created it,
names up to seven other active members to host it with them, and a mode fixed
when the page is created. A `roundRobin` page books one of its hosts; a
`collective` page books all of them at once. A page created without a team MUST
NOT gain one, and a team page's mode MUST NOT change. Only the owner MAY change
the page, invite hosts or remove them, and only the owner MAY delete it.

**VTI-BKG-061** — A member MUST become a host of a team page only by their own
request, signed as their membership identifier (`vtc/booking/pages/hosts/accept`).
Until they accept, a VTC MUST NOT offer a slot for them, book them, accept busy
time from their agent for the page or show them to a booker. A host or an invitee
MAY leave at any time (`vtc/booking/pages/hosts/leave`); the owner MUST NOT, and
deletes the page instead. A host who ceases to be an active member leaves.

**VTI-BKG-062** — A VTC MUST hold each accepted host of a team page free for a slot
only as VTI-BKG-021 – 022 state for that host alone: clear of the buffers around
bookings on every page they host, of their events, and of the busy time their own
agent supplied. It MUST offer a `roundRobin` page's slot where at least one
accepted host is free, and a `collective` page's slot only where every accepted
host is free.

**VTI-BKG-063** — On a `roundRobin` page, a VTC MUST choose the booking's host
itself, among the accepted hosts free for the slot when the booking is made: the
one with the fewest bookings on the page that have not started, and of those the
one who accepted first, the owner before every other host. It MUST NOT let the
booker choose or learn in advance which host it will book. A reschedule MUST keep
the booking's host where they are free for the new slot, and otherwise choose
again.

**VTI-BKG-064** — On a `collective` page, a booking MUST name every accepted host
as a host of its event. A booker MAY be shown a collective page's accepted hosts;
a VTC MUST NOT show a booker an invitee.

**VTI-BKG-065** — Each host's agent MUST supply only that host's busy time
(VTI-BKG-040), and a VTC MUST apply a supply to that host alone, leaving every
other host's busy time as it was.

**VTI-BKG-066** — When a host leaves a team page or is removed from it, a VTC MUST
discard the busy time their agent supplied for it and, for each booking with them
that has not started, move a `roundRobin` booking to another accepted host free
for its slot, keeping its event and raising its `sequence`, or cancel it where no
host is free; and remove them from a `collective` booking's hosts, raising its
`sequence`.

**VTI-BKG-067** — A booking's hosts are the hosts it books; the owner of a team page
hosts every booking on it. Every host of a booking MAY read and cancel it as
VTI-BKG-052 lets a host; a VTC MUST NOT let any other of a team page's hosts
read or cancel it.

**VTI-BKG-068** — A VTC MUST notify each member it stores as invited to host a
team page — when the page is created naming them, or when its owner invites
them — with a notification of the kind `bookingHost` (VTI-NTF-069), addressed to
the identifier the member holds their membership under, and MUST NOT tell the
member of the invitation in any other way, nor book or read anything of theirs to
do so. It MUST withdraw the notification when the owner removes the invitation,
when the page is deleted, and when the member ceases to be an active member
before accepting, and MUST NOT withdraw it when the member accepts or leaves.

**VTI-BKG-069** — A member's agent MUST show a team page it holds a `bookingHost`
notification for only as notified — its community and the page's identifier —
until the member opens it, MUST open it only by reading the page from the
community (VTI-NTF-053), and MUST accept the invitation only at the member's
choice, by the member's own signed request (VTI-BKG-061).

*Rationale for VTI-BKG-061.* Naming a member as a host would otherwise let one
member fill another's calendar and read another's busy time. The member's own
acceptance is the only thing that makes them bookable, and nothing about them is
offered or shown until then.

*Rationale for VTI-BKG-063.* A booker who could pick the host on a round-robin
page would be booking that host's page under another name, around the tiers and
limits the host set; choosing fewest-bookings-first spreads the load the way a
team asked for, and does so the same way at every community.

*Rationale for VTI-BKG-068.* An invitation the member never hears of is one they
can find only by listing every page they might host, and one they hear of from
anything but the community's own notification is one an owner or a booker could
forge or read. The notification goes to the member alone and says nothing of the
page; the page says what it is when the member reads it.

### Operations

*This subsection is informative.* The operations of this chapter are the
`vtc/booking/*` Trust Tasks:

| Operation | Requirements |
|---|---|
| `vtc/booking/pages/create`, `update`, `delete` | VTI-BKG-001 – 004, 010 – 011, 020 – 021, 030 – 032, 060 – 061, 066, 068 |
| `vtc/booking/pages/hosts/accept`, `leave` | VTI-BKG-061, 066 |
| `vtc/booking/pages/show`, `list` | VTI-BKG-004, 030 – 031, 060, 064 |
| `vtc/booking/slots/list` | VTI-BKG-020 – 022, 030 – 031, 041, 062 |
| `vtc/booking/bookings/book`, `reschedule`, `cancel`, `list` | VTI-BKG-050 – 053, 003, 063 – 064, 067 |
| `vtc/booking/busy/put` (each host's agent) | VTI-BKG-040 – 041, 065 |
