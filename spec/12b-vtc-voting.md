## Community Voting

This section is normative.

### In plain terms

A club holds a vote. The secretary keeps the list of members and hands each one
a ballot paper; a separate box, kept by someone else, collects the papers; and
anyone the club allows may watch the count.

What makes the vote private is that the secretary and the box never compare
notes. The secretary knows who took a paper but never sees one filled in. The
box sees every filled-in paper but never learns whose it was. Each paper carries
a stamp that proves the club issued it, and a mark that is the same every time
the same member votes in the same election, so a second paper from one member
replaces the first instead of counting twice — but the mark says nothing about
who the member is, and a member's marks in two elections look unrelated.

What makes the vote trustworthy is that the box keeps every paper on a board
that can only grow, signs what the board held at each moment, and lets anyone
allowed to read it count again. A member holds a receipt for their own paper and
can check it is on the board. Nobody has to take the box's word for the result.

Some votes need more than this: the club may not want anyone to read the papers
before the count, or ever. Then the papers are sealed so that only several
trustees acting together can open them — and for the strictest votes, only the
totals are ever opened.

Hiding a paper needs a crowd to hide it in. A family of two or a committee of
six can still vote, but the count itself may show who chose what. The club must
say so when it calls such a vote, and each voter must say they understand before
they take a paper.

### What this chapter defines

This chapter specifies how a community runs polls, surveys and elections among
its members: who may vote, how a member proves it without saying who they are,
where ballots go, how they are counted, and how anyone permitted can check the
count.

A VTC is not required to offer voting. A VTC that offers it MUST satisfy the
requirements of this chapter; a VTC that does not is not bound by them.

The chapter adds no authority model. A vote decides what its manifest says it
decides and nothing more: a result never grants, widens or removes authority by
itself, and any change the community makes because of a result is made through
the model of the Access Control and Authority and the Approvals, Consent and
Step-Up chapters (VTI-VTC-020), like any other change.

Five parties take part, and the chapter keeps what each learns apart, as
[BELENIOS] separates its credential authority, voting server and trustees:

| Party | Played by | Learns | Never learns |
|---|---|---|---|
| **Registrar** | the community's VTC | who asked for a ticket, and when; under a credential roll, that they hold the membership credential it names, and, where that roll names a member party, that a member read the election; what the board shows any reader of it | which ticket holder any tag, cast or ballot belongs to; the address of any cast; the time of any cast more precisely than the board's publication interval (VTI-VOT-054) |
| **Ballot box** | a voting service, which is a host service (Architecture chapter) | ballots, tags, the address and time of each cast | which member any tag belongs to |
| **Voter's agent** | the voter's VTA | the voter's tag and ballot | other voters' tags and ballots |
| **Trustees** | parties named for one election, each through its own VTA | a share of the election key; at close, what decryption reveals | who cast which ballot |
| **Auditors** | parties the community names, or anyone where the board is public | the board, the registration and the issuance record | who cast which ballot |

The capability this chapter refers to is registered in Appendix C.3:
`vtc.elections.manage`, the capability to create, close, cancel and certify
the community's elections.

Throughout this chapter, an **election** is one poll, survey or election, with
one manifest, one roll and one board. A **ticket** is a credential that admits
its holder to vote in one election and identifies nobody. A **cast** is a ballot
together with the proof that admits it. A **tag** is the value a cast carries
that is the same for every cast made with one ticket and unrelated to any other.
The **board** is the election's append-only record of what the ballot box
admitted.

### Separation of the registrar and the ballot box

**VTI-VOT-001** — A VTC MUST NOT receive, store or relay a ballot or a cast, and
MUST NOT act as the ballot box of its own elections.

**VTI-VOT-002** — A ballot box MUST NOT be given, and MUST NOT ask for, the
identity of any voter: no membership identifier, roster or issuance record of an
election it serves.

**VTI-VOT-003** — A cast MUST follow the anonymous document-signing rule of
VTI-CRD-052: it MUST NOT be sent from, signed by or otherwise carry the voter's
membership identifier or any other durable identifier of the voter
(VTI-KEY-007), and MUST be signed by a single-use key generated for that cast
alone.

**VTI-VOT-004** — A ballot box MUST NOT refuse a cast because of its transport.
It MUST accept a cast over a binding whose sender holds no persistent identifier
and no session (VTI-CRD-052, VTI-CRD-054), and MAY accept one over any other
binding it serves.

**VTI-VOT-005** — A ballot box MUST advertise in its DID document every binding it
serves, and MUST serve at least one end-to-end messaging binding (Transports
chapter) besides the binding VTI-VOT-004 requires. A community MUST send its
registration, close and cancellation, and SHOULD send its reads, over the
highest-preference messaging binding both parties advertise. Where a messaging
binding proves the sender, a ballot box MUST refuse a document whose `issuer` is
not that sender.

*Rationale for VTI-VOT-001 – 003.* Linking a voter to a ballot needs two facts:
who held a ticket, and which ballot came from where and when. The registrar
holds the first and the ballot box the second. Keeping them in different hands
means that linking a voter needs those two parties to collude, and that either
one alone learns nothing about how anyone voted. A ballot that passes through
the VTC, or a cast sent from the voter's own identifier, joins the two facts in
one place and undoes the separation whatever cryptography follows.

*Rationale for VTI-VOT-004.* A voter casting from a key made for one cast has no
mediator session to receive on and no relationship with the ballot box. The
preference for end-to-end messaging (Transports chapter) assumes both parties
hold identifiers; here only one does, by design, and the receipt is the only
answer the voter needs. A messaging binding could carry a cast only if the
one-time key opened a mediator session of its own, which would give the
mediator an account for it, a relationship record, and the voter's network
address and timing.

