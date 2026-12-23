## The Member's Calendar

This section is normative.

### In plain terms

A member belongs to three communities. One runs a workshop on Monday, another a
working-group call on Tuesday, the third its annual meeting on Saturday. Each
community knows what it runs and who is coming to it. None of them knows the
member's week, and none of them should.

The member's own agent knows it. It asks each community, as the member, for the
events the member is going to, and puts them side by side. It reminds the member
itself, at the times the member chose, so no community learns who wanted to be
reminded. It keeps what each community said when the member registered, signed,
so the member still has it after leaving the community, or after the community is
gone. It can hand the member's calendar app a private address to read, because a
calendar app cannot do anything else; that address is a key, so it is made for
one purpose, can be cancelled, and runs out.

Some events the member has only been told about: a community says there is an
event they may come to, and nothing else. The agent shows that as a slot with a
community and a time. It does not go and look, because looking tells the
community the member was interested.

### What this chapter defines

This chapter specifies the **member's calendar**: what a VTA that keeps one for
its principal reads from the communities the principal belongs to, what it keeps,
what it shows to whom, the reminders it fires, the feeds it serves to calendar
applications, the busy times it may share, and the connectors through which it
writes the calendar into, and reads busy time back from, a calendar the principal
holds at a provider.

A VTA is not required to keep a calendar. A VTA that keeps one MUST satisfy the
requirements of this chapter; a VTA that does not is not bound by them. A VTA
keeping a calendar MUST hold notifications (VTI-NTF-050), since the calendar
shows the `event` notifications it holds.

The chapter adds no authority model. A party that reads or changes a calendar
does so with the standing it has in the trust context the calendar entries
belong to (VTI-CTX-*); nothing here grants, widens or removes any authority, and
nothing a community answers about an event is evidence of anything but what the
community said (VTI-EVT-002).

### Scope and standing

**VTI-CAL-001** — A VTA MUST keep calendar entries, settings, reminders, receipts
and feeds per trust context: each belongs to the context the identifier it
concerns belongs to. A VTA MUST NOT disclose an entry, a setting, a receipt or a
feed's content held in one context to a party without authority in that context
(VTI-NTF-051).

**VTI-CAL-002** — A listing across contexts MUST answer only for the contexts the
caller has authority in, and MUST NOT say that other contexts hold anything — not
by a count, an error or an omission marked as such.

*Rationale.* A principal keeps personas apart by keeping them in different trust
contexts. A calendar that joined them for any client would undo that the first
time a client with standing in one context asked what the week holds.

### Reading the member's events

**VTI-CAL-010** — A VTA MUST read a community's events only where its principal
has chosen to, for that trust context, and MUST keep that choice until the
principal changes it. Where the principal has not chosen, the VTA MUST NOT read.

**VTI-CAL-011** — A VTA MUST read a community's events for the principal only
with the community's operation for the caller's own registrations
(`vtc/events/mine/list`), signed as the identifier the principal holds their
membership of that community under, and — for each persona identifier the VTA
made a persona registration for at that community (VTI-EVT-230) — signed as that
persona identifier alone. It MUST NOT sign such a read as any other identifier it
holds, and MUST NOT ask for two identifiers' registrations in one read.

**VTI-CAL-015** — A VTA MUST hold what it reads as a persona identifier apart
from what it reads as the membership identifier, attributed to that persona, and
MUST show such an event as `mine` under the persona. It MUST NOT read as a
persona identifier in the same request, or over the same connection, as it reads
as the membership identifier or as another persona, SHOULD NOT do so in the same
pass, and MUST stop reading as a persona once that persona holds no
registration the community answers.

**VTI-CAL-012** — A VTA SHOULD read incrementally, asking only for what changed
since the last read it completed for that community, and MUST keep each
community's answer apart from every other community's.

**VTI-CAL-013** — A VTA MUST replace what it holds of an event with a later
answer about it, and MUST NOT keep an earlier answer as the event's current
state. An answer stating a higher sequence number for the event (VTI-EVT-006)
replaces any reminders computed from the earlier one.

**VTI-CAL-014** — A VTA MUST NOT read a community's events in a way that tells
the community more than the reading member already holds there: it reads only
the member's own registrations, and only as the member.

*Rationale for VTI-CAL-011 and VTI-CAL-014.* A member who joined two communities
under two identifiers did so to keep them apart. A VTA that read one community's
events as the other identifier would hand the first community the link the
member chose not to make. Reading the member's own registrations as the member
tells the community nothing new: it already knows who registered.

