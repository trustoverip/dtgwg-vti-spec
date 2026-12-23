## Identity and DIDs

This section is normative.

This chapter and the two that follow specify the identifiers a VTI node uses,
the cryptography behind them, the classes into which identifiers fall, the
roles a node's keys play (*Key Roles and Assurance Levels*), and the custody,
rotation and recovery of those keys (*Key Custody, Rotation and Recovery*).

### Identifier methods

**VTI-KEY-001** — The durable identity of a VTA, a VTC or a host service MUST
be a `did:webvh` identifier, or, where the operator opts into an optional
method profile (VTI-KEY-003), a `did:scid:vh:1` identifier whose source is a
`did:webvh` log (VTI-KEY-160) or a `did:webs` identifier [DID-WEBS] at alpha
maturity. `did:webvh` is the default (VTI-KEY-165). A node MUST NOT require a
peer to use an optional method profile. Because both are optional, a node that
presents a `did:scid:vh:1` or a `did:webs` identity accepts that peers not
implementing that profile will refuse its material under VTI-KEY-009. A
`did:webs` durable identity at key assurance level 2 or 3 MUST carry the
key-role designation extension (VTI-KEY-173); one without the extension is at
level 1 (VTI-KEY-146).

**VTI-KEY-002** — A client bootstrap identity MUST be a `did:key` identifier, as
required by VTI-CLT-003.

**VTI-KEY-003** — Every node MUST be able to resolve `did:webvh` and `did:key`
(VTI-KEY-002), the *required methods*. A node MAY support further identifier
methods, each an *optional method* — including the `did:scid:vh:1` form of a
`did:webvh` identifier (VTI-KEY-160 to VTI-KEY-169) and `did:webs` [DID-WEBS]
at alpha maturity — and MUST NOT require a peer to resolve an optional method
(VTI-KEY-009). Where a node resolves `did:scid:vh:1`, it MUST do so as
VTI-KEY-160 to VTI-KEY-164 provide. Where a node resolves `did:webs`, its
resolver MUST implement the key-role designation extension (VTI-KEY-173).

**VTI-KEY-004** — An identifier method serving the durable position MUST provide:
resolution by a party with no prior relationship to the subject; a verifiable
history of the identifier's updates; rotation of key material without change of
the identifier; and deactivation.

*Note.* `did:webvh` and its `did:scid:vh:1` form meet VTI-KEY-004 through the
log. `did:webs` meets it through its key event log (KEL): a stranger resolves it
from the host the identifier names, verifying the document against the KEL; the
KEL, with its witness receipts, is the verifiable history; a rotation event
replaces the current keys under the next-key commitments, and the identifier,
which ends in the KERI autonomic identifier (AID) fixed at inception, does not
change; and a rotation to no next keys deactivates it.

*Rationale.* The two positions have opposite requirements, which is why two
families of methods are required rather than one. A node's identity outlives its
keys and has to be resolvable by strangers, so it needs a log and a history. A
client's bootstrap identity is minted before the client has standing, network
access or anywhere to publish, so it has to be derivable from a key and nothing
else. VTI-KEY-004 states what the durable position depends on, so that a future
method can be evaluated against the requirement rather than against the name.
Which methods can carry a key-role identity is a stricter question, answered
by VTI-KEY-170 to VTI-KEY-173.

**VTI-KEY-008** — *Withdrawn.* It required a `resolvedMethods` capability
advertisement in identifier documents before using `did:webs`. Peers that do
not resolve an optional method instead refuse deterministically with
`unsupportedDidMethod` under VTI-KEY-009.

**VTI-KEY-009** — A party that receives material it can rely on only by
resolving an identifier of a method it does not resolve MUST refuse it, and,
where it answers, MUST answer with a refusal that carries the discriminator
`unsupportedDidMethod` and names the method (VTI-OPS-033), distinguishable from
a transport failure (VTI-OPS-034); it MUST NOT treat the material as
unauthenticated and process it anyway. A node refused so MUST NOT downgrade: it
MUST NOT act toward that party under another identifier in its place, nor send
without authenticating.

