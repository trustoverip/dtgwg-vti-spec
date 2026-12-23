## Community Resources

This section is normative.

### In plain terms

A makerspace has a workshop that seats twenty, a projector and a van. Members
book them as they book a member's time: the workshop is free on weekday evenings
in the space's own time zone, a booking needs a day's notice, and the van needs
a manager's yes. A member running a soldering class books the workshop for the
class's evening, and the workshop is then taken for that evening and the half
hour after it, so nobody else books it. The class cannot be published for thirty
people, because the workshop seats twenty.

Anyone who may book the workshop sees when it is free and when it is booked —
never who booked it or for what. The space's managers see who booked it, and for
which event, and can see that event only if they could see it anyway. When the
class moves to another evening, the workshop moves with it, or the move is
refused because the workshop is taken that evening. When the class is cancelled,
the workshop is free again.

### What this chapter defines

This chapter specifies how a community lets its members book the things it
owns: rooms, equipment, vehicles. A **resource** is a booking page whose host
is the community rather than a member (Community Booking Pages, VTI-BKG-*). It
offers time by the same availability, tiers and slot rules as a member's page,
and every requirement of that chapter about availability, tiers, limits and
conflicts holds for a resource except where this chapter says otherwise. A
booking of a resource is either **for an event** the community holds
(Community Events, VTI-EVT-*), taking the event's time, or **standalone**,
taking a time the booker chooses.

A VTC is not required to offer resources. A VTC that offers them MUST offer
events and MUST satisfy the requirements of this chapter.

### Resources

**VTI-RES-001** — A resource MUST be held by the community and MUST have an
identifier unique within it and never reused. It MUST state a name, a kind
(`room`, `equipment`, `vehicle` or `other`), its availability, and the tiers that
may book it, and MAY state a capacity, a description, buffers, a minimum
notice, a horizon, and the shortest and longest booking it takes.

**VTI-RES-002** — A VTC MUST let only a holder of the capability
`vtc.resources.manage` create a resource, and only a holder of it unqualified or
qualified by that resource (`resource:<id>`) change or retire one (Appendix C.3).
A resource's **managers** are the holders of that capability over it.

**VTI-RES-003** — Retiring a resource MUST stop it from being offered or booked,
and MUST release every booking of it that has not started (VTI-RES-041). A
retired resource MUST be kept, with its bookings, until the retention period
of VTI-RES-061 ends, and MUST NOT be offered again.

**VTI-RES-004** — A change of a resource MUST NOT move, decline or cancel a
booking already made: a booking made under the resource's earlier availability
or tiers stands. A VTC MUST refuse to lower a room's capacity below the capacity
of an event a booking of it holds, with `capacityBelowBooked`.

### Availability and tiers

**VTI-RES-010** — A resource's availability MUST be stated, and applied, as a
booking page's is (VTI-BKG-020 – 022): weekly windows of local time in the
resource's time zone with dated exceptions, buffers before and after each
booking, a minimum notice and a horizon. A slot MUST be offered only where it
fits wholly inside the availability and clear of the buffers around every other
booking of the resource that is `pending` or `confirmed`.

**VTI-RES-011** — A resource MUST state which tiers may book it — `members`,
`known`, `guests` — and, for each, the windows it is offered, its minimum
notice, whether its bookings need a manager's approval, and its limit, as a
booking page's meeting type states them (VTI-BKG-030). A resource that states
none admits the `members` tier alone. A VTC MUST place a booker in a tier only as
it proves (VTI-BKG-031), and MUST charge every operation a guest sends to the
bounds for senders without standing (VTI-BKG-032, VTI-TRN-029).

**VTI-RES-012** — A resource MUST state whether it may be booked for events,
standalone, or both, and the shortest and longest booking it takes. A booking
for an event MUST take the event's whole span — or, for a series, one
occurrence's (VTI-EVT-191) — and MUST be refused where that span is shorter or
longer than the resource takes.

