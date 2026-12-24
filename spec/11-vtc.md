## The Verifiable Trust Community

This section is normative.

### In plain terms

A community is a club, and a VTC is its membership secretary.

It decides who joins, records who is currently in good standing, and tells
other clubs what it will vouch for. What it deliberately does not do is hold
the members' keys: those belong to each member's own agent. A compromised
secretary can wrongly admit someone, wrongly expel someone, and wrongly vouch
for a stranger — all serious, and all recoverable. A secretary who held
everyone's keys would be a different kind of disaster.

That division is the reason this chapter spends its time saying which decisions
belong to the community and which to the agent underneath it. A decision with
two plausible owners is a decision that gets made twice, differently.

### What this chapter defines

This chapter specifies the community node: what it is, how it is stood up,
which authority decisions belong to it rather than to the VTA beneath it, and
the shared sub-identity and resource-appointment primitives its optional
features reuse.

Together with *Membership Lifecycle and Community Credentials* (how a subject
becomes, remains and ceases to be a member) and *Trust Registries and
Cross-Community Recognition* (what a community publishes and how communities
recognise each other), this chapter defines the **core community surface**
required of every VTC (`Community` and `Registries` profiles). Eight optional
community profiles layer on top without altering the authority model:

- *The Verifiable Trust Network* (`Network` profile): operating a VTC in the
  one-sided network curation role;
- *The Community Directory and Groups* (`Directory` profile): member cards,
  introductions, groups and room bindings;
- *Community Voting*, *Community Boards* and *Community Badges* (`Voting`,
  `Boards` and `Badges` profiles); and
- *Community Events*, *Community Booking Pages* and *Community Resources*
  (`CommunityEvents` profile).

### Provisioning and dependency

**VTI-VTC-001** — A VTC MUST be provisioned on an existing VTA and MUST derive
its identity from it.

**VTI-VTC-002** — The dependency MUST be one-way. A VTA MUST NOT require a VTC
in order to operate.

**VTI-VTC-003** — A VTC's identifier MUST be resolvable by a party with no prior
relationship to the community, using a method satisfying VTI-KEY-001.

**VTI-VTC-004** — A VTC MAY state the identifier form, and whether to list the
`did:scid` alias, that its VTA applies to identities created for the community
(VTI-VTA-036). A VTC that states neither inherits its VTA's configuration. A
VTC MUST accept a member, an administrator or a peer that presents a
`did:webvh` identity, and, where it implements the optional `did:scid:vh:1`
profile (VTI-KEY-003), a `did:scid:vh:1` identity, whatever form it states for
itself, and MUST record each under the identity it presented (VTI-KEY-164).

**VTI-VTC-005** — A VTC that implements the `did:scid:vh:1` profile MUST
recognise a member, an administrator or a peer in either form of a `did:webvh`
log as VTI-KEY-169 provides, and MUST let a member
or an administrator migrate their standing to the other form of the same log on
a request they sign in that form, as it lets them rotate their DID, without
vetting them again. A VTC's own durable identity keeps the canonical form chosen
at creation (VTI-KEY-165).

### Which authority lives where

**VTI-VTC-010** — A VTC MUST NOT create trust contexts and MUST NOT derive keys.
See VTI-ACL-090.

**VTI-VTC-011** — Where a VTC references context identifiers, it MUST evaluate
them using the ancestry predicate defined in the Trust Contexts chapter.

**VTI-VTC-012** — A VTC owns the following decisions and no others in this
specification: admission to the community; the membership state of a member;
recognition of another community; and what the community publishes.

**VTI-VTC-013** — A VTC MUST NOT make key-custody decisions for its members. A
member's keys are the concern of that member's VTA.

*Rationale.* The division is not arbitrary: the VTA holds the material whose
compromise is unrecoverable, and the VTC holds the relationships that can be
re-established. Keeping the two apart means a compromised community can wrongly
admit, wrongly remove and wrongly recognise — all serious, all recoverable —
and cannot take a member's keys.

### Keys and what the community signs

A community's seal is kept by the agent underneath it, not by the secretary.
The VTC answers messages under a key of its own; what the community decides —
who is a member, in which role, endorsed for what, and whether any of that
still holds — is signed by its VTA at the VTC's request, under a key the VTC
never holds.

**VTI-VTC-040** — A VTC's identity SHOULD be at key assurance level 2 or higher
(VTI-KEY-196), and at level 2 or 3 MUST bind its keys to key roles as required by
VTI-KEY-070. Its `operational` and `messaging` keys MUST be derived by its VTA and
delivered under VTI-VTA-030, consistently with VTI-VTC-010. A VTC identity at level
1 is conformant, and is raised in place, not replaced (VTI-KEY-147).

**VTI-VTC-041** — A VTC whose identity is at level 2 or 3 MUST NOT hold its
`attestation` or `update` keys. It MUST
obtain every attestation artefact — membership, role and endorsement credentials,
vetter grants and status lists (VTI-KEY-080) — by a signing request to its VTA,
as required by VTI-KEY-111, and MUST NOT sign an attestation artefact itself.

**VTI-VTC-042** — A service operated alongside a VTC, such as a forge bridge,
MUST have its own identity and keys and MUST sign as itself, as required by
VTI-KEY-076. It MUST be authorized by an access control entry or an attestation
artefact of the VTC, and never by a key in the VTC's identifier document.

**VTI-VTC-043** — A backup of a VTC whose identity is at level 2 or 3 MUST NOT
contain an `attestation` or `update` key, as required by VTI-KEY-112.