*Rationale for VTI-VOT-005.* Everything other than a cast is sent by a party
that holds an identifier — the community, an auditor — and so takes the
preference for end-to-end messaging like any other exchange. A registration is
authority over an election, so it travels on a binding that proves its sender as
well as carrying its own proof.

### Elections and their manifests

An election's **manifest** states what is asked and how it is decided. Its
**texts** are its title and description, where it has them, the text of each
question and the label of each option. Its **projection without text** is the
manifest with each text replaced by the SHA-256 multihash of that text's UTF-8
bytes, exactly as the manifest carries them, and nothing else changed. Its
**digest** is the SHA-256 multihash of the JCS canonical form [RFC 8785] of its
projection without text, so that the digest is identical whether computed from
the manifest or from its projection (VTI-VOT-014). The voting conventions of
[TRUST-TASKS] (§10.1) define the encoding.

**VTI-VOT-010** — A manifest MUST state: the election's identifier, unique
within the community; its questions, each with a type (a choice between options
with a minimum and a maximum number of selections, a ranking, a score within
stated bounds, or text of bounded length) and whether it may be left unanswered;
its secrecy level (VTI-VOT-060); its roll rule (VTI-VOT-021); the times
registration opens, voting opens and voting closes; whether a later ballot under
one ticket replaces an earlier one or is refused; whether voting may be closed
early (VTI-VOT-013); that no result is disclosed before voting closes
(VTI-VOT-061); the threshold for disclosing text answers (VTI-VOT-065); the
board's visibility and the auditors (VTI-VOT-052); the ballot box; and, where
the secrecy level needs them, the trustees and the threshold of them that
decryption requires. The manifest of a small group vote MUST state that it is
one (VTI-VOT-067); a manifest that does not is not one. It MAY also carry a title and a description.

**VTI-VOT-011** — Every cast MUST be bound to the manifest's digest, so that a
cast made against any other manifest does not verify in the election. A VTC MUST
show a member the manifest whose digest it registered. An election registered
before this digest rule keeps the digest it was registered under, the SHA-256
multihash of the whole manifest's JCS canonical form. A voter's agent MUST take
the digest an election runs under from the digest the community publishes for
it, and MUST NOT request a ticket where that digest is neither the one this
chapter defines nor, for a manifest that carries its texts, the whole
manifest's. It MAY use the earlier rule only for an election whose published
digest is the whole manifest's.

*Rationale for the earlier rule in VTI-VOT-011.* Either digest binds a cast to
every member of the manifest the voter was shown, so accepting the earlier one
weakens nothing, and the rule needs no end date: it falls out of use as the
elections registered under it close.

**VTI-VOT-012** — An election MUST be registered with its ballot box by a
document signed by the community, carrying the manifest's digest, the
community's voting verification key, the election's ticket class, the crowd
floor the election is held to (VTI-VOT-066), and the manifest itself or its
projection without text (VTI-VOT-014). The projection MUST carry every member of
the manifest VTI-VOT-010 lists, with only its texts — its title and description,
each question's text and each option's label — replaced by their SHA-256
multihashes, so that it states at least: the election's identifier; each
question's type, bounds and whether it may be left unanswered; the secrecy
level, and the trustees and threshold where it has them; the roll rule; the
times voting opens and closes; the replacement rule; whether voting may be
closed early, that no result is disclosed before close and the threshold for
disclosing text answers; the board's visibility and auditors; and, for a small
group vote, that it is one. A ballot box
MUST refuse a registration not signed by the community it names, and one whose
manifest or projection does not yield the digest it carries.

**VTI-VOT-013** — Once registered, an election's manifest MUST NOT change. The
community MAY close voting early where the manifest allows it, or cancel the
election before it closes; a ballot box MUST record either on the board and MUST
refuse every other change to a registered election.

**VTI-VOT-014** — A manifest MAY hold its texts — its title and description,
and the text of its questions and options — outside the ballot box, registering
only its projection without text with it (VTI-VOT-012). A board that is not
public SHOULD do so. Only a ballot box, a trustee and an auditor are given the
projection in place of the manifest. A VTC MUST show a member the manifest with
its texts, and a voter's agent MUST refuse to request a ticket or build a cast on
a manifest that carries a digest in place of a text. A client MUST show the
member each question and each option by its text, and MUST NOT show a key as if it
were the text: where the manifest has no text for one, the client says so.

*Rationale for VTI-VOT-014.* The two have one digest, so that the ballot box can
check a registration without the texts. For the same reason the digest cannot tell
a voter's agent that the texts were left out. A member is asked to vote on words,
so the agent takes the words or nothing.

**VTI-VOT-015** — A VTC MUST show an election — its manifest, or any part of
it — and MUST confirm that the election exists, only to a party holding
`vtc.elections.manage` (VTI-VOT-080) or to a party the election concerns, which
is:

1. under the first three roll rules (VTI-VOT-021), a party the roll admits as
   the VTC's records stand at the time of the read;
2. under a credential roll naming the community or one of its groups, an active
   member of the community, and, for a group, a member of that group, in the
   community's own records; and
3. under a credential roll naming any other party (VTI-VOT-026), that party
   itself, by its own active membership of the community, or a requester who
   presents, in the read itself, its membership credential for that party,
   bound to that read and checked as VTI-VOT-025 requires of the presentation a
   ticket request carries.

