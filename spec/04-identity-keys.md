## Identity, DIDs and Key Management

This section is normative.

This chapter specifies the identifiers a VTI node uses, the cryptography behind
them, the roles a node's keys play, and the lifecycle of all three.

### Identifier methods

**VTI-KEY-001** — The durable identity of a VTA, a VTC or a host service MUST
be a `did:webvh` identifier, a `did:scid:vh:1` identifier whose source is a
`did:webvh` log (VTI-KEY-160), or a `did:webs` identifier [DID-WEBS].
`did:webvh` is the default (VTI-KEY-165). Which of the three a node uses is
its operator's choice, and a node MUST NOT require a peer to use any one of
them: a node whose identity is of one method acts toward a peer whose identity
is of another exactly as toward one of its own. `did:webs` is at alpha
maturity (the note below VTI-KEY-009). A `did:webs` durable identity at key
assurance level 2 or 3 MUST carry the key-role designation extension
(VTI-KEY-173); one without the extension is at level 1 (VTI-KEY-146).

**VTI-KEY-002** — A client bootstrap identity MUST be a `did:key` identifier, as
required by VTI-CLT-003.

**VTI-KEY-003** — Every node MUST be able to resolve `did:webvh`,
`did:scid:vh:1` (VTI-KEY-161), `did:webs` [DID-WEBS] and `did:key`
(VTI-KEY-002), the *required methods*: every method VTI-KEY-001 admits to the
durable position, and the client bootstrap method. A node MAY support further
identifier methods, each an *optional method*, and MUST NOT require a peer to
resolve one. A `did:webs` resolver MUST implement the key-role designation
extension (VTI-KEY-173).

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
methods are required rather than one. A node's identity outlives its keys and
has to be resolvable by strangers, so it needs a log and a history. A client's
bootstrap identity is minted before the client has standing, network access or
anywhere to publish, so it has to be derivable from a key and nothing else.
VTI-KEY-004 states what the durable position depends on, so that a future
method can be evaluated against the requirement rather than against the name.
Which methods can carry a key-role identity is a stricter question, answered
by VTI-KEY-170 to VTI-KEY-173.

**VTI-KEY-008** — *Withdrawn.* It let a node use a `did:webs` durable
identity only toward a peer that declared, in a `resolvedMethods` member of its
identifier document, that it resolves the method. Every node now resolves
`did:webs` (VTI-KEY-003), so there is nothing to declare.

**VTI-KEY-009** — A party that receives material it can rely on only by
resolving an identifier of a method it does not resolve MUST refuse it, and,
where it answers, MUST answer with a refusal that carries the discriminator
`unsupportedDidMethod` and names the method (VTI-OPS-033), distinguishable from
a transport failure (VTI-OPS-034); it MUST NOT treat the material as
unauthenticated and process it anyway. A node refused so MUST NOT downgrade: it
MUST NOT act toward that party under another identifier in its place, nor send
without authenticating.

*Note (alpha).* `did:webs` is admitted to the durable position at alpha
maturity. The `did:webs` specification and the KERI specifications it rests on
are not final, and the key-role designation it needs above level 1 is proposed
to it and not yet adopted (VTI-KEY-173). A `did:webs` durable identity created
now may have to be re-created, under a new identifier, as they settle; every
party that recorded standing for the old identifier would then have to learn
the new one. This specification may change VTI-KEY-001 and VTI-KEY-003 as
they do.

*Rationale for VTI-KEY-001 and VTI-KEY-003.* Each party chooses its own
identifier method, and the stack works whichever it chooses; that holds only if
every party resolves every method a party may choose. An earlier text admitted
`did:webs` as a method no peer was obliged to resolve, used only toward peers
that declared they resolve it. That kept the cost of resolving `did:webs` off
the nodes that do not use it, and put it instead on every party that does: a
node that chose `did:webs` could reach only the peers that had opted in, and
had to check each one before it sent anything. It made the choice of identifier
method a constraint on who a node could talk to, which is the coupling a
durable identity method exists to avoid. Resolution is cheaper to require of
everyone once than to negotiate with each peer. A party that relies on a node's
artefacts without being a node, such as a verifier of a community's
credentials, is not bound by VTI-KEY-003; it either resolves the method the
node chose or refuses the artefact (VTI-KEY-009), and an operator choosing
`did:webs` for an identity whose artefacts strangers rely on accepts that,
while the method is at alpha maturity, fewer such verifiers resolve it than
resolve `did:webvh`.

### The `did:scid` form of a `did:webvh` identifier

`did:scid` [DID-SCID] is a metamethod: a `did:scid` identifier is a
self-certifying identifier of a source method, and its `src` parameter says
where the source method publishes its verification metadata. For the `vh`
format, the source method is `did:webvh`, so a `did:scid:vh:1` identity is
verified by the same log as a `did:webvh` one, but is not bound to the host
that serves it: the log can move and the identifier stays the same. This
specification admits only that format to the durable position; other
`did:scid` formats are OPTIONAL to resolve and are not durable identities.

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

**VTI-KEY-161** — A node MUST resolve a `did:scid:vh:1` identity by deriving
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
the presented log does not contain. A node MUST persist the sources and latest verified
version of every `did:scid` identity it authorises — an access control
entry's subject, an owner, a member, an administrator — so that a restart does
not reset what it refuses.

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
`did:webvh` logs, except one the request names as a `did:webs` identity
(VTI-KEY-001), and MUST present each new identity in the `did:webvh` form
unless the request, or the configuration of VTI-VTA-034 or VTI-VTC-004, selects
the `did:scid` form. The log is the same either way; the form decides which
identity the node gives out. The form MAY later be changed only as VTI-KEY-168
provides. A node MUST NOT present an identity in the `did:scid` form unless its
log is witnessed: every version from the first one the identity is presented
from carries the `did:webvh` witness approvals its threshold requires, the
threshold can be met only by witnesses the node holding the update keys does
not control, and each of those witnesses refuses to approve an entry that
conflicts with one it has already approved. A new identity presented in the
`did:scid` form is witnessed from its first version.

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

**VTI-KEY-168** — A node that holds the update authority of a `did:webvh` log
and presents it as an identity it holds for a trust context, a persona, a group
or a room MAY switch the form in which it presents it, in either direction. It
MUST NOT switch the durable identity of a node (VTI-KEY-001), its own or one it
holds for another node, whose form stays as created. It MUST NOT switch to the
`did:scid` form unless the log's latest version lists the alias (VTI-KEY-166)
and the log is witnessed (VTI-KEY-165), and unless it holds no private key that
a version before the first witnessed one commits to as an update key. A switch
publishes no version of its own. From the switch, the node MUST
give the identity out in the new form (VTI-KEY-163) and MUST name it in that
form wherever it names the identity as itself: as a sender, an issuer, a
proof's verification method and a trust context's primary DID. An artefact it
issued in the former form stays verifiable against the same log, and the node
MUST NOT re-issue it for the switch alone.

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

*Rationale for VTI-KEY-160 to VTI-KEY-169.* The `did:scid` form costs the
durable position nothing it depends on: VTI-KEY-004's four properties come
from the `did:webvh` log. What it adds is an identity that does not name its
host. A `did:webvh` identifier changes when its log moves; a `did:scid`
identity keeps its DID and changes only its `src`, which is why the DID and
not the DID URL is the identity (VTI-KEY-160), and why the resolved document
must be the identity's own (VTI-KEY-161): DID Core requires a document's `id`
to be the DID resolved, and a party verifying a key under the `did:scid` DID
must find it there.

Moving `src` out of the identity is what makes sources a concern (VTI-KEY-162).
Forgery is not one, because the SCID commits to the log's first entry and every
later entry is signed under keys that entry commits to, and `did:webvh`
verification binds each entry to the host its own identifier names, so a host
the log never named cannot serve it. Replay of an old version is: a portable
log that has moved still names its former host in its early entries, and
whoever holds that host later can serve the log as it stood before the move,
with keys its controller has since rotated away. Under `did:webvh` that replay
yields a different identifier; under `did:scid` it yields the same identity,
which is why VTI-KEY-162 checks a new source against the known ones and makes
the floor durable for every identity a node grants authority to.

VTI-KEY-164 keeps the two forms apart because a subject that chose one has not
necessarily chosen the other. The alias in `alsoKnownAs` is the controller
saying that it has, which is why it is listed by default (VTI-KEY-166): an
identity created without it cannot later be recognised in the other form
until it publishes a new version, which VTI-KEY-167 provides for. The link is
dated by the version that states it, because the alias is the controller's
statement and a statement made today says nothing about what the subject chose
before. A stale `src` is replaced rather than kept because a former location is
the one a replayed old log is served from (VTI-KEY-162), and an alias naming it
would point a recipient there.

A switch (VTI-KEY-168) changes what the node gives out, not what the log
proves, so it publishes nothing and leaves earlier artefacts as they are. It is
limited to identities the node holds for others to address — a context, a
persona, a group, a room — because a node's own durable identity is also the
key of state that cannot follow it: a mediator registration, a deployment's
configuration and, for a VTC, every member pseudonym, which is a digest over
the community's DID. Recognition (VTI-KEY-169) is what lets a switch break
nothing that was recorded while the alias was listed; requiring the alias in
every version since closes the gap a removal and a later re-listing would
otherwise open. Standing recorded before the alias is the case VTI-KEY-167
refuses to carry, because the subject had stated nothing then; migration
carries it only when the node that granted it decides to, on the subject's
request in the new form, which is a new grant rather than an inference.
Sessions are left out because a session proves who authenticated, in which
form, and a switch is exactly a change of that answer.

A leaked update key is worse under the `did:scid` form than under `did:webvh`.
To forge a `did:webvh` identity, the holder of a leaked key also needs write
access to the host its identifier names; a fork published anywhere else is a
different identifier, to which nobody has granted anything. A `did:scid`
identity names no host, so a fork signed with the key and served from any host
is the same identity, and can be numbered past the controller's latest version
so that a version floor alone does not refuse it. VTI-KEY-162 therefore refuses
a log that does not contain the version already verified, and not only one
that is older. That check needs something to compare against, and a node
meeting the identity for the first time has nothing; witnesses put back the
second factor the host provided (VTI-KEY-165). They protect only the versions
they approve, because the witnesses that approve an entry are those named by
the entry before it: a fork from an earlier version needs no approvals. That
is why an existing log can switch only once the keys its unwitnessed versions
committed to are gone (VTI-KEY-168). Witnesses do nothing against an old copy
of the log served from a former host, which carries genuine approvals; the
version floor of VTI-KEY-162 is what refuses that.

*Note.* `did:webvh` stays the default form presented, so a deployment that
configures nothing presents exactly what it did before. The new requirements
on such a deployment are to resolve the `did:scid` form (VTI-KEY-161, VTI-KEY-162)
and to accept a peer that presents it.

### Correlation and identifier reuse

**VTI-KEY-005** — A node SHOULD use a distinct identifier for each relationship
it holds, where that relationship does not require a publicly resolvable
identity.

**VTI-KEY-006** — A client identifier MUST NOT be reused across trust contexts.

**VTI-KEY-007** — A durable node identifier is publicly resolvable and
therefore inherently correlatable. A node MUST NOT use its durable identifier
for interactions in which correlation of the parties is not intended.

