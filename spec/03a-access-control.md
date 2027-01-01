## Access Control and Authority

This section is normative.

### In plain terms

Authority in a VTI deployment is written down, one grant at a time, in an
**access control entry**: who the grant is for, what they may do, and in which
trust contexts. Nothing else confers authority — not where a request comes
from, not what key it is signed with, not the fact that the caller managed to
reach the node at all.

A **role** is a ceiling, not a grant: it says the most an entry could be
allowed, and the entry can hold less. And every part of a grant is stated
rather than implied. The most dangerous encoding of authority is the one in
which leaving something out means "everything", because leaving things out is
what serializers do by default.

Taking authority away matters as much as giving it. A revocation that removes
the grants it happened to find, and reports success, has not revoked anything
it missed — so this chapter is as exact about finding every grant beneath a
context as it is about making one.

### What this chapter defines

This chapter defines the model by which authority over trust contexts is
granted, narrowed, exercised, delegated and withdrawn: the access control
entry, roles and capabilities, act and approve scope, listing entries by
context, delegation and revocation, and which node owns which authority
decision. It is expressed over the contexts and the ancestry predicate defined
in the Trust Contexts chapter. When a single grant is not sufficient to
authorize an operation is the subject of the Approvals, Consent and Step-Up
chapter.

### The access control entry

Authority is held in **access control entries**. An entry names a subject and
states what that subject may do.

**VTI-ACL-001** — A node MUST derive every authorization decision from an
access control entry, or — solely for non-administrative operations that an
optional profile explicitly admits under an **external scoped grant** — from a
revocable, expiring grant bounded to one trust context or resource that confers
no standing elsewhere (such as an HCP grant under VTI-HCP-001, a data-room
authority credential under VTI-ACL-110, or a single-purpose invitation or guest
link under VTI-EVT-107 or VTI-RES-013). Configuration, deployment state, network
position and possession of a transport credential MUST NOT confer authority.

**VTI-ACL-002** — An entry MUST carry at least: the subject identifier; the
role; the set of contexts the entry is scoped to; and provenance sufficient to
establish who created it and when. An entry MAY additionally carry: a narrowed
capability set; a narrowed set of key identifiers; an approve scope; a step-up
requirement; an expiry (`expiresAt`); a bootstrap claim deadline (`claimBy`,
VTI-CLT-014); a delegator (`delegator`, VTI-ACL-071); a permission to
re-delegate (`redelegate`, VTI-ACL-073), which when absent does not permit it; a
human-readable label; and ecosystem-defined extension members.

**VTI-ACL-003** — Every field of an entry MUST default to the interpretation
that grants least authority, except where this chapter states otherwise.

**VTI-ACL-004** — An expired entry — one past `expiresAt`, or an unrotated
bootstrap entry past `claimBy` (VTI-CLT-014) — MUST confer no authority. Expiry
MUST be evaluated at every authorization decision, and MUST NOT be evaluated
only when a session is established.

**VTI-ACL-005** — A node MUST NOT interpret an ecosystem-defined extension
member as conferring authority.

#### Every grant is stated, never inferred from a shape

**VTI-ACL-006** — Where an entry narrows the keys its subject may reach, the
narrowing MUST be stated explicitly as one of `all`, `none`, or a non-empty
list of key identifiers.

**VTI-ACL-007** — A node MUST NOT infer a key grant from the absence of a
member or from an empty list. An entry carrying neither an explicit key
narrowing nor an explicit statement that it is unnarrowed MUST be refused.

**VTI-ACL-008** — More generally, a node MUST NOT derive any element of
authority from the absence of a member, the emptiness of a collection, or a
default applied by a serializer. The one exception is a data-room authority
credential issued before VTI-ACL-110 required `purposes`, which VTI-ACL-110
reads as granting `any`.

*Rationale.* Omitting an empty collection is a common and usually harmless
serialization convention. Applied to a grant it is not harmless: it converts
the narrowest authority expressible into the widest, silently, on the wire,
with both ends conforming to their own understanding of the shape and neither
in a position to notice.

The general form is VTI-ACL-008, and it is the rule the two specific ones are
instances of. A grant is a statement about authority; a shape is a property of
an encoder. Where the second is allowed to imply the first, the authority a
deployment holds depends on a library's configuration.

#### Storage of subject identifiers

**VTI-ACL-009** — A node MUST protect the stored subject identifiers of its
entries at rest (VTI-OPR-010), SHOULD index subject lookups under a keyed
one-way function rather than an unkeyed digest, and MUST answer every
authentication or authorization check without disclosing to an unauthenticated
or unauthorized caller the set of subjects it holds entries for (VTI-SES-007,
VTI-OPS-035).

### Roles

A **role** names a coarse position — administrator, initiator, application,
reader, monitor — and determines the maximum set of capabilities an entry can
carry.

**VTI-ACL-010** — A role MUST be treated as a ceiling and MUST NOT be treated
as a grant. What an entry may do is the role's set narrowed by the entry's own,
never widened by it.

**VTI-ACL-011** — A node that encounters a role it does not recognise MUST
treat the entry as conferring no authority, and MUST NOT fall back to a default
role.

The role set and the capability ceiling of each role are recorded in the annex
in Appendix C.

### Act scope: super-administrators and context administrators

The **act scope** of an entry answers: in which contexts may this subject make
a change? It takes exactly three values: `none`, `all`, or a named set of
contexts.

**VTI-ACL-020** — An entry MUST state its act scope explicitly, as one of
`none`, `all`, or a non-empty list of context paths.

**VTI-ACL-021** — An implementation MUST NOT infer act scope from the presence,
absence or emptiness of a list. In particular, an empty list MUST NOT be read
as `all`, and MUST NOT be read as `none`: it is not a valid act scope and MUST
be refused.

**VTI-ACL-022** — An entry whose act scope is `all` is a
**super-administrator**, and MUST be able to act in every context of the node.
An entry whose act scope names contexts, and whose role is administrative, is a
**context administrator** of those contexts: it MUST be able to administer them
and every descendant of them, and MUST NOT be able to act anywhere else.