*Rationale for VTI-CAL-015.* A persona registration exists so that a community
does not learn which member stands behind a persona (VTI-EVT-230). Reading it as
the persona tells the community only what it already holds — that the persona
registered — but reading it beside the membership, in one request or one pass,
would draw the very link the persona was made to withhold. The calendar still
owes its principal the event, so it reads each identity as that identity alone,
apart from the others.

### What the calendar shows

**VTI-CAL-020** — A VTA MUST show an event in one of two tiers. An event the
principal holds a registration for, read under VTI-CAL-011, is **mine** and MAY
be shown in full, as the community answered. An event the VTA holds only an
`event` notification for is **notified** and MUST be shown only as the
notification states it — its community, identifier, audience and period — until
the principal opens it (VTI-NTF-067).

**VTI-CAL-021** — A VTA MUST NOT open a notified event of its own accord, and MUST
NOT read a community's event, other than under VTI-CAL-011, except at the choice of
the principal or of a party with authority in the context (VTI-NTF-053).

**VTI-CAL-022** — A VTA MUST show a notification that was withdrawn, or whose
event the community answered as cancelled, as withdrawn or cancelled, and MUST
NOT show it as an event the principal may still come to.

**VTI-CAL-023** — A VTA MAY mark entries whose times overlap. It MUST mark only
overlaps among entries the caller may see under VTI-CAL-002.

**VTI-CAL-024** — A VTA MAY read its principal's action items from each community
they belong to (`vtc/events/meeting/actions/list`, VTI-EVT-267), as VTI-CAL-011
reads their registrations, and show each as an entry at its due date. It MUST show
an action item only under VTI-CAL-002, and MUST NOT read one under any identifier but the one the principal is a member
by. It MUST read action items only where the principal chose to read that
community's events (VTI-CAL-010), MUST show only items with a due date, each as an
entry of the context it was read in, held by its community and naming the meeting
it came from (`vta/calendar/list` 0.3), and MUST replace what it holds of an item
with a later answer about it (VTI-CAL-013).

**VTI-CAL-025** — A VTA that holds events for its principal under the Events
Hosted by a Person chapter MUST show each one, from its publication until its
deletion, as a `mine` entry of the host's trust context, as the VTA holds it,
named by its host and marked as hosted by the principal (`vta/calendar/list`
0.2), with reminders as VTI-CAL-040 – VTI-CAL-041 compute them from its
suggested reminders. It MUST NOT give such an event's access details in a
calendar entry, and MUST show it only under VTI-CAL-001 and VTI-CAL-002. An
event of another person's that the principal was invited to MUST be named by
its host, read as VTI-PEV-030 states, never by a community.

*Rationale for VTI-CAL-025.* The calendar exists so the principal's own agent
can show the principal's week. A week that left out the dinner the principal is
hosting would be wrong in the one place that should be complete. The VTA already
holds the event, so showing it reads nothing from anyone, and holding it in the
host's context keeps a persona's events with that persona.

*Rationale for VTI-CAL-021.* Opening an event is a read the community sees: from a
member, about an event it invited them to. That is the member telling the
community they were interested. A calendar that opened every invitation to show
its title would tell every inviting community, for every member, that they
looked.

### Receipts

**VTI-CAL-030** — A VTA MUST keep, exactly as received, each signed reply of a
community to a registration of its principal, a change or withdrawal of one, a
host's decision on one, and an answer to an invitation (VTI-EVT-092), that reaches
it for an identifier it holds keys of. It MUST verify that the reply's proof is
the community's, made with an `operational` key of the community, before keeping
it, and MUST refuse one that it cannot verify or that is addressed to an
identifier it does not hold.

**VTI-CAL-031** — A client acting for a principal that receives such a reply for
an identifier whose keys the principal's VTA holds SHOULD hand it to that VTA
exactly as received. VTI-NTF-054's rules on what the client may do with it
apply.

**VTI-CAL-032** — A VTA MUST keep a receipt after the principal leaves the
community it came from, after the event ends, and after the community stops
answering, until the principal deletes it.

*Rationale for VTI-CAL-030 – VTI-CAL-032.* A reply that states what was agreed to is
evidence only while someone holds it. The community has no reason to keep it for
the member, and may not exist when the member needs it. Keeping it as received is
what lets anyone later check it against the community's key, as for a held
notification (VTI-NTF-050).

### Reminders

**VTI-CAL-040** — A VTA that keeps a calendar MUST be able to remind its principal
of a **mine** event the principal is going to, or has said maybe to. It MUST NOT
remind of a notified event, of a registration withdrawn, declined or removed, or
of a cancelled event.