**VTI-RES-013** — A resource that offers the `guests` tier MUST have a guest
link: a Trigger Link (VTI-LNK-*) whose code carries at least 256 bits of
entropy, issued when the resource first offers `guests` and answered only to the
resource's managers. A guest MUST be placed in the `guests` tier of a resource
only by presenting the code of that resource's current link, and a VTC MUST NOT
answer the link, or show that one exists, to any party but a manager.

**VTI-RES-014** — A manager MUST be able to rotate a resource's guest link: a new
link is issued and the old one revoked in the same change. A VTC MUST revoke the
link when the resource stops offering `guests` or is retired. A VTC MUST answer
a request carrying a code that is not the current link's, and any request about
a resource from a party none of its tiers admits and who manages none of it,
alike with a request naming a resource that does not exist, as VTI-EVT-023
answers for events, so that the answer reveals neither the resource nor that
the code was once valid. Revoking a link MUST NOT cancel a booking made with
it.

*Rationale for VTI-RES-013.* The `guests` tier admits parties the community does
not otherwise know, so the only proof a guest can offer is that a manager handed
them the link. A link is a bearer secret and travels further than intended;
rotation is the remedy, and leaving earlier bookings standing keeps a rotation
from becoming a way to cancel someone's booking quietly.

*Rationale for VTI-RES-011.* A resource is shared, and the tiers are how a
community keeps its van for members while letting a partner's members book the
hall. A booker asserting a tier would book around that promise.

### Bookings

**VTI-RES-020** — A booking for an event MUST be made only by a host of the
event (VTI-EVT-070) whom a tier of the resource admits (VTI-RES-011), and only
for an event that is not cancelled and has not ended; that tier is the booker's
tier, and its windows, minimum notice, approval and limit MUST apply to the
booking as to a standalone one. A standalone booking MUST be made only by a
booker the resource's tiers admit. A VTC MUST refuse a booking of a resource by
any other party.

**VTI-RES-021** — A VTC MUST book a slot only if it is still free when the
booking is made, under one lock with every other booking of the resource, and
MUST refuse a second booking of the same time with `slotTaken`, offering the
next free slots for a standalone booking. A booking that is `pending` MUST hold
its slot until a manager decides it.

**VTI-RES-022** — Where the booker's tier needs approval, a booking MUST be
`pending` until a manager approves or declines it, and MUST otherwise be
`confirmed` when it is made. A manager MUST NOT approve a booking that a change
since it was made would refuse (VTI-RES-030).

**VTI-RES-023** — A standalone booking by a member MUST be an event held by the
community (VTI-EVT-001): an unlisted event in the community's own calendar, with
a hidden roster (VTI-EVT-050), the booker as its only host and its only party
(the audience scope `parties`), and the resource named as its place, so that it
reaches the member's own calendar and reminders as any event does
(VTI-EVT-040). A standalone booking by a party who is not a member MUST NOT be
an event; the community's signed reply to it is the booker's receipt
(VTI-EVT-092).

**VTI-RES-024** — A booker MUST be able to cancel their own booking while their
tier's minimum notice allows, and any host of an event MUST be able to cancel a
booking for it; a manager MUST be able to cancel any booking at any time.
Cancelling a member's standalone booking MUST cancel its event (VTI-EVT-004). A
booking that has started MUST NOT be cancelled.

### Rooms and capacity

**VTI-RES-030** — Where a resource states a capacity, a VTC MUST NOT let an event
for which it holds a booking of the resource be published, or its capacity be
raised, so that the event's places (VTI-EVT-033) could exceed the resource's
capacity, and MUST refuse with `resourceCapacityExceeded`. An event for which a
room with a capacity is booked MUST itself state a capacity no greater. A VTC
MUST refuse a booking for a published event whose places could exceed the
resource's capacity with `capacityExceeded`.

*Rationale for VTI-RES-030.* A room's capacity is a fact about the room — a fire
limit, a seat count — that no host's enthusiasm changes. Checking it when the
event is published, and when it grows, is the one place the two numbers meet.

### A booking follows its event