**VTI-ACL-023** — Act scope and role are independent members. A node MUST NOT
compute either from the other, and MUST refuse an entry that omits either.

*Rationale.* Authority is the thing this model exists to state, so it is stated
rather than encoded. An encoding in which the same empty list means "everywhere"
for one role and "nowhere" for another cannot be read correctly without knowing
both members, which means every call site is one omission away from inverting a
grant — and the two readings are not adjacent errors, they are opposites.

Requiring the explicit form removes the class rather than warning about it: a
reader that sees `"act": "all"` cannot mistake it for `"act": "none"`, and a
reader that sees an empty list has encountered a malformed entry rather than a
grant it must interpret. Appendix F records the encoding a current
implementation uses instead, and the migration that follows from this
requirement.

### Capabilities

A **capability** names a single power that can be gated separately from the
role that ordinarily implies it.

**VTI-ACL-030** — The effective capability set of an entry MUST be the
intersection of the role's ceiling with the entry's own set, together with any
additive capability explicitly granted to the entry.

**VTI-ACL-031** — A grant naming a capability outside the role's ceiling MUST
be refused when it is written. An implementation MUST NOT accept such a grant
and silently omit the capability.

**VTI-ACL-032** — A node MUST NOT treat a capability it does not recognise as
granted.

**VTI-ACL-033** — An **additive capability** is one that no role implies.
Granting an additive capability MUST require unrestricted act authority, and an
entry MUST NOT acquire one by virtue of its role. A delegation within a service
may carry an additive capability its writer holds without it, as VTI-CTX-042
provides.

**VTI-ACL-034** — Where an entry carries a narrowed set of key identifiers,
that set MUST intersect the authority conferred by the entry's context scope,
and MUST NOT widen it.

The capability set is an extensible registry. The capabilities registered at
the time of publication are listed in Appendix C.

*Rationale for VTI-ACL-031.* Silently dropping an unauthorized capability
produces an entry that does not say what its author believed it said. Refusing
it by name sends the author back to the role, which is the decision that
actually needs revisiting.

*Rationale for VTI-ACL-032.* A registry that can grow means a node will
eventually read an entry naming a capability defined after that node was built.
The capability a node has never heard of is precisely the one it has no basis
for granting, and requiring the refusal to be explicit means the decision is
written down rather than arrived at by whichever way the parser happens to
fail.

**VTI-ACL-035** — A capability MAY be qualified by a resource the node owns.
A qualified capability MUST confer authority only over that resource and the
resources it contains; an unqualified one confers it over every resource of
its kind.

**VTI-ACL-036** — A resource qualifier MUST NOT name a trust context. Authority
within the context tree is expressed by act scope alone.

**VTI-ACL-037** — A capability grant MUST confer nothing without a live entry
for the same subject, and a subject MUST NOT grant a capability, at any
qualifier, wider than one it holds itself (see VTI-ACL-071).

*Rationale for VTI-ACL-035 – 037.* Some authority belongs to a part of a node
that is not a context — one repository namespace at a community, one policy
purpose — and expressing it as a context label either invents contexts a node
may not create (VTI-ACL-090) or gives the label a meaning nothing enforces.
Qualifying the capability keeps that authority in the one model, bounded the
way every other delegation is.

#### Signing as an identity

**VTI-ACL-111** — The capability to obtain an attestation artefact signed as an
identity the node holds, with that identity's `attestation` keys
(`sign-attestation`, Appendix C.2; VTI-VTA-009), MUST be held in one of two ways
only: implied by an administrative role, for the identities within the entry's
act scope and, for the node's own identity, only by unrestricted act authority;
or by an explicit grant qualified by the DID of one identity (VTI-ACL-035), to a
non-administrative entry whose role's ceiling admits such a grant. A node MUST
refuse, when written, an unqualified explicit grant of it, a qualified grant to
an entry whose role's ceiling does not admit one (VTI-ACL-031), and a qualified
grant to, or kept on a change of role to, an administrative entry. The
capability conferred by an explicit grant MUST cover the identity the grant
names alone, and only while the grantee's act scope reaches the context that
identity belongs to; it MUST NOT be implied by the grantee's role, by any other
signing capability the entry holds (VTI-VTA-007), or by a grant for another
identity.

**VTI-ACL-112** — An explicit grant of `sign-attestation` for an identity is
delegated authority, bounded by its **writer**: the entry that wrote it,
followed through that entry's rotation (VTI-ACL-052 item 1, VTI-CLT-025):

1. A node MUST refuse, when written, a grant whose writer does not itself hold
   `sign-attestation` for that identity, and, where the identity is the node's
   own, a grant whose writer is not a stored entry with unrestricted act
   authority.
2. Under VTI-ACL-071, a node MUST NOT honour a grant whose writing entry is no
   longer live or no longer holds `sign-attestation` for that identity, nor,
   for the node's own identity, one whose writing entry no longer has
   unrestricted act authority, and MUST check both at each use, not only when
   the grant is written.
3. The test follows the writing entry, never its subject: a grant whose writing
   entry has expired, or has been removed for any reason other than a rotation,
   MUST NOT be honoured again, even if the same subject is later enrolled or
   granted anew (VTI-ACL-087, VTI-ACL-088); only a party that holds the
   capability stating the grant anew restores it.
4. A grant written by a party with no stored entry, an offline writer included,
   has no writing entry and MUST NOT be honoured.
5. A write of the grantee's entry by another party, including a change of its
   role, MUST be refused unless that party holds `sign-attestation` for the
   identity of every grant the resulting entry carries (VTI-ACL-053). A grant
   for an identity the entry carried before the write and still carries after it
   is **unchanged** and keeps its writer, even where the write replaces the
   whole capability list; a grant for an identity the entry did not carry before
   the write is **stated anew** and takes that party as its writer. This rule
   never refuses a write that only removes a grant, nor the removal or
   revocation of the grantee's entry.