*Note (alpha).* `did:webs` is an optional profile at alpha maturity. The
`did:webs` specification and the KERI specifications it rests on are not final,
and the key-role designation it needs above level 1 is proposed to it and not
yet adopted (VTI-KEY-173). Keeping `did:webs` optional avoids forcing every VTA
and VTC implementation to ship a full KERI/CESR KEL verifier and an
unstandardized extension in its core security boundary while still giving
KERI-native deployments an interoperable profile with clean failure semantics
(VTI-KEY-009).

### The `did:scid` form of a `did:webvh` identifier

`did:scid` [DID-SCID] is a metamethod: a `did:scid` identifier is a
self-certifying identifier of a source method, and its `src` parameter says
where the source method publishes its verification metadata. For the `vh`
format, the source method is `did:webvh`, so a `did:scid:vh:1` identity is
verified by the same log as a `did:webvh` one, but is not bound to the host
that serves it: the log can move and the identifier stays the same. The
`did:scid:vh:1` form is an optional method profile (VTI-KEY-003): a node MAY
resolve and present it, and the requirements of this section bind a node only
where it does. This specification admits only that format to the durable
position; other `did:scid` formats are OPTIONAL to resolve and are not durable
identities.

**VTI-KEY-160** — A `did:scid:vh:1` identity is the DID `did:scid:vh:1:<scid>`.
The `src` query parameter is a locator, not part of the identity:
`did:scid:vh:1:<scid>?src=<source>` says that the identity's log is published
as `did:webvh:<scid>:<tail>`, where `<tail>` is `<source>` with each `/`
replaced by `:`. A producer MUST write `<source>` as `<tail>` with each `:`
replaced by `/`, keeping the percent-encoding of the `did:webvh` form (a port
is `%3A<port>`). A reader MUST also accept a `<source>` with an `https://`
scheme, a trailing `/` or a literal `:` before a port, and normalise it to
`<tail>`. A node MUST compare `did:scid` identities by DID, with any `src`
removed: two DID URLs that differ only in `src` name the same subject.

**VTI-KEY-161** — A node that resolves `did:scid:vh:1` MUST resolve an identity by deriving
the `did:webvh` form from a source, resolving it, and verifying the log as
`did:webvh` requires. The source is the `src` of the DID URL being resolved
where it has one, and otherwise one the node already holds for that SCID
(VTI-KEY-162); a node holding none MUST fail resolution without caching the
failure as a statement that the identifier does not exist (VTI-KEY-061). The
resolved document MUST be the identity's own: its `id` is the `did:scid` DID;
every reference in it to the `did:webvh` DID, with or without a fragment, is
the same reference under the `did:scid` DID; and its `alsoKnownAs` lists the
`did:webvh` DID and the `did:scid` DID URL with the `src` it was resolved
through.

**VTI-KEY-162** — A node SHOULD keep, for each SCID, the sources it has
verified the identity's log at, and use them to resolve the DID when no `src`
is given. A source is untrusted: the SCID makes the log verifiable wherever it
is fetched from, but a source can serve an older version of it, or a fork
signed with a leaked update key. A node MUST NOT accept, for a SCID, a log
whose latest version precedes one it has already verified for that SCID, or a
log whose entry at that version's number is not the entry it verified,
whatever the source. When it resolves a DID URL whose `src` is not one it holds
for that identity, a node that holds other sources MUST also check what they
serve, and MUST refuse the presented one if they serve a later version or one
the presented log does not contain. On first contact — when the node holds no
prior verified version for that SCID — the node MUST enforce the resolved
result's validity period (VTI-KEY-060, bounded to at most 24 hours for key-role
decisions under VTI-KEY-134) so an abandoned former host cannot replay a stale
historical snapshot indefinitely, and, where the log's witness configuration
advertises queryable witness or watcher endpoints, SHOULD cross-check the
latest version number against at least one witness endpoint. A node MUST
persist the sources and latest verified version of every `did:scid` identity it
authorises — an access control entry's subject, an owner, a member, an
administrator — so that a restart does not reset what it refuses.