*Rationale.* The paragraph that opens this chapter says a compromised secretary
can wrongly admit, remove and recognise. VTI-VTC-041 narrows that further: a
compromised VTC process can ask its VTA for attestations, one at a time, each
parsed, constrained and recorded, and each stoppable by withdrawing the
process's authority — but it cannot mint the community's credentials or
re-publish its status lists on its own, and it cannot rewrite what the
community's identifier means.

### The community authority model

**VTI-VTC-020** — A VTC MUST express its own roles, capabilities, approve scope
and approval rules using the model defined in the Access Control and Authority
and the Approvals, Consent and Step-Up chapters, and MUST NOT define a parallel
model.

**VTI-VTC-021** — An administrative action on the community MUST be subject to
the approval requirements of the Approvals, Consent and Step-Up chapter.

**VTI-VTC-022** — A VTC's policy MUST NOT confer authority. Role ceilings and
capability grants are part of its access control model, and its policy MAY
only refuse what that model permits.

**VTI-VTC-023** — A VTC MUST make each change to its access control written
outside its operation surface — by a party with administrative access to the
host — visible to every remaining administrator, and MUST record each
administrator's acknowledgement of it.

*Rationale for VTI-VTC-023.* The party that operates the host can always change
what is stored, and no control inside the node can prevent it; that is the
recovery path when every administrator is lost. What the node can do is make
the change impossible to miss, so that the administrators' trust in the
community is placed knowing what was done to it.

### Delegated community sub-identities

Several optional community profiles mint dedicated identifiers for community
sub-scopes — such as a community group (VTI-DIR-080) or an event with its own
identity (VTI-EVT-140) — so third parties can verify artefacts issued for that
sub-scope without the VTC holding signing keys.

**VTI-VTC-050** — Whenever a VTC mints a dedicated identifier for a community
sub-scope, that identifier MUST be created on the VTA the VTC is provisioned on
before the sub-scope is recorded. The VTC MUST NOT hold the sub-identity's
keys, and MUST obtain every artefact signed under that identifier by a signing
request to its VTA, held with the custody VTI-KEY-110 and VTI-KEY-111 require
at the community's own key assurance level (VTI-VTC-041).

**VTI-VTC-051** — A delegated community sub-identity's identifier document MUST
NOT carry human-readable names, titles, descriptions, locations, purposes or
member lists of the sub-scope, and MUST NOT advertise a transport endpoint at
which the community does not serve that identifier (VTI-KEY-050).

**VTI-VTC-052** — The community MUST authorize a delegated sub-identity to
issue artefacts by an authorization credential issued by the community to the
sub-identity (`VTI-KEY-080`), carrying status in the community's shared status
set (VTI-CRD-014) where revocable ahead of expiry, and MUST revoke that
authorization credential when the sub-scope is deleted, retired, cancelled or
archived. A VTC MUST NOT consult any artefact signed by a sub-identity to
decide internal authorization at the community (VTI-VTC-020).

### Resource-qualified appointments

Optional community profiles frequently delegate management of one resource
instance — one group, one board, one event, or one meeting role — to an active
member without making them a community-wide administrator.

**VTI-VTC-053** — An appointment of an active member to manage or act in a role
for a specific community resource instance MUST be written on the appointee's
access control entry as a capability qualified by that resource
(`<kind>:<id>`, VTI-ACL-035), sitting beside any administrative role the entry
holds and naming its appointer as delegator (VTI-ACL-070 – VTI-ACL-072). A VTC
MUST refuse an appointment whose appointer does not hold covering authority when
it is written (VTI-ACL-071) or whose appointee is not an active member.

**VTI-VTC-054** — An appointee MAY end their own appointment at any time. Ending
another member's appointment MUST require covering authority at an enclosing or
unqualified scope; peer appointees of the same resource instance MUST NOT end
one another's appointments.

**VTI-VTC-055** — A VTC MUST withdraw every appointment to a resource instance
when that resource is deleted, and every appointment a member holds when that
member departs. When an appointment's appointer departs, the appointment is a
dependant of the appointer's entry and is transferred or suspended under
VTI-ACL-075. When its appointer loses covering authority over the resource, a
VTC MUST NOT leave the appointment standing unexamined: it MUST put the
appointment to eligible administrators for review, the appointment MUST confer
nothing while under review (VTI-ACL-071), and the VTC MUST withdraw it unless
an eligible administrator or covering authority holder re-adopts it as
appointer by the review deadline.

*Rationale for VTI-VTC-050 to VTI-VTC-055.* Defining delegated sub-identities
and resource-qualified appointments once ensures groups, badges, boards and
events share identical custody, PII-free DID documents, single-bit revocation,
peer non-eviction and departed-appointer review without re-deriving a parallel
delegation model per feature.

### Governance binding

**VTI-VTC-030** — A governance framework MAY impose requirements stricter than
this specification, and MUST NOT reduce any requirement of it.

**VTI-VTC-031** — Where community policy is expressed as a credential or other
verifiable artefact, a VTC MUST verify it before applying it, and MUST record
which version of it governed a decision.

**VTI-VTC-032** — A change to community policy that alters trust, privacy,
authority or security semantics is subject to VTI-CMP-090.

*Rationale for VTI-VTC-031.* Policy is the input that decides every other
decision, and a deployment that cannot say which policy governed a past
admission cannot explain that admission afterwards. Recording the version is
what turns "the policy allowed it" from an assertion into a checkable claim.