*Rationale for VTI-ACL-111 and VTI-ACL-112.* An identity's seal is the one key
whose signatures others rely on as that identity's decisions, so the authority to
use it is bounded by the identity, not by the role of the entry that holds it.
What a qualified grant confers is the same on any entry that may carry one: one
identity's artefacts, parsed and recorded by the agent, never the key and never
another identity's. The role decides only what else the entry may do, which is
why the roles that admit the grant are a matter for the annex. A node's service
process needs its own seal and, often, other powers at the same agent, such as
minting the keys of the rooms it owns; it has one entry, and forcing a choice
between them would push an operator towards the administrative role, which
implies the capability for every identity in its scope and carries much else
besides. An administrative entry never carries a qualified grant: for the
identities in its scope the grant would be redundant, and for the node's own
identity the route is unrestricted act authority, which a grant must not
substitute for.

VTI-ACL-112 is what stops a holder from widening its own seal: it cannot write
its own entry (VTI-ACL-052), and no writer can confer the capability for an
identity it does not hold it for. The lapse check is VTI-ACL-071 applied to this
grant: a grant outlives no change in its writer's authority, so removing or
narrowing the writer, or revoking it, ends the grants it wrote unless an
adopting entry that still holds the capability takes them over (VTI-ACL-075)
or a party that holds it states them anew. Removal is final for the grant
because the test follows the entry: a revoked administrator enrolled again is a
new entry, and reviving its old grants would hand back authority the revocation
took away. For the node's own identity
holding the capability is not enough at write or at use, because a context
administrator whose scope reaches the context of the node's identity would
otherwise read a grant from it as no wider than its own (VTI-ACL-037); only an
entry with unrestricted act authority confers that seal, and the grant lapses
when its writer stops being one. The writer is followed through rotation because
rotation moves the entry itself to a new subject without widening its authority.
A third party that rewrites the grantee's entry is held to VTI-ACL-053 like any
other writer of it, so it cannot keep a grant it could not itself have written.

### Approve scope

The **approve scope** of an entry answers a question independent of the act
scope: in which contexts may this subject bless a change made by someone else?

**VTI-ACL-040** — Approve scope MUST be represented independently of act scope,
MUST take the same three values, and MUST default to none.

**VTI-ACL-041** — An entry with act scope none and a non-empty approve scope —
a **least-privilege approver** — MUST be expressible, and MUST be able to
satisfy an approval requirement in the contexts its approve scope covers while
being unable to initiate any change.

**VTI-ACL-042** — A subject MUST NOT confer approve authority wider than the
approve authority it holds itself.

*Rationale.* Separating the two axes is what makes an approver account safe to
hand out. An approver whose authority to approve implies authority to act is
not a control; it is a second way to do the thing the control exists to gate.

### Visibility and management of entries

**VTI-ACL-050** — A caller MUST be able to modify an entry only where the
caller's act scope covers the entry's reach (VTI-ACL-084): every context in the
entry's act scope and in its approve scope, and, where the reach is `all` —
including an entry whose act and approve scopes name no context — only where the
caller's act scope is unrestricted. Overlap is sufficient for reading
(VTI-ACL-051) and is not sufficient for modification or removal.

**VTI-ACL-051** — A caller MUST be able to read or list an entry where
VTI-ACL-050 permits modification, and additionally where the entry's approve
scope reaches the caller.

**VTI-ACL-052** — A subject MUST NOT modify its own entry, except:

1. by the self-service rotation defined in the Client Onboarding chapter, which
   moves an entry to a new subject identifier while preserving its authority
   exactly;
2. to change the entry's human-readable label and nothing else. The label
   confers no authority (VTI-ACL-001). A node MUST record such a change in its
   audit trail, and SHOULD show a label its subject set as self-set wherever it
   shows the label to another party; or
3. in single-administrator mode (VTI-APV-022), where the subject's entry has
   unrestricted act scope. The modification MUST be authorized by the
   subject's re-authentication bound to that operation under VTI-APV-015, MUST
   be audited at the node's highest severity, and MUST NOT leave the node
   without an entry with unrestricted act scope.

**VTI-ACL-053** — A caller MUST NOT create or modify an entry, for any
subject, that would hold authority the caller's own entry does not hold. In
particular, the resulting entry's role MUST NOT exceed the caller's, its
effective capability set MUST be contained in the caller's (additive
capabilities are governed by VTI-ACL-033 instead), where the caller's entry
narrows the keys it may use the resulting entry MUST be narrowed to a subset of
them, where the caller's entry carries an expiry the resulting entry MUST
carry one no later, where the caller's entry carries a step-up requirement the
resulting entry MUST carry one at least as strict, its purposes MUST be a subset
of the caller's (VTI-ACL-107, VTI-ACL-110), it MUST NOT permit re-delegation
the caller's entry does not permit (VTI-ACL-073), and its approve scope MUST
satisfy VTI-ACL-042. Every member that narrows authority — those named here and
any a profile defines — MUST be at least as narrow in the resulting entry as in
the caller's. A caller
whose entry still carries a `claimBy` deadline — one not yet cleared by
rotation (VTI-CLT-014, VTI-CLT-025) — MUST NOT create or modify an entry for any
subject other than itself, so that authority written by an unclaimed bootstrap
identifier cannot outlive its claim window. A node MUST evaluate this against
the caller's stored entry, not against a credential that summarises it, and
MUST refuse the write of a caller that has no live entry.

**VTI-ACL-054** — *Withdrawn.*

**VTI-ACL-055** — *Withdrawn.*

**VTI-ACL-056** — *Withdrawn.*

**VTI-ACL-057** — *Withdrawn.*

**VTI-ACL-058** — *Withdrawn.*

*Note.* VTI-ACL-054 through VTI-ACL-058 defined a separate hand-off marker and
successor-entry rollover so that a short-lived bootstrap entry could establish a
longer-lived steady-state entry without violating VTI-ACL-053's expiry bound.
They are withdrawn in favour of the entry's `claimBy` bootstrap claim deadline
(VTI-ACL-002, VTI-CLT-014, VTI-CLT-029): the enrolling administrator sets both a
short `claimBy` window for the initial rotation and the grant's full `expiresAt`,
and one atomic self-service rotation (`acl/swap-key`, VTI-CLT-025) clears
`claimBy` on the same entry while preserving its provenance, creator record and
`expiresAt`.