**VTI-KEY-163** — A node presenting a `did:scid` identity MUST give it out as a
DID URL with `src` wherever the recipient may not hold a source for it: in
trigger links, invitations, credentials it issues and the first message it
sends a peer. The identity's document lists its key and service references
under the DID (`did:scid:vh:1:<scid>#<fragment>`). A reference the recipient
uses to resolve the key, such as a DIDComm `skid` or a proof's
`verificationMethod`, MAY carry `src` before the fragment
(`did:scid:vh:1:<scid>?src=<source>#<fragment>`), and so MAY a field that
names the sender, such as a DIDComm `from`. A recipient MUST dereference such a
reference by DID and fragment, ignoring `src`, and MUST match a reference to its
sender or issuer by DID, ignoring `src`; it MUST NOT ignore any other query
parameter on that ground. Where a format binds a key reference to a named
issuer by exact string, as a Trust Task binds its proof's `verificationMethod`
to its `issuer`, a producer MUST write the two in the same form.

**VTI-KEY-164** — A node MUST use a `did:scid` identity as itself: it MUST
address, encrypt to, verify, authorise and record the subject under the
`did:scid` DID, and MUST NOT substitute the `did:webvh` form, or the reverse.
The two forms are distinct identifiers. A node MUST NOT treat them as one
subject unless the `did:webvh` form's document lists the `did:scid` form in
`alsoKnownAs` (VTI-KEY-166), and then only as VTI-KEY-169 provides.

**VTI-KEY-165** — A node that creates durable identities MUST create them as
`did:webvh` logs, except one the request names under an optional method profile
(VTI-KEY-001), and MUST fix the canonical form in which it presents each new
identity at creation: `did:webvh` by default, or, where the node implements the
`did:scid:vh:1` profile (VTI-KEY-003), `did:scid:vh:1` when selected by the
creation request or by the node's default configuration (VTI-VTA-034,
VTI-VTC-004). Once created, the canonical presented form of an identity MUST
NOT be switched in place. A node MUST NOT create or present an identity in the
`did:scid` form unless its log is witnessed from its first version and states a
bounded resolution validity period (VTI-KEY-060, VTI-KEY-162): every version
carries the `did:webvh` witness approvals its threshold requires, the threshold
can be met only by witnesses the node holding the update keys does not control,
and each of those witnesses refuses to approve an entry that conflicts with one
it has already approved.

**VTI-KEY-166** — When it creates a `did:webvh` log, a node MUST, unless the
request or its configuration says otherwise, list the `did:scid` DID URL of the
new log, with its `src`, in the first version's `alsoKnownAs`. It MUST list it
where the identity is presented in the `did:scid` form, and MUST NOT offer an
option to leave it out in that case.

**VTI-KEY-167** — A node that holds the update authority of an existing
`did:webvh` log MAY list its `did:scid` DID URL in `alsoKnownAs` in a later
version, or remove it. When it lists it, it MUST name the log's current
location as `src`, and MUST replace, rather than keep beside it, an entry for
the same SCID that names an earlier location. It MUST NOT remove it while it
presents the identity in the `did:scid` form (VTI-KEY-166). The forms are one
subject (VTI-KEY-164) only from the version that lists the alias: a node MUST
NOT carry to the other form anything authorised against a version that did not
list it, except by migration (VTI-KEY-169), and MUST stop treating the forms as
one subject from a version that removes it.

**VTI-KEY-168** — *Withdrawn.*

*Note.* VTI-KEY-168 previously permitted live runtime switching of the
presented form (`did:webvh` ↔ `did:scid:vh:1`) of existing context, persona,
group and room identities. It is withdrawn in favour of fixing the canonical
presented form at creation (VTI-KEY-165), eliminating dual-form runtime state
transitions while preserving `alsoKnownAs` recognition and explicit signed
standing migration (VTI-KEY-169).