**VTI-CAL-041** — A VTA MUST compute a reminder's time from the event's start as
the community last answered it, at the offsets the principal set for that event;
where the principal set none, at the offsets the event suggests (VTI-EVT-040);
where the event suggests none, at the principal's default for the context. An
offset the principal set to none removes the reminders.

**VTI-CAL-042** — A VTA MUST NOT fire a reminder in a period of quiet the principal
set for the context. A reminder due in one MUST fire when it ends, or not at all
if the event has started by then.

**VTI-CAL-043** — A VTA MUST deliver a reminder to the principal's devices so that
nothing passing through a party other than the VTA and the device — a mediator, a
platform push service — carries the event's title, place, community or any
identifier of the principal's. The device MUST read what the reminder is about
from the VTA.

*Rationale for VTI-CAL-043.* A push service sees every notification it carries and
when. A reminder whose text names the event tells it where the principal will be,
an hour before they are there. A wake with no content tells it only that the
device has something to read.

### Feeds for calendar applications

**VTI-CAL-050** — A VTA MAY serve a principal's calendar to calendar applications
as an iCalendar (RFC 5545) subscription. Each such **feed** MUST be created by a
catalogue task with standing in every context it covers, and MUST be served as a
subscription interface (VTI-OPS-111 – VTI-OPS-113).

**VTI-CAL-051** — A feed's address MUST carry at least 256 bits of randomness, MUST
be returned once, when the feed is created, and MUST NOT be recoverable from what
the VTA keeps. A VTA MUST keep it only as a digest.

**VTI-CAL-052** — A feed MUST state, at creation, the contexts it covers, what it
discloses of each entry, and when it expires; it MUST expire, and a VTA MUST NOT
accept an expiry more than a year after creation. A feed MUST be revocable at any
time by a party with standing in every context it covers, and a revoked or
expired feed MUST be answered as a feed that never existed.

**VTI-CAL-053** — Unless the feed states otherwise at creation, a feed MUST carry
for each entry only its title and its times. A feed MUST NOT carry access details
(VTI-EVT-060), registrants, answers, receipts, or any identifier of the principal;
a feed's iCalendar `UID`s MUST be derived from the feed and the event, and MUST
NOT be stable across feeds. A notified entry MUST appear, if at all, only as busy
time with no title.

**VTI-CAL-054** — A VTA MUST record, for each feed, when it was last read and how
many times, and MUST show both to a party with standing in every context the feed
covers. It MUST NOT record what was read or from where beyond what VTI-OPS-113
requires.

**VTI-CAL-055** — A feed MUST stop covering a context when the party that created
it loses standing in that context.

*Rationale for VTI-CAL-050 – VTI-CAL-055.* A calendar application can only fetch a
URL, again and again, from wherever its provider runs it. The URL is therefore a
key held by a third party: whoever runs the application, whoever reads its logs,
whoever is shown the screen. Each rule narrows what that key opens and for how
long — one purpose, titles and times, no identifier that follows the member
between feeds, an end date, and a way to see that it is being used.

### Busy times

**VTI-CAL-060** — A VTA MAY share its principal's busy times with a party that
offers bookings (a booking page), only where the principal has chosen to share
with that party, for that context, and MUST stop when the principal withdraws the
choice. A community's booking page receives them with `vtc/booking/busy/put`
(VTI-BKG-040); stopping is a supply of no intervals.

**VTI-CAL-061** — What a VTA shares as busy time MUST be intervals only: merged,
widened to whole quarter hours, and stating no title, place, community, context
or count. A VTA MUST NOT share busy time more than ninety days ahead.

*Rationale.* Someone booking time with a member needs to know when the member is
free, not why they are not. A merged, coarsened interval answers the first and
nothing else; the same interval at minute precision, or one per event, starts to
answer the second.

### Answering scheduling polls

**VTI-CAL-062** — A VTA MAY answer a community's scheduling polls (VTI-EVT-270)
for its principal only where the principal has chosen to let it, for that
community, in the trust context the principal holds their membership of it in,
and MUST stop when the principal withdraws the choice. Where the principal has
not chosen, the VTA MUST NOT answer. Withdrawing the choice MUST leave the answers
already given as they stand.

**VTI-CAL-063** — A VTA MUST learn of a poll only from a `schedulingPoll`
notification (VTI-NTF-075) addressed to the identifier the principal holds their
membership of that community under, and MUST read the poll only with the
community's operation for reading one poll, signed as that identifier
(VTI-CAL-011). It MUST NOT ask a community for polls in any other way.