*Rationale for VTI-ACL-050.* An entry acting in two contexts carries one
capability set, one key narrowing and one expiry, and they apply in both. An
administrator of one of the contexts who may edit the entry therefore changes
what its subject may do in the other, and one who may delete it revokes the
subject from a context it does not administer. Overlap answers whether the
caller has a legitimate interest in the entry; it does not make the caller the
authority for all of it.

*Rationale for VTI-ACL-052 and VTI-ACL-053.* Each closes the other's bypass.
Forbidding a subject to edit its own entry is empty if it may instead write a
wider entry for a second identifier it controls, scoped to the same context;
bounding what a caller may grant is empty if the caller may simply raise its
own bound first. Every axis on which an entry can be narrowed is an axis on
which it can be widened again, so the bound is stated for all of them rather
than for the role and the context list alone — clearing a capability
narrowing, dropping a key filter or lifting an expiry is a grant, and is
bounded like one. The rotation carved out of VTI-ACL-052 cannot be used for
the same purpose, because VTI-CLT-029 requires it to preserve every one of
those axes exactly. Nor can the label: it is on no axis of authority, so a
subject relabelling itself gains nothing a bound could have withheld. What it
can do is mislead, by naming itself as something it is not, which is why the
change is audited and shown as self-set. The single-administrator exception is
the case where the rule has no one to protect: in that mode the
administrators are one person (VTI-APV-022), and a holder of unrestricted act
scope already holds every axis, so the edit cannot widen anything; the person
who would otherwise make the edit for it is the same person. The exception
carries the mode's own conditions — a gesture bound to the operation, the
highest audit severity — and keeps the one consequence that cannot be undone
from inside the node: an edit that would leave no unrestricted entry is
refused.

*Rationale for `claimBy` vs. VTI-ACL-053.* Onboarding hands a bootstrap
identifier a short claim window (`claimBy`, VTI-CLT-014) while fixing the
grant's full lifetime (`expiresAt`, bounded by VTI-ACL-053 against the enrolling
administrator). Rotating before `claimBy` via VTI-CLT-025 moves the same entry
onto the client's freshly minted long-term key and clears `claimBy`, without
needing a second entry or relaxing VTI-ACL-053 for time-boxed entries.

*Offline writers.* VTI-ACL-052 and VTI-ACL-053 bound callers: parties whose
requests a running node authorizes. A node's operator writing an entry directly
to the node's storage while the node is stopped, for example to enrol the
first administrator or to recover a node that has lost every administrator, is
not a caller. The node makes no authorization decision about the write, and no
entry could bound it: whoever can open the node's storage and its seed already
holds every key the node holds. The requirement that a caller with no live
entry is refused therefore does not apply to such a writer. It applies in full
to every request the node receives, whatever the requester's configuration,
deployment state or network position (VTI-ACL-001). An offline write is made
visible rather than prevented: it is an entry's creation or modification, and
VTI-AUD-001 requires it to be recorded like any other. One grant is the
exception: a `sign-attestation` grant written offline has no stored writing
entry to be re-checked at each use, so it is never honoured (VTI-ACL-112); an
administrator enrolled offline writes it once the node runs.

**VTI-ACL-059** — Where no trusted party can write to a node's storage — a node
in a trusted execution environment whose host is not trusted, for example — its
operator MAY enrol the first administrator offline by placing that
administrator's public bootstrap identifier (VTI-CLT-001, VTI-CLT-003) in the
node's configuration, for the node to write as an entry when a request signed
under it claims the node. Such a configured claim identifier is an offline
write (*Offline writers*, above) and not a grant of standing by configuration
(VTI-ACL-001), only where all of the following hold, and a node MUST refuse the
claim otherwise:

1. the identifier was fixed before the node first ran, and is part of the
   configuration the node attests — measured into its image, or delivered in a
   configuration the node verifies and covers by its attestation — so that a
   party verifying the node can verify the identifier too;
2. the claim is a request signed under that identifier that names the node's
   own identifier, and the node refuses a claim naming any other;
3. the node honours one claim only, and none once any administrator entry
   exists, whether the claim wrote it or not;
4. the entry the claim writes is a bootstrap entry (VTI-CLT-014): it carries a
   `claimBy` deadline, and its holder rotates it under VTI-CLT-025 onto a
   long-term identifier the client mints, which clears `claimBy` and keeps the
   entry's role, scope and `expiresAt` (VTI-CLT-029);
5. the node sends no key material in its answer (VTI-CLT-002); and
6. the claim, and the entry it writes, are recorded under VTI-AUD-001.

Where a host the node does not trust delivers the configuration, the host is
the enrolment channel, and VTI-CLT-015 and VTI-CLT-016 apply to it: the
operator SHOULD confirm the identifier in the node's attested configuration
before relying on the node, and a client whose claim is refused MUST report it
to its operator as a possible substitution (VTI-CLT-016).

*Rationale for VTI-ACL-059.* A node whose storage only an untrusted host can
reach cannot be enrolled by writing to that storage, and a first-boot claim
open to whoever reaches the node first takes standing from deployment state
alone, which VTI-ACL-001 forbids. Naming the identifier in attested
configuration is the same act as an offline write — the operator decides,
before the node runs, who its first administrator is — carried by the only
channel such a node has. The bounds keep it to that act: one claim, fixed in
advance, verifiable from outside, conferring nothing once an administrator
exists, and leaving a bootstrap entry that its claim deadline retires if the
hand-over to a long-term key never completes. Because `claimBy` is distinct
from `expiresAt` (VTI-CLT-014), rotating off the claim key leaves a standing
administrator rather than one that expires with the bootstrap window, so no
separate hand-off mechanism is needed.

*Rationale for VTI-ACL-051.* Reading an entry and managing it are different
powers. An approver needs to see the grants it is being asked to bless
decisions about; it does not thereby need to be able to change them.

### Listing entries by context

A filter over a context expresses one of two opposite questions, and a caller
that cannot say which one it means will sometimes be given the other.

**VTI-ACL-060** — A listing filtered by context MUST support an explicit
direction with the following values:

