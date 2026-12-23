## Conformance

This section is normative.

This chapter separates two questions that are routinely conflated: whether an
implementation satisfies this specification, and whether a deployment holds its
properties in composition. The first is **conformance**, and it is decided by
tests. The second is **assurance**, and it is decided by evidence. This
specification defines the first and defines an interface for the second.

### Profiles

A **profile** is a named set of chapters. Every normative chapter in this
specification belongs to at least one profile (aside from this chapter, which
governs conformance claims themselves). Requirements bind to targets; profiles
group them so that a target can state what it implements without enumerating
requirement identifiers.

| Profile | Chapters |
|---|---|
| `Core` | Trust contexts; Access control and authority; Approvals, consent and step-up; Audit; Identity and DIDs; Key roles and assurance levels; Key custody, rotation and recovery; Sessions and authentication; Client onboarding and lifecycle; Operation surface; Credentials and presentations |
| `Agent` | The Verifiable Trust Agent |
| `Delivery` | Transports, messaging and delivery |
| `Links` | Trigger links |
| `Notifications` | Notifications |
| `Registries` | Trust registries and cross-community recognition |
| `Community` | The Verifiable Trust Community; Membership lifecycle and community credentials |
| `Network` | The Verifiable Trust Network |
| `Directory` | The community directory and groups |
| `Voting` | Community voting |
| `Boards` | Community boards |
| `Badges` | Community badges |
| `CommunityEvents` | Community events; Community booking pages; Community resources |
| `AgentCalendar` | The member's calendar; Events hosted by a person |
| `HCP` | The Human Context Protocol at an agent |
| `Payments` | Agent payments |
| `Composition` | Composition requirements |
| `Operations` | Operational and assurance requirements |

### Targets

| Target | `Core` | `Agent` | `Delivery` | `Links` | `Notifications` | `Registries` | `Community` | `Network` | `Directory` | `Voting` | `Boards` | `Badges` | `CommunityEvents` | `AgentCalendar` | `HCP` | `Payments` | `Composition` | `Operations` |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| VTA | MUST | MUST | MUST | MAY | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST | MUST |
| VTC | MUST | MAY | MUST | MAY | MUST | MUST | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST | MUST |
| Client | MUST | MAY | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST | MAY |
| Mediator | MAY | MAY | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST |
| Host service | MAY | MAY | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST |
| Trust registry | MAY | MAY | MAY | MAY | MAY | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST | MUST |

*Note on the `Links` profile.* It is MAY for every target because headless or
routing-only implementations neither show nor read codes. Any target that
reads, produces or hosts trigger links implements it under VTI-LNK-001 (a link
host is a Host service claiming `Links`).

*Note on the `Notifications` profile.* It binds a target for the parts it
plays. A VTA holds the notifications it accepts for its principal, offers
their list, read and dismissal (VTI-NTF-050), accepts those its principal's
clients hand to it (VTI-NTF-055), serves collection claims, and collects for
the principal's unclaimed identifiers unless collection by default is disabled
for their trust context (VTI-NTF-080 – VTI-NTF-098), so the profile is MUST for
it. A client acting for a principal is bound by VTI-NTF-054 where it receives a
notification for an identifier whose keys the principal's VTA holds, and by
VTI-NTF-081 and VTI-NTF-083 where it collects for one. A VTC is bound by the
requirements on an originator, a recipient and a relayer only where it sends,
accepts or relays a notification (and by VTI-NTF-070 – VTI-NTF-074 where it
accepts one).

*Note on the `Network` profile (Verifiable Trust Network).* A VTN is a VTC
claiming the `Network` profile (curation role). Where a VTC operates purely as
a one-sided curator and admits no bilateral members (VTI-VTN-010 – VTI-VTN-013),
the bilateral admission lifecycle requirements of *Membership lifecycle and
community credentials* in `Community` impose nothing until two-sided membership
is offered (VTI-VTN-014).