To any other party the VTC MUST answer as it answers for an election that does
not exist, and a ticket request is answered under the same rule (VTI-VOT-017).
Where the outcome of a check under item 3 cannot be determined, the VTC MUST NOT
show the election, and MUST answer as VTI-VOT-018 requires. A VTC MUST NOT ask a party to present a credential
in order to list the community's elections, and MUST NOT include an election
item 3 governs in a list it gives any party other than the one item 3 names or
a party holding `vtc.elections.manage` — not even its identifier. It MUST NOT
retain a presentation made in a read once it has decided (VTI-CRD-042), and
MUST NOT accept one bound to a read it has already accepted one for
(VTI-CRD-022).

**VTI-VOT-016** — A member's agent MUST present a membership credential in a
read of an election only where the member chose to present that credential to
that community, and MUST bind the presentation to that read alone. Where it is
told which party's membership the read is to prove, it MUST NOT present a
credential that party did not issue.

**VTI-VOT-017** — A VTC MUST answer a ticket request for an election that
VTI-VOT-015 item 3 governs as it answers a ticket request for an election that
does not exist, unless the requester holds `vtc.elections.manage`, is the party
that item names, or carries in that request a presentation that passes every
check VTI-VOT-025 makes. It MUST decide this before it checks the election's
state or the manifest the request names, and MUST NOT tell any other requester
that a presentation is required, which check a presentation failed, or that the
party the roll names is no longer trusted. To a requester VTI-VOT-015 lets see
the election without a presentation, it MAY say why it refused.

**VTI-VOT-018** — Where a read of an election or a ticket request carries a
presentation, a VTC MUST verify the presentation — its binding to the request,
its holder, the credential's proof, its validity period and its status — before
it looks up the election the request names, and without reference to that
election. Where a check cannot be completed because something the VTC does not
control cannot be obtained — the issuer's identifier document, a status list, a
trust registry — and no check has failed, the VTC MUST answer that the outcome
is indeterminate and that the request may be retried, MUST NOT record anything
of the request, and MUST give that answer identically whether or not the
election exists, whatever its roll, and whether or not the requester could see
it or is eligible. It MUST NOT answer an indeterminate outcome as it answers for
an election that does not exist. Every check the VTC makes after looking up the
election MUST rest on its own records alone, including its own record of the
status of a credential it issued. A VTC SHOULD NOT let the time it takes to
answer depend on whether the election exists, and SHOULD refresh any status list
or identifier document it caches on a schedule of its own rather than on
demand.

*Rationale for VTI-VOT-011.* A ticket proves that its holder may vote; it does
not prove what they were asked. Binding the cast to the digest means a community
that shows different questions to different members produces casts that do not
count, rather than results nobody can interpret.

*Rationale for VTI-VOT-015.* An election is the community's business with the
parties it concerns, and its questions and options can say as much as its
result: that a merger is being weighed, or a partner's standing put to a vote.
Under the first three roll rules and under a credential roll naming the
community or one of its groups, the community's own records say whom an
election concerns. Under a credential roll naming a member party they cannot:
the party's members are people the community holds no record of, so the only
evidence that a reader is one of them is the credential they would present for
a ticket. Showing such an election to any reader instead would publish it to
the world. The party itself may read it by its own membership, because it is
the one whose members are asked, and because it could in any case issue
itself a credential and present that.

A list carries no presentation, because a reader who presented every
membership credential they hold to find the elections that concern them would
show the community all their memberships, of which at most one matters to any
election. A list could still show such an election as a stub — its identifier,
the party it names and its schedule, without its title or questions — so that
its voters could find it. The requirement omits even that. A stub would go to
any reader, since a list proves nothing about its reader, and would publish
that the community holds the election, when, under what identifier (which a
community may well make descriptive), and that the party it names is a member
of the community, which the member's own listing in the directory may keep
from that reader (VTI-DIR-040). The cost is discovery: a member of the party
learns of the election from outside the community's list — from the party itself, which the
list does show it to and which alone holds the roster of those the election
concerns, or from a link the community or the party sends. A party member has
to learn of the community from somewhere in any case, since they hold no
relationship with it, and the same message can carry the election's identifier.

A read that admits on a presentation is the one read in which the reader shows
the community a membership before they have seen the election, so that
presentation is the member's choice (VTI-VOT-016, VTI-VOT-090), and is held to
the checks and the single use that a ticket request's presentation is held to.
A presentation that could be replayed would let anyone who captured one read
the election. What an indeterminate check is answered is VTI-VOT-018's.

*Rationale for VTI-VOT-016.* A member's agent presents what its client names.
A client that names the wrong credential, or is led to name one, would show the
community a membership that has nothing to do with the election, which the
community could not then unlearn. An agent told which party the election's roll
names can refuse that before anything is sent, and the comparison is exact
because the community admits only a credential the named party itself issued
(VTI-VOT-025).

*Rationale for VTI-VOT-017.* A ticket request is a second door to the same
election. Under VTI-VOT-015 item 3 a party that has not presented its
membership cannot read the election, but if its ticket request were answered
that a presentation is required, that its credential is revoked, that
registration has not opened or that it read another manifest, each answer would
say that an election with that identifier exists, as plainly as showing it
would. So the presentation that lets a requester see the election has to pass
before anything else about the election is said. Under the other rules, and
under a credential roll naming the community or one of its groups, the
requester the VTC may refuse with a reason already knows the election exists,
and is better served by being told why.