| Direction | Question | Predicate |
|---|---|---|
| `acting-in` | Who may act in this context? | the entry's scope is an ancestor-or-self of the queried context |
| `subtree` | What is granted beneath this context? | the queried context is an ancestor-or-self of the entry's scope |
| `any` | Whose authority touches this subtree? | either predicate holds |

**VTI-ACL-061** — A node MUST refuse a listing that filters by context without
stating a direction. A node MUST NOT apply a default direction.

**VTI-ACL-062** — A node MUST refuse a direction value it does not recognise,
and the refusal MUST name the valid values. A node MUST NOT substitute a
default for an unrecognised direction.

**VTI-ACL-063** — A node MUST refuse a direction given without a context.

**VTI-ACL-064** — An entry with unrestricted act scope MUST NOT appear in a
`subtree` answer, and MUST appear in an `acting-in` or `any` answer.

**VTI-ACL-065** — An entry naming contexts both inside and outside the queried
subtree MUST appear in the `subtree` answer.

**VTI-ACL-066** — Where a listing is paginated, the pagination cursor MUST bind
the direction it was minted under, and a node MUST refuse to resume a cursor
under a different direction.

*Rationale.* A caller sweeping a subtree in order to revoke it needs the second
question. Asked with the first, it receives precisely the entries that are not
being revoked — the ancestors keeping their authority — and none of the
leaf-scoped grants the sweep exists to cut. The answer is short rather than
empty, so it looks complete. Once nested contexts exist the natural
least-privilege layout is a leaf context per purpose, which is exactly the
layout that makes the omission total.

There is no default direction because there is no safe one. Either default
answers a question the caller did not ask, in a form indistinguishable from the
question they did ask, and the caller most likely to be harmed is the one
performing a revocation. Requiring the direction costs a parameter; supplying
one costs a containment failure. Appendix F records that a current
implementation defaults to `acting-in`.

The two edges in VTI-ACL-064 and VTI-ACL-065 are deliberate. An unrestricted
entry names no context, so it is not a grant *of* the branch; including it
would hand a caller revoking a compromised branch its own super-administrator
to delete. An entry straddling the boundary does hold a grant inside the
branch, so omitting it would under-report exactly the case the direction exists
to surface.

### Delegation

A **delegate** is a subject acting for another — a client, a device, a software
agent. Delegation in a VTI deployment is expressed as an access control entry
and by no other means.

A **delegation** is authority written so that it is drawn from, and stands or
falls with, another entry's: the **delegating entry**, whose subject is the
**delegator**. The authority so written — an entry, or a grant carried on one —
is the **delegated entry**. A delegated entry names its delegator: an entry by
its `delegator` member, an explicit `sign-attestation` grant by its writer
(VTI-ACL-112), an appointment by its appointer (VTI-VTC-053), and a capability
provisioned through a group by the subject who bound the group's grants
(VTI-DIR-102). The delegating entry is the delegator's entry under which the
delegation was written, followed through that entry's rotation (VTI-ACL-052
item 1, VTI-CLT-025). Every other entry is an **ordinary entry**: its writer is
bounded when it writes (VTI-ACL-053), and its authority does not lapse when its
writer's does. An entry written offline (*Offline writers*, above) names no
delegator and is an ordinary entry.

**VTI-ACL-070** — Delegated authority MUST be expressed as an access control
entry. A node MUST NOT infer authority from the fact that a subject is able to
execute a protocol, hold a key, or reach an endpoint.

**VTI-ACL-071** — A delegated entry MUST NOT hold authority its delegating
entry does not hold at the moment the delegation is written, and MUST NOT
retain authority the delegating entry has since lost; a node MUST check both at
each use, not only when the delegation is written. A delegated entry whose
delegating entry is no longer live MUST confer no authority. This requirement
binds delegations only; an ordinary entry is bounded by VTI-ACL-053 when it is
written, and when its writer departs it is transferred or suspended under
VTI-ACL-075.

**VTI-ACL-072** — A node MUST be able to determine, for any action taken by a
delegate, the entry that authorized it and the subject that created that entry.

**VTI-ACL-073** — **Re-delegation** is the writing of a delegation whose
delegating entry is itself a delegated entry. It MUST be refused unless that
entry's `redelegate` member states that it is permitted (VTI-ACL-002), and a
re-delegated entry MUST NOT be wider in any axis than the entry it derives
from.

*Rationale.* Protocol capability is not authority. An agent that can construct
a well-formed request, reach the node, and authenticate has demonstrated
exactly that and nothing about whether the action was granted to it. This
requirement is the local form of the composition requirement on delegation
lineage.

*Rationale for VTI-ACL-071.* A delegation acts for its delegator, so it can be
worth no more than the delegator's authority is now, at every use. An
administrator's ordinary writes are different: they are the node's decisions,
made by someone entitled to make them at the time, and narrowing the
administrator does not unwind them. They are answered for by someone else only
when the administrator departs (VTI-ACL-074 – VTI-ACL-079). A writer that means
an entry to act for it — an entry for its own software agent or device —
writes it as a delegation.

#### When a writer departs

Authority a node holds on someone's word needs someone whose word it still is.
An administrator who leaves takes their own authority with them, but the
entries, delegations, appointments and records they wrote stay behind; this
section requires each of those to be taken over by an administrator who is
still entitled to have written it, or to stop working until one does.

**VTI-ACL-074** — A **departure** is the removal of an entry by the node's
revoke operation, including every removal made by a sweep (VTI-ACL-081), its
lapse at its expiry or `claimBy` deadline, its withdrawal under VTI-ACL-078, or
any other removal of the entry by the node, such as its removal because the
context it was scoped to, or the identity it was held for, was deleted, or the
replacement of a provisioning entry by the entry it is rolled over to. A rotation (VTI-CLT-025) is not a departure: it moves the entry
to a new subject, and everything that depends on the entry moves with it.
Removing `service-owner` from an entry is a departure for the dependants it
wrote under that capability (VTI-CTX-045 item 2). So is a **move** of the entry
of a service owner or a sub-service to another context — a change of its act
scope that both takes contexts away and gives others — for the dependants it
wrote within the service and no longer covers, although the entry stays. The
**dependants** of a departing entry are every entry it wrote or names as
delegator (VTI-ACL-071), every appointment or group binding naming it as
appointer or delegator (VTI-VTC-053, VTI-DIR-102), and every record by which
this specification makes it the creator or owner of an object, including the
creator record of a context (VTI-CTX-029). A node MUST record, with each
entry, appointment, binding and creator record it writes, the entry that wrote
it, so that the dependants of any entry can be determined. An amendment by
another writer MUST NOT change that record; only a transfer (VTI-ACL-075,
VTI-ACL-077) does.