**VTI-CAL-064** — A VTA MUST compute each candidate time's answer from the entries
it holds for the principal in the context the membership is held in, and in any
other context only where the principal's choice names it: `no` where the
candidate overlaps an entry the principal is `going` to, hosts, or has booked;
otherwise `ifNeedBe` where it overlaps an entry the principal is `maybe`,
`pending` or waitlisted for; otherwise `yes`. An entry held only as notified, a
cancelled entry and an action item MUST NOT count.

**VTI-CAL-065** — A VTA MUST send its answers stated as its own (VTI-EVT-275),
signed as the identifier of VTI-CAL-063, and MAY send them again when the
principal's calendar changes, while the poll is open and the choice stands. A VTA
MUST stop answering a poll once the principal has answered it themselves, and
MUST NOT answer a closed poll.

**VTI-CAL-066** — What a VTA sends a poll MUST be one answer per candidate time
and nothing else: no interval, title, place, community or context, and no
indication of which entry made a time busy.

*Rationale for VTI-CAL-062 – 066.* This is busy time (VTI-CAL-060) narrowed to
the question asked: instead of intervals, the VTA says only whether each proposed
time suits. The choice is per community and off until made, because answering
tells a community that the member's calendar is full or empty at those times.
The calendar counted is the membership's own context unless the principal widens
it, because a VTA that consulted a second context would let one community learn,
one candidate at a time, the shape of a life the principal keeps apart from it.

### The personal agenda

**VTI-CAL-080** — A VTA MAY keep for its principal a personal agenda: sessions
(VTI-EVT-300) of events the principal is registered for, chosen by the principal.
A VTA MUST hold the agenda itself and MUST NOT send it, or any part of it, to a
community or any other party, except the seat requests of VTI-CAL-083.

**VTI-CAL-081** — A VTA MUST read a session with the community's operation for
reading one session, signed as the identifier it reads the session's event as
(VTI-CAL-011), and MUST add a session only where the principal's registration for
its event is `going`.

**VTI-CAL-082** — A VTA MUST show each session on the agenda as a `mine` entry of
the context it was read in, held by its community, for the session's own time,
carrying its event as last read; MUST remind of it as the event is reminded,
before the session's start (VTI-CAL-040 – 041); and MUST count it toward
overlaps (VTI-CAL-023) and toward busy time (VTI-CAL-060, 064) as its event is
counted.

**VTI-CAL-083** — A VTA MUST NOT reserve a seat (VTI-EVT-308) unless the principal
asks for one. It MUST reserve and release a seat signed as the identifier the
registration was made by — the membership identifier or a persona's — and MUST
keep no agenda change the community refuses. On an event whose roster is
`anonymous`, the VTA MUST make the request with a fresh attestation and a key
made for it alone (VTI-EVT-309) and return it to the client to send, without
sending it itself (VTI-EVT-214); it then cannot know the seat is held, and MUST
show it as requested. Removing a session from the agenda MUST release a held
seat unless the principal asks to keep it.

**VTI-CAL-084** — A VTA MUST show an agenda session as cancelled when the
community answers it cancelled, its event cancelled, or the principal's
registration no longer `going`. A VTA MUST audit a seat it reserves or releases,
by the session's reference, and MUST NOT audit the agenda itself.

*Rationale for VTI-CAL-080 – 084.* Which talks someone means to go to is a
private plan, and the agent that already holds their calendar is the place for
it. The community needs to know only where room is short, so a seat is the one
thing that leaves the VTA, and only when asked for.

### Calendar connectors

A principal who keeps a calendar at a provider — Google Calendar, Microsoft 365 or
Outlook, or a CalDAV server such as Apple iCloud, Fastmail or Nextcloud — can have
their VTA write their calendar there and read their free/busy back. A **connector**
is that arrangement for one provider account. A feed (VTI-CAL-050) is read by the
provider on its own schedule and cannot be updated in between; a connector is
written by the VTA when something changes, and is the only way the VTA learns when
the principal is busy elsewhere.

**VTI-CAL-100** — A connector MUST be held in one owning trust context, the one
it was created in, and MAY serve the other contexts its coverage names
(VTI-CAL-113, VTI-CAL-127). Its credential (VTI-CAL-106), its audit
(VTI-CAL-118) and its lifecycle — creation, grant, renewal and removal — MUST sit
in the owning context, and `connectors/list` MUST return it for the owning
context and for each context it serves, only to a party this requirement lets
read it. A VTA MUST let only
a party with standing in every context a connector writes or counts busy time in
create, read, change or remove it, MUST answer any other party as though the
connector did not exist, and MUST stop writing a context's entries, and remove what
it wrote of them, when the party that configured that context loses standing in it.