*Rationale for VTI-VOT-018.* An outage is the hardest answer to make give
nothing away. Answering it as for an election that does not exist, as this
chapter first required, hides the election, but tells a member entitled to it
that it does not exist, and gives them no reason to try again. A distinct,
retryable answer serves the member, but if it is given only once the election
has been found and its roll consulted, it is an oracle: a stranger presenting a
credential of the right issuer while that issuer's status list is unreachable
would be told to try again for an election that exists and that no such
election exists for one that does not. Checking the presentation first, on
nothing but what it carries, makes the outage a property of the presentation,
which its holder could observe anyway by fetching the status list itself. What
follows rests on the VTC's own records, which have no outage the request could
reveal: the VTC issued the membership credential of a member party (VTI-VOT-026)
and the authorization credential of each of its groups, and knows their status
without fetching it.

Time is the residual channel. Checking the presentation first equalises its
part, which is the slow, network-bound one; the rest is local, and the
remaining difference is in how long the VTC takes to find, or fail to find, an
election in its own records, which it can make constant. A cache fetched on
demand is a channel between requesters: a status list already held answers
faster, which tells a prober presenting a credential of that issuer that
someone presented one recently — a hint that an election naming that party
exists. Refreshing caches on the VTC's own schedule closes it.

*Note.* The members of a party that is itself a member of the community learn
of an election put to them through a notification of the kind `election`: the
community notifies the party, and the party may relay it to its members with
the community's signature intact (Notifications chapter, VTI-NTF-060 –
VTI-NTF-063).

### Tickets

A community's **voting key** is a protocol key (VTI-KEY-078) under which it
blindly issues election **tickets** — anonymous class credentials of a predicate
credential system [PCS] governed by VTI-CRD-050 – VTI-CRD-054, scoped to the
class of one election.

**VTI-VOT-020** — A VTC MUST issue tickets under a dedicated voting protocol key
used for no other purpose, and under a class that names one election and no
other, using blind issuance as VTI-CRD-050 requires so the VTC never learns the
ticket or any value that could link a cast to its requester.

**VTI-VOT-021** — A VTC MUST decide eligibility for a ticket by the election's
roll rule — its active members; its active members and parties the manifest
lists; only parties the manifest lists; or the holders of a membership
credential for the one identifier the manifest names (a **credential roll**,
VTI-VOT-025) — at the time it issues: from its own records under the first
three rules, and from the presentation the requester makes, checked as
VTI-VOT-025 requires, under the fourth. It MUST NOT issue a ticket to a member
of the community who is not active at that time.

**VTI-VOT-022** — A VTC MUST issue at most one ticket for an election to each
eligible party, and MUST record each issuance durably, before answering, against
the requesting party, under a request that party signed with its membership
identifier (or, for a listed non-member, the identifier the manifest lists; or,
under a credential roll, the identifier VTI-VOT-027 holds the issuance against).
Where a member's identifier is rotated (VTI-MEM-041), the VTC MUST carry their
issuance records to the new identifier, so that rotation never yields a second
ticket for an election.

**VTI-VOT-023** — A voter's agent SHOULD generate the key a ticket is requested
under for that election alone, and MUST derive it as it derives any other key of
the voter's context (VTI-KEY-030).

**VTI-VOT-024** — A VTC MUST NOT issue a ticket for an election after its voting
closes, or for an election that has been cancelled.

**VTI-VOT-025** — Under a credential roll, a VTC MUST establish a party's
eligibility when the party requests its ticket, and MUST NOT establish it, or
fix the roll, when the election is created. The request MUST carry a
presentation of the requester's membership credential for the identifier the
roll names, made by the credential's subject and satisfying VTI-CRD-020 to
VTI-CRD-022 with the community as its audience. The VTC MUST issue a ticket only
where, at the time it issues:

1. the credential's proof verifies and its issuer is the identifier the roll
   names, and, where that identifier is one of the community's groups, the
   community's authorization credential to the group also verifies
   (VTI-DIR-083, VTI-DIR-086);
2. the credential is within its validity period;
3. the party that signed the request is the credential's subject;
4. neither the credential, nor any authorization credential its issuer's
   authority rests on, is revoked or suspended, as its status — its status
   list, or the trust registry its issuer publishes status through — shows at
   that time (VTI-CRD-011, VTI-MEM-030); a credential that carries no status
   mechanism is checked by its validity period alone (VTI-DIR-085);
5. where the roll names the community or one of its groups, the subject is an
   active member of the community, and of the group, in the community's own
   records; and
6. where the roll names any other identifier, that identifier's own membership
   of the community (VTI-VOT-026) is active — neither expired, suspended,
   revoked nor removed — in the community's own records, including its own
   record of the status of the membership credential the community issued it,
   at that time.

Where any of these cannot be determined — a status list or a trust registry
that cannot be reached — the outcome MUST be indeterminate (VTI-CRD-012,
VTI-REG-012), the VTC MUST NOT issue the ticket, and it MUST answer as
VTI-VOT-018 requires, having made the checks of items 2 to 4 that need nothing
of the election before it looks the election up. The VTC MUST NOT retain
the presentation once it has decided, and MUST record with the issuance only
what VTI-VOT-022 and VTI-VOT-027 need (VTI-CRD-042).

**VTI-VOT-026** — A VTC MUST NOT create an election under a credential roll
unless the identifier the roll names is the community's own, the identifier of
one of its groups, or the identifier of a party that is itself an active member
of the community — holding a membership credential the community issued it,
neither expired, suspended nor revoked, as the community's records show at
creation — such as another community, a group of another community, or a
network. It MUST refuse to create one naming any other identifier, and MUST NOT
treat recognition of a party through a trust registry (VTI-REG-020) as
membership for this purpose. The roll MUST name exactly one identifier. A roll
that names a party admits the holders of that party's own membership
credentials, never the members of the parties it lists or recognises in turn
(VTI-REG-024, VTI-VTN-022).