*Transition.* An identity whose presented form was switched to `did:scid` under
the former VTI-KEY-168 keeps that form where its log has been witnessed, as
VTI-KEY-165 describes, from the first version it was presented from, and
remains subject to VTI-KEY-162 and VTI-KEY-163. Where it has not, the node
holding it MUST present it in the `did:webvh` form again and MUST carry its
standing by recognition or migration (VTI-KEY-169); its trust contexts' primary
DIDs follow the form it presents.

**VTI-KEY-169** — A node that recorded standing for one form of a `did:webvh`
log — an access control entry, an ownership, a membership, an administrator, a
consent grant, a credential's subject — MUST treat the other form as the
subject of that standing if, and only if, the `did:webvh` document lists the
alias in every version from the one in effect when the standing was recorded to
the latest (recognition). Standing that recognition does not carry the node
MAY carry by migration: recording it anew under the other form, as its own
gating of that standing allows, on a request the subject signs in the form it
moves to, after resolving that form and verifying that the log's latest
version lists the alias. Migrated standing is dated by the migration. A
session is not standing: a node MUST NOT carry one across forms, and the
subject authenticates again in the form it presents.

*Rationale for VTI-KEY-160 to VTI-KEY-169.* The `did:scid:vh:1` form derives
all four properties of VTI-KEY-004 from its underlying `did:webvh` log while
decoupling the DID from its initial host: when the log moves, only the `src`
locator query parameter changes (VTI-KEY-160, VTI-KEY-161). Fixing the
presented form at creation (VTI-KEY-165) avoids mid-life identity shifts across
caches, sessions and primary DIDs while still allowing peers to verify
equivalence through `alsoKnownAs` recognition or explicit migration
(VTI-KEY-166, VTI-KEY-167, VTI-KEY-169).

Decoupling `src` from the identifier introduces two distinct threats: fork
injection with a leaked update key (mitigated by mandatory external witnesses
from version 1 under VTI-KEY-165) and stale-log rollback from an abandoned
former host that still holds genuinely witnessed historical entries. Durable
version floors (VTI-KEY-162) stop rollback for every known peer; bounded
resolution validity periods and witness/watcher cross-checks on first contact
(VTI-KEY-162) close the first-contact replay window when an attacker hands a
stranger a link pointing `src` at a decommissioned host.

### Correlation and identifier reuse

**VTI-KEY-005** — A node SHOULD use a distinct identifier for each relationship
it holds, where that relationship does not require a publicly resolvable
identity.

**VTI-KEY-006** — A client MUST use a distinct identifier at each node it is
enrolled with, and MUST NOT present the identifier it is enrolled under to any
party other than that node. One entry for a client MAY be scoped to several
contexts of one node (VTI-ACL-002); a client whose activity in two contexts must
not be linkable even by the node holds a distinct identifier, and entry, in
each.

**VTI-KEY-007** — A durable node identifier is publicly resolvable and
therefore inherently correlatable. A node MUST NOT use its durable identifier
for interactions in which correlation of the parties is not intended.

*Rationale.* The context boundary is the deployment's primary privacy control,
and an identifier that spans contexts defeats it without touching a single
credential: the observer does not need to read anything, only to notice the
same name in two places. This is the identifier-layer form of the composition
requirement on privacy — a set of unlinkable credentials presented under one
stable identifier composes into a linkable interaction. A node already sees
every context it holds, so a client identifier shared among one node's contexts
tells that node nothing it could not learn; the boundary a client identifier
must not cross is the node's.

### Cryptography

**VTI-KEY-010** — Ed25519 for signatures and X25519 for key agreement are
mandatory to implement. Every conforming node MUST support both.

**VTI-KEY-011** — A node MAY support further algorithms, and MUST NOT assume a
peer supports any algorithm other than those in VTI-KEY-010.

**VTI-KEY-012** — A node MUST identify the algorithm of every key it publishes,
and MUST NOT infer the algorithm of a peer's key from context.

**VTI-KEY-013** — A node MUST maintain a set of accepted algorithms, MUST
refuse a proof whose algorithm is outside it, and MUST be able to retire an
algorithm from that set without a software change.