*Rationale.* The context boundary is the deployment's primary privacy control,
and an identifier that spans contexts defeats it without touching a single
credential: the observer does not need to read anything, only to notice the
same name in two places. This is the identifier-layer form of the composition
requirement on privacy — a set of unlinkable credentials presented under one
stable identifier composes into a linkable interaction.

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
applied through them: see [Key roles](#key-roles), VTI-KEY-070 onward. For a
relationship DID, a persona DID's keys other than its passkeys, and a level-1
service DID, they are stated by the verification relationships alone (VTI-KEY-190,
VTI-KEY-191, VTI-KEY-146).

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
is judged afterwards — is specified in
[Rotation and revocation by role](#rotation-and-revocation-by-role) and
[Judging material signed before a rotation](#judging-material-signed-before-a-rotation).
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
by identifier method, and states which requirements of this chapter bind each.

| Class | What it is | Typical methods | Keys |
|---|---|---|---|
| [[ref: relationship DID]] | An identifier for one relationship, one community or one trust context: a pairwise identifier, a client's bootstrap identity, a member's per-community identifier | `did:peer`, `did:key`, any | One key is normal; no key roles, no level |
| [[ref: persona DID]] | A person's own identity: the identifier under which a person, through their VTA, acts as themselves | `did:webvh`, any | One key, and passkeys bound to `authenticator`; no other key role, no level |
| [[ref: service DID]] | The durable identity of a node or a service: a VTA, a VTC, a VTN, a trust registry, a host service, a mediator, an integration | `did:webvh`, `did:scid:vh:1`, `did:webs` (alpha) (VTI-KEY-001) | Chosen by its operator as a [[ref: key assurance level]] (VTI-KEY-194) |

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
operator chooses its key assurance level under VTI-KEY-194, and the requirements of
this chapter that bind it are those of its level (VTI-KEY-195).

**VTI-KEY-193** — A DID MUST belong to one class only. A persona DID MUST NOT be
used as the identity of a node, a service or an integration; a service DID MUST
NOT list a key held by a person (VTI-KEY-154); a relationship DID MUST NOT be used
outside the relationship it exists for (VTI-KEY-007).

*Rationale for VTI-KEY-190 to VTI-KEY-193.* The requirements that follow protect
artefacts that third parties rely on without contacting the signer, and a service
that must survive the compromise or loss of the machine that runs it. A
relationship DID signs nothing a stranger relies on, and is replaced rather than
recovered when its key is lost; binding it to key roles would cost every pairwise
exchange a document it does not need. A persona DID is a person's, and the one
thing a verifier must be able to tell about its keys is which one is the person's
own authenticator, because only an assertion by that key shows that the person was
present; a key held by the person's VTA can sign anything the VTA is asked to
sign, so a verifier that could mistake one for the other would accept a VTA's
signature as a person's presence. That is the whole of what `keyRoles` does on a
persona DID. A DID used in two classes inherits the obligations of neither: a
persona that is also a node's identity puts a person's key in a node's document,
which VTI-KEY-154 forbids for that reason.

*Note.* Witnesses, identifier-log hosts, push gateways, room hosts and mediators are
service DIDs, so their operators may choose any level, and a verifier's policy may
ask for one. A service that confers no authority — a mediator, which a recipient
never relies on for anything but routing — loses nothing at level 1. Where an
identifier method fixes the form of a key a service signs with for that method —
`did:webvh` names a witness by a `did:key` — that key is the method's and not a key
role of the service DID.

### Key roles

A durable node identity signs two very different kinds of thing. Some of what
it signs is a decision other parties rely on long after delivery, often without
ever contacting the node: a membership credential, a role credential, an
endorsement, a status list. The rest is the node's own traffic: a Trust Task
response, a DIDComm or TSP message, an invitation link, an audit checkpoint. A key
that signs both is a key whose theft converts the compromise of a running
service — the process that answers messages, and therefore the process most
exposed — into the ability to forge the community's decisions. This section
separates the two, and names each separation, so that a verifier can tell which
kind of key produced what it is looking at and refuse the wrong one.

The separation is by [[ref: key role]]. A key role is a named, spec-defined position
a key occupies in an identity: what it may sign, which verification
relationship of the identifier document it may appear in, which proof purpose
its proofs may carry, and who may hold it. A key role is not a [[ref: role]] in
the sense of the Access Control and Authority chapter, which is a position of a
subject; the two share a word and nothing else.

The key role named `attestation` below is named so as not to be confused with
an [[ref: approver]] — a subject that satisfies a consent requirement under the
Approvals, Consent and Step-Up chapter. The two are related in one direction
only: an approval rule may govern whether a node decides to issue an
attestation artefact, and the `attestation` key is what makes the decision,
once taken, verifiable by a third party.

**VTI-KEY-070** — A service DID at key assurance level 2 or 3 MUST bind every
key it publishes, and the key or keys holding its identifier-log update
authority, to exactly one key role registered under VTI-KEY-072. This binding is
how such an identity satisfies VTI-KEY-020. It applies whatever the identity's
identifier method; what depends on the method is stated by the method's profile
(VTI-KEY-172). An identity satisfying VTI-KEY-070 through VTI-KEY-096 is a
[[ref: key-role identity]]. A service DID at level 1 binds no key role, and a
persona DID binds only `authenticator` (VTI-KEY-191).

**VTI-KEY-071** — A key MUST NOT be bound to more than one key role. Key
material MUST NOT be reused across key roles, across the identities of different
nodes, or between a node's identity and the identity of any service operated
alongside it.

**VTI-KEY-072** — The key roles are an extensible registry. This specification
registers the roles in the table below. A registration MUST state, for the
role: what it signs or is used for; the verification relationships it may
appear in; the proof purposes its proofs may carry; and its custody class.

| Key role | Signs or is used for | Verification relationship | Proof purpose | Custody |
|---|---|---|---|---|
| `attestation` | attestation artefacts (VTI-KEY-080) | `assertionMethod`, and no other | `assertionMethod` | held only by the VTA; at level 3 generated, non-exportable and in no backup (VTI-KEY-110) |
| `operational` | the node's own operational material (VTI-KEY-081) | `authentication`, and no other | `authentication` | MAY be held by the node's service process (VTI-KEY-114) |
| `messaging` | key agreement for encrypted transports; signs nothing | `keyAgreement`, and no other | none | MAY be held by the node's service process (VTI-KEY-114) |
| `update` | entries in the identifier's verifiable history | none: named only as the method's update authority, never as a verification method | as the identifier method defines for log entries | the routine key held only by the VTA (VTI-KEY-113); at level 3, a recovery key held by a recovery custodian outside the VTA's protection boundary (VTI-KEY-116, VTI-KEY-205) |
| `authenticator` | a person's WebAuthn assertions — sign-in and step-up evidence; signs no Data Integrity proof | `authentication`, and no other | none | held on the person's own authenticator; never by a VTA, and never on a node's identity (VTI-KEY-154) |

**VTI-KEY-073** — A registration MUST NOT widen what an existing role permits,
and MUST NOT permit a verification relationship or proof purpose already
permitted to another role unless it states why the two cannot be confused by a
verifier.

**VTI-KEY-074** — A verifier MUST ignore a key role identifier it does not
recognise. It MUST NOT treat a verification method bound to an unrecognised
role as bound to any role it recognises, and MUST NOT rely on such a method for
any purpose.

**VTI-KEY-075** — No registered role permits the `capabilityInvocation` or
`capabilityDelegation` relationships. A node MUST NOT list a verification method
in either relationship until a role permitting it is registered, and a verifier
MUST NOT rely on a method found only there.

*Rationale for VTI-KEY-070 and VTI-KEY-071.* A published purpose (VTI-KEY-020)
that the verifier has to reconstruct from which relationship a key happens to
appear in is a purpose the verifier cannot check: a key in both
`assertionMethod` and `authentication` is authorized for both, and nothing tells
the verifier which the node meant. Naming the role, one per key, is what turns
VTI-KEY-022 from an intention into a check. Reusing material across roles would
undo the separation without changing a single document; reusing it across
identities would make the compromise of one identity the compromise of another,
and would link the two for every observer.

*Rationale for VTI-KEY-074.* Extension is made safe the same way the capability
registry makes it safe (D6): a role nobody recognises confers nothing. The
failure this closes is the verifier that, not recognising a role, falls back to
the relationship the method appears in and so treats it as whatever that
relationship ordinarily means.

*Rationale for VTI-KEY-075.* An operational request that invokes authority at
a peer — a Trust Task request, as opposed to a response — is signed with an
`operational` key in `authentication`, like the rest of the node's operational
material. The authority it invokes is established by the peer's access control
entry for the node, not by the relationship the key appears in, so moving
requests to `capabilityInvocation` would add a second operational key without
adding a check. The capability relationships are reserved for a role that is
registered for them, and until one is, a method listed there is one a verifier
has no rule for.

#### Services operated alongside a node

A node is often deployed with companion services: a forge bridge beside a VTC, a
status-list host, a website host. Each is a separate process with a separate
exposure, and the question is whether it signs as the node or as itself.

**VTI-KEY-076** — A service operated alongside a node MUST have an identifier
and keys of its own, and MUST sign as itself. Its keys are not key roles of the
node, and the node's identifier document MUST NOT list them.

**VTI-KEY-077** — A verifier MUST NOT accept a signature by such a service as a
signature of the node. Authority the service holds on the node's behalf MUST be
recorded as an access control entry (VTI-VTA-032) or by an attestation artefact
the node issues to the service, and never by the service's key appearing in the
node's document.

*Rationale.* A service that signs as the node is a copy of the node's signing
authority in another process, reachable by whoever compromises that process, and
indistinguishable from the node in every record. A service that signs as itself
can be scoped, revoked and audited separately — which is the argument of
VTI-VTA-040 applied to infrastructure rather than to agents.

#### Protocol keys

Some keys a node holds sign only under a protocol of their own, whose signatures
are not Data Integrity proofs by the node's identifier and are verified against a
public key the protocol publishes rather than against a verification method of the
node's identifier document: the voting key a community issues tickets under
(VTI-VOT-020), and the issuer keys of a predicate credential system [PCS] — those a
community issues hidden-vetting credentials and the class credentials of
anonymous registration under (VTI-EVT-212). Such a key is a **protocol key**.

**VTI-KEY-078** — A protocol key is not bound to a key role, and VTI-KEY-070,
VTI-KEY-090 and the custody of an `attestation` key (VTI-KEY-110 to VTI-KEY-112)
do not bind it, at any level. A node MUST NOT list a protocol key as a
verification method of its identifier document, and MUST use it only for the one
protocol and purpose it was created for. What it signs under its protocol is not
an attestation artefact under VTI-KEY-080 or VTI-KEY-082; the publication that
binds the protocol key to the node is an artefact like any other the node signs,
and VTI-KEY-080 to VTI-KEY-082 apply to it. A verifier MUST NOT accept a signature
by a protocol key as a signature by any key role of the node, nor a signature by a
key of a role as one made under the protocol.

**VTI-KEY-079** — A protocol key MUST be generated, or derived from a derivation
root from which no key of any role can be computed and which cannot be computed
from any key of any role: a root generated for the purpose, or one the VTA derives
from the context's derivation base under a path of its own (VTI-KEY-030). A
protocol key MUST NOT be derived from, or used to derive, an `attestation`,
`operational`, `messaging` or `update` key, another protocol key, or any secret
VTI-KEY-114 names. It MAY be held by the node's service process. This requirement
binds every service DID whatever its level: at level 1, the root MUST NOT be the
identity's signing key or the seed it is generated from.

*Rationale for VTI-KEY-078 and VTI-KEY-079.* VTI-KEY-110 protects an `attestation`
key by letting only the VTA sign with it, and only what it has parsed as an
attestation artefact. A protocol key cannot be protected that way: blind issuance
signs a commitment the signer cannot open, so there is nothing for the VTA to
parse, and the checks that matter — one ticket per eligible party, a roll rule, an
enrolment record, a drip rate — are the protocol's, over the node's own records.
Keeping the key out of the identifier document is what keeps a signature under it
from being read as a Data Integrity proof by the node, and keeping its output out
of VTI-KEY-082 is what keeps every blind-issued credential from becoming a request
to the signing oracle. What protects the key instead is independence. A root no
role key can produce, and that produces no role key, means that the compromise of
the service process yields the protocol keys it holds and nothing from which an
`attestation` or `update` key follows, so VTI-KEY-115 still holds; and it means that
a rotation of any role key, including the replacement of a level-1 key when the
identity is raised (VTI-KEY-147), leaves the protocol's published keys — and every
credential issued under them — as they were. A root that is the identity's signing
key ties the protocol to that key: whoever takes the key takes the protocol, and
retiring the key retires every credential the protocol issued.

### Key assurance levels

The protections of this chapter are layered, and each layer answers one threat:

- **Separating roles, with the `attestation` and `update` keys held by the VTA**,
  protects against compromise of the node's service process: the process that
  parses untrusted network input holds only keys that sign traffic, so its
  compromise yields a caller of the VTA's signing oracle and not the community's
  seal (VTI-KEY-111, VTI-KEY-115).
- **Generating those keys and keeping them out of every backup** protects against
  theft of a backup or exposure of the seed: neither yields the seal or the
  identifier.
- **A recovery key held outside the VTA** protects against compromise or loss of
  the VTA itself. It is needed against loss *because* of the previous layer: once
  the role keys are in no backup, a lost VTA loses them, and only a key held
  elsewhere can take the identifier back.

Not every service needs every layer, and each one has a cost the operator pays.
A [[ref: key assurance level]] names how many of them a service DID has. The
operator chooses it; every level is conformant; and each verifier's policy decides
which level it requires for which use.

| Level | Name | Shape | Protects against | After the VTA is lost | After the VTA is compromised |
|---|---|---|---|---|---|
| 1 | single key | One signing key for everything, as every node identity had before key roles; no `keyRoles` | — | restore from backup | the identity is lost |
| 2 | role-separated | `keyRoles`; the VTA holds the `attestation` and `update` keys; they MAY be derived from the seed and MAY be in the VTA's backup | service compromise | restore from backup | deactivate, and establish a successor identity |
| 3 | recoverable | Level 2, with `attestation` and `update` keys generated and in no backup, a recovery key held by a recovery custodian outside the VTA, and a witness enforcing it | service compromise, backup theft and seed exposure, VTA compromise, VTA loss | recover with the recovery key | recover with the recovery key |

**VTI-KEY-194** — Every service DID has a key assurance level of 1, 2 or 3, chosen
by its operator, and is conformant at every level. A service DID satisfies the
requirements of its own level and of every level below it, as VTI-KEY-195 states.
Nothing in this specification requires a verifier to refuse a level; VTI-KEY-200
leaves that to its policy.

**VTI-KEY-195** — The requirements of this chapter bind a service DID as follows. A
requirement not listed binds every service DID whatever its level.

| Requirements | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| VTI-KEY-070 – VTI-KEY-075 (binding key roles) | — | ✓ | ✓ |
| VTI-KEY-080 – VTI-KEY-083, VTI-KEY-087 – VTI-KEY-089, VTI-KEY-101 – VTI-KEY-105 (what each role signs; verifying by role) | — : one key signs all, judged by relationship (VTI-KEY-022) | ✓ | ✓ |
| VTI-KEY-090 – VTI-KEY-096 (`keyRoles`) | — | ✓ | ✓ |
| VTI-KEY-110 (`attestation` custody) | — | held only by the VTA; MAY be derived; MAY be in the VTA's backup | generated, non-exportable, in no backup |
| VTI-KEY-111, VTI-KEY-113, VTI-KEY-115 (the service process holds no `attestation` or `update` key) | — | ✓ | ✓ |
| VTI-KEY-112 (keys in no backup) | — | only in the VTA's own backup | ✓ |
| VTI-KEY-116 (generated update keys; the recovery key) | — | — : successors MAY be derived; no recovery key | ✓ |
| VTI-KEY-117 (recovery after loss) | restore from backup | restore from backup | ✓ |
| VTI-KEY-118, VTI-KEY-119, VTI-KEY-128, VTI-KEY-205, VTI-KEY-206 (protection at rest; the recovery commitment and its custodian) | — | — | ✓ |
| VTI-KEY-120 – VTI-KEY-127 (rotation and revocation by role) | — : VTI-KEY-040 – VTI-KEY-043 | ✓ | ✓ |
| VTI-KEY-129 (a witness enforcing the level and the recovery commitment) | — | SHOULD | ✓ |
| VTI-KEY-132 (retirement bounds issuance) | — | ✓, resting on the custody of the VTA's backups | ✓ |
| VTI-KEY-170 – VTI-KEY-173 (method eligibility) | — : VTI-KEY-004 | ✓ | ✓ |
| VTI-KEY-180 – VTI-KEY-183 (approving changes) | — | ✓ | ✓ |
| VTI-KEY-184, its X25519 clause (no X25519 key computed from an Ed25519 key) | SHOULD, for a new identity | ✓ | ✓ |
| VTI-KEY-222 (requiring a published cryptosuite's proof) | — : one key signs all | ✓ | ✓ |
| VTI-KEY-223 (post-quantum keys beside classical ones) | — | SHOULD | SHOULD |
| VTI-KEY-225 (one declared cryptographic posture) | — : `classical` only | SHOULD | SHOULD |

VTI-KEY-210 to VTI-KEY-221 bind wherever a threshold custodian is used.

VTI-KEY-234 binds a party receiving an approver's decision from an approver at
level 2 or 3, whatever the receiving party's own level, and VTI-KEY-235 binds
every party receiving one, whatever either level: both bind the receiver, not the
signer's identifier.

**VTI-KEY-196** — A VTC and a VTN SHOULD be at level 2 or higher, and SHOULD be at
level 3 where the attestation artefacts it issues confer authority on others — a
grant of the standing to vet or endorse, or a listing in a network. A VTA's own
identity SHOULD be at level 2 or higher. An implementation SHOULD give a new service
DID, by default, the level this requirement recommends for the kind of service it
is, so that an operator receives it without choosing, and MAY let the description
of a kind of service — such as a DID template — set a floor below which that kind
is not created. Neither the default nor the floor MAY exceed what the operator can
raise: a level is always the operator's to increase.

**VTI-KEY-224** — Where an identifier method supports next-key commitments, a VTA
SHOULD commit a next update key in every version it publishes of an identity it
holds the update key of, at every level, and SHOULD do so by default without the
operator choosing it.

**VTI-KEY-197** — A service DID at level 2 or 3 MUST declare its level in its
identifier document, in a top-level `keyAssurance` member: an object whose `level`
is the integer 2 or 3. At level 3, `keyAssurance` MUST also carry
`recoveryCommitment`: the recovery commitment of VTI-KEY-116 as it appears among the
identifier method's next-key commitments in the same version, in the form the
method profile states (VTI-KEY-172), or, where a threshold custodian holds the
recovery key (VTI-KEY-210), an object naming every member's commitment and the
threshold: `{ "threshold": t, "commitments": [ … ] }`. A service DID at level 1 MAY declare
`{ "level": 1 }`, and MAY omit `keyAssurance`; a document without it is at level 1.
`keyAssurance` MUST carry nothing else.

**VTI-KEY-198** — Where an identifier document is processed as JSON-LD, its
`@context` MUST define `keyAssurance` with the term definition below:

```json
{ "keyAssurance": { "@id": "https://w3id.org/vti#keyAssurance", "@type": "@json" } }
```

**VTI-KEY-199** — A verifier MUST establish a service DID's level for a version of
its document from that version and, where the method has one, its verifiable
history, and MUST NOT take a level higher than the structure supports:

1. The level is the declared `keyAssurance.level`, or 1 where none is declared.
2. A version declaring level 2 or 3 is at level 1 where its document carries no
   `keyRoles`, or lists one verification method in more than one verification
   relationship.
3. A version declaring level 3 is at most level 2 where `keyAssurance` carries no
   `recoveryCommitment`; where any recovery commitment it names is not among the
   method's next-key commitments in that version, or the named commitments are
   all of them; where it names a threshold t with t < 2 or t ≥ the number of
   commitments; where the method has witnesses and the version is not witnessed
   (VTI-KEY-129), unless the method's next-key threshold makes the recovery
   custodian's signature necessary for every change of the change authority — the
   threshold VTI-KEY-129 lets stand in for the witness — and the version's history
   is published at the one location its identifier names; or where the recovery commitment differs from the previous
   version's and the version is neither authorized by the previous recovery key
   — by t of its members, for a threshold custodian (VTI-KEY-215) — nor
   witnessed.
4. Where the history shows a version declaring a lower level than an earlier one
   (VTI-KEY-148), every version from it on is at level 1.

A method that cannot show what an item needs — a method whose next-key commitments
a verifier cannot read, for example — supports no level above the one the items it
can show allow.

**VTI-KEY-200** — A verifier's policy decides the minimum level it accepts for each
use: for each kind of attestation artefact, for operational material, and for each
issuer or class of issuer it relies on. A verifier MUST apply that minimum to the
level established under VTI-KEY-199, MUST refuse material from a service DID below
it, and MUST NOT treat a service DID as conforming to a level its document does not
show. A verifier MAY accept level 1.

**VTI-KEY-201** — A verifier MUST judge an attestation artefact at the level of the
signer's identity in the versions in which the artefact's signing key is bound to
`attestation`, or, at level 1, listed in `assertionMethod`, and not at the level of
the current version. Because a raise in level replaces every key whose custody the
new level tightens (VTI-KEY-147), an `attestation` key is bound at one level only,
so the level of an artefact is fixed by the key that signed it, whatever dates the
artefact carries.

*Rationale for VTI-KEY-194 and VTI-KEY-200.* Earlier drafts made a single-key node
identity non-conformant and required every verifier to refuse its credentials. That
put the whole cost of the transition on one coordinated date and gave no operator a
way to choose less than the most expensive custody. The levels let each operator
buy the protection its service needs, and let each verifier say what it needs; the
specification's job is to make the level something a verifier can establish
rather than take on trust, and to say where it cannot.

*Rationale for VTI-KEY-197 to VTI-KEY-199.* `keyRoles` alone cannot carry the
level. It is visible, so level 2 could be inferred from it, but a persona DID can
carry `keyRoles` too (VTI-KEY-191), and level 3 cannot be inferred at all: a
recovery commitment is a hash among the method's next-key commitments, and nothing
distinguishes it from a second routine successor. A declared level, checked against
the structure the level requires, gives the verifier one value to apply its policy
to and caps it at what the document and history show. Naming the recovery
commitment in the document is what lets a witness enforce its continuity
(VTI-KEY-129) and a verifier check that it is carried forward; it reveals which
committed key is held elsewhere, which an observer could guess from the level, and
nothing about who holds it. Treating a lowered level as level 1 fails closed on
the one change a compromised VTA would make to disarm recovery.

*Note — what the level does not show.* A level is partly a statement the operator
makes and a verifier cannot check. A verifier can establish that the roles are
separate keys in the right relationships (level 2), that a distinct recovery
commitment is named, carried forward and witnessed (level 3), and that the level
never fell. It cannot establish, from the document or the history:

- which process holds the `attestation` and `operational` keys — that the service
  process holds no `attestation` key (VTI-KEY-111) is the operator's statement at
  level 2 and at level 3;
- that the `attestation` and `update` keys were generated rather than derived, are
  in no backup and are protected at rest under a key the seed cannot produce
  (VTI-KEY-110, VTI-KEY-112, VTI-KEY-118);
- that the recovery key is held outside the VTA's protection boundary, or by which
  kind of custodian (VTI-KEY-205) — the VTA checks a proof of possession and refuses
  a key it generated or can derive, but cannot see where the key is held;
- that a witness is outside the VTA's boundary and applies the policy VTI-KEY-129
  requires.

A verifier whose policy requires more than the structure shows needs evidence
outside this chapter — an attestation of the VTA's environment, or an agreement
with the operator. A declared level is to be read as what it is: a checked
structure and an unchecked custody claim.

*Note — choosing a level.* Level 1 suits a service whose signatures nobody relies on
after delivery. Level 2 is the step with the largest return for the least cost: it
needs no new party and no new ceremony, backups keep working, and a compromise of
the most exposed process no longer yields the community's seal. Level 3 adds a
recovery custodian and a witness outside the VTA, and changes what a backup
restores; it is for an identity whose loss or capture would harm parties who cannot
easily be told to trust a successor.

### What each role signs

The requirements from here to the end of *Binding roles in the identifier
document* bind a service DID at level 2 or 3 (VTI-KEY-195), except VTI-KEY-234 and
VTI-KEY-235, which bind the party receiving an approver's decision, as each
states. At level 1, the
identity's one signing key signs everything below, and a verifier applies
VTI-KEY-022 through the verification relationship the key is listed in.

**VTI-KEY-080** — The following are [[ref: attestation artefact]]s, and a node MUST sign
each with an `attestation` key and with no key of another role:

1. every membership credential, including each credential of a pair that
   commit to one another (VTI-MEM-021);
2. every role credential;
3. every endorsement credential, including one of a community-defined
   endorsement type, and every grant that confers the standing to vet or
   endorse others;
4. every status list credential, and every other artefact that states the
   status of an attestation artefact; and
5. every other verifiable credential the node issues, including an invitation
   issued as a verifiable credential.

**VTI-KEY-081** — A node MUST sign the following with an `operational` key and
with no key of another role: invitations, other than an invitation issued as a
verifiable credential, which item 5 of VTI-KEY-080 makes an attestation
artefact; removal and departure notices; Trust Task request and
response documents (VTI-OPS-020), as VTI-KEY-087 states for a response its
task's specification calls an attestation and VTI-KEY-089 for an approver's
decision; signatures carried by DIDComm or TSP messages; and audit checkpoints.

**VTI-KEY-082** — An artefact not named in VTI-KEY-080 or VTI-KEY-081, and not
signed by a protocol key under its protocol (VTI-KEY-078), MUST be treated as an
attestation artefact if it asserts, to any party other than its immediate
recipient, a decision of the node about a subject's membership, standing,
authority or status. Every other artefact the node signs with a key of its
identifier document MUST be signed with an `operational` key.

**VTI-KEY-083** — A verifier MUST NOT treat material signed with an
`operational` key as evidence of a decision that VTI-KEY-080 requires an
attestation artefact to evidence. A removal notice informs its recipient; the
removal takes effect for relying parties through the status an `attestation` key
signs (VTI-MEM-030).

**VTI-KEY-087** — A Trust Task response is operational material under VTI-KEY-081
even where its task's specification calls the response the responder's
attestation, unless VTI-KEY-080 or VTI-KEY-082 makes the response itself an
attestation artefact. An attestation artefact the response carries keeps its own
proof (VTI-KEY-106). A responder at level 2 or 3 MUST sign such a response with an
`operational` key for `authentication`, and MUST NOT serve a version of the task
whose specification requires the response to verify under `assertionMethod`. The
step 1 and step 2 responses of the sign-in exchange (`auth/oob/claim` and
`auth/oob/prove` [TRUST-TASKS]) and a room host's responses to `rooms/*` tasks,
such as `rooms/epoch/chain`, are such responses. At level 1 the identity's one key
is listed in both relationships, and VTI-KEY-022 judges the response by the
relationship its proof names.

**VTI-KEY-088** — A party verifying a response under VTI-KEY-087 from a responder
at level 2 or 3 MUST accept it only under a method bound to `operational`
(VTI-KEY-101), and MUST apply VTI-KEY-107 to it, with the party's own identifier
for the exchange — for the sign-in exchange, the lock key — as the intended
recipient. It MUST NOT treat the response as evidence of a decision that VTI-KEY-080
requires an attestation artefact to evidence (VTI-KEY-083): the step 2 response of
the sign-in exchange names the identifier the service identified, and is evidence
to no one that the identifier is a member. Where a later document binds the
response by a digest — as the sign-in grant binds step 2 — the digest covers the
response as signed, proof included, and a party relying on the later document
relies on that document's own proof, and MUST NOT make its reliance depend on the
response's proof still verifying after the responder's `operational` key has been
rotated, which VTI-KEY-135 would refuse.

**VTI-KEY-089** — A Trust Task document in which an approver records its own
decision on a request, addressed to the party that asked for the decision, is
operational material under VTI-KEY-081 even where its task's specification calls
the document the approver's attestation, and is not an attestation artefact under
VTI-KEY-082: it asserts the decision to its immediate recipient, which consumes
it. The sign-in grant (`auth/oob/grant`), a step-up approval
(`auth/step-up/approve-response`) and a task-consent decision
(`task-consent/decision`) [TRUST-TASKS] are such documents. An approver at level 2
or 3 MUST sign such a document with an `operational` key for `authentication`, and
MUST NOT sign it with an `attestation` key. It MUST use a version of the task whose
specification has the document verify under `authentication` —
`auth/oob/grant/0.5` (carried in `auth/oob/respond/0.5`),
`auth/step-up/approve-response/0.8` and `task-consent/decision/0.3`, or a later
version that keeps that relationship — and MUST NOT use a version whose
specification requires the document to verify under `assertionMethod`; among
those versions it MUST use one the receiving party accepts.
An approver at level 2 or 3 MUST sign such a document only in one of two ways:
through its VTA, under the `SignTrustTask` capability scoped to the vault entry
used, which is distinct from a general signing capability (VTI-VTA-007), and, for
an approval, on the principal's user verification bound to that document as
`vault/sign-trust-task/0.4` item 7a requires; or on the approver's own device,
which MUST NOT sign an approval without its human's user verification for that
document. The user verification item 7a requires is either a
`task-consent/decision` over the document's digest from the requesting device,
proved by its user-verification key or backed by a passkey, an approver statement
or a PIN the VTA checks, or an approval the VTA asked the principal's enrolled
approver device for, showing it the document, and received itself; no step-up
stands in for it. Wherever the approver's
`operational` key is held, it MUST NOT be signed by a service process holding the
key under VTI-KEY-114 on its own account. A VTA creating at level 2 or 3, or
raising to level 2 or 3, an identity that approves through it SHOULD warn its
operator that a receiving party which
does not yet accept these versions will no longer accept the identity's
approvals. A VTA signing such a document for a
principal at level 2 or 3 (VTI-VTA-009) MUST use `vault/sign-trust-task/0.4` or a
later version that selects the proof purpose by version, and MUST refuse a
version that requires `assertionMethod` rather than sign it with an `attestation`
key. At level 1 the identity's one key is listed in both
relationships, and VTI-KEY-022 judges the document by the relationship its proof
names.

**VTI-KEY-234** — This requirement binds the party that receives a document under
VTI-KEY-089 from an approver at level 2 or 3 — a service executing
`auth/oob/respond`, a relying party receiving a step-up approval, an executor
receiving a task-consent decision — whatever that party's own level; it is the
approver's level that brings it into force. Such a party MUST accept at least
`auth/oob/grant/0.5` (in `auth/oob/respond/0.5`),
`auth/step-up/approve-response/0.8` and `task-consent/decision/0.3` wherever it
accepts that task from any approver, and MAY continue to accept the earlier
versions from an approver at level 1 or whose identifier is a persona DID. A party
that accepts the task from an approver at level 1 MUST NOT refuse an approver at
level 2 or 3 for want of these versions. Every party that may ask for such a
decision from an approver whose level it has not established — in a next step's
`expects`, a request or a link — MUST name a version VTI-KEY-089 names, beside any
earlier version it names, whatever that approver's level turns out to be, so that
an approver at level 2 or 3 is never asked only for a version it may not sign. It
MUST accept such a document only under a method bound to `operational`
(VTI-KEY-101), and MUST check its intended recipient, its time of issue and its
identifier as VTI-KEY-107 requires, also where the document reaches it carried
inside another, as the grant is carried inside `auth/oob/respond`,
notwithstanding the last sentence of VTI-KEY-107. It MUST NOT treat the document
as evidence of a decision that VTI-KEY-080 requires an attestation artefact to
evidence (VTI-KEY-083). Once it has accepted the document, its reliance on the
decision rests on its own record of that acceptance, and MUST NOT depend on the
document's proof still verifying after the approver's `operational` key has been
rotated, which VTI-KEY-135 would refuse.

**VTI-KEY-235** — This requirement binds every party that receives a sign-in grant
(`auth/oob/grant`), a step-up approval (`auth/step-up/approve-response`), a
task-consent decision (`task-consent/decision`) or a confirmation
(`confirm/response`) [TRUST-TASKS], in any version, whatever the level of the
approver and of the party, and whether the approver's identifier is a service DID
or a persona DID. Because a key acting for the approver — a sign-in starter key, a
console signing key, a session key — signs for `authentication`, as the versions
VTI-KEY-089 names are signed, the relationship a proof names does not separate the
approver's own decision from a document signed under a delegation. The party MUST
refuse such a document whose proof is made by a key it records as acting for the
approver, whatever relationship that proof names.

*Rationale for status lists in VTI-KEY-080.* A status list is the one artefact
whose forgery reverses a decision rather than inventing one. A forged
credential admits a stranger; a forged status list re-admits everyone the
community has suspended or removed, at once and silently, because a verifier
that checks status is exactly the verifier that trusts the list. It is signed
by the key the community's decisions are signed by, or those decisions can be
undone by the key that answers messages.

*Rationale for VTI-KEY-081.* Operational material is either consumed at once by
the party it is sent to, or is evidence of what the node did rather than of what
the community decided. An invitation confers nothing until an admission
decision is made, and the membership credential that follows is an attestation
artefact. Keeping this material on a key the service process holds is what lets
the service run without asking the VTA to sign every message, and VTI-KEY-083
is what keeps that convenience from reaching the decisions.

An invitation issued as a verifiable credential is the exception, and item 5 of
VTI-KEY-080 makes it an attestation artefact. It is not consumed at once: its
subject carries it back to the community, often days later and through other
hands, and other communities may admit on it, so it is relied on after delivery
by parties who never contact the node — the property that puts an artefact on
the `attestation` key. Signed with an `operational` key it would also need a
verification rule of its own, because VTI-KEY-107's checks for an
`authentication` proof without challenge or domain — an intended recipient, an
acceptance window, a single-use identifier — are the checks of a request, and an
invitation credential can meet none of them. Signed with an `attestation` key it
verifies like every other credential the node issues, and a compromise of the
service process cannot mint one. The cost is a signing request to the VTA for
each invitation credential at level 2 or 3 (VTI-KEY-111); invitations are issued
by an administrator, and an admission at those levels already needs the VTA to
sign its membership credential. An invitation in any other form — a trigger
link, a notification, a message — stays operational.

*Rationale for VTI-KEY-087 and VTI-KEY-088.* The sign-in exchange's specification
signs step 1 and step 2 for `assertionMethod` so that the approver's wallet treats
the community, the origin, the purpose and the request's details as the service's
own statement rather than text from whoever answered, and so that the grant binds a
statement of the service. Both survive an `operational` proof. The proof is by a
key the service's identifier binds, so the statement is still the service's; the
response names the approver's lock key as its recipient and carries its own
identifier and time, so VTI-KEY-107 binds it to one exchange more tightly than an
attestation is bound; and the grant's digest covers the response as signed. What
does not survive is a reading of step 2 as the community's attestation, to anyone
but the approver, that the identified identifier is a member — a reading nothing
was meant to rest on, since membership is evidenced by the membership credential,
and one that would cost too much to keep: at level 2 the VTA alone holds the
`attestation` key and signs with it only an attestation artefact it has parsed as
one (VTI-VTA-009), so every sign-in would be a request to the signing oracle for a
signature under the community's seal on traffic no one should rely on after the
exchange. A room host's responses are named for a different reason. The rooms
tasks state no purpose for a host's response, so VTI-KEY-081 already governs
them, but a response that carries the room's revocation list or a member's signed
request is signed material of another party: that material keeps its own proof,
and the host signs the response with its `operational` key.

*Rationale for VTI-KEY-089, VTI-KEY-234 and VTI-KEY-235.* The sign-in grant, a step-up
approval and a task-consent decision were specified as the approver's attestation,
signed for `assertionMethod`. At level 2 that relationship lists only `attestation`
keys, which sign nothing but an attestation artefact the VTA has parsed as one
(VTI-VTA-009), while a Trust Task document is the `operational` key's (VTI-KEY-081):
an approver at level 2 could sign none of them, so it could not sign in to a
community, enrol a device, answer a step-up or approve a parked task. The same
conflict VTI-KEY-087 settles for a responder, it is settled the same way. Each of
these documents is the approver's decision to one recipient, in one exchange the
recipient opened, checked against what the recipient stored and consumed by it; no
third party relies on it without contacting the recipient, which is the property
that puts an artefact on the `attestation` key (VTI-KEY-082). What makes the
decision the approver's survives an `operational` proof: the key is bound to the
approver's identifier, the document names its recipient and carries its own
identifier and time, and the challenge or request it answers is single-use. What
does not survive is reading such a document as the approver's attestation to
strangers, which nothing was meant to rest on: membership is evidenced by the
membership credential, and an operation by the record of the party that executed
it. The one thing the change costs is a property the earlier versions got for
free: a key acting for the approver could never sign for `assertionMethod`, so an
approval task requiring that relationship refused it without naming it. Under
`authentication` it must be refused by name, which is why VTI-KEY-235 refuses a
delegated key's proof on these tasks whatever relationship it names, for every
receiver and every approver, and why `auth/oob/grant/0.5` excludes them from
delegated signing by task. And an `authentication` proof is evidence to the
recipient at acceptance, not afterwards: a level-2 identity rotates its
`operational` key, after which VTI-KEY-135 refuses a later verification, so
VTI-KEY-234 rests the recipient's reliance on its record of the acceptance, as
VTI-KEY-088 does for a digest-bound response. Because the proof purpose no longer
marks an approval, the user verification that puts the approver's human behind it
is required where the VTA signs, not inferred from the key.

*Note on raising an approver.* An identity raised to level 2 before the parties it
approves at accept the versions VTI-KEY-089 names can no longer approve there: it
may not sign the earlier versions, and those parties do not accept the new ones.
VTI-KEY-196 recommends level 2 for a VTA's own identity — the identity it signs in
and approves with, not the persona identities it holds for its principal — so the
warning VTI-KEY-089 asks of a creation or a raise at level 2 or 3 is what tells its
operator before a sign-in fails.

#### Registry records

What a Trust Registry answers about a community is only as authentic as the
channel it arrives by, unless the answer carries a proof. Registries do not yet
store the proof of the artefact a record was derived from, or sign their
answers, so an `attestation` proof on a registry record is a target rather than a
present fact.

**VTI-KEY-084** — A node writing to a Trust Registry MUST do so by an operation
document signed with its `operational` key (at level 1, its signing key, under
`authentication`), and a registry MUST attribute a write to a node only where the
document's proof verifies under that key.

**VTI-KEY-085** — A record a registry publishes on a node's behalf SHOULD carry
the node's `attestation` proof over the record's content, and a registry SHOULD
return that proof with every answer derived from the record. Where the
registry's query protocol defines a member for a record's proof, the record
MUST carry the proof and the registry MUST return it.

**VTI-KEY-086** — Until a registry answer carries a proof under
VTI-KEY-085, a consumer MUST treat it as an assertion of the registry, bounded
by VTI-REG-010 and VTI-REG-011, and MUST NOT treat it as an attestation artefact
of the node.

*Open issue.* The registry query protocol this specification binds carries no
member for a record's proof, so the MUST in VTI-KEY-085 binds nothing yet. The
change needed is to that protocol, not to this requirement.

### Binding roles in the identifier document

A node's identifier document states each key's role twice: once through the
standard verification relationship, which every DID-aware verifier already
reads, and once through a `keyRoles` property, which says which role the node
meant. The relationships are what generic tooling checks; the property is what
lets a VTI verifier distinguish two keys that share a relationship, and refuse
the one that should not have signed.

**VTI-KEY-090** — The identifier document of a service DID at level 2 or 3 MUST carry a `keyRoles` property:
a map from each registered key role identifier the node uses to a non-empty
array of the identifiers of the verification methods bound to that role. Every
verification method the document lists in any verification relationship MUST
appear in `keyRoles` under exactly one role.

**VTI-KEY-091** — A verification method MUST appear in the verification
relationship its role requires, and in no other.

**VTI-KEY-092** — A verifier MUST NOT rely, for any purpose, on a verification
method that is absent from `keyRoles`, listed under more than one role, or
listed in a relationship its role does not permit.

**VTI-KEY-093** — `keyRoles` MUST NOT list the `update` role. The update
authority is stated only where the identifier method states it, as its method
profile says (VTI-KEY-172) — for `did:webvh` and its `did:scid` form, the log's
update keys and next-key commitments — and an update key MUST NOT appear as a
verification method in the document.

**VTI-KEY-094** — A verifier MUST select a node's key by role, through
`keyRoles` and the verification relationship together. It MUST NOT select or
accept a key by its fragment, its position in the document, its type or its
algorithm.

A non-normative example, for a VTC with an Ed25519 and an ML-DSA-44 `attestation`
key:

```json
{
  "id": "did:webvh:{SCID}:community.example",
  "verificationMethod": [
    { "id": "#z6Mkq…", "type": "Multikey", "publicKeyMultibase": "z6Mkq…" },
    { "id": "#z2Sy…",  "type": "Multikey", "publicKeyMultibase": "z2Sy…" },
    { "id": "#z6Mkv…", "type": "Multikey", "publicKeyMultibase": "z6Mkv…" },
    { "id": "#z6LSb…", "type": "Multikey", "publicKeyMultibase": "z6LSb…" }
  ],
  "assertionMethod": ["#z6Mkq…", "#z2Sy…"],
  "authentication": ["#z6Mkv…"],
  "keyAgreement": ["#z6LSb…"],
  "keyRoles": {
    "attestation": ["#z6Mkq…", "#z2Sy…"],
    "operational": ["#z6Mkv…"],
    "messaging": ["#z6LSb…"]
  }
}
```

The fragments in the example are derived from the key rather than named for
it; see VTI-KEY-150.

*Rationale for VTI-KEY-092.* A document in which the two statements disagree has
been produced by a node that is misconfigured or by a party that is not the
node, and in neither case does the verifier know which statement is true.
Refusing the method rather than the whole document keeps a node reachable while
its operator fixes the error, and fails closed on the one key in doubt.

*Rationale for VTI-KEY-094.* A fragment is a name the node chose, and a
verifier that selects by it — `#key-0` is the signing key — has made the node's
naming convention part of its security decision. The convention is not stated
anywhere a verifier can check, and it changes with every template.

**VTI-KEY-095** — `keyRoles` MUST be a top-level member of the identifier
document. It MUST NOT be carried instead in the identifier method's own
parameters, or in a resource the document links to.

**VTI-KEY-096** — Where an identifier document is processed as JSON-LD, its
`@context` MUST define `keyRoles` with the term definition below, and role
identifiers are index keys, compared as strings:

```json
{ "keyRoles": { "@id": "https://w3id.org/vti#keyRoles", "@container": "@index", "@type": "@id" } }
```

*Rationale for VTI-KEY-095.* The property qualifies the verification
relationships, so it has to arrive with them. Method parameters differ by
method and many resolvers do not return them; a linked resource is a second
fetch whose authenticity the verifier has to establish separately, and whose
absence a verifier would read as "no roles" — the failure VTI-KEY-092 exists to
make safe, not to invite. In the document, it is covered by everything that
makes the document authentic.

*Open issue.* The IRI `https://w3id.org/vti#keyRoles` and the context URL
`https://w3id.org/vti/v1` need a w3id.org registration redirecting to a context
document the working group publishes. The term definition is fixed by
VTI-KEY-096; only where it is served remains to be done.

### Selecting and verifying by role

The rule that a proof's verification method must be listed in the relationship
its proof purpose names is already the rule of [VC-DATA-INTEGRITY]. It is
restated here because a verifier that skips it — accepting any method the
controller lists — is exactly the verifier the role separation cannot protect.
The Trust Tasks framework states the same rule for task documents in its Proof
section ([TRUST-TASKS]); this section applies it to everything a VTI node signs
and does not restate the framework.

**VTI-KEY-100** — A verifier MUST establish that a proof's verification method
is listed in the verification relationship its `proofPurpose` names, in the
version of the signer's identifier document that applies under
VTI-KEY-130, and MUST refuse a proof where it is not.

**VTI-KEY-101** — Where the signer is a service DID at level 2 or 3, a verifier
MUST accept an attestation artefact only where it verifies under a method bound to
`attestation`, and MUST accept material that VTI-KEY-081 assigns to the
`operational` role only where it verifies under a method bound to `operational`.
Material signed under a key of the other role MUST be refused, as VTI-KEY-022
requires. Where the signer is at level 1, VTI-KEY-100 is the check: an attestation
artefact verifies under a method listed in `assertionMethod`.

**VTI-KEY-102** — Where an artefact carries a set of proofs, every proof that
the verifier evaluates MUST verify and MUST satisfy VTI-KEY-100 and
VTI-KEY-101, and at least one proof MUST be evaluated. A proof whose
cryptosuite is outside the verifier's accepted set (VTI-KEY-013) is not
evaluated. A verifier MUST refuse the artefact where any evaluated proof fails;
it MUST NOT accept an artefact because some proof in the set verifies.

**VTI-KEY-103** — A node MAY sign an attestation artefact with more than one
`attestation` key of different algorithms — an Ed25519 proof and an ML-DSA-44
proof, for example — as a proof set. Every key in the set MUST be bound to
`attestation`, and every proof MUST be by the same controller.

**VTI-KEY-104** — A verifier's policy MAY require that a proof set include a
proof under a named cryptosuite — a verifier that implements ML-DSA MAY require
the ML-DSA-44 proof, for example. A verifier with such a policy MUST refuse an
artefact that does not carry a verifying proof under each cryptosuite it
requires, whatever other proofs verify.

**VTI-KEY-105** — A VTA, a VTC and a VTN SHOULD publish the cryptosuites its
attestation artefacts carry, in a form a verifier can read before verifying, so
that a verifier whose policy requires a cryptosuite can tell an artefact from
which a proof has been stripped from one that never carried it.

*Rationale for VTI-KEY-102.* A proof set that is accepted when any member
verifies is as strong as its weakest member, and it can be extended by anyone:
an attacker who can forge a proof under a weak or compromised key appends it to
a genuine artefact, or strips the genuine proof and substitutes their own. The
rule that every evaluated proof must verify makes the set as strong as the
strongest proof the verifier can check. The exemption for an unaccepted
cryptosuite is what lets a hybrid set reach verifiers that implement only one
of its algorithms — a verifier that has not implemented ML-DSA checks the
Ed25519 proof — without letting an algorithm the verifier has retired veto an
artefact it can otherwise establish.

**VTI-KEY-222** — Where an identity's current document binds to `attestation`
keys of more than one algorithm, those keys are the publication VTI-KEY-105 asks
for: each names a cryptosuite the identity's attestation artefacts carry. A
verifier that implements the cryptosuite of such a key SHOULD require a verifying
proof under it (VTI-KEY-104). A VTA, a VTC and a VTN MUST apply that policy when
they verify an attestation artefact, so that an artefact from which a proof has
been stripped is refused by every node able to check the stripped proof.

**VTI-KEY-223** — An identity at level 2 or 3 SHOULD bind to `attestation`, beside
its classical signing key, a key of a post-quantum signature algorithm for which a
cryptosuite is defined; SHOULD bind to `operational`, beside its classical key, a key
of a post-quantum signature algorithm wherever it signs messages or Trust Task
requests and replies under a binding that defines one; and SHOULD bind to
`messaging`, beside its classical key, a key for a post-quantum or hybrid
key-encapsulation mechanism wherever a transport it advertises defines one. A node
MUST NOT bind a key of an algorithm whose cryptosuite or transport binding it cannot
itself use.

*Note — choosing post-quantum algorithms.* The choice is the one the
specifications a node speaks define, not the strongest parameter set available:
a key no verifier can check protects nothing. At the time of writing that is
ML-DSA-44 for attestation, whose Data Integrity cryptosuites
(`mldsa44-jcs-2024`, `mldsa44-rdfc-2024`) are defined in the published W3C draft;
ML-DSA-65 for `operational`, which the Trust Spanning Protocol mandates for its
signatures and whose cryptosuite `mldsa65-jcs-2024` the W3C editor's draft adds;
ML-KEM-1024 beside X25519 for DIDComm's hybrid envelope; and the hybrid
MLKEM768-X25519 KEM for messaging over the Trust Spanning Protocol. ML-DSA-65 and
ML-DSA-87 for `attestation` are offered as draft suites until a published W3C draft
defines them. Stronger parameter sets are added beside these as their bindings are
defined, under VTI-KEY-013.

**VTI-KEY-225** — A VTA SHOULD manage the post-quantum keys of an identity it
manages through one declared cryptographic posture — `classical`, `hybrid` or
`pq` — rather than key by key, as the key-role conventions (`vta/dids/_shared/0.5`
§21) define it: the posture determines the keys each role binds, the messaging
profiles its services accept, and what the identity refuses. An identity
declaring `hybrid` or `pq` MUST be at level 2 or 3 and MUST bind every key the
posture's suite requires for the roles and services it has; a verifier MUST cap a
declared posture at what the document binds. Under `pq` a node MUST refuse an
inbound message, a Trust Task request or reply, or a sealed transfer that is not
protected by a post-quantum or hybrid mechanism, and MUST NOT fall back to a
classical one.

*Rationale for VTI-KEY-104 and VTI-KEY-105.* The same exemption means that an
artefact stripped of the proof a verifier cannot evaluate looks, to that
verifier, like an artefact that never carried it — harmless to a verifier that
could not check the proof anyway, but not to one that can. A post-quantum-aware
verifier that requires the ML-DSA proof closes the gap for itself; publishing
which cryptosuites a node's artefacts carry is what lets it decide to require
one, and lets a verifier that has not decided detect the stripping.

**VTI-KEY-106** — A proof made with an `operational` key MUST carry the proof
purpose `authentication`, including a proof on a Trust Task request or response
document. An attestation artefact carried inside such a document keeps its own
`assertionMethod` proof.

**VTI-KEY-107** — A verifier that accepts an `authentication` proof carrying no
challenge or domain MUST refuse it unless the document it covers carries an
intended recipient, a time of issue and a document identifier (VTI-OPS-020,
VTI-OPS-025), and MUST apply to that document VTI-OPS-023 (it is the intended
recipient), VTI-OPS-024 (the document is within its acceptance window) and
VTI-OPS-026 and VTI-OPS-027 (the identifier has not already been accepted, on
any binding). A verifier that does not apply all four MUST refuse such a proof.
This requirement applies to the document a verifier receives. A document
carried inside it as evidence, where the carrying operation's definition says
so (VTI-NTF-042), is not accepted by verifying its proof, and its replay is
governed by that definition.

*Rationale for VTI-KEY-107.* Challenge and domain are what bind an
`authentication` proof to one verifier and one exchange. Without them the proof
is bound by nothing but the document's own members and the verifier's checks on
them, so those checks are the replay protection, and a verifier that skips any
one accepts a proof that can be replayed to it, or to another recipient, or
after its window has closed.

*Note.* The examples in the Trust Tasks framework show task documents with the
proof purpose `assertionMethod`, which VTI-KEY-091 forbids an `operational` key
to appear under. They are to be updated to `authentication` together with the
proposal, made separately to that framework's Proof section, of the rule that a
proof's verification method is listed in the relationship its proof purpose
names ([TRUST-TASKS]).

### Custody of role keys

This section binds a service DID at level 2 or 3, each requirement as VTI-KEY-195
states. Where a requirement differs by level, it says how.

**VTI-KEY-110** — An `attestation` key MUST be held only by the VTA and used only by
it, as the signing oracle of the Verifiable Trust Agent chapter, and MUST NOT be
exportable by any operation, including an export under VTI-VTA-003, other than in
the VTA's own backup where VTI-KEY-112 permits that. At level 3, it MUST be
generated within the VTA's protection boundary, not derived — it is exempt from
VTI-KEY-030 — and marked non-exportable at creation. At level 2, it MAY be derived
from the context's derivation base or generated.

**VTI-KEY-111** — For a VTC or a VTN, the `attestation` keys MUST be held by the VTA
the node is provisioned on, and the node's service process MUST NOT hold them.
The node obtains every attestation artefact by a signing request to that VTA,
which applies VTI-VTA-004 through VTI-VTA-007 to it.

**VTI-KEY-112** — At level 3, an `attestation` key or an `update` key MUST NOT be
included in any backup, export or state transfer, including a backup of a VTC and
a backup of the VTA under VTI-VTA-050. At level 2, such a key MAY be included in a
backup of the VTA that holds it, protected as VTI-VTA-050 requires, and MUST NOT be
included in any other backup, export or transfer, including a backup of a VTC and
a provisioning bundle (VTI-VTA-033).

**VTI-KEY-113** — An `update` key MUST be held by the VTA with the custody
VTI-KEY-110 requires of an `attestation` key at the identity's level, and MUST be
distinct from every key of every other role. A process that holds an
`operational` or `messaging` key MUST NOT be able to produce an entry in the
identifier's verifiable history.

**VTI-KEY-114** — An `operational` or `messaging` key MAY be held by the node's
service process. It MUST NOT be derived from, or be used to derive, any other
secret: a storage encryption key, an audit chaining key, an installation or
enrolment secret, a session secret, a protocol key (VTI-KEY-078), or a key of
another role. Each such secret
MUST be generated or derived independently of every signing key. At level 1, this
binds the identity's signing and key-agreement keys.

**VTI-KEY-115** — A deployment MUST be such that compromise of a node's service
process, including every key and secret it holds, does not yield the ability to
produce an attestation artefact or an identifier-log entry other than by a request
the VTA authorizes and records.

**VTI-KEY-116** — Every version of a level-2 or level-3 identity's history MUST
commit to a routine successor of its update key, held by the VTA (VTI-KEY-124). At
level 2, the successor MAY be derived. At level 3, an `update` key, and every
committed successor update key, MUST be generated rather than derived, and is
exempt from VTI-KEY-030; and every version MUST also commit, beside the routine
successor, to a **recovery key** held by a [[ref: recovery custodian]] in a
[[ref: protection boundary]] other than the VTA's (VTI-KEY-205). The VTA MUST NOT
hold, generate or be able to derive the recovery key.

**VTI-KEY-117** — At level 3, recovery of a node's identity after the loss of its
VTA MUST rely on the recovery key (VTI-KEY-116) and on re-issuance, and on nothing
restored from a backup. The recovering VTA MUST publish, in one history entry
authorized by the recovery key, new `attestation` keys, new routine update keys,
a fresh recovery commitment, and the retirement of the lost `attestation` keys.
It MUST re-sign every status list at once, and MUST re-issue every other
attestation artefact still in force no later than its renewal. Where the loss
may have exposed the keys rather than destroyed them, the retirement MUST be a
revocation for compromise. At level 1 and level 2, a lost VTA is recovered by
restoring its backup, which carries the identity's keys (VTI-KEY-112); where that
backup is also lost, no committed key remains, and VTI-KEY-124 applies.

**VTI-KEY-118** — Two keys are in the same protection boundary whenever one
compromise or one loss reaches both — including through a backup, a seed, a key
derived from a seed, or credentials one holds to the other's store. At level 3, an
`attestation` or `update` key MUST be protected at rest under a key that is not
derivable from the VTA's seed and is not present in, or recoverable from, any
backup.

**VTI-KEY-119** — A VTA MUST carry a level-3 identity's recovery commitment forward
unchanged in every version it publishes, except one authorized by the recovery key
or one that replaces the commitment under VTI-KEY-181, and MUST name it in
`keyAssurance.recoveryCommitment` (VTI-KEY-197). It MUST accept a recovery
commitment only with a proof of possession of the recovery key bound to the change
that commits it, and MUST refuse to create a level-3 identity, to raise an identity
to level 3, or to publish a version of a level-3 identity, that would leave it
without one. A VTA MUST obtain the recovery commitment from a recovery custodian
under VTI-KEY-205, and MUST NOT create or raise a level-3 identity without one.

*Note — protection boundaries in practice.* A plain VTA is one boundary: its
host, the store on it and the credentials it holds to its seed backend. A
hardened VTA encrypts its store, but under a key derived from its seed, so it is
the same one boundary. A TEE VTA is a stronger boundary — the host cannot read
inside the enclave — but every key it generates is inside it, so it too is one.
A mnemonic locked in a safe is a second boundary against loss but not against
compromise of any key derived from it, because the running VTA holds the seed.
A second boundary is a party holding a key no VTA of the identity can reach: a
second VTA with its own seed, operator and host; a hardware token kept offline;
a hardware security module or cloud key service whose use needs credentials the
VTA does not hold; or a threshold group of VTAs (VTI-KEY-210). Every VTA is
therefore, by itself, one boundary, which is why level 3 needs a custodian outside
it.

*Rationale for VTI-KEY-110 and VTI-KEY-111.* The service process is the part
of a node that parses untrusted input from the network, and it is therefore the
part most likely to be compromised. What VTI-KEY-111 buys is that such a
compromise yields a caller of the signing oracle rather than a holder of the
key: every attestation it can obtain is one the VTA parsed, constrained to its
shape and addressee, and recorded (VTI-VTA-006), and the caller's authority can
be withdrawn at once (VTI-VTA-002). A stolen key signs whatever the thief
likes, for as long as it stays published, and leaves no record. That is the whole
of level 2, and it needs nothing from the operator but a VTA that holds the keys:
a derived key, or one in the VTA's own backup, is as far from the service process
as a generated one.

*Rationale for VTI-KEY-114.* A secret derived from a signing key falls with it,
and one from which a signing key is derived exposes it. The closed entry for
VTI-AUD-005 in Appendix F records the same reasoning applied to the audit key:
a secret that shares an origin with another is backed up, recovered and
compromised together with it, whether or not anyone intended the two to be
linked.

*Rationale for VTI-KEY-110, VTI-KEY-112 and VTI-KEY-116 to VTI-KEY-118 at level
3.* A key derived from a base that can be backed up is not non-exportable:
whoever holds the backup and its separately held material can re-derive it, so the
backup becomes a second copy of the community's seal and of control of its
identifier, kept wherever backups are kept. Generating the keys removes that copy.
The cost is that a lost VTA loses them, and level 3 pays it with mechanisms that
exist for other reasons: the recovery key recovers control of the identifier, and
re-issuance replaces the artefacts. The recovery key is mandatory at level 3, and
only there, because of that trade: a level-2 identity's keys come back with its
backup, so its loss needs no recovery key; a level-3 identity's do not, so without
one its loss would be permanent. Commitment to a next key protects an identity
against compromise only if the key that authorizes the next change is out of reach
of whoever compromised the current one; a successor key generated and held by the
same VTA is pre-rotation in form and nothing in substance against compromise,
which is why VTI-KEY-116 requires the recovery key to be held elsewhere and
VTI-KEY-118 says what elsewhere means. Against a different adversary it is
substance: one able to forge a signature from a published public key — a
quantum-capable one — cannot forge under a key whose public half has never been
published, because the commitment is a hash. That is why VTI-KEY-224 asks for a
commitment at every level. A lost `attestation` key is destroyed rather than stolen, so what it signed
before the loss stays valid under VTI-KEY-132 and is replaced at renewal; only the
status lists, which must go on being updated, need re-signing at once.

*Note.* Signing an attestation artefact is a constrained signing capability
under VTI-VTA-007, distinct from the generic `sign` and from `sign-trust-task`.
Appendix C registers it as `sign-attestation`, and the operation it gates is
`vta/dids/attest` ([TRUST-TASKS]): the agent parses the request as an attestation
artefact of the named identity, refuses anything else, signs it with every active
`attestation` key of that identity as a proof set (VTI-KEY-103), and records it
(VTI-VTA-006).

#### Recovery custodians

**VTI-KEY-205** — At level 3, the recovery key MUST be held by a recovery custodian
of one of these kinds:

1. **A separately held key**: generated away from every VTA that holds a key of
   the identity, held where none of them can read it, and used on a machine none of
   them controls — a passphrase-encrypted key file kept offline, a hardware token,
   or a hardware security module or key service whose use needs credentials no
   such VTA holds. A key derived from a seed that no such VTA holds, such as a
   recovery mnemonic generated for this purpose, is a separately held key.
2. **A second VTA**, with its own seed, operator and host, holding the recovery key
   with the custody VTI-KEY-110, VTI-KEY-112 and VTI-KEY-118 require of a level-3
   `attestation` key.
3. **A [[ref: threshold custodian]]** (VTI-KEY-210).

A key derivable from the seed of a VTA that holds a key of the identity is never a
recovery key, however it is stored (VTI-KEY-116).

**VTI-KEY-206** — Every recovery custodian MUST check a change it is asked to
authorize as VTI-KEY-128 requires, and a custodian that is a VTA, or a group of
VTAs, MUST require an approval of its own operator, bound to the change it checked
(VTI-KEY-180), before it signs. A VTA MAY record the custodian's kind, and MUST NOT
publish it or anything that identifies the custodian (VTI-KEY-150).

*Rationale for VTI-KEY-205.* What matters about a recovery custodian is that no
single compromise or loss reaches both it and the VTA, not the technology it uses,
which is why the kinds are stated by boundary. A recovery mnemonic is acceptable
for the same reason the VTA's own seed is not: the running VTA holds its own seed,
so any key derived from it falls with the VTA, while a mnemonic generated for the
recovery key alone is reachable only through wherever it is kept. A second VTA and
a threshold group check what they sign themselves, which a key file cannot; a
threshold group also survives the loss of a member and needs more than one
operator to act.

### Threshold custody

A recovery key MAY be held by a group rather than by one custodian: n members,
each holding one whole recovery key of its own, of which any t must authorize a
recovery. The threshold is a **condition over whole keys**, declared in the
identifier document and enforced by the witness and by every verifier, not a
threshold signature scheme: no key is shared, nothing is assembled, each member
signs the exact entry with its own key, and every signature names its signer. Any
signature algorithm the identifier method admits serves, including a post-quantum
one where the method accepts it.

**VTI-KEY-210** — A [[ref: threshold custodian]] is a group of n members, each a
recovery custodian of kind 1 or kind 2 of VTI-KEY-205 in a protection boundary of
its own, each holding one recovery key of its own, with a threshold t where
2 ≤ t < n. Every member's key MUST be committed in the identifier's history as
VTI-KEY-116 requires of a recovery key, and the identifier document MUST name every
such commitment and t in `keyAssurance.recoveryCommitment` (VTI-KEY-197).

**VTI-KEY-211** — Every member MUST be in a protection boundary of its own,
outside the boundary of every VTA that holds a key of the identity and outside
every other member's. In particular:

1. no two members share a seed, a store, a host machine, or — for a virtual
   machine or an enclave — a host or a cloud account;
2. no member holds credentials that reach another member's seed, store, secret
   backend or backups, or those of a VTA holding a key of the identity;
3. no member's backups are readable by another member or by such a VTA;
4. no subject — an administrator, a delegate, or any credential — holds, at t or
   more members, the authority to approve a signing.

Members SHOULD be operated by different people or organisations, and SHOULD be in
different failure domains, such as different providers or regions.

**VTI-KEY-212** — A verifier and a witness MUST count toward the threshold only
proofs by distinct members whose keys the previous version committed. A proof by
any other key counts for nothing, and a member counts once however many proofs it
makes.

**VTI-KEY-213** — A member that is a VTA MUST hold its key with the custody
VTI-KEY-110, VTI-KEY-112 and VTI-KEY-118 require of a level-3 `attestation` key:
generated within the member, non-exportable, protected at rest under a key its seed
cannot produce, and included in no backup, export or transfer. A member that is a
separately held key is held as VTI-KEY-205 item 1 requires. A lost member key is
replaced under VTI-KEY-218, never restored.

**VTI-KEY-214** — Before it signs, every member MUST obtain the identity's history
itself, compute from the unsigned change and the proof options the exact entry its
proof will cover, and check the change as VTI-KEY-128 requires of a recovery
custodian, or, for a proof of possession, that the message is the proof of
possession of its own key for the change it was shown. It MUST NOT sign on the
strength of the description sent with a request, and a member that is a VTA MUST
obtain its own operator's approval under VTI-KEY-206.

**VTI-KEY-215** — An entry that a threshold custodian authorizes — a recovery, or
a replacement of the recovery commitment under VTI-KEY-181 — MUST carry proofs by
at least t distinct members. Where the identifier method accepts an entry on one
proof, the method's proof is one of the t. A witness MUST refuse to witness an
entry with fewer, and a verifier MUST treat an entry with fewer as not authorized,
so that VTI-KEY-199 item 4 applies from that version on.

**VTI-KEY-216** — A request to a member that is a VTA to sign MUST be a Trust Task
over a transport that authenticates the sender and encrypts to the recipient — TSP
where both parties advertise it, otherwise DIDComm authenticated encryption — and
the member MUST refuse one not from the identity's VTA or its operator, or one
already accepted (VTI-OPS-026). A member that is a separately held key is asked out
of band. No message of the group carries anything secret.

**VTI-KEY-217** — Where fewer than t members can be reached, the change MUST wait.
A member, the identity's VTA or its operator MUST NOT fall back to a lower
threshold or to a key outside the group. A group SHOULD confirm regularly that at
least t + 1 members can sign, by each signing a challenge that cannot be read as
any change of an identity, and SHOULD replace a member under VTI-KEY-218 before
only t remain. Where fewer than t members remain for good, the operator MUST
replace the recovery commitment under VTI-KEY-181 while the identity's VTA still
holds its routine authority.

**VTI-KEY-218** — Adding or removing a member, or changing t, is a replacement of
the recovery commitment: an entry authorized by t current members under
VTI-KEY-215, witnessed under VTI-KEY-129, that commits a fresh key for every member
of the new group and names the new commitments and threshold. A member key that
signed is revealed by use and MUST NOT be committed again. The new group MUST
satisfy VTI-KEY-210 and VTI-KEY-211.

**VTI-KEY-219** — A member's key MUST be of an algorithm the identifier method's
profile admits for the proof it makes. Where the method admits one algorithm for an
entry's proof, every member key the method counts is of that algorithm; a member
MAY in addition hold a key of another algorithm, such as ML-DSA, whose proof is
carried in the same entry's proof set for verifiers whose policy requires it, and a
verifier MAY count toward its own policy only members that supplied one. Where
the method has a threshold of its own over whole keys, such as `did:webs`, the
condition is expressed as the method's threshold and the method enforces it.

**VTI-KEY-220** — A key split by secret sharing and reconstructed in one place to
sign — Shamir's scheme, or SLIP-39 — is not a threshold custodian, and MUST NOT be
described or counted as one. Such a split MAY protect a separately held key against
loss, where the reconstructed key and the machine it is reconstructed on meet
VTI-KEY-205 item 1. A threshold signature scheme that produces one signature from
shares of one key is not a threshold custodian under this specification either: it
is not what the condition declares, and a verifier cannot count its members.

**VTI-KEY-221** — A threshold custodian MAY hold a recovery key, MUST NOT hold an
`attestation` key, and SHOULD NOT hold the routine update keys of an identity under
a method that moves the update authority on every change.

*Rationale for VTI-KEY-210, VTI-KEY-212 and VTI-KEY-215.* A threshold of at least
two means no member can authorize alone, and a threshold below n means the group
survives the loss of a member, which is the reason a recovery custodian exists. A
condition over whole keys gives both with no cryptography beyond ordinary
signatures: each member's proof is checked as any proof is, each names its
signer, and the only new rule is who counts. An earlier draft used a threshold
signature scheme, which hides the group behind one key but needs a distributed
key generation, single-use nonces whose reuse yields a share, a refresh protocol
and ceremonies of its own, and has no post-quantum form; nothing the recovery key
has to do needs any of it. With distinct operators, that is the two-approver rule
of VTI-KEY-181 enforced by the proof set, counted outside the VTA, rather than by
the VTA's policy; where one person approves at every member, it is one approver
however large t is, which is why VTI-KEY-211 item 4 forbids one subject approving
at t members.

*Rationale for VTI-KEY-217 and VTI-KEY-220.* A fallback that lowers the threshold
when too few members answer is the attack: an adversary who can make members
unreachable chooses when one party suffices. Reconstructing a split key to sign has
the same flaw on every use: at the moment the key matters, it exists whole on one
machine, whose compromise yields it, and only that machine checks what is signed.
A condition over whole keys never has that moment.

*Rationale for VTI-KEY-221.* A recovery key signs once in the life of most
identities, so waiting for t operators costs little against what it protects, and t
independent checks are what the one entry that takes an identity back deserves. An
`attestation` key signs every credential and every status-list update: holding it
in a group would stop the community issuing whenever fewer than t operators
answer, and its compromise, unlike the update authority's, is recoverable by
revocation and re-issuance. Where the method moves the update authority on every
change, as `did:webvh` does, a threshold routine authority would make every routine
change a t-member ceremony that reveals t committed keys; a method with a native
threshold over routine keys, as `did:webs` has, offers it on its own terms.

### Rotation and revocation by role

Two events retire a key, and a verifier has to be able to tell them apart. A
**planned rotation** replaces a key that is believed sound: what it signed
before it was retired stays valid. A **revocation for compromise** withdraws a
key that is believed to be in someone else's hands from some time — the
compromise time, which is often earlier than the moment the compromise is
discovered — and from that time the key's signatures establish nothing.

This section binds a service DID at level 2 or 3. At level 1, VTI-KEY-040 to
VTI-KEY-043 govern rotation.

**VTI-KEY-120** — A node MUST support, for each key role, both planned rotation
and revocation for compromise, and MUST record each in the identifier's
verifiable history (VTI-KEY-041) such that a verifier can distinguish the two.

**VTI-KEY-121** — A revocation for compromise MUST state the compromise time:
the earliest time from which the key is to be treated as compromised. A node
that cannot establish when a compromise began MUST state the time the key was
first published.

**VTI-KEY-122** — A planned rotation of an `attestation`, `operational` or
`messaging` key MUST publish the new key, bound to the same role, before the
node first uses it, and at least the document's stated validity period
(VTI-KEY-060) earlier. The retiring key MAY remain listed during the overlap.
From the first use of the new key, the node MUST NOT sign with the retiring key.
A retiring `messaging` key MAY remain listed for as long as messages encrypted to
it can still be in transit, and MUST NOT be used to encrypt.
Where a [[ref: holder of record]] holds the key, "the node" is the holder: the new
key is delivered to it before it is published (VTI-KEY-228), and the retiring key
is removed only as VTI-KEY-229 allows.

**VTI-KEY-123** — A revocation for compromise MUST remove the key from every
verification relationship and from `keyRoles` in the same history entry that
records the revocation. It MUST NOT use an overlap.

**VTI-KEY-124** — The `update` role MUST be used with commitment to the next
update key made (VTI-KEY-043). Where a routine update key is compromised and the
VTA's protection boundary is not, the node MUST rotate to the committed routine
successor. Where the boundary may be compromised, a level-3 identity MUST rotate to
the recovery key (VTI-KEY-116); a level-2 identity has no committed key outside the
boundary, so its node MUST deactivate the identifier, if it still can, and
establish a successor identity. Where no uncompromised committed key remains, the
identifier MUST be deactivated, and a successor identity established; a node
MUST NOT continue to operate an identifier whose history it no longer solely
controls.

**VTI-KEY-125** — A node MUST destroy an `attestation` key within its protection
boundary when that key is retired by planned rotation. At level 2, where the key is
derived or is in the VTA's backup, the node MUST destroy the copy the VTA holds,
and copies in backups persist until those backups are destroyed.

*Rationale for VTI-KEY-122.* A verifier holding a cached document learns of a new
key only when it re-resolves. A key used before every cache could have seen it
fails at every verifier holding the old document, and the failure looks like a
forgery. Publishing first, and using only after the validity period has run, is
what makes a planned rotation invisible to the parties relying on the node;
ceasing to sign with the old key at once is what keeps the overlap from
becoming a second active key.

*Rationale for VTI-KEY-125.* Destruction is what lets a retired `attestation` key's
past signatures be judged without evidence of when they were made: a key that
no longer exists cannot have signed anything after it was destroyed, so the
retirement time bounds the issuance time from above (VTI-KEY-132). A retired key
that is kept can still sign, and its signatures carry whatever dates the signer
chooses.

**VTI-KEY-126** — A revocation for compromise MUST be recorded in the
identifier document by keeping the revoked verification method in
`verificationMethod`, outside every verification relationship and `keyRoles`,
with the `revoked` property of W3C Controlled Identifiers [CID] set to the
compromise time. A planned retirement MUST remove the verification method from
the document and MUST NOT set `revoked`.

**VTI-KEY-127** — A node MUST keep a revoked verification method, with its
`revoked` value, in every later version of the document for the life of the
identity. A verifier MUST treat a verification method carrying `revoked` as
revoked for compromise from that time, under VTI-KEY-133.

**VTI-KEY-128** — A history entry authorized by the recovery key MUST commit a
fresh recovery key held as VTI-KEY-116 requires, so that a recovery key
authorizes one entry. A recovery custodian MUST check the entry it is asked to
authorize — that it reveals the key the custodian holds and commits to a fresh
one it also holds, or one held by the custodian the entry is moving the recovery
key to — and MUST NOT authorize on the strength of the requester's description of
it.

**VTI-KEY-129** — Where the identifier method has witnesses, a level-3 identity
MUST be witnessed by at least one witness outside the VTA's protection boundary
whose policy refuses an entry that:

1. declares a lower key assurance level than the entry before it (VTI-KEY-148);
2. declares level 3 without naming, in `keyAssurance.recoveryCommitment`, a value
   among the entry's own next-key commitments and distinct from every other
   (VTI-KEY-197); or
3. names a different recovery commitment from the entry before it, or omits it,
   unless the entry is authorized by the previous recovery key, or the witness is
   shown the approvals VTI-KEY-181 requires for a replacement.

A level-2 identity SHOULD be witnessed by a witness whose policy refuses the first.
Where the method can require the recovery key for every rotation of the change
authority by a next-key threshold, its profile SHOULD so require, and that
threshold MAY stand in for the witness. Where it stands in, the identity SHOULD
still be witnessed: a witness also detects a duplicitous history — two histories
published for one identifier — which no threshold can. A witness MAY be operated by
the identity's recovery custodian.

*Rationale for VTI-KEY-126 and VTI-KEY-127.* `revoked` is already defined, already
in the contexts a Multikey document uses, and already acted on by generic Data
Integrity verifiers, which will not verify a proof by a revoked method; a bespoke
member would protect only VTI verifiers. Keeping the method listed outside every
relationship and outside `keyRoles` makes it inert to a VTI verifier (VTI-KEY-092)
while publishing the compromise time where every verifier resolving the current
document will see it, without walking the history. Reserving `revoked` for
compromise is what makes the two events distinguishable (VTI-KEY-120): a verifier
reading it refuses everything the key signed that is not otherwise proven
earlier, which a planned retirement must not cause.

*Rationale for VTI-KEY-129.* VTI-KEY-119 binds a conforming VTA, and a
compromised VTA is not one. Under a method in which every entry is authorized by
a committed key, as in `did:webvh`, the routine successor is in the VTA, so a
party holding the VTA can append an entry dropping the recovery commitment, or
lowering the level, before the operator uses it. Against loss the recovery key
always works; against compromise only a second party can enforce it. Earlier drafts
made the witness a SHOULD, which let an identity claim protection against VTA
compromise that it had only against loss; level 3 claims both, so it needs the
witness. A method whose next-key threshold can require the recovery key for
rotation, as KERI's can, closes the gap without one. Because the recovery
custodian is already outside the VTA's boundary, it is a natural operator of the
witness, so the requirement adds a duty to an existing party rather than a new
party.

### Keys held outside the key owner

A VTA mints and custodies the keys of identities it does not operate. A mediator,
a community node, a witness or a registry each holds working copies of its
identity's `operational` and `messaging` keys (VTI-VTA-033), and it is that holder,
not the VTA, that signs and decrypts with them. A change to the document that the
holder has not yet acted on is a change the holder cannot serve: senders encrypt
to a key it lacks, and its own signatures name a key the document no longer lists.

**VTI-KEY-226** — Every service DID MUST have exactly one [[ref: key owner]]: the
VTA that manages it, another VTA, or the service itself where the service rotates
its own keys. A VTA MUST record, for each identity it holds, whether it is the key
owner and, where it is not, which party is. Only the key owner MAY publish a
change to the identity's keys; a VTA that is not the key owner MUST refuse to
publish one, naming the key owner. The key owner MUST change only by an explicit,
audited hand-over, and MUST NOT be inferred from which party last published an
entry.

**VTI-KEY-227** — A key owner MUST record, for each identity whose `operational` or
`messaging` private keys it delivers to another party, that party as a
[[ref: holder of record]]: by the access control entry through which it took
delivery where VTI-CTX-035 records it so, by its own identifier where it has
one, and by the identity's trust context otherwise. Recording a holder adds it
beside any holders already recorded for the identity and never replaces them. Any delivery of an identity's private keys —
provisioning (VTI-VTA-030), an export of the context's secrets, a re-delivery —
MUST be treated as evidence of a holder of record, from that delivery for the life
of the identity, unless an administrator removes the record by an audited action
or VTI-CTX-032 removes it.
An identity the VTA's own transport depends on — the mediator through which it is
reached — MUST be recorded as held.

**VTI-KEY-228** — A planned change that adds a key to a role of an identity with a
holder of record MUST deliver the key's private half to the holder, and obtain the
holder's proof that it holds it, before the history entry that publishes the key.
For a signing key the proof is a signature by the new key over a challenge the key
owner chose; for a key-agreement key it is the plaintext of a challenge the key
owner sealed to the new key. Where the holder cannot be reached, the change MUST
wait, and MAY be advanced by an administrator's audited confirmation that the key
was delivered out of band.

**VTI-KEY-229** — A key owner MUST NOT remove from an identity's document, or
replace with new material under the same identifier, a key a holder of record
holds, until the holder has proved it holds the key's successor (VTI-KEY-228) and
the cache horizon of the entry that published the successor has passed
(VTI-KEY-122, VTI-KEY-134). During the overlap the retiring key MUST stay first
among the keys of its relationship that share its algorithm, until the holder has
confirmed it has switched to the successor. A revocation for compromise is
governed by VTI-KEY-230 instead.

**VTI-KEY-230** — A revocation for compromise of a key a holder of record holds MAY
be made online only where, after it, every role and verification relationship it
removes the key from still lists another key the holder holds. A revocation that
would leave such a role or relationship with no key the holder holds — the last
key, which cuts the holder off — MUST be refused by every network-reachable
interface, and MUST be available through an offline command of the VTA, run by its
operator with the VTA's network interfaces stopped. This is a carve-out from
VTI-KEY-182, which the offline command satisfies.

**VTI-KEY-231** — A VTA MUST refuse, through every network-reachable interface and
with no override, a change that would remove, revoke or replace a `keyAgreement` or
`authentication` key of an identity its own transport depends on — the mediator
through which it is reached — whose successor the holder has not proved it holds.
Such a change MUST be available through an offline command, under the same terms
as VTI-KEY-230.

**VTI-KEY-232** — A history entry MUST NOT leave the identity's document advertising
a capability that the keys it lists cannot serve: a service `accept` profile, or a
transport service, whose key-agreement algorithm no listed key provides. An entry
that removes the last key serving such a capability MUST remove the advertisement
in the same entry. A raise (VTI-KEY-147) MUST carry each post-quantum
key-agreement key of the identity into its `messaging` role rather than drop it.

**VTI-KEY-233** — Until a VTA implements VTI-KEY-228 and VTI-KEY-229 for an
operation, it MUST refuse that operation, where it would remove or replace a key a
holder of record holds, unless the request carries an explicit acknowledgement
that the holder will lose the key; it MUST audit every use of that
acknowledgement with the evidence of the holder it overrode, and MUST NOT accept it
where VTI-KEY-230 or VTI-KEY-231 applies.

*Rationale.* The incident that prompted these requirements was a raise of a
mediator's identity from level 1 to level 2. One entry published the new
role keys and, in the same entry, removed the level-1 key-agreement keys the
mediator decrypted with. The mediator was not told; every sender encrypted to a key
it did not hold, its own messages named a key the document no longer listed, and
because the agent reached the world through that mediator it could not deliver the
keys that would have fixed it. VTI-KEY-122 already required publication before use,
but read "use" as the agent's own. Delivering first (VTI-KEY-228) means a sender
that resolves the new document can only reach a holder that can already decrypt;
removing last (VTI-KEY-229) means a sender holding the old document is still served.
Revocation is the one change that cannot wait for the holder, which is why
VTI-KEY-182 forbids blocking it; but a revocation that cuts the holder off entirely
is also exactly what a stolen administrator credential would use to take a service
down, so the last key moves off the network (VTI-KEY-230) rather than being blocked.
The owner (VTI-KEY-226) is explicit because the answer differs: a hosting service
that rotates its own key generations owns its identity even though a VTA minted
the first one, and two parties each rotating the same identity diverge silently.
VTI-KEY-233 is the minimum a VTA can do before it implements the overlap: refuse
the break unless the operator accepts it knowingly.

### Judging material signed before a rotation

A verifier that finds an attestation artefact signed by a key no longer in the
current document has to decide whether the artefact was issued while the key was
the node's, and the artefact's own dates cannot tell it: they are written by the
signer, and a signer holding a retired key writes whatever dates it likes.

**VTI-KEY-130** — A verifier MUST accept an attestation artefact under a key that
is not in the current document only where: the key was bound to `attestation`, in
`assertionMethod`, in the version of the document current at the artefact's
issuance time; and the key has not been revoked for compromise with a compromise
time at or before the issuance time.

**VTI-KEY-131** — The issuance time used by VTI-KEY-130 MUST be established from
evidence the signer cannot backdate — the identifier's verifiable history, or a
status entry written by the VTA at issuance and published under an `attestation`
key that is not itself revoked for compromise. It MUST NOT be established from
the artefact's own dates alone.

**VTI-KEY-132** — For a key retired by planned rotation under VTI-KEY-125, the
history entry that retired it bounds the issuance time of everything it signed,
and a verifier MAY accept the artefact under VTI-KEY-130 without further
evidence of issuance time. At level 2, that bound holds only as far as the VTA's
backups, and the seed where the key was derived, have not been taken, which is the
risk a verifier accepting level 2 accepts (VTI-KEY-200).

**VTI-KEY-133** — For a key revoked for compromise, a verifier MUST refuse an
attestation artefact unless evidence under VTI-KEY-131 establishes that it was
issued before the compromise time. On such a revocation the node MUST re-issue,
under a sound `attestation` key, every attestation artefact still in force that its
VTA's record of what it signed (VTI-VTA-006) shows it issued, and MUST re-sign
every status list at once.

**VTI-KEY-134** — A verifier MUST re-resolve the signer's identifier before
relying on an attestation artefact where it has not resolved the identifier within
the document's stated validity period (VTI-KEY-060), and where the artefact
names a verification method the verifier's copy of the document does not list.
A verifier MUST NOT use a copy of a document older than 24 hours for a decision
under VTI-KEY-101 or VTI-KEY-130, whatever validity period the document states.

**VTI-KEY-135** — Material whose time of creation is established only by the
signer's own assertion MUST be verified against the keys current at the time of
verification, as VTI-KEY-042 requires. In particular, a commit signed by a
member's key that has since been retired, for any reason, MUST NOT be accepted
by a verification made after the retirement's effective time, and a change that
is still open when the member's key is retired MUST be re-signed under the
current key before it is accepted.

*Rationale for VTI-KEY-131.* Every date in a credential — its validity period,
the proof's creation time — is a claim by the signer. For a key that is sound
that is enough, because the signer is the node. For a key that has been stolen,
it is the thief's claim, and a verifier that trusts it accepts every backdated
forgery as having been issued before the theft.

*Rationale for VTI-KEY-135.* The difference from VTI-KEY-132 is custody. The
node destroys its retired `attestation` key, so the retirement bounds what the key
can have signed. A member's key is held by the member's own VTA, whose custody
the community does not govern (VTI-VTC-013), and a commit's date is the
author's assertion. A retired member key that is still accepted for new
verification is a key that can still add commits to a repository under a date
of its holder's choosing. Re-signing open changes is the cost of that
protection, and it falls on exactly the changes that have not yet been relied
on.

*Open issue.* The identifier's verifiable history establishes when a key was
listed, not when a given artefact was signed. For VTI-KEY-131 to admit anything
under a key revoked for compromise, the VTA needs a published issuance record —
a status entry allocated at issuance, or a commitment anchored in the history
or with its witnesses — whose form is not yet specified. Until it is,
VTI-KEY-133 refuses every artefact under such a key and relies on re-issuance.

*Open issue.* The 24-hour bound in VTI-KEY-134 is a proposal. It trades the
load of re-resolution against the time a verifier can go on accepting a key the
node has revoked, and the working group may set it per role or leave the
tighter bound to the document's own validity period.

### Approving changes to key roles

**VTI-KEY-180** — A VTA MUST require a step-up bound to a preview the VTA
computed — the complete resulting identifier document, and every change the
entry makes, including any movement of the update authority — before creating a
level-3 identity, before raising an identity's level (VTI-KEY-147), before adding,
rotating, retiring or revoking an `attestation` or `update` key, before replacing a
recovery commitment, and before a recovery under VTI-KEY-117. It SHOULD require one
before creating a level-2 identity. A session elevation MUST NOT satisfy it, and
the VTA MUST apply exactly the previewed change or nothing.

**VTI-KEY-181** — A recovery commitment MUST be replaced by an entry authorized by
the current recovery key (VTI-KEY-128), unless the recovery key is lost. Where it is
lost, the replacement MUST require approvals from two distinct approvers wherever
two eligible approvers exist, and so MUST raising an identity to level 3. Adding,
rotating or retiring an `attestation` key, and rotating a routine update key,
SHOULD. The initiator counts once at most. Where the recovery custodian is a
threshold custodian whose members satisfy VTI-KEY-211, a replacement it
authorizes needs no further approval: its t members' proofs (VTI-KEY-215), each
made after its own check and approval (VTI-KEY-206), are the quorum.

**VTI-KEY-182** — A revocation for compromise MUST NOT require more than one
approval, and MUST NOT be blocked by a pending, staged or overlapping change to
the same role, which it supersedes. Revocation of an `attestation`, `operational`
or `messaging` key MUST be within the authority of the identity's context
administrator.
A revocation that VTI-KEY-230 or VTI-KEY-231 confines to an offline command is not
blocked by this requirement's terms: the command MUST remain available, MUST NOT
require more than one approval, and MUST NOT wait on any pending change.

**VTI-KEY-183** — An approval of a change to a key-role identity MUST be the
approver's own evidence: a proof by a key of the approver's own identifier, or an
assertion by a passkey registered to the approver. A proof by a key that a node
records as acting for the approver — a console signing key, or any other
delegation — MUST NOT count as an approval; no key of the identity being changed,
and no key of any node's own identity, MUST count as an approver.

*Rationale.* The two changes that matter most are the two an attacker holding one
administrator's credential would make first: replacing the seal, and disarming
the recovery. A preview bound into the approval is what makes the approval mean
the change rather than a window in which any change can be made (VTI-APV-013).
Revocation runs the other way: it removes authority and cannot gain any, and
every approval it waits for is time during which a stolen key is trusted.
Replacing the recovery commitment is never urgent, which is why it can afford the
quorum the others cannot always. Having the current recovery key authorize its own
replacement moves the check from the VTA, which a compromise of the VTA disarms, to
the custodian, which it does not reach, and lets a witness verify the replacement
from the entry alone; the quorum remains only for the case the custodian cannot
answer. Raising an identity to level 3 commits a recovery key for the first time,
which is a replacement of nothing by something an attacker would want to choose,
so it takes the same quorum. Creating a level-2 identity commits nothing outside
the VTA and confers nothing that the administrator's credential does not already
reach, so a bound step-up there is a SHOULD.

### Algorithms of role keys

**VTI-KEY-184** — A successor key MUST keep its predecessor's algorithm unless the
request names another. A node MUST NOT substitute an algorithm for one a request
names or a template lists, and MUST refuse a change it cannot make with it. At
level 2 and 3, a node MUST NOT publish a key computed from a key it publishes or
from a key of another role: an X25519 key computed from a published Ed25519 key is
one. A node SHOULD derive each key agreement key independently of every signing
key; an X25519 key computed from an Ed25519 key that is derived for it alone, and
published and used nowhere else, is not computed from a key of another role. A new
level-1 identity SHOULD NOT publish an X25519 key computed from its Ed25519 key; an
existing one MAY keep the key it has.

*Rationale.* A substitution is a downgrade nobody approved: a deployment meant to
carry a post-quantum `attestation` proof would ship classical keys and report
nothing. A key-agreement key computed from a signing key makes the `messaging`
role a function of the `operational` one, which VTI-KEY-071 forbids by another
route. What that forbids is a dependence between published keys, or between roles:
an X25519 key that is the image of an Ed25519 key derived only to produce it — as a
key hierarchy that derives on one curve does — depends on nothing a verifier or
another role holds, so it is restricted no further than as best practice.

**VTI-KEY-185** — A party encrypting to an identifier whose keys are a KERI key
state (`did:webs`, `did:keri`) MAY use the X25519 key converted from each Ed25519
key of its current key state when the identifier has never designated a key
agreement key or a key role, as KERI practice does. It MUST NOT use a converted
key for an identifier of any other method, for a key-role identity, or for an
identifier that has designated key agreement keys, even if every designation is
since revoked. VTI-KEY-184 still applies: a node MUST NOT publish a converted key
for an identity of its own.

*Rationale.* An identifier made by KERI software holds its key state and nothing
else, and its controller decrypts with the converted key; refusing the conversion
leaves a node unable to encrypt to any such identifier, over DIDComm or TSP. The
cost VTI-KEY-184 guards against — an encryption key that is a function of the
change authority, replaced only by rotating it — is the identifier's controller's
choice and falls on that identifier, never on a node's own; confining it to KERI
methods keeps it from becoming a general fallback. An identifier that designated
separate keys has said that it does not accept the conversion, and revoking its
designation does not withdraw that.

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

**VTI-KEY-172** — What this chapter leaves to the identifier method — what the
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
is verifiable only by verifiers whose resolver implements the extension. The
alternative — amending VTI-KEY-093 to tolerate a change-authority key that the
method itself renders, absent from `keyRoles` and never used to sign anything but
log events — is not taken, because it keeps the most protected key in two
verification relationships. VTI-KEY-003 requires every node's
`did:webs` resolver to implement the extension, so every node verifies a
`did:webs` identity at level 2 or 3. A party that is not a node, and whose
resolver lacks the extension, refuses such a document; until the extension is
adopted, a `did:webs` identity whose artefacts such parties rely on is better
kept at level 1, whose document every `did:webs` resolver derives.

### Level-1 identities and raising a level

Every node identity created before key roles has one key in both
`assertionMethod` and `authentication`, held by the service process and signing
everything. That is level 1. It is conformant, and it stays usable for every
verifier whose policy accepts level 1; what it cannot do is meet a policy that
requires more. This section says how an identity moves to a higher level without
changing its identifier, and why it can never move down.

**VTI-KEY-140** — *Withdrawn.*

**VTI-KEY-141** — *Withdrawn.*

**VTI-KEY-142** — *Withdrawn.*

**VTI-KEY-143** — *Withdrawn.*

**VTI-KEY-144** — *Withdrawn.*

**VTI-KEY-145** — *Withdrawn.*

*Note.* VTI-KEY-140 through VTI-KEY-145 specified an in-place migration with a
grace period, and are withdrawn. VTI-KEY-146 through VTI-KEY-149 replace them.

**VTI-KEY-146** — A service DID whose document declares no key assurance level, or
declares level 1, is at level 1, including one that carries no `keyRoles` or that
lists one key in more than one verification relationship. Such an identity is
conformant, and no requirement of this chapter that VTI-KEY-195 does not apply to
level 1 binds it.

**VTI-KEY-147** — A service DID MAY be raised from level 1 to level 2 or 3, or from
level 2 to level 3, without changing its identifier, by one history entry,
authorized by its current update authority, that:

1. publishes fresh keys, minted as the new level requires, for every role whose
   custody the new level tightens: from level 1, every role, with the routine
   update key and its committed successor; from level 2 to level 3, the
   `attestation` keys and the routine update key and its committed successor;
2. settles every key it replaces — every key of a level-1 identity, its
   key-agreement keys included, not only its signing key: it SHOULD retire it
   with overlap (VTI-KEY-122), leaving it listed in its verification
   relationships beside its replacement and removing it from every relationship
   and from `keyRoles` only in a later entry, as VTI-KEY-229 allows; it MUST revoke
   it instead, under VTI-KEY-126 with a compromise time under VTI-KEY-121, where it
   may have been exposed, subject to VTI-KEY-230; from level 1 only, it MAY keep
   the single signing key as the `operational` key and no other; and it MUST
   carry each post-quantum key-agreement key into the `messaging` role of the new
   level rather than drop it (VTI-KEY-232);
3. declares the new level in `keyAssurance` (VTI-KEY-197), and, at level 3, commits
   the recovery key (VTI-KEY-119) and is witnessed (VTI-KEY-129).

No key MAY keep its place across a raise unless its custody already meets the new
level, as the `operational` and `messaging` keys of a level-2 identity meet level 3.
Key material MUST NOT move from one role to another in a raise (VTI-KEY-071). The
single key of a level-1 identity has been held by the service process, which is
`operational` custody and no more: it MUST NOT become an `attestation` or `update`
key, and whether it is kept as the `operational` key or retired, everything it signed
before the raise remains an artefact of level 1 (VTI-KEY-201).

**VTI-KEY-148** — A service DID's key assurance level MUST NOT be lowered. A VTA MUST
refuse to publish a version that declares a lower level than the version before
it, and an operator wanting a lower level MUST create a new identity, from which the
node issues afresh, and SHOULD then deactivate the old one (VTI-KEY-063).

**VTI-KEY-149** — On a raise, a node MUST re-sign every status list under the new
`attestation` keys at once. An attestation artefact signed before the raise stays an
artefact of the lower level (VTI-KEY-201); the node SHOULD re-issue under the new
keys every one still in force whose relying parties require the higher level, and
MUST re-issue every one signed by a key the raise revoked (VTI-KEY-133).

*Rationale for VTI-KEY-146 and VTI-KEY-147.* Earlier drafts allowed no in-place
change, on the ground that a level-1 key has had operational custody and so cannot
be retrofitted as an `attestation` key, and is not destroyed, so its retirement
bounds nothing it signed. Both are true of the old key, and neither requires the
identifier to change. A raise never retrofits the old key: it replaces it, and the
new `attestation` key is bound at the new level only. A verifier judges an artefact
at the level of the key that signed it (VTI-KEY-201), so whatever the old key signs
— before the raise, or after it under a backdated date by someone who stole it —
remains a level-1 artefact, which a verifier requiring level 2 refuses and a
verifier accepting level 1 would have accepted from that key anyway. The raise moves
the update authority to keys the old key's custodian never held, so the old key can
no longer change the identity. What a raise cannot certify is the past: if the
level-1 key was stolen before the raise, the thief may have acted first, which is
true of every rotation and is what a revocation in item 2 is for. Keeping the
identifier spares members, registries and relying parties a migration that would
have bought them nothing.

*Rationale for VTI-KEY-148.* A level is a promise to every verifier that has applied
its policy to it. Lowering it is the change an attacker holding the VTA would make
to disarm a level-3 identity's recovery, so making it a legitimate change would make
the attack indistinguishable from the operator's decision, to every witness. Because
no conforming VTA lowers a level, a witness can refuse every entry that does
(VTI-KEY-129), and a verifier can treat one as a compromise (VTI-KEY-199 item 4).

*Note.* In-place raising applies to an identifier whose method meets VTI-KEY-170 for
the target level. An identifier under a method that does not — a `did:web` identity,
for example — reaches a higher level only as a new identity.

### Privacy of key roles

**VTI-KEY-150** — `keyRoles` MUST contain only registered role identifiers and
verification method identifiers, and `keyAssurance` only what VTI-KEY-197 permits.
A node MUST NOT publish in its identifier document, in a verification method
identifier or elsewhere, the custody, location, host, operator, device or personal
data behind a key, the kind or identity of a recovery custodian, nor any structure
of the node's deployment beyond the roles and the level a verifier needs.
A verification method identifier MUST NOT reveal the key's role or anything
about the key beyond its own identity, and SHOULD be derived from the key.

**VTI-KEY-151** — A node's durable identifier document MUST NOT list a key that
exists for a single member, context or relationship. Such a key belongs to a
relationship DID (VTI-KEY-005, VTI-KEY-190).

**VTI-KEY-152** — Where material sent to a single recipient need not be relied
on by any other party, a node SHOULD authenticate it by authenticated encryption
under its `messaging` key rather than by a signature, so that the recipient does
not hold transferable proof that the node sent it.

**VTI-KEY-153** — A node SHOULD rotate its `attestation` keys on a schedule that is
independent of any member's admission, renewal or departure, and SHOULD NOT
rotate them more often than its security policy requires.

*Rationale for VTI-KEY-153.* Every artefact names the key that signed it, and
the identifier's history publishes when each key was listed, so a key is a
coarse timestamp: whoever sees which key signed a member's credential learns
the interval in which it was issued. Frequent rotation partitions the
membership by issuance interval, which is the allocation VTI-CRD-014 forbids a
status list to follow, reached by another route; rotation timed to a member's
event identifies the member outright. Long-lived keys trade the other way — a
larger crowd per key, and a longer exposure if the key is stolen — which is why
the requirement is a SHOULD and the schedule is the node's policy.

*Note.* A node's `attestation` and `operational` keys are long-lived and
publicly resolvable, as its identifier is (VTI-KEY-007). Everything they sign is
linkable to the node by design: an issuer that could not be identified could
not be trusted. What these requirements prevent is the keys revealing more than
the issuer — how the node is built, who operates it, or whom it has been
dealing with.

### Authenticator keys

**VTI-KEY-154** — A key held on a person's own authenticator — a WebAuthn passkey —
MAY appear in the identifier document of that person's own identity — a persona
DID, or a relationship DID the person holds — bound to the `authenticator` role as
VTI-KEY-191 states, in `authentication` and no other relationship. It MUST NOT
appear in the identifier document of a service DID — a VTA, a VTC, a VTN, or any
service or integration — and a VTA MUST refuse to enrol one there.

**VTI-KEY-155** — A verifier MUST accept a key bound to `authenticator` only to
verify a WebAuthn assertion of the person — a sign-in, or step-up evidence — and
MUST NOT accept under it a Data Integrity proof, or any material that VTI-KEY-080
or VTI-KEY-081 assigns to another role. A verifier of operational material MUST
NOT accept an `authenticator` key, though both appear in `authentication`.

*Rationale.* A passkey belongs to a person, and no other role fits it: it is not
the node's voice, because the node does not hold it, and it signs no proof a
relying party keeps. In a node's document it would be a key the node does not
hold that can speak as the node, and it would name a person in a document that
is public by design (VTI-KEY-151). The `authenticator` and `operational` roles
share `authentication`, which VTI-KEY-073 permits only with a reason the two
cannot be confused: `keyRoles` states which is which, and the two are verified
in different formats, so a verifier that selects by role (VTI-KEY-094) never
takes one for the other.