**VTI-CAL-101** — Where the provider is authorized by OAuth 2.0 and the grant is taken
by an authorization code, a VTA MUST use the authorization code grant with PKCE
(RFC 7636, method `S256`); a grant taken by a device code follows VTI-CAL-120 instead. It MUST mint the code
verifier and keep it to itself, MUST bind the request to the connector with a
`state` carrying at least 256 bits of randomness, accepted once and only for that
connector, and MUST let the request expire within ten minutes. A VTA MUST NOT write
to or read from the provider for a connector before its grant completes.

**VTI-CAL-102** — The provider MUST redirect the principal's browser to an address
the principal's client controls — a loopback address (RFC 8252 §7.3) or the
client's own redirect address — and the client MUST relay the code to the VTA in a
catalogue task. A VTA MAY instead receive the redirect itself, only as a
foreign-protocol interface (VTI-OPS-095 – VTI-OPS-099) serving the exchange the
connector's creation began. A VTA MUST NOT accept a code outside an exchange it
began.

**VTI-CAL-103** — A VTA MUST write only into a calendar it created at the provider
for the connector — one for each context the connector writes (VTI-CAL-127) — and
MUST NOT create, change or delete anything in any other of
the principal's calendars there. What it writes of each community's entries MUST be
what the principal chose for that community: `off`, nothing; `busy`, the entry's
times marked busy and nothing else; `titles`, the entry's title and times. A
context the principal did not name MUST be written as `off`.

**VTI-CAL-104** — A VTA MUST NOT write access details (VTI-EVT-060), registrants,
answers, receipts, a description, a place, attendees, any identifier of the
principal or any identifier of a community. It MUST write a `notified` entry, if at
all, only as busy time with no title, and MUST NOT ask the provider to invite
anyone or to remind the principal: the VTA reminds them itself (VTI-CAL-040).

**VTI-CAL-105** — A VTA MUST ask the provider for the narrowest access that serves
the connector: where the provider offers one, access limited to calendars the VTA
itself created; free/busy access only where the principal turned on reading busy
time back, and where the provider offers it, access to free/busy alone. A VTA MUST
NOT ask for access to mail, contacts or the principal's identity at the provider.

**VTI-CAL-106** — A VTA MUST keep a connector's credential — a refresh token, an
access token, an app-specific password — encrypted at rest under a key only it
holds, MUST NOT answer, log, audit or export it, and MUST erase it when it is
replaced or the connector is removed. A client MUST carry a password to the VTA
only sealed to the VTA, never as a member of a payload in the clear. A VTA MUST NOT
carry a connector's credential in a backup: a restored VTA asks the principal to
grant access again.

**VTI-CAL-107** — A VTA MUST reach a provider only over HTTPS, only at the
provider's published endpoints for authorization, tokens, calendars and free/busy
— or, for CalDAV, at the server the principal named — and MUST bound each request's
time and size and refuse a redirect to any other host. An operator MAY restrict the
providers and CalDAV servers its VTA reaches; a VTA that cannot reach a provider
MUST refuse to create a connector to it.

**VTI-CAL-108** — A VTA MUST be the single owner of retrying every write: it MUST
record each change before sending it, MUST make each write idempotent so that
sending it again changes nothing, MUST wait longer between attempts after each
failure and at least as long as the provider asks, and MUST show the connector as
failing, with the class of the last failure and never the provider's message, while
it retries. When the provider no longer honours the grant, a VTA MUST stop writing
and reading for the connector until the principal grants access again.

**VTI-CAL-109** — A VTA MUST give each entry it writes an identifier derived from the
connector and the event (and occurrence), never stable across connectors or across
feeds (VTI-CAL-053). It MUST update what it wrote when the entry changes, and MUST
remove it when the event is cancelled, the notification is withdrawn, the
principal's registration ends, or the community's mode becomes `off`; a change of
mode from `titles` to `busy` MUST remove the titles.

**VTI-CAL-110** — Where the principal turned on reading busy time back, a VTA MUST
read from the provider only intervals: through the provider's free/busy facility
where it has one, and otherwise by reading only start, end and whether the time is
marked free, discarding everything else as it is read. A VTA MUST widen what it
reads to whole quarter hours, merge it, and MUST NOT hold it more than ninety days
ahead.