*Note on optional community profiles (`Directory`, `Voting`, `Boards`,
`Badges`, `CommunityEvents`).* Separating optional community applications from
`Community` and `Registries` allows a core membership VTC or a standalone Trust
registry to claim conformance without claiming group directories, elections,
boards, badges, events, booking pages or resource scheduling. Profile
dependencies follow their chapters: `Boards` requires `Voting`; `Badges` and
`CommunityEvents` each require `Directory`; within `CommunityEvents`,
*Community booking pages* and *Community resources* apply where the VTC offers
booking pages or bookable resources on top of *Community events*, and a claim
of `CommunityEvents` states which it offers (VTI-CNF-002); and a Host service
operating an election ballot box implements the ballot-box requirements of
`Voting`.
Earlier drafts placed community voting in `Community`, required of every VTC;
it is now optional, so a VTC that offers no elections conforms, and a party
that needs elections checks that a community claims `Voting`.

*Note on `AgentCalendar`, `HCP` and `Payments`.* Each is MAY because a VTA (or
VTC, for community cards in `Payments`) is not required to offer calendars,
person-hosted events, HCP provider tasks, or agent payments. Where a target
implements one of these profiles, every requirement in the profile that names
that target binds in full. Implementing `HCP` is not a claim of external HCP
specification conformance, which *The Human Context Protocol at an Agent* does
not make.

**VTI-CNF-001** — A target MUST satisfy every requirement of every profile
marked MUST for it that binds that target. A requirement that does not bind a
target imposes nothing on it.

**VTI-CNF-002** — An implementation claiming conformance MUST state: the
version of this specification claimed against; the target or targets claimed;
the profiles implemented; any OPTIONAL behaviour it implements that a peer
may rely on; and, where it claims `CommunityEvents`, whether it offers booking
pages and whether it offers resources.

**VTI-CNF-003** — An implementation MUST NOT claim conformance to a profile
while implementing a subset of it.

### Requirement identifier areas

Each normative statement carries an identifier of the form `VTI-<AREA>-<nnn>`.
Areas allocated:

| Area | Chapter |
|---|---|
| `CTX` | Trust contexts — identifiers, ancestry, lifecycle |
| `ACL` | Access control and authority — entries, roles, capabilities, scopes, listing, delegation, revocation, external scoped grants |
| `APV` | Approvals, consent and step-up |
| `AUD` | Audit |
| `KEY` | Identity and DIDs; Key roles and assurance levels; Key custody, rotation and recovery |
| `TRN` | Transports, messaging and delivery |
| `NTF` | Notifications — the notification, kinds, delivery, acceptance, relaying, the recipient's agent, collection and persona-addressed handlers |
| `SES` | Sessions and authentication — challenges, binding, delegated portal signing keys |
| `CLT` | Client onboarding and lifecycle |
| `LNK` | Trigger links — direct and agent-mediated flows, readers, producers and link hosts |
| `OPS` | Operation surface — precedence, documents, gate pipeline, versioning, retry |
| `CRD` | Credentials and presentations — issuance, status, presentations, PCS anonymous class attestations |
| `VTA` | The Verifiable Trust Agent |
| `CAL` | The member's calendar — context-scoped sync, reminders, feeds, busy time, external calendar connectors |
| `PEV` | Events hosted by a person — persona-hosted events, invitations, invitee registrations, find-a-time |
| `HCP` | The Human Context Protocol at an agent — grants, persistent grants, Management Client, consent, disclosure, store, revocation |
| `PAY` | Agent payments — card data, instruments, limits, mandates, rails, audit, community cards |
| `VTC` | The Verifiable Trust Community — provisioning, authority split, delegated sub-identities, resource-qualified appointments |
| `VTN` | The Verifiable Trust Network — VTC curation role, one-sided listings, acknowledgement, nesting, endorsements |
| `MEM` | Membership lifecycle and community credentials |
| `DIR` | The community directory and groups — cards, audiences, discoverability, introductions, groups, room and grant bindings |
| `VOT` | Community voting — elections and manifests, blind PCS tickets, casts, ballot box and board, secrecy levels, trustees |
| `BRD` | Community boards — boards, ideas, notes, idea elections, selection, facilitators |
| `BDG` | Community badges — community and kudos badges, badge groups, claim codes, Open Badges 3.0 credentials |
| `EVT` | Community events — calendars, audiences, registrations, invitations, sub-identities, tickets, series, anonymous & persona modes, rooms, meetings, polls, feedback, sessions |
| `BKG` | Community booking pages — member and team booking pages, availability, tiers, busy-time integration |
| `RES` | Community resources — bookable rooms, equipment and vehicles, capacity coupling, guest links |
| `REG` | Trust registries and cross-community recognition |
| `CMP` | Composition requirements |
| `OPR` | Operational and assurance requirements |
| `CNF` | Conformance |