**VTI-VOT-029** — Where a credential roll names one of the community's groups
and the community no longer holds that group, a VTC MUST show the election, and
confirm that it exists, only to a party holding `vtc.elections.manage`
(VTI-VOT-015), and MUST refuse every ticket request for it: to a holder of
`vtc.elections.manage`, as for a roll whose named party is no longer trusted,
and to any other requester as VTI-VOT-017 requires. It MUST NOT treat the
deleted group's identifier as that of a party outside the community.

*Rationale for VTI-VOT-029.* A deleted group has no members in the community's
records, so item 2 of VTI-VOT-015 admits nobody, and its authorization
credential is revoked (VTI-DIR-085), so no credential it issued still proves
anything. What remains is the identifier, and read as a member party's it would
let a holder of an unexpired group credential reach the presentation path of
VTI-VOT-015 item 3 for a roll the community can no longer stand behind.
Managers still see the election, because they are the ones who must cancel it.

**VTI-VOT-027** — Under a credential roll, the party VTI-VOT-022 holds to one
ticket is the subject of the credential presented, never the identifier the
roll names. Where the roll names the community or one of its groups, the VTC
MUST hold the issuance against the member the subject identifies in its
records, so that it follows the member through rotation (VTI-VOT-022). Where
the roll names any other party, the VTC MUST hold it against the subject's
identifier.

**VTI-VOT-028** — Under a credential roll, the number of parties the roll
admits is not known to the community, and a VTC MUST NOT state one. Where it
reports turnout, it MUST report it as the number of counted ballots against the
number of tickets it issued (VTI-VOT-072).

*Rationale for VTI-VOT-020.* A ticket under a class that names one election is
what makes the roll real: a member who left before the roll closed has no ticket,
because no class credential issued for an earlier period stands for this
election. A key used for nothing else means a credential issued for any other
purpose, such as hidden vetting, can never be presented as a ticket.

*Rationale for VTI-VOT-023.* A tag is derived from the voter's key and the
election. A key used across elections leaves every tag of the voter recoverable
together should that key be exposed, including by a future adversary able to
compute discrete logarithms; a key per election limits that to one election.

*Rationale for VTI-VOT-025.* A credential roll lets a community put a question
to a set of people whose list it does not keep — the members of one of its
groups, or of a community, group or network that is itself its member — by
asking each of them, when they
come for a ticket, to show the credential that makes them one. Checking it then,
and not when the election is called, is what keeps the roll honest in both
directions: a person who joins after the election is called holds a credential
when they ask and is admitted, and a person removed in the meantime has a
credential that is revoked or expired and is not. A roll fixed at creation
would have to be a copy of another party's roster, which the community has no
right to and which would be stale by the first ballot. The check is made in the
one exchange in which the community already learns who is asking, so it
learns nothing else about the voter, and the ticket stays blind
(VTI-VOT-020). Where the roll names the community or one of its groups, the
community's own records are the fresher evidence, and a credential that has
not yet expired does not outvote them.

*Rationale for VTI-VOT-026.* A credential roll hands the decision of who may
vote to whoever issues the credentials. Naming any identifier would let
whoever controls it enfranchise anyone they like, and the administrator who
called the election would not see it happen. A party from outside the community
is therefore trusted for this only by being a member of it: admitted by the
community's own decision (VTI-MEM-011), evidenced by a credential the community
issued, and removable by the community's own lifecycle. Recognition through a
registry is a weaker, one-sided relationship and is not enough. The community
itself and its own groups need no such membership, because their
membership credentials already come from the community. Checking that
membership again at each issuance means a party whose membership lapses or is
revoked during an election stops yielding tickets, as a revoked credential
does.

*Rationale for VTI-VOT-027.* The identifier the roll names is shared by
everyone the roll admits; one ticket per roll identifier would be one ticket
for the whole roll. What one ticket per party must count is the person
holding the credential, and the subject is the only identifier of them the
presentation proves.

*Rationale for VTI-VOT-028.* A community cannot count the members of a party
whose roster it does not hold, and an estimate presented as a roll size would
make turnout look like a measurement. Tickets issued is a number the community
does hold, is the bound certification already holds the count to, and says
what turnout can honestly say: how many of those who came for a ticket voted.

### Casting

**VTI-VOT-030** — A cast MUST carry the ballot and a PCS class attestation
(VTI-CRD-051 – VTI-CRD-052), made with the voter's ticket, proving that the
holder holds a ticket of the election's class and binding the election's
identifier, the community, the manifest digest and the ballot's exact bytes so
that it verifies for no other ballot and no other election.

**VTI-VOT-031** — The tag of a cast MUST be a deterministic scoped tag under
VTI-CRD-051 — a function of the ticket's key and the election alone — so that
every cast made with one ticket in one election carries the same tag, while
casts across different tickets or elections remain unlinkable.

**VTI-VOT-032** — A voter's agent MUST validate the ballot against the manifest
before casting, and MUST NOT cast a ballot the manifest does not admit.

**VTI-VOT-033** — A voter's agent SHOULD NOT cast in the same exchange in which
it obtained the ticket, and SHOULD let a random interval pass between the two.

*Rationale for VTI-VOT-033.* The registrar sees when a ticket was requested and
the ballot box sees when a cast arrived. A cast that follows its ticket within
seconds can be paired by time alone if the two operators collude. Without
collusion, the registrar sees casts only as the board publishes them, in
batches (VTI-VOT-054).

### The ballot box