**VTI-CAL-111** — A VTA SHOULD read busy time again at least every hour and MUST NOT
read it more often than every fifteen minutes for one connector, except once when
the principal turns reading on. It MUST discard what it read when the principal
turns reading off or removes the connector.

**VTI-CAL-112** — A VTA MUST NOT read busy time from a calendar it created for any
connector, and MUST NOT count as busy an interval that only reflects an entry it
wrote itself.

**VTI-CAL-113** — Busy time read back MUST count only in the trust contexts the
principal named for the connector — by default, the connector's own context — and
there MUST count as an entry the principal is `going` to for VTI-CAL-061 and
VTI-CAL-064. A VTA MAY show it to the principal as busy time, with no title,
provider or calendar named, and MUST NOT disclose it except as VTI-CAL-061 and
VTI-CAL-066 allow.

**VTI-CAL-114** — A VTA SHOULD tell the principal, before they create a connector or
choose `titles` for a community, that the provider will hold what is written and
can read it, and that the provider learns that the account is connected to a VTA.

**VTI-CAL-115** — A VTA MAY limit how many connectors a principal holds. Each
connector MUST be independent: removing or failing one MUST NOT change what another
writes or reads.

**VTI-CAL-116** — When a connector is removed, a VTA MUST stop writing and reading at
once, MUST delete the calendar it created at the provider unless the principal
asked to keep it, MUST revoke the grant at the provider where the provider offers
revocation, MUST erase the credential and discard the busy time read, and only then
forget the connector.

**VTI-CAL-117** — A VTA MUST NOT fail or delay a task of the principal's because a
provider is unreachable: writing and reading a provider happen after, and apart
from, the calendar's own operations.

**VTI-CAL-118** — A VTA MUST audit the creation of a connector, the completion and
renewal of its grant, a change of what it writes or counts, its removal, and its
entering or leaving the failing and reauthorization states — by the connector's
identifier and provider, and never with a credential, a code, the provider
account's name or address, or an entry's title.

*Rationale for VTI-CAL-100 – VTI-CAL-118.* A provider calendar is where a member's
phone, laptop and colleagues already look, so a VTA that cannot reach it leaves
the member copying events by hand or holding two calendars that disagree. But a
connector hands the member's calendar to a company that reads what it holds, and
gives the VTA a long-lived key to an account the member uses for everything else.
Each rule narrows one of those. The VTA writes into a calendar of its own, so it
never touches the member's other events and removing it removes everything it
wrote; the mode is chosen per community and `off` is always there, so a community
the member keeps quiet stays quiet; nothing that admits anyone to an event, or
names the member or the community, is written at all. The grant is asked for at
the narrowest scope the provider offers and is redeemed only by the VTA, whose
verifier never leaves it, so the code the browser carries back is useless to
anyone who copies it; the client relays it, so the VTA needs no inbound route,
which a VTA running in an enclave or behind its operator's firewall does not have.
Reading busy time back is the other half of booking pages (VTI-BKG-040) and
scheduling polls (VTI-CAL-064): without it, a member booked solid at work is
offered to everyone as free. It is read as intervals only, never kept beyond what
VTI-CAL-061 may share, and counted only where the member says, because a work
calendar's shape is exactly what a member may keep from a community.

#### Ways in

A provider is reached by whatever costs the principal least while meeting the
requirements above, and the ways differ by provider: an authorization code relayed by
the principal's client (VTI-CAL-101, 102); a device code the principal enters at the
provider while the VTA, wherever it runs, takes the grant itself (the OAuth 2.0 Device
Authorization Grant, RFC 8628); an app-specific password for a CalDAV server; or — for
busy time alone — a private iCalendar address the principal already holds, such as a
Google calendar's secret address in iCal format or a calendar published as ICS.

**VTI-CAL-119** — A VTA MUST offer for each provider only the ways in it can complete
for the scopes of VTI-CAL-105, and SHOULD recommend first the one that asks least of
the principal. It MUST NOT offer a device code for a provider whose device flow does
not admit those scopes; Google's device flow admits no calendar scope, so a VTA MUST
NOT offer one for Google. A client SHOULD offer the principal only the ways the VTA
offers, in the order it recommends them.