*Rationale for VTI-KEY-013.* An algorithm is retired at the moment it is broken,
which is not a moment anyone schedules. A deployment that can only retire an
algorithm by shipping a release will keep accepting it for as long as the
release takes, and the decision will be made by whoever owns the build rather
than by whoever owns the risk.

*Rationale.* One mandatory suite is what makes two conforming nodes
interoperable without negotiation. Everything else is a local optimisation that
a peer is entitled not to have.

### Key purposes

**VTI-KEY-020** — Every published key MUST state the purposes it is authorized
for.

**VTI-KEY-021** — A key authorized for one purpose MUST NOT be used for another.

**VTI-KEY-022** — A verifier MUST check that the key used is authorized for the
purpose the material is being relied on for, and MUST refuse where it is not.

*Note.* For a service DID at key assurance level 2 or 3, the purposes of
VTI-KEY-020 are stated as key roles, and VTI-KEY-021 and VTI-KEY-022 are
applied through them: see *Key Roles and Assurance Levels*, VTI-KEY-070 onward.
For a relationship DID, a persona DID's keys other than its passkeys, and a
level-1 service DID, they are stated by the verification relationships alone
(VTI-KEY-190, VTI-KEY-191, VTI-KEY-146).

### Derivation

**VTI-KEY-030** — A key belonging to a context MUST be derived from that
context's derivation base. An `attestation` or `update` key of a level-3 identity is
exempt: it is generated, not derived, under VTI-KEY-110 and VTI-KEY-116.

**VTI-KEY-031** — A context's derivation base MUST be immutable, as required by
VTI-CTX-021, and a child context's base MUST nest under its parent's, as
required by VTI-CTX-022.

**VTI-KEY-032** — Derivation MUST NOT permit a key belonging to one context to
be derived from the base of a context that is not its ancestor.

**VTI-KEY-033** — Root derivation material MUST NOT leave the node's protection
boundary except through the backup mechanism specified in the Verifiable Trust
Agent chapter.

### Rotation

**VTI-KEY-040** — Rotation of a durable identity's key material MUST NOT change
the identifier.

**VTI-KEY-041** — Rotation MUST be recorded in the identifier's verifiable
history.

**VTI-KEY-042** — A verifier that observes a rotation MUST verify subsequent
material against the current key, and MUST NOT accept material created after the
rotation's effective time under the retired key.

**VTI-KEY-043** — An identifier method that supports commitment to the next key
SHOULD be used with that commitment made.