**VTI-VOT-040** — A ballot box MUST admit a cast only if its proof verifies
under the community's registered voting verification key, for the registered
election and its ticket class, with the cast's ballot bound into it, and only
while voting is open.

**VTI-VOT-041** — A ballot box MUST count at most one ballot per tag. Where the
manifest allows a later ballot to replace an earlier one, the latest admitted
ballot under a tag MUST be the one counted; otherwise a later, different ballot
under a tag MUST be refused.

**VTI-VOT-042** — A ballot box MUST answer a cast it has already admitted, sent
again unchanged, with the receipt it first issued, and MUST NOT count it again.

**VTI-VOT-043** — A ballot box MUST answer every admitted cast with a receipt it
signs, naming the election, the cast's position on the board and a board head
that includes it.

**VTI-VOT-044** — A ballot box MUST be able to admit a cast using only the
registration and its own record of tags. It MUST NOT consult the community, or
any record of who holds tickets, to admit one.

**VTI-VOT-045** — A ballot box SHOULD reject a cast at the cheapest check that
fails — the election, the ballot's form, the ticket class, the tag — before it
verifies the proof.

### The board

**VTI-VOT-050** — A ballot box MUST keep, for each election, a board: an
append-only log of every admitted cast, every replacement, every trustee share
and the result, in the form of a Merkle tree log [RFC 9162]. It MUST sign each
head it publishes, and MUST be able to prove the inclusion of any entry in a
head, and the consistency of any two heads.

**VTI-VOT-051** — A VTC MUST obtain and keep a signed head of each of its
elections' boards at least when voting opens, when it closes and when the result
is published, and MUST verify each against the one before. A VTC MAY have its
witnesses sign the same heads. It MUST keep them as long as it keeps the
election, and for an election opened on a community board that is deleted, for
that board's tombstone retention (VTI-BRD-008).

**VTI-VOT-052** — A board MUST be either public, readable by anyone, or private,
readable by the community, by the auditors the manifest names and, for the
inclusion of one cast, by the holder of that cast's receipt. A ballot box MUST
NOT give any other party a private board or any part of it.

**VTI-VOT-053** — A voter's agent SHOULD verify that the receipt's entry is
included in the head the VTC kept at close, and MUST tell the voter if it is not.

**VTI-VOT-054** — Until voting closes, a ballot box MUST publish board entries
and heads, to every reader including the community, only in batches: at most
once in each whole hour of UTC, each batch holding every entry admitted since
the last, and at close. It MAY prove the inclusion of one cast to the holder of
its receipt at any time (VTI-VOT-052), and MUST prove the consistency of any
head it signed, a receipt's head included, with any head it publishes after
signing it. A receipt's head that the box has not yet published (VTI-VOT-043)
is the box's commitment to a board of that size and root holding the receipt's
cast; it becomes verifiable once the batch containing it is published, when the
voter's agent checks the published head consistent with it.

*Rationale for VTI-VOT-051.* A board is only append-only if someone holds an
earlier head to compare against. The community, which already holds signed
checkpoints of its own audit log, is the party with the most interest in the
board staying intact and the least in learning what is on it.

*Rationale for VTI-VOT-054.* The community is the registrar and may read the
board. A board it could poll would show each new cast within seconds, and the
community's own issuance record holds the time of every ticket, so a member who
cast soon after taking a ticket would be paired with their tag without the
ballot box's help. Publishing in hourly batches leaves the registrar the hour
of a cast and no finer, whatever the voter's agent does under VTI-VOT-033.

### Secrecy levels and trustees

**VTI-VOT-060** — An election MUST have one of three secrecy levels: **open**,
whose ballots are published on the board in the clear once VTI-VOT-061 allows; **sealed**, whose ballots are
encrypted to an election key and decrypted after voting closes; or **tallied
encrypted**, whose ballots are encrypted and of which only the totals are ever
decrypted.

**VTI-VOT-061** — A ballot box MUST NOT disclose any result, or any ballot,
before voting closes, and a manifest MUST NOT allow it to. In an open election
each board entry for a cast MUST carry, in place of the cast itself, the cast's
tag and a commitment to the cast: the SHA-256 multihash of the domain label
`vti/vote/commit/v1` followed by a zero byte, then, each prefixed with its
length, a random value of at least 128 bits the box generates for that cast
alone and keeps, and the JCS canonical form [RFC 8785] of the cast as admitted,
as the voting conventions of [TRUST-TASKS] (§10.2) define. Once voting closes
and VTI-VOT-065 and VTI-VOT-066 allow, the box MUST append each committed cast
with its random value, so that anyone who can read the board can check every
entry against its commitment; a VTC MUST NOT certify a result while any
committed cast is unrevealed, or while any reveal does not match its commitment
(VTI-VOT-071). Once the box reveals an election's casts, a voter's agent SHOULD
check that the cast its receipt names is revealed, as the cast it sent, with a
value that recomputes the commitment the receipt's entry carries, and MUST tell
the voter if it is not. An election that is cancelled, or that VTI-VOT-065 or
VTI-VOT-066 keeps closed, reveals no cast, and its agent MUST NOT report that as
a fault of the ballot box.

**VTI-VOT-062** — The election key of a sealed or tallied-encrypted election
MUST be generated jointly by its trustees so that no fewer than the stated
threshold of them can decrypt. The VTC and the ballot box MUST NOT be trustees,
and a trustee MUST NOT hold enough shares to decrypt alone.

**VTI-VOT-063** — In a sealed or tallied-encrypted election, every decryption
MUST be published on the board with a proof that it is correct, and a
decryption MUST NOT be made before voting closes.