**VTI-CAL-120** — Where a VTA takes a grant by a device code, it MUST ask the provider
for a device authorization only at the request of a party with standing under
VTI-CAL-100, for the scopes of VTI-CAL-105 alone, and MUST answer that party the user
code, the address where it is entered (and the address with the code in it, where the
provider gives one) and when it expires. The VTA itself MUST poll the provider's token
endpoint, no more often than the provider's interval, and more slowly each time the
provider asks it to (RFC 8628 §3.5); it MUST NOT accept a device code or a grant
relayed by any party, and MUST NOT write to or read from the provider before the
grant is issued. While the device authorization is open the connector MUST show as
awaiting the principal.

**VTI-CAL-121** — A user code admits whoever enters it to the grant, so a VTA MUST
answer it only to the party that asked, in the answer to that request; MUST NOT record
that answer for redelivery, log it or audit it; and MUST NOT hold more than one open
device authorization for a connector. A client SHOULD show the user code only to the
principal and tell them to enter it only at the provider's own address, and only when
their own client is showing it to them.

**VTI-CAL-122** — A VTA MUST stop polling when the provider issues the grant, refuses
it or lets the device authorization expire, and MUST show a refused or expired one as
needing a grant again, with the class of the outcome. Where a device authorization was
opened to renew a grant, a refused or expired one MUST leave the earlier grant in use.
An organisation can forbid the device flow for its accounts; a refusal for that reason
is shown as a refusal, and the client SHOULD then offer an authorization code.

**VTI-CAL-123** — A connector for busy time alone reads a private iCalendar address
the principal supplies and MUST write nothing. It has no grant and no provider
calendar of its own; what it reads follows VTI-CAL-110 – 113 as for any connector.

**VTI-CAL-124** — Whoever holds a private iCalendar address reads the calendar, so a
VTA MUST treat it as a connector's credential under VTI-CAL-106: a client MUST carry it
to the VTA only sealed to the VTA, and a VTA MUST NOT answer, log, audit, export or
back it up. A VTA MUST fetch it only over HTTPS under VTI-CAL-107, with the cadence of
VTI-CAL-111, MUST keep of each event only its start, its end and whether it is marked
free or cancelled, discarding everything else as it is read, and MUST refuse an address
that does not answer with an iCalendar object.

**VTI-CAL-125** — A VTA MUST answer a party with standing which providers it offers and
by which ways in — for an authorization code, the kinds of redirect address its clients
accept; whether a client its software ships with stands behind a way; and, for CalDAV,
the servers its operator lets it reach — and MUST NOT answer a client identifier, a
client secret or anything of another party's connector.

**VTI-CAL-126** — The audit of VTI-CAL-118 MUST also record the opening of a device
authorization and its outcome, and the replacement of an iCalendar address, by the
connector's identifier and provider, never with a user code, a device code or an
address.

*Rationale for VTI-CAL-119 – VTI-CAL-126.* A VTA is the principal's agent, but it runs
elsewhere, and asking the principal to register an application with each provider, or
to catch a redirect on the machine the VTA runs on, would keep most members from
connecting at all. Each provider leaves a different easiest way that is still safe.
Apple issues app-specific passwords for exactly this purpose. Microsoft lets a public
client take a grant by a device code: the principal enters a short code at
microsoft.com/devicelogin on any device, and the VTA, which holds no browser, polls for
the grant itself, so nothing passes through the client at all. Google does not admit
calendar access by that flow, so a Google grant is an authorization code caught by the
principal's own client. And a member who wants only to stop being offered when they
are busy can hand over a private iCalendar address with no grant at all. The device
code carries the flow's known weakness — whoever enters a code grants their account to
whoever asked for it — which is why it is opened only for a party with standing,
shown only to that party, never redelivered, and why an organisation that forbids it is
answered with an authorization code instead. An iCalendar address is as much a key as
a password, so it is sealed, never answered and never backed up, and only the
intervals are kept of what it returns. Telling the client what will work lets it offer
only that, rather than a choice that fails at the provider.

#### One connector, several contexts

A principal with several trust contexts — say, work and personal — signs in to a
provider once, and that one connector serves every context they choose. Each context it
writes gets a calendar of its own in that account, so the principal can show, hide or
colour each there, and taking a context off removes only its calendar.

**VTI-CAL-127** — A connector MUST serve every trust context its write coverage names,
and a VTA MUST create at the provider, under the connector's one grant, a separate
calendar for each context the connector writes, MUST write each context's entries only
into that context's calendar, and MUST answer, for each, its name and whether it is
being created, is written, is being removed or has gone missing at the provider. A VTA
MUST name a context's calendar as the principal chose or, if they did not, from the
context, and MUST NOT put an identifier of the principal or of a community in the name
(VTI-CAL-104).