**VTI-ACL-075** — A node MUST NOT leave a dependant of a departed entry
standing on that entry's authority. In the same atomic operation as the
departure, the node MUST either:

1. **transfer** the dependant to an **adopting entry**: a live entry, other
   than the departing one and other than the dependant itself, that holds an
   administrative role — or, for a dependant whose reach lies wholly within a
   service, is a service owner of that service whose reach covers it
   (VTI-CTX-040, VTI-CTX-041) — and could itself write the dependant at that moment
   under VTI-ACL-052 and VTI-ACL-053 (and, for a delegation, VTI-ACL-071). The adopting entry becomes the dependant's
   writer, delegator, appointer, creator or owner in place of the departing
   entry. A transfer MUST NOT otherwise change the dependant; or
2. **suspend** the dependant: until it is re-established (VTI-ACL-077) or
   withdrawn (VTI-ACL-078), a suspended entry, appointment or binding MUST
   confer no authority, and an object whose creator or owner record is
   suspended MUST accept no action that rests on that record.

A node that cannot record the transfer or suspension of every dependant MUST
NOT remove the entry, or move it. A departure by lapse or by withdrawal, which no caller
directs, MUST suspend every dependant. A departure by any other removal that is
not the revoke operation, by the removal of `service-owner`, or by a move of an
entry within a service (VTI-CTX-045 item 2), MUST transfer a dependant only to
an adopting entry that the removing or moving operation itself names, and MUST
suspend every other.

**VTI-ACL-076** — A node MUST refuse the revoke operation on an entry that has
dependants unless the request states their disposition: an adopting entry, or
suspension. The node MUST transfer to a stated adopting entry every dependant
it meets VTI-ACL-075 item 1 for, MUST suspend the rest, and MUST report which
it did for each. A node MUST NOT choose an adopting entry the caller did not
state. Where the request states that the departing entry is compromised, the
node MUST suspend every dependant and MUST NOT transfer any in that operation,
whatever adopting entry the request states.

**VTI-ACL-077** — **Re-establishing** a suspended dependant is its transfer,
after the departure, to an adopting entry that meets VTI-ACL-075 item 1 at
that moment, on the request of the adopting entry's holder. A node MUST refuse
it otherwise. A node MUST NOT re-establish a dependant that has been
withdrawn, that has passed its expiry, or whose subject holds a revocation
record overlapping its reach (VTI-ACL-086), and re-establishing MUST NOT widen
the dependant in any axis. A dependant that was not re-established is restored
only by being written anew.

**VTI-ACL-078** — A node MUST disclose each suspended dependant, with the
departed entry, how it departed and its deadline, to every administrator whose act scope covers
it (VTI-ACL-009), and MUST withdraw it if it is not re-established within a
review period the node states. A node SHOULD NOT state a review period longer
than thirty days. Withdrawing a suspended dependant removes it, or its
creator or owner record, and is not a revocation (VTI-ACL-083). A withdrawn
entry is itself departing (VTI-ACL-074), so its own dependants are suspended in
turn.

**VTI-ACL-079** — A node MUST record an audit event (VTI-AUD-001) for every
transfer, suspension, re-establishment and withdrawal under VTI-ACL-075 –
VTI-ACL-078, identifying the departed entry, the dependant and, for a
transfer or re-establishment, the adopting entry.

*Rationale for VTI-ACL-074 – VTI-ACL-079.* An administrator's writes are made on
their authority; once they have gone, a node that keeps those writes in force
is acting on the word of someone it no longer trusts, and a node that unwinds
them all turns one removal into an outage. The rule takes neither course:
everything the departing entry stands behind is either taken over, in the
same operation, by an administrator who could have written it now — so that
the node can always name someone answerable for it — or stops working until
one does. An ordinary departure is therefore seamless when the remover names
an adopter, and a removal can never quietly leave authority behind it. A
compromise is the exception that transfers nothing: an attacker's writes and
the administrator's own are indistinguishable at the moment of revocation, so
each must be examined before anyone stands behind it. Requiring the
disposition to be stated keeps the choice with the caller, who knows which
case it is, rather than with the node. A lapse at expiry has no caller, so it
suspends. Narrowing an entry, or moving one that belongs to no service, is not a
departure: its dependants are delegations or appointments only where they were
written as such, and those are already bounded at each use (VTI-ACL-071,
VTI-VTC-055). Moving an entry of a service is one: what it wrote there stood on
its place above it, and would otherwise confer nothing unnoticed and take effect
again if the entry were ever moved back.

### Revocation

**VTI-ACL-080** — Removing or narrowing an entry MUST take effect at the next
authorization decision made under it. A node MUST NOT defer the effect to the
expiry of an existing session, token or cached decision.

**VTI-ACL-081** — A sweep intended to revoke authority over a context MUST
enumerate entries using the `subtree` direction, and MUST therefore include
every entry scoped to a descendant of that context.

**VTI-ACL-082** — A node MUST NOT report a revocation as successful while any
entry granting authority within the revoked scope remains effective. Where a
sweep cannot remove such an entry, the node MUST report the revocation as
incomplete and MUST identify the entries that remain.

*Rationale for VTI-ACL-082.* A containment control that reports success without
having contained anything is worse than no control, because it ends the
response that would otherwise have found what it missed. The failure mode is
specific: a grant scoped one level beneath the swept context is not returned by
a query that reads up the tree, so a sweep built on that query removes the
ancestors and leaves the leaves — and reports the removals it performed. This
requirement makes the report answer the question the operator asked, which is
whether authority within the scope still exists, rather than the question the
implementation happened to answer, which is whether the entries it found were
deleted.