**VTI-VOT-064** — In a tallied-encrypted election, every ballot MUST carry
proofs that it encrypts a ballot the manifest admits, and an individual ballot
MUST NOT be decrypted. A manifest whose questions cannot be totalled — rankings and
text — MUST NOT be given this level.

**VTI-VOT-065** — Answers to text questions MUST NOT be disclosed until ballots
under at least as many distinct tags as the threshold the manifest states have
been admitted; the threshold MUST be at least 1 and SHOULD be at least 10, and
in a small group vote (VTI-VOT-067) MUST be at least 2 and MAY be below 10.
Because a revealed or decrypted ballot shows its text answers to everyone who
can read the board, where a manifest asks a text question and the ballots
admitted by close fall short of the threshold, the ballot box MUST NOT reveal a
committed cast (VTI-VOT-061), trustees MUST NOT decrypt (VTI-VOT-063), and the
ballot box, the trustees and the VTC MUST NOT ever disclose any ballot,
decryption or result of the election, its other questions included. Where the
threshold is below 10, the statement a member is shown before they request a
ticket (VTI-VOT-090) MUST say so, and MUST say that a written answer may
identify its author.

**VTI-VOT-066** — An election's eligible class for VTI-CRD-053 is the holders of
its tickets, and every secrecy level of this chapter is anonymous. Under the
first three roll rules (VTI-VOT-021), a VTC MUST NOT open voting where fewer
parties than the deployment's crowd floor are eligible at that time; under a
credential roll the community cannot know that number (VTI-VOT-028). Under every
roll rule, after voting closes the VTC MUST send the ballot box a signed
statement of the number of tickets it issued, which the box MUST record on the
board; and until the board holds a statement of at least the floor registered
with the election (VTI-VOT-012), which MUST NOT be below 10 except in a small
group vote (VTI-VOT-067), the box MUST NOT
reveal a committed cast (VTI-VOT-061) or compute a result, and trustees MUST NOT
decrypt (VTI-VOT-063). A trustee MUST make this check itself, whatever the
ballot box has checked: it MUST verify the statement as the community's for that
election and manifest digest, and MUST NOT decrypt where it is below the larger
of 10 and the crowd floor its own deployment states, even where it reaches the
registered floor. Where the statement is below the registered floor, the ballot
box, the trustees and the VTC MUST NOT ever disclose any ballot, decryption or
result of the election. An election that cannot reach a floor of 10 can be held
under this chapter only as a small group vote. An election registered before this rule runs under the rules
it was registered under.

**VTI-VOT-067** — A **small group vote** is an election whose manifest states
that it is one, for a group too small to hide a ballot in. It is held under
every requirement of this chapter, with these differences:

1. Its crowd floor is 2, in place of the deployment's: wherever VTI-VOT-066
   applies a floor to the election — for opening voting, for registration, for
   the ballot box and for each trustee — that floor is 2, and a ballot box MUST
   refuse to register it under any other. A trustee MUST take that the election
   is a small group vote from the manifest or projection whose digest it
   recorded when it enrolled, and MUST NOT take it from any later statement. A
   trustee MAY decline to enrol in one.
2. A VTC MUST refuse to create one where as many parties as the deployment's
   crowd floor, or more, are eligible at that time, or fewer than 2 are. Under a
   credential roll that names one of the community's groups, it MUST decide this
   by its own records of that group's members; under a credential roll naming any
   other party it cannot, and MUST tell the requester so.
3. The requester MUST choose it expressly. A VTC MUST NOT make it a default,
   MUST NOT choose it because an election would otherwise be refused or
   cancelled, and MUST show any party asked to consent to the creation that the
   election is one.
4. Before a member requests a ticket, the VTC and the voter's agent MUST each
   tell them, prominently and apart from the rest of the statement VTI-VOT-090
   requires, that the vote is not secret and that others may work out how they
   voted; that where only 2 parties vote, each learns from the result how the
   other voted; and, where the manifest asks a text question, that a written
   answer may identify its author. Neither MAY describe the vote as secret,
   private or anonymous, whatever its secrecy level. The voter's agent MUST NOT
   request a ticket until the member has confirmed, for that election, that they
   have been told.
5. A VTC MUST identify the election as a small group vote wherever it shows the
   election or its result, and in the certification of the result. An earlier
   version of a task may have no member to say so. Where a VTC serves one whose
   answer does not carry the manifest, such as a list, it MUST still show the
   election there and not leave it out. Where the answer carries the manifest,
   the VTC MUST refuse the request for a small group vote, so that item 4 holds
   whichever version the member's client uses.

Whether an election is a small group vote cannot change once it is registered
(VTI-VOT-013). An election that is not one, and whose roll falls below the
floor, is not opened (VTI-VOT-066); the community MAY cancel it and create
another, under another identifier, as a small group vote. Where a credential
roll names one of the community's groups and its records show fewer members than
the deployment's crowd floor, a VTC asked to create an election that is not a
small group vote MUST tell the requester that nothing of it will be disclosed
unless enough tickets are issued.

*Rationale for VTI-VOT-067.* A family or a committee may never have ten members,
and a floor that leaves it no vote at all protects nobody. But no protocol can
hide a ballot where the result gives it away: of two voters, each knows the
other's choice by subtracting their own, and in any small group a unanimous
result shows everyone's. Encrypting the ballots does not change this, since it is
the result that tells. So the chapter keeps such a vote honest rather than
secret: it is chosen before anyone votes, it is part of what every cast is bound
to, and each voter confirms that they know. It is never something an election
becomes, because a member who voted under the promise of a crowd would lose it
after the fact; and it is refused to a larger group, so that it is not a way to
lower the protection of a vote that could have had it.

