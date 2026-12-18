## Conformance

This section is normative.

This chapter separates two questions that are routinely conflated: whether an
implementation satisfies this specification, and whether a deployment holds its
properties in composition. The first is **conformance**, and it is decided by
tests. The second is **assurance**, and it is decided by evidence. This
specification defines the first and defines an interface for the second.

### Profiles

A **profile** is a named set of chapters. Requirements bind to targets; profiles
group them so that a target can state what it implements without enumerating
requirement identifiers.

| Profile | Chapters |
|---|---|
| `Core` | Trust contexts; Access control and authority; Approvals, consent and step-up; Audit; Identity, DIDs and key management; Sessions and authentication; Client onboarding and lifecycle; Operation surface; Credentials and presentations |
| `Delivery` | Transports, messaging and delivery |
| `Links` | Trigger links |
| `Notifications` | Notifications |
| `Community` | The Verifiable Trust Community; Membership lifecycle and community credentials; The community directory and groups; Community voting; Trust registries and cross-community recognition |
| `Network` | The Verifiable Trust Network |
| `HCP` | The Human Context Protocol at an agent |
| `Payments` | Agent payments |
| `Composition` | Composition requirements |
| `Operations` | Operational and assurance requirements |

### Targets

| Target | `Core` | `Delivery` | `Links` | `Notifications` | `Community` | `Network` | `HCP` | `Payments` | `Composition` | `Operations` |
|---|---|---|---|---|---|---|---|---|---|---|
| VTA | MUST | MUST | MAY | MUST | MAY | MAY | MAY | MAY | MUST | MUST |
| VTC | MUST | MUST | MAY | MUST | MUST | MAY | MAY | MAY | MUST | MUST |
| VTN *(provisional)* | MUST | MUST | MAY | MUST | MAY | MUST | MAY | MAY | MUST | MUST |
| Client | MUST | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MUST | MAY |
| Mediator | MAY | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST |
| Host service | MAY | MUST | MAY | MAY | MAY | MAY | MAY | MAY | MAY | MUST |
| Trust registry | MAY | MAY | MAY | MAY | MUST | MAY | MAY | MAY | MUST | MUST |

*Note on the `Links` profile.* It is MAY for every target because most
implementations neither show nor read codes. A target that reads, produces or
hosts trigger links implements it under VTI-LNK-001.

*Note on the `Notifications` profile.* It binds a target for the parts it
plays. A VTA holds the notifications it accepts for its principal, offers
their list, read and dismissal (VTI-NTF-050), and accepts those its
principal's clients hand to it (VTI-NTF-055), serves collection claims,
collects for the principal's identifiers that no client has claimed unless
collection by default is disabled for their trust context, and holds that
setting for each context, where a context administrator changes it at run time
(VTI-NTF-080 – VTI-NTF-098), so the profile is MUST for it. A client acting for a principal is
bound by VTI-NTF-054 where it receives a notification for an identifier whose
keys the principal's VTA holds, and by VTI-NTF-081 and VTI-NTF-083 where it
collects for one. A VTC or
VTN is bound by the requirements on an originator, a recipient and a relayer
only where it sends, accepts or relays a notification; a VTC that accepts one
is also bound by VTI-NTF-070 – VTI-NTF-074. One that does none of these
satisfies the profile by doing none of them.

*Note on the `HCP` profile.* It is MAY for every target because a VTA is not
required to be an HCP provider, and its requirements (VTI-HCP-001 –
VTI-HCP-100) bind no other target. A VTA that serves its principal's context to
a Context Client over the `hcp/*` Trust Tasks implements it, and is then bound
by every requirement in it, as its chapter states; a VTA that does not is bound
by none of them. The chapter's amendments to VTI-ACL-001 and VTI-TRN-029 stay in
the `Core` and `Delivery` profiles with the requirements they amend.
Implementing the profile is not a claim of HCP conformance, which the chapter
does not make.

*Note on the `Payments` profile.* It is MAY for every target because neither a
VTA nor a VTC is required to offer payments. A VTA that pays on its principal's
behalf is bound by VTI-PAY-001 – VTI-PAY-093; a VTC that holds community cards
is bound by VTI-PAY-001 and VTI-PAY-110 – VTI-PAY-133, and the VTA that holds its
cards by VTI-PAY-001 – VTI-PAY-093; a client is bound by VTI-PAY-001
and, where it enrols a card or a payment approval device, by the requirements on
enrolment. A node that does none of these is bound by none of them.

*Note on the community directory and groups.* The chapter is in the
`Community` profile, and binds a VTC only for what it offers: a VTC that offers
neither a member directory nor groups satisfies it by offering neither.

*Note on the VTN target.* The Verifiable Trust Network has no implementation at
the time of publication, and whether it is a distinct target or a role of the
VTC is an open question stated in its chapter. The target is listed so that the
`Network` profile has something to bind to and so that a first implementation
can claim against it. Should the working group resolve the question the other
way, the target is withdrawn and the `Network` profile binds a VTC claiming the
curation role; no requirement identifier changes either way.

**VTI-CNF-001** — A target MUST satisfy every requirement of every profile
marked MUST for it that binds that target. A requirement that does not bind a
target imposes nothing on it.

**VTI-CNF-002** — An implementation claiming conformance MUST state: the
version of this specification claimed against; the target or targets claimed;
the profiles implemented; and any OPTIONAL behaviour it implements that a peer
may rely on.

**VTI-CNF-003** — An implementation MUST NOT claim conformance to a profile
while implementing a subset of it.

### Requirement identifier areas

Each normative statement carries an identifier of the form `VTI-<AREA>-<nnn>`.
Areas allocated:

| Area | Chapter |
|---|---|
| `CTX` | Trust contexts — identifiers, ancestry, lifecycle |
| `ACL` | Access control and authority — entries, roles, capabilities, scopes, listing, delegation, revocation |
| `APV` | Approvals, consent and step-up |
| `AUD` | Audit |
| `KEY` | Identity, DIDs and key management |
| `TRN` | Transports, messaging and delivery |
| `NTF` | Notifications — the notification, kinds, delivery, acceptance, relaying, the recipient's agent, collection for the principal's identifiers, the `election` kind |
| `SES` | Sessions and authentication |
| `CLT` | Client onboarding and lifecycle |
| `LNK` | Trigger links — the link, its fields, flows, readers, producers and link hosts |
| `OPS` | Operation surface — precedence, documents, versioning, retry |
| `CRD` | Credentials and presentations |
| `VTA` | The Verifiable Trust Agent |
| `HCP` | The Human Context Protocol at an agent — grants, persistent grants, the Management Client, admission, consent, disclosure, entries and their store, credential-backed entries, audit, revocation and notices |
| `PAY` | Agent payments — card data, instruments and scope, limits and the ledger, mandates and approvals, payments and their failure direction, rails and checkout protocols, history and audit, community cards, members' payment approval devices |
| `VTC` | The Verifiable Trust Community |
| `VTN` | The Verifiable Trust Network |
| `MEM` | Membership lifecycle and community credentials |
| `DIR` | The community directory and groups — cards, audiences, discoverability, introductions, groups, group identities and credentials, room and grant bindings |
| `VOT` | Community voting — elections and manifests, tickets, casts, the ballot box and its board, secrecy levels and trustees, results and audit |
| `BRD` | Community boards — boards and their audiences, ideas, notes, the elections opened for ideas, selection, members' acts through the portal |
| `REG` | Trust registries and recognition |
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