#### Revocation records

Removing an entry withdraws authority from the credential it named, but the
credential itself survives: its holder still has the key, and so may every
copy of it — a backup, a configuration file, a tool that keeps the last key it
saw. A node that keeps no trace of the removal will accept that credential
again from anyone who asks it to, by a grant, a rotation, or the successor
of a hand-off, and nothing in the request distinguishes it from a credential
the node has never seen. The revocation has then been undone by a party that
never had the authority to undo it, often without knowing that it has.

A **revocation** is the removal of an entry by the node's revoke operation
(the `acl` family's delete), including every removal made by a sweep under
VTI-ACL-081. The following are removals but not revocations: the move of an entry
to a new subject by a rotation (VTI-CLT-025), the lapse of an entry at its
expiry or `claimBy` deadline, the withdrawal of a suspended dependant
(VTI-ACL-078), the removal of an entry because the context it was scoped to, or the identity
it was held for, was deleted, and a node undoing its own write of an entry that it could not
complete. Narrowing an entry is not a revocation.

**VTI-ACL-083** — A node that removes an entry by revocation MUST, in the same
atomic operation, write a **revocation record** for the entry's subject. The
record MUST carry the subject identifier, the revoked scope (VTI-ACL-084), the
identifier of the revoking caller, and the time. A node that cannot write the
record MUST NOT remove the entry. Where the subject already has a revocation
record, the node MUST widen its revoked scope to the union of the two, and
MUST NOT narrow it.

**VTI-ACL-084** — The **revoked scope** of a record, and the **reach** of an
entry for the purposes of this section, is `all` where the entry's act scope
or approve scope is `all`, or where neither names a context; otherwise it is
the set of contexts named by the entry's act scope and its approve scope
together.

**VTI-ACL-085** — A revocation record MUST be durable. It MUST NOT expire, it
MUST survive a restart, it MUST be carried with the node's entries by every
backup and restore of them, and it MUST be removed by no operation other than
the lift in VTI-ACL-087. A record MUST be stored and disclosed as VTI-ACL-009
requires of an entry, and it confers no authority (VTI-ACL-001).

**VTI-ACL-086** — A node MUST refuse any write that would leave a subject
holding an entry whose reach overlaps that subject's revoked scope: a create
or grant of an entry for the subject; a move of an entry to the subject by a
rotation (VTI-CLT-025); and a
change that widens an entry the subject already holds, including a grant that
re-asserts one. Two scopes overlap where either is `all`, or where a context of
one is the same as, an ancestor of, or a descendant of a context of the other
(the ancestry predicate of the Trust Contexts chapter). The refusal MUST be
distinguishable from a refusal of the caller's authority and from a conflict
with a live entry, and an operation that defines a code for it MUST use that
code, named `subjectRevoked`. The refusal MUST be audited (VTI-AUD-003), and
MUST NOT disclose the revoked scope beyond the contexts the caller's act scope
covers, the revoking party, or the time.

**VTI-ACL-087** — A node MUST remove a revocation record only by **lifting**
it, in an operation that does nothing else. A node MUST refuse a lift unless
the caller holds an administrative role, the caller's act scope covers every
context of the revoked scope (unrestricted act scope where the revoked scope
is `all`), and the caller is not the record's subject. A lift removes the whole
record. A node MUST NOT lift a record implicitly: not as part of a grant, a
rotation or a restore, and not in response to any member or flag
of those operations.

**VTI-ACL-088** — A node MUST durably record a lift in its audit log before
committing it, at the node's highest severity, identifying the caller, the
subject and the revoked scope lifted. A node that cannot record it MUST NOT
commit it. A lift MUST NOT itself write an entry for the subject: re-enrolling
the subject is a separate grant, made afterwards and bounded by VTI-ACL-053.

**VTI-ACL-089** — VTI-ACL-083 to VTI-ACL-088 bind every writer of a node's
entries, including an offline writer (*Offline writers*, above). An offline
writer that lifts a record MUST record the lift as VTI-ACL-088 requires.

*Rationale for VTI-ACL-083 – VTI-ACL-089.* The failure these close is specific
and has been observed: a client that set up a new administrator reused the key
it found in its output file, the file held a key that had since been revoked,
and the node — holding no record that the key had ever been revoked —
enrolled it again as the successor of a hand-off. The node already refuses a
successor that holds a live entry. A revoked one has no entry, so it was
indistinguishable from a key minted a moment earlier. The client has since
been corrected; the node's refusal is what makes the next such client
harmless.

The record is scoped to what the revoked entry reached rather than to the
whole node. VTI-ACL-050 lets a caller revoke an entry only where it
administers every context the entry reaches, so a record of that scope binds
only where the revoker already had authority. A node-wide record would let an
administrator of one context, by enrolling and then revoking an identifier,
bar it from contexts administered by someone else, and would tell those
administrators that the identifier had been revoked somewhere they cannot see.
An entry reaching no context holds authority that is not expressed over
contexts at all, so its record reaches everywhere. The refusal covers a
widening of an existing entry as well as a new one: a subject revoked in one
context and later enrolled in an unrelated one must not be widened back into
the first by an update.

Only revocation writes a record. A rotation moves a grant to an
identifier the subject's holder chose, and leaves the identifier it retires
without standing and without a holder who wants it back (VTI-CLT-034). An
expiry, the deletion of a context and an undone write withdraw nothing anyone
decided to withdraw, and a record would bar a legitimate re-enrolment with no
decision behind the bar. Narrowing leaves the subject with an entry, and any
later widening of it is bounded by VTI-ACL-053 and refused here where it reaches
back into a revoked scope. There is deliberately no revoke that writes no
record: an operator who removes an entry and wants the subject back lifts the
record, explicitly and on the audit trail, which is the decision the absence of
a record would otherwise have made silently.

The lift is separate, administrative and audited because it is the one
operation that undoes a revocation. Folded into a grant, as a flag, it would be
set by the same tooling whose reuse of a stale credential the record exists to
stop. The subject cannot lift its own record. That restriction matters little
while the record names an identifier with no entry, but it holds when the same
identifier is later enrolled in an unrelated context and could otherwise clear
the bar on its way back.

### Where authority decisions live

Two node types could each plausibly own several of the decisions in the
authority model. This section states which one does, so that an implementer is never
left to infer it.

**VTI-ACL-090** — The VTA MUST be the authority for the context tree and for
key derivation within it. A VTC MUST NOT create contexts and MUST NOT derive
keys.

**VTI-ACL-091** — Where a VTC references context identifiers, it MUST evaluate
them using the ancestry predicate defined in the Trust Contexts chapter.

**VTI-ACL-092** — A node MUST NOT infer ownership of an authority decision that
this specification does not assign. Where this specification is silent, an
implementation MUST refuse rather than assume.

*Rationale.* A decision with two plausible owners and no assigned one is a
decision that gets made twice, differently, and the disagreement surfaces as an
authorization gap rather than as an error. The purpose of VTI-ACL-092 is that
the gap is closed by refusal rather than by whichever implementation happens to
be more permissive.

### Purpose of use

An entry says who may do what, where and until when. It can also state a
[[ref: purpose of use]]: the purposes for which its subject may use content it
is given. A software agent granted a reading of its principal's memory for
personalising a conversation has not thereby been granted the same content for
analytics, or for training a model.

A node cannot observe what a subject does with content once it has it. What it
can do is hold the subject to what it declared: refuse a read made for a
purpose the entry does not grant, and record the purpose of every read it
serves, so that a principal can later see what each read was declared to be for
and hold the subject to it.

**VTI-ACL-100** — An entry MAY narrow the purposes for which its subject may use
content it reads. The narrowing MUST be stated as either `any` or a non-empty
list of purposes, in the entry's `purposes` member. An entry written with an
empty list, or with a `purposes` member that is neither, MUST be refused when it
is written.

**VTI-ACL-101** — A node that implements this section MUST state `purposes` on
every entry it holds. It MUST write `any` on an entry that predates it before it
serves any purpose-bound operation under that entry, and MUST NOT serve one under
an entry that does not state it.

**VTI-ACL-102** — A **purpose-bound operation** is one that discloses to its
caller content held for the principal: at least every read of the principal's
agent memory, and every operation by which a node opens, or returns opened, a
record of a data room for its principal. A refusal that carries such content —
a conflict that returns the value it conflicted with — is a purpose-bound
operation.

**VTI-ACL-103** — A request for a purpose-bound operation MUST name the one
purpose for which its caller will use the content. Where the entry lists exactly
one purpose the request MAY omit it, and that purpose applies. Where the entry
states `any`, a request that names none is served, and its purpose is recorded
as unstated.

**VTI-ACL-104** — A node MUST refuse a purpose-bound operation whose purpose the
entry does not grant, and MUST refuse one that names no purpose under an entry
listing more than one. The refusal MUST be distinguishable from a refusal of
access, and MUST NOT disclose the content.

**VTI-ACL-105** — `any` MUST NOT be read as granting `modelTraining`: training,
fine-tuning or evaluating a machine-learning model on the content. That purpose
is granted only by an entry that names it.

**VTI-ACL-106** — The audit record of a purpose-bound operation, served or
refused, MUST carry the purpose the request named, or state that it named none.

**VTI-ACL-107** — The purposes of a delegated entry MUST be a subset of the
purposes of the entry it derives from (VTI-ACL-071, VTI-ACL-073). An entry
stating `any` MAY delegate a list; an entry stating a list MUST NOT delegate
`any`, and MUST NOT delegate `modelTraining` unless it names it.

**VTI-ACL-108** — A node MAY refuse, by policy, to write an entry granting a
purpose. Such a refusal MUST be made when the entry is written, naming the
purpose, and MUST NOT be made by writing the entry without it (VTI-ACL-031
applies to purposes as it does to capabilities).

**VTI-ACL-109** — A purpose is either an identifier registered in Appendix H or
an absolute IRI, such as a purpose of the Data Privacy Vocabulary. Before
comparing purposes, a node MUST replace a deprecated alias registered in
Appendix H with the canonical identifier Appendix H maps it to. A node MUST NOT
treat a purpose it does not recognise as equal to any other purpose: it grants
only a request that names exactly that purpose.

**VTI-ACL-110** — Where authority over a resource is carried by a credential
rather than by an entry — the authority credentials of a data room — the
credential states `purposes` with the meaning this section gives an entry's,
and the node that verifies the credential applies VTI-ACL-103 – VTI-ACL-107 to
it. An issuer that implements this section MUST state `purposes` in every such
credential it issues. A credential that does not state `purposes` — one issued
before this requirement — grants `any`; this is the exception VTI-ACL-008
names.

*Rationale for VTI-ACL-100 and VTI-ACL-101.* Absence is not a grant
(VTI-ACL-008). An entry that predates this section had no purpose narrowing, so
`any` is the authority it already held; writing it down makes that authority a
statement rather than an inference, and makes a narrower grant visible as a
change to the entry.

*Rationale for VTI-ACL-103 and VTI-ACL-106.* A purpose is a declaration, not a
proof: no node can see what a subject does with what it read. Its value is that
it binds the subject to something it said, in a record it cannot alter, at the
moment it said it. A read recorded with its purpose can be held against a later
use; a read recorded without one cannot.

*Rationale for VTI-ACL-105.* Training a model on content changes what the
content can do after the grant ends: it outlives revocation, deletion and the
grant's expiry in a form nobody can withdraw. A purpose with that consequence
should not be reachable by a grant whose author did not think about it, so the
widest grant does not reach it.

*Rationale for VTI-ACL-110.* A room's authority credential is a grant written as
a credential, because a room's host holds no entries. It reaches content the
same way an entry does, and the same declaration applies to it. Unlike an entry,
a credential already issued cannot be rewritten to state `any`, so its silence
is given that meaning here, as the one exception to VTI-ACL-008. Requiring new
credentials to state `purposes` confines that reading to credentials issued
before the requirement, as VTI-ACL-101 does for entries.