**VTI-RES-040** — When an event, or an occurrence of a series, for which a booking
is held moves, a VTC MUST move the booking with it where the resource is free
for the new time, and MUST otherwise refuse the move with `resourceTaken`,
leaving the event and the booking as they were. A series split (VTI-EVT-197)
MUST carry each booking for an occurrence from the split onward to the
continuation, under the same rule.

**VTI-RES-041** — A VTC MUST **release** a booking that has not started — ending
it, freeing its slot, and recording why — when its event is cancelled or
deleted, when its occurrence is cancelled (VTI-EVT-196), and when its resource
is retired (VTI-RES-003). A released booking MUST be shown as released, with the
reason, to the parties VTI-RES-050 lets read it, and a member's standalone
booking that is released MUST have its event cancelled.

*Rationale for VTI-RES-040.* A host who moves a class must not find, on the
evening, that the workshop went with the old date or was quietly given up.
Refusing the move while the room is taken tells the host at the one moment they
can do something about it.

### Disclosure

**VTI-RES-050** — A VTC MUST let a booking be read — who booked it, in which tier,
for which event, with which answers — only by the resource's managers, the
booker, and, for a booking for an event, that event's hosts.

**VTI-RES-051** — To any other party a resource's tiers admit, a VTC MUST show
a resource's time only as free or booked: merged booked intervals and free
slots, never who booked, for what, or why a slot is not offered (VTI-BKG-041).

**VTI-RES-052** — A manager reading a booking for an event MUST be shown the event
only by its identifier, and MUST read the event itself only as the events
chapter lets them (VTI-EVT-020, VTI-EVT-060): a booking for an unlisted event or
one with a hidden roster tells a manager only that the resource is booked for
that event, by whom, and when.

*Rationale for VTI-RES-050.* A room's calendar is a map of who meets whom. Free
and booked is all a member needs to plan; the managers need to know who to ask
about a booking, and nothing about a hidden event beyond that it holds the room.

### Retention, audit and bounds

**VTI-RES-060** — A VTC MUST audit the creation, change and retirement of a
resource, and each booking, decision, cancellation and release, by reference and
with the signer (VTI-EVT-091).

**VTI-RES-061** — A VTC MUST delete a booking that ended, was declined, cancelled
or released no later than the period the community states for registrants'
answers (VTI-EVT-090) after its end, keeping only what its audit records.

**VTI-RES-062** — A VTC MUST apply the bounds of VTI-TRN-029 to every operation of
this chapter, as VTI-EVT-082 does to the events chapter's.

**VTI-RES-063** — A member's own acts under this chapter MUST each be a document
signed as the member, and MAY use a session-bound delegated portal signing key
under VTI-SES-044. Under VTI-SES-045, a VTC MUST NOT accept such a key for
creating, changing or retiring a resource, for booking a resource for an event,
or for deciding a booking.

*Rationale for VTI-RES-063.* Booking a room for an event and deciding another
member's booking are a host's and a manager's acts; as with an event's own
changes, a portal's delegated key reads and books for the member but does not
act with authority over others.

### Operations

*This subsection is informative.* The operations of this chapter are the
`vtc/resources/*` Trust Tasks. The events operations that move, cancel, delete,
split or publish an event carry VTI-RES-030 and VTI-RES-040 – 041 for the
bookings an event holds:

| Operation | Requirements |
|---|---|
| `vtc/resources/create`, `update`, `retire` | VTI-RES-001 – 004, 010 – 014, 041, 060, 063 |
| `vtc/resources/show`, `list` | VTI-RES-001, 011, 013, 014, 051 |
| `vtc/resources/slots/list` | VTI-RES-010 – 012, 051 |
| `vtc/resources/bookings/book` | VTI-RES-011 – 012, 020 – 023, 030 |
| `vtc/resources/bookings/decide` | VTI-RES-022, 030 |
| `vtc/resources/bookings/cancel` | VTI-RES-024, 041 |
| `vtc/resources/bookings/list` | VTI-RES-041, 050, 052 |
| `vtc/events/update`, `publish`, `cancel`, `delete`, `occurrences/update`, `series/split` | VTI-RES-030, 040 – 041 |