**VTI-CAL-128** — A VTA MUST let a context be added to a connector only by a party with
standing in it (VTI-CAL-100), MUST create that context's calendar before writing into it,
and MUST NOT write into another context's calendar meanwhile.

**VTI-CAL-129** — When a context stops being served — because the principal took it off,
the party that configured it lost standing there (VTI-CAL-100), or the connector was
removed — a VTA MUST stop writing that context at once and MUST delete that context's
calendar at the provider with everything it wrote there, unless the principal asked to
keep it when removing the connector (VTI-CAL-116). Busy time read back MUST stop
counting in that context at the same moment (VTI-CAL-113).

**VTI-CAL-130** — Asked for the connectors of no particular context, a VTA MUST answer
each connector the caller has standing in every context of exactly once, however many
contexts it serves, and MUST answer nothing of a connector serving a context the caller
has no standing in (VTI-CAL-100).

**VTI-CAL-131** — Before a principal adds a context to a connector, a VTA SHOULD tell
them that the provider will hold that context's entries in the same account as the
others, and so can relate them to one another and to everything else it holds there.

**VTI-CAL-132** — For a provider or a way in that a VTA does not offer (VTI-CAL-119,
125), it MUST answer why, as one of: no client is configured and its software ships
none; its software ships one but the operator turned built-in clients off and configured
none; no client admits that kind of redirect address; no client is enabled for device
authorization; the provider's device flow does not admit calendar access; the operator
turned the provider off; the provider cannot be reached. It MUST NOT answer anything of
the client's configuration beyond the reason.

*Rationale for VTI-CAL-127 – VTI-CAL-132.* Signing in again for every context would
ask the principal to grant the same account several times and leave several grants to
look after. One grant serving several contexts asks once. Keeping a calendar per context
in that account keeps the contexts as separable at the provider as the principal wants
— shown together, hidden, coloured — and makes taking one away exact: its calendar goes,
the others stay. The trade is stated plainly before it is made: the provider sees every
context sent to that account and can relate them, which a principal keeping work and
personal apart may not want. And a member whose VTA offers only some providers should
be told what would change that, so the reason is answered precisely enough for a client
to show the operator the fix — and no more, so it reveals nothing of the configuration.

### Settings and audit

**VTI-CAL-070** — A VTA MUST let a party with authority in a context read and
change its calendar settings: whether it reads communities' events (VTI-CAL-010),
the default reminder offsets, and the periods of quiet. A VTA MUST record each
change with the party that made it.

**VTI-CAL-071** — A VTA MUST audit the creation and revocation of a feed, a change
of a sharing choice (VTI-CAL-060) or of an answering choice (VTI-CAL-062), and a
change of settings, and MUST NOT audit an
entry's title, a receipt's content or a reminder's text.

### Operations

*This section is informative.* The catalogue tasks that carry this chapter are
the `vta/calendar/*` family:

| Task | Requirements |
|---|---|
| `vta/calendar/list` | VTI-CAL-001, 002, 020 – 023, 025 |
| `vta/calendar/sync` | VTI-CAL-010 – 015 |
| `vta/calendar/settings/show`, `settings/update` | VTI-CAL-010, 041, 042, 070 |
| `vta/calendar/alerts/set`, `alerts/clear` | VTI-CAL-040 – 042 |
| `vta/calendar/receipts/deposit`, `receipts/list` | VTI-CAL-030 – 032 |
| `vta/calendar/export` | VTI-CAL-030, 053 |
| `vta/calendar/feeds/create`, `feeds/list`, `feeds/revoke` | VTI-CAL-050 – 055 |
| `vta/calendar/busy/share` | VTI-CAL-060 – 061 |
| `vta/calendar/polls/settings/set`, `polls/settings/show` | VTI-CAL-062 – 066 |
| `vta/calendar/agenda/add`, `agenda/remove`, `agenda/list`, and `vta/calendar/list` 0.4 (session entries) | VTI-CAL-080 – 084 |
| `vta/calendar/connectors/create`, `connectors/authorize/complete`, `connectors/list`, `connectors/show`, `connectors/update`, `connectors/remove` | VTI-CAL-100 – 118 |
| `vta/calendar/connectors/create`, `connectors/update`, `connectors/list`, `connectors/show` 0.2 (device code, `icsBusy`), `connectors/providers/list` | VTI-CAL-119 – 126 |
| `vta/calendar/connectors/create`, `connectors/update`, `connectors/list`, `connectors/show`, `connectors/remove` 0.3 (a calendar per context), `connectors/providers/list` 0.2 (reasons) | VTI-CAL-127 – 132 |