*Note.* How rotation applies to each key role — planned rotation against
revocation for compromise, overlap, and how material signed before a rotation
is judged afterwards — is specified in *Key Custody, Rotation and Recovery*
([Rotation and revocation by role](#rotation-and-revocation-by-role) and
[Judging material signed before a rotation](#judging-material-signed-before-a-rotation)).
For the identifier-log update authority of a level-2 or level-3 identity,
VTI-KEY-124 makes the commitment of VTI-KEY-043 a requirement.

### Service endpoints

**VTI-KEY-050** — An identifier document MUST carry the transports at which its
subject can be reached.

**VTI-KEY-051** — A peer MUST NOT assume a single transport, and MUST select
from what the document offers.

### Resolution, caching and deactivation

**VTI-KEY-060** — A resolver MUST respect the validity period stated by a
resolution result, and MUST NOT extend it.

**VTI-KEY-061** — A resolver MUST NOT cache a negative resolution result beyond
a short bounded period, and MUST NOT cache one at all where the failure was a
transport failure rather than an authoritative statement that the identifier
does not exist.

**VTI-KEY-062** — A node MUST provide a means of forcing re-resolution of an
identifier.

**VTI-KEY-063** — A deactivated identifier MUST be treated as conferring
nothing.

**VTI-KEY-064** — A node that retires an identifier it holds, whose method
defines deactivation, MUST deactivate it — publish the method's final,
verifiable statement that the identifier is deactivated — and MUST NOT retire
it only by ceasing to publish it or by withdrawing its record. A party that
served the identifier's document SHOULD go on serving the deactivated one.

*Rationale for VTI-KEY-061.* A negative cache entry outlives the condition that
produced it, and the symptom is an identifier that cannot be resolved long
after it can — indistinguishable, from the caller's side, from one that does
not exist. A newly published identifier is the common case: it is looked up
before it exists, and the answer is then remembered for as long as the cache
holds it.

Caching a transport failure is the specific error the second half prohibits. A
timeout is evidence about the network and none at all about the identifier, so
recording it as a fact about the identifier converts a transient condition into
a durable wrong answer.

*Rationale for VTI-KEY-064.* An identifier that stops resolving tells a
verifier nothing: a document that is no longer served is indistinguishable from
a host that is down, so a resolver must not cache the failure (VTI-KEY-061) and
every relying party keeps asking — and keeps trusting what it cached. A
deactivation is an authoritative, signed answer that the identifier confers
nothing (VTI-KEY-063), which a relying party can act on once and a node can
stop collecting for (VTI-NTF-090). Withdrawing the record is a separate
housekeeping act that may follow; done first, it destroys the key that could
have deactivated the identifier.

### DID classes

What a key-management requirement costs, and what it buys, depends on what an
identifier is for. A pairwise identifier that exists for one conversation has
nothing to gain from a recovery key; a community's identity, whose credentials
strangers rely on for years, has a great deal to lose without one. This
specification therefore sorts DIDs into three [[ref: DID class]]es, by use and not
by identifier method, and states which requirements bind each.

| Class | What it is | Typical methods | Keys |
|---|---|---|---|
| [[ref: relationship DID]] | An identifier for one relationship, one community or one trust context: a pairwise identifier, a client's bootstrap identity, a member's per-community identifier | `did:peer`, `did:key`, any | One key is normal; no key roles, no level |
| [[ref: persona DID]] | A person's own identity: the identifier under which a person, through their VTA, acts as themselves | `did:webvh`, any | One key, and passkeys bound to `authenticator`; no other key role, no level |
| [[ref: service DID]] | The durable identity of a node or a service: a VTA, a VTC (including one in the network curation role), a trust registry, a host service, a mediator, an integration | `did:webvh`; optionally `did:scid:vh:1` or `did:webs` (alpha) (VTI-KEY-001) | Chosen by its operator as a [[ref: key assurance level]] (VTI-KEY-194) |

**VTI-KEY-190** — A relationship DID is an identifier a party uses for one
relationship, one community or one trust context and for nothing else, as
VTI-KEY-005, VTI-KEY-006 and VTI-KEY-151 require such identifiers to exist. A
client bootstrap identity (VTI-KEY-002) is one. A relationship DID MAY use any
identifier method, and MAY use one key for every purpose its verification
relationships state; VTI-KEY-020 to VTI-KEY-022 apply to it through those
relationships alone. Key roles, key assurance levels and the requirements from
VTI-KEY-070 onward do not apply to it, except VTI-KEY-154 and VTI-KEY-155: where a
relationship DID lists a person's passkey, it carries `keyRoles` as VTI-KEY-191
requires of a persona DID.

**VTI-KEY-191** — A persona DID is a person's own identity. It MAY have a single
key, and MAY list passkeys bound to the `authenticator` role (VTI-KEY-154). It binds
no other key role and has no key assurance level. Where it lists an `authenticator`
key, its document MUST carry `keyRoles` listing every such key under
`authenticator`, and MUST NOT list any other role there. A verifier MUST treat a
method that a persona DID lists under `authenticator` as VTI-KEY-155 requires, and
every other method of a persona DID through its verification relationships alone.

**VTI-KEY-192** — A service DID is the durable identity of a VTA, a VTC, a VTN, a
trust registry, a host service, a mediator, or an integration a VTA provisions. Its
operator chooses its key assurance level under VTI-KEY-194, and the requirements
that bind it are those of its level (VTI-KEY-195).

**VTI-KEY-193** — A DID MUST belong to one class only. A persona DID MUST NOT be
used as the identity of a node, a service or an integration; a service DID MUST
NOT list a key held by a person (VTI-KEY-154); a relationship DID MUST NOT be used
outside the relationship it exists for (VTI-KEY-005, VTI-KEY-006,
VTI-KEY-190).

*Rationale for VTI-KEY-190 to VTI-KEY-193.* The requirements in *Key Roles and
Assurance Levels* and *Key Custody, Rotation and Recovery* protect artefacts
that third parties rely on without contacting the signer, and a service that
must survive the compromise or loss of the machine that runs it. A relationship
DID signs nothing a stranger relies on, and is replaced rather than recovered
when its key is lost; binding it to key roles would cost every pairwise
exchange a document it does not need. A persona DID is a person's, and the one
thing a verifier must be able to tell about its keys is which one is the
person's own authenticator, because only an assertion by that key shows that
the person was present; a key held by the person's VTA can sign anything the
VTA is asked to sign, so a verifier that could mistake one for the other would
accept a VTA's signature as a person's presence. That is the whole of what
`keyRoles` does on a persona DID. A DID used in two classes inherits the
obligations of neither: a persona that is also a node's identity puts a
person's key in a node's document, which VTI-KEY-154 forbids for that reason.

*Note.* Witnesses, identifier-log hosts, push gateways, room hosts and mediators are
service DIDs, so their operators may choose any level, and a verifier's policy may
ask for one. A service that confers no authority — a mediator, which a recipient
never relies on for anything but routing — loses nothing at level 1. Where an
identifier method fixes the form of a key a service signs with for that method —
`did:webvh` names a witness by a `did:key` — that key is the method's and not a key
role of the service DID.

### Identifier method profiles

**VTI-KEY-170** — An identifier method can carry a key-role identity only if it
provides: a verifiable history with a change authority; commitment to more than
one successor of the change authority; rotation without change of the
identifier, and deactivation; verification relationships the controller chooses,
with the change authority in none of them; resolution of a past version of the
document; and a document in which `keyRoles` and `revoked` can be published.

**VTI-KEY-171** — A node MUST refuse to create a key-role identity under a method
that does not meet VTI-KEY-170, or for which it holds no method profile.
`did:key`, `did:jwk`, `did:peer` and `did:web` do not meet it.

**VTI-KEY-172** — What these chapters leave to the identifier method — what the
change authority is, how routine and recovery keys are committed, which changes
move it, versions and past resolution, how roles, `keyRoles` and `revoked` are
rendered, how a recovery commitment is named in `keyAssurance`, how a level and a
raise in level are rendered, the validity period, the artefacts published and the
form of a recovery proof — MUST be stated by a method profile, and only there. The method
profiles are published with the definitions of the key-role operations
([TRUST-TASKS], `vta/dids/_shared/0.1/method-profiles`).

**VTI-KEY-173** — `did:webvh` and its `did:scid:vh:1` form meet VTI-KEY-170.
`did:webs`, as published, does not: its document is derived from its key event
log, every key of the current key state is placed in both `authentication` and
`assertionMethod`, and there is no member for `keyRoles` or `revoked`. `did:webs`
meets VTI-KEY-170 only with the *key-role designation* extension its method
profile states: role keys bound by a record anchored in the key event log,
rendered into the relationships their roles require with `keyRoles` and
`revoked`, and the key-state keys rendered into no relationship. A node MUST NOT
create a key-role identity under `did:webs` without that extension.

*Open issue.* The key-role designation is proposed to the `did:webs`
specification and has a reference implementation; until that specification
adopts it, a `did:webs` resolver that does not implement it derives a different
document and refuses the one published, so a key-role identity under `did:webs`
is verifiable only by verifiers whose resolver implements the extension. Under
VTI-KEY-003, `did:webs` is an optional alpha method profile, and any VTI node
that chooses to support `did:webs` MUST implement the extension; until the
upstream specification adopts it, an operator whose `did:webs` artefacts must
verify at non-VTI resolvers is better served at level 1, whose document every
`did:webs` resolver derives.