*Rationale for VTI-VOT-066.* A ballot is hidden among the parties who took a
ticket, not among all who could have, and the VTC knows by name who took one
(VTI-VOT-022). Where one member of a hundred takes a ticket, a floor counted over
the hundred is met and the VTC still knows whose ballot is on the board. The
tickets can be counted only once no more are issued, so nothing is disclosed
before voting closes. The cost is that a vote few take part in has no result.

*Rationale for VTI-VOT-065.* A written answer can identify its author by what it
says or how it is phrased, and the fewer the ballots released together, the
easier that is. Small communities and surveys still need written answers, so a
low threshold is disclosed to the member rather than forbidden. The threshold
covers the whole election because a ballot is attested, revealed and counted
whole: withholding the answers from the result alone would leave them on the
board. A community that needs a result however few take part asks its written
questions in a separate election.

*Rationale for VTI-VOT-060.* The ticket keeps a ballot anonymous whatever the
level, so an open or sealed ballot can be published whole, and any question
type can be asked. Encryption at the sealed level hides results until close.
The tallied-encrypted level adds a protection that does not depend on
anonymity: if a ballot were ever linked to its voter — by network address and
time, say — its content was still never decrypted.

### Results and audit

**VTI-VOT-070** — The result of an election MUST be computable by anyone who can
read its board, from the board and the registration alone.

**VTI-VOT-071** — A VTC MUST NOT certify a result it has not itself verified
from the board: every cast's proof, every tag counted once, every decryption's
proof, and the result recomputed. It MUST NOT certify a result whose board head
is inconsistent with a head it kept.

**VTI-VOT-072** — A VTC MUST NOT certify a result whose number of counted
ballots exceeds the number of tickets it recorded as issued for the election,
and MUST give the issuance record of an election to the auditors its manifest
names.

**VTI-VOT-073** — An auditor's finding SHOULD be a verifiable credential whose
subject is the election and the board head audited, stating each check made and
its outcome. A VTC MUST publish with a certified result every such credential
it received.

### Governance

**VTI-VOT-080** — Creating, closing early, cancelling and certifying an election
MUST require `vtc.elections.manage`, except that closing a community board closes
early or cancels the elections opened on it (VTI-BRD-006).

*Rationale for the exception in VTI-VOT-080.* A board's elections are opened only
from a template that a holder of `vtc.elections.manage` set (VTI-BRD-002), which
must allow closing early (VTI-BRD-030). Closing the board ends what that template
started; it cannot open, widen or certify an election.

**VTI-VOT-081** — Creating an election whose manifest marks it binding on the
community SHOULD require consent from a party other than the requester.
VTI-APV-022 governs a node that does not apply it.

**VTI-VOT-082** — The list of ballot boxes a community may register elections
with is configuration that alters trust semantics (VTI-CMP-090), and a change to
it SHOULD require consent from an administrator other than the requester.

### Disclosure

**VTI-VOT-090** — A VTC offering voting MUST publish, and show a member before
they request a ticket for an election, a statement of: who operates the ballot
box; whether the same party operates the VTC; the trustees and their threshold;
the auditors and the board's visibility; whether a later ballot replaces an
earlier one; the crowd floor registered with the election, and that no ballot,
decryption or result is disclosed if fewer tickets than it are issued
(VTI-VOT-066); that the election is a small group vote, where it is one, with
what VTI-VOT-067 requires the member be told; where the manifest asks a text
question, the threshold for
disclosing text answers, that nothing of the election is disclosed if fewer
ballots than it are cast and, where it is below 10, that it is and that a
written answer may identify its author (VTI-VOT-065); under a credential roll,
the identifier the roll names, whether it is the community, one of its groups,
or another party that is a member of the community, and that claiming a ticket
shows the community the member's membership of it (VTI-VOT-025); where the
community puts elections to the members of a party that is itself its member,
that such an election is shown only to a member who presents their membership
credential for that party in reading it, so that reading it already shows the
community that membership, before the member has seen the election
(VTI-VOT-015); and that a member can prove how they voted, so that the community
cannot protect a member against being made to vote a certain way.

### Audit

**VTI-VOT-100** — A VTC MUST record an audit event for the creation, early
closure, cancellation and certification of an election and for each ticket it
issues. An audit record of a VTC or a ballot box MUST NOT pair a voter's
identifier with a tag, a cast or a ballot.

*Open issue.* Under a credential roll that names a party other than the
community, the registrar learns, from the presentation made when a member
reads the election (VTI-VOT-015) or claims its ticket, that the
requester is a member of that party — a fact it may not otherwise hold, about
a person who may not be its member at all. A presentation of a predicate
credential system proof that the requester holds such a credential, under a
pseudonym scoped to the election, would let the registrar enforce the roll and
one ticket per party without learning which member asked. This chapter does not
yet specify it.

*Open issue.* Where a credential roll names a party other than the community or
one of its groups, the registrar cannot follow a rotation of the subject's identifier at that party
(VTI-VOT-027): a member who rotates there during an election, and presents the
credential issued to their new identifier, is a new subject to the registrar.
The count is still bounded by the tickets issued (VTI-VOT-072), but one ticket
per party then rests on the issuing party's credentials carrying an identifier
that survives rotation, which this specification does not yet require.

*Open issue.* This chapter does not provide resistance to coercion or vote
buying: a voter can prove how they voted by revealing their key's tag, and a
later ballot replacing an earlier one mitigates this only partly. Ranked
questions in a tallied-encrypted election would need a verifiable shuffle before
decryption, which this chapter does not yet specify.