**VTI-CNF-004** — An identifier MUST NOT be reused. A withdrawn requirement MUST
be marked withdrawn and MUST retain its identifier.

*Note.* Identifier stability binds from the first Working Group Approved
Deliverable. While this specification is a Working Draft, a requirement may
still be revised in place as the working group settles its substance; each such
revision is recorded in the change log. Implementers tracking a Working Draft
should pin the version they built against.

**VTI-CNF-005** — An area MUST NOT be renamed.

### Coverage

**VTI-CNF-006** — Every requirement in this specification MUST map to at least
one conformance test. A requirement with no test MUST be recorded as a defect in
this specification.

*Note.* VTI-CNF-006 binds this specification and its test suite, not any
conformance target: under VTI-CNF-001 it imposes nothing on an implementation,
and an implementation's conformance does not depend on it. Until the location
of the suite is settled (see below), no requirement yet maps to a test, and the
absence of the suite is itself the recorded defect.

*Rationale.* A requirement nobody can test is a requirement nobody can be held
to, and the gap is invisible from inside the document. Recording it as a defect
in the specification — rather than as a shortcoming of an implementation — puts
it where it can be fixed.

### The test suite

**VTI-CNF-007** — A conformance test MUST validate responses as well as
requests, as required by VTI-OPS-031.

**VTI-CNF-008** — Conformance MUST be claimed against a named version of this
specification and a named profile set, and results MUST be published in a form
that identifies which requirements were exercised.

The location of the suite, and who may change it, are not yet settled. Until
they are, a conformance claim identifies the suite it was run against by
revision, so that a reader can tell which tests a claim rests on.

### The assessment interface

Assurance — whether a deployment's properties hold in composition — is answered
by evidence rather than by a test result, and more than one assessment
programme is expected to exist. This specification therefore defines the
interface and does not name an assessor.

**VTI-CNF-010** — An assessment submission MUST cite the requirement identifier
it concerns.

**VTI-CNF-011** — A submission MUST state a disposition of `supported`,
`refuted` or `indeterminate`.

**VTI-CNF-012** — A submission MUST identify the method used, the artefacts the
disposition rests on, the assessor, and the date.

**VTI-CNF-013** — A submission concerning a composition property MUST identify
the components composed and the versions assessed.

Submissions are recorded in the catalogue in Appendix E.

### Divergence from implementations

**VTI-CNF-014** — A divergence between this specification and an implementation
MUST NOT be read as qualifying the requirement. An implementation that diverges
does not conform to the requirement it diverges from, whatever the reason.

**VTI-CNF-015** — An implementer MAY record a known divergence in the register
in Appendix F, stating the requirement, the observed behaviour and the intended
resolution. Recording a divergence MUST NOT be treated as an exemption from it.

*Rationale.* A register of known divergences is useful in two directions: it
tells a reader evaluating an implementation which requirements to ask about,
and it tells the working group where a requirement is being resisted — which is
sometimes evidence that the requirement is wrong, and is always evidence worth
having. It is stated as non-exempting because a register that grants exemptions
becomes the specification.

### What an assessment does not do

**VTI-CNF-020** — No assessment programme holds normative authority under this
specification.

**VTI-CNF-021** — An assessment MUST NOT alter a conformance status. Conformance
is decided by the tests in this chapter.

**VTI-CNF-022** — Only the working group converts an open proposition into a
requirement.

**VTI-CNF-023** — Where two assessments reach different dispositions on the same
requirement, both MUST be recorded. A disagreement MUST NOT be resolved by
selecting one of them.

*Rationale for VTI-CNF-023.* Two competent assessments disagreeing about
whether a property holds is information about the property, and usually about
the conditions each assessment assumed. Recording only the preferred
disposition destroys the more useful of the two facts.
