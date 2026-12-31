## Key Roles and Assurance Levels

This section is normative.

This chapter defines the [[ref: key role]]s and [[ref: key assurance level]]s
that govern [[ref: service DID]]s and [[ref: persona DID]]s introduced in
*Identity and DIDs*, how roles are bound in an identifier document, what each
role signs, and how a verifier selects and checks keys by role. Custody,
threshold recovery, rotation, revocation and raising an identity's level are
specified in *Key Custody, Rotation and Recovery*.

```mermaid
flowchart TD
  DID["VTI Identifier (DID)"] --> REL["Relationship DID<br/>(pairwise, bootstrap did:key)"]
  DID --> PER["Persona DID<br/>(person acting as themselves)"]
  DID --> SRV["Service DID<br/>(VTA, VTC/VTN, Registry, Host)"]

  REL --> RELK["Verification relationships only<br/>(optional authenticator passkey)"]
  PER --> PERK["Standard signing/encryption keys<br/>+ authenticator role (WebAuthn passkeys)"]

  SRV --> L1["Level 1: Single-Key<br/>(service process custody, backup-restorable)"]
  SRV --> L2["Level 2: Role-Separated<br/>(keyRoles; VTA holds attestation & update)"]
  SRV --> L3["Level 3: Recoverable<br/>(non-exportable keys + external recovery custodian + witness)"]

  L2 --> ROLES["Service Key Roles"]
  L3 --> ROLES
  ROLES --> RA["attestation -> assertionMethod<br/>(VCs, status lists — VTA oracle only)"]
  ROLES --> RO["operational -> authentication<br/>(Trust Tasks, DIDComm/TSP, checkpoints)"]
  ROLES --> RM["messaging -> keyAgreement<br/>(encrypted transport envelopes)"]
  ROLES --> RU["update -> log authority only<br/>(DID history & pre-rotation commitments)"]
```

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
registry makes it safe (VTI-ACL-032): a role nobody recognises confers nothing.
The failure this closes is the verifier that, not recognising a role, falls back
to the relationship the method appears in and so treats it as whatever that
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
(VTI-VOT-020), and the issuer keys of a predicate credential system [PCS]
(VTI-CRD-050). Such a key is a **protocol key**.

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
credential issued under them — as they were.

### Key assurance levels

The protections of these chapters are layered, and each layer answers one threat:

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

**VTI-KEY-195** — The requirements of *Identity and DIDs*, this chapter and
*Key Custody, Rotation and Recovery* bind a service DID as follows. A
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
| VTI-KEY-129 (a witness enforcing the level, witness continuity and recovery commitment) | — | SHOULD | ✓ |
| VTI-KEY-132 (retirement bounds issuance) | — | ✓, resting on the custody of the VTA's seed and backups | ✓ |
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
is not created. A VTA MUST NOT let the default or the floor limit how far the
operator may raise a level: a level is always the operator's to increase.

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
3. A version declaring level 3 is at most level 2 where:
   - `keyAssurance` carries no `recoveryCommitment`;
   - any recovery commitment it names is not among the method's next-key
     commitments in that version, or the named commitments are all of them;
   - it names a threshold t with t < 2 or t ≥ the number of commitments;
   - the method has witnesses and the version is not witnessed (VTI-KEY-129),
     unless the method's next-key threshold makes the recovery custodian's
     signature necessary for every change of the change authority — the
     threshold VTI-KEY-129 lets stand in for the witness — and the version's
     history is published at the one location its identifier names;
   - the recovery commitment differs from the previous version's and the version
     is neither authorized by the previous recovery key — by t of its members,
     for a threshold custodian (VTI-KEY-215) — nor witnessed; or
   - the witness set was altered or the witness threshold lowered from the
     previous version's and the version is neither authorized by the previous
     recovery key — by t of its members, for a threshold custodian (VTI-KEY-215)
     — nor accompanied by verifiable evidence of the quorum approvals
     VTI-KEY-181 requires (VTI-KEY-129 item 4).
4. Where the history shows a version declaring a lower level than an earlier one
   (VTI-KEY-148), every version from it on is at level 1.
5. Where the history shows a version capped at level 2 by the last condition of
   item 3 (an unauthorized change of the witness set or threshold), every version
   from it on is at most level 2, and a witness approval from a witness that
   change admitted MUST NOT count as witnessing for item 3, until a later version
   restores a witness set and threshold that the previous recovery key — by t of
   its members, for a threshold custodian (VTI-KEY-215) — authorizes.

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
new level tightens (VTI-KEY-147), an `attestation` key is declared at one level
only. VTI-KEY-199 can nonetheless establish a lower level than declared for some
of those versions (items 3 to 5) without replacing the key, so a verifier MUST
take the lowest level VTI-KEY-199 establishes among the versions that bind the
key, except that where it establishes the artefact's issuance time under
VTI-KEY-131 it MUST take the level of the version in effect at that time. The
level of an artefact is thus fixed by the key that signed it and the history of
the versions binding it, whatever dates the artefact carries.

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
(VTI-KEY-129) and a verifier check that it is carried forward — together with
witness-set continuity so a compromised VTA cannot swap in a colluding witness
before dropping recovery. Treating a lowered level as level 1 fails closed on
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
states. At level 1, the identity's one signing key signs everything below, and a
verifier applies VTI-KEY-022 through the verification relationship the key is
listed in.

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
decision on a request, addressed to the party that asked for the decision —
including `auth/oob/grant`, `auth/step-up/approve-response` and
`task-consent/decision` [TRUST-TASKS] — is operational material under
VTI-KEY-081 (not an attestation artefact under VTI-KEY-082). An approver at
level 2 or 3 MUST satisfy all of the following:

1. **Key role and task version.** It MUST sign the document with an
   `operational` key for `authentication` (never an `attestation` key), using a
   task version accepted by the receiver that verifies under `authentication`
   (at least the minimum versions listed in Appendix J: `auth/oob/grant/0.5` in
   `auth/oob/respond/0.5`, `auth/step-up/approve-response/0.8`, and
   `task-consent/decision/0.3`, or a later compatible version), and MUST NOT
   use a version requiring `assertionMethod`.
2. **Custody and human user verification.** It MUST sign only either:
   - through its VTA under the `SignTrustTask` capability scoped to the vault
     entry used (distinct from general signing under VTI-VTA-007) and, for an
     approval, bound to the principal's user verification over that exact
     document (`vault/sign-trust-task` minimum version in Appendix J: either a
     `task-consent/decision` over the document's digest proved by the
     requesting device's user-verification key, passkey, approver statement or
     VTA-checked PIN, or a direct approval received from the principal's
     enrolled approver device; no session step-up stands in for it); or
   - on the approver's own device, with its human's user verification bound to
     that document.
   A service process holding an `operational` key under VTI-KEY-114 MUST NOT
   sign such a document on its own account.
3. **VTA signing gate and operator warning.** A VTA signing such a document for
   a principal at level 2 or 3 (VTI-VTA-009) MUST use the minimum
   `vault/sign-trust-task` version in Appendix J (or later) and MUST refuse any
   task version requiring `assertionMethod`. A VTA creating or raising an
   approving identity at level 2 or 3 SHOULD warn its operator that peers not
   yet accepting the Appendix J versions will refuse its approvals.

At level 1 the identity's one key is listed in both relationships, and
VTI-KEY-022 judges the document by the relationship its proof names.

**VTI-KEY-234** — Every party that receives an approver decision document under
VTI-KEY-089 from an approver at level 2 or 3 — whatever the receiver's own
level — MUST satisfy all of the following:

1. **Version acceptance and advertisement.** Wherever it accepts that task from
   any approver, it MUST accept at least the minimum `authentication`-verifying
   versions listed in Appendix J (`auth/oob/grant/0.5` in
   `auth/oob/respond/0.5`, `auth/step-up/approve-response/0.8`, and
   `task-consent/decision/0.3`), MAY continue to accept earlier versions from
   level-1 service DIDs or persona DIDs, and MUST advertise at least an
   Appendix J version in every `expects`, request or trigger link sent to an
   approver whose level it has not yet established.
2. **Role and replay verification.** It MUST accept the document from a
   level-2 or level-3 approver only under a method bound to `operational`
   (VTI-KEY-101), and MUST verify intended recipient, issuance window and
   replay uniqueness under VTI-KEY-107 even when the document arrives nested
   inside another operation (such as `auth/oob/grant` inside
   `auth/oob/respond`).
3. **Scope of reliance.** It MUST NOT treat the document as an attestation
   artefact under VTI-KEY-080 (VTI-KEY-083); once accepted, its ongoing
   reliance rests on its own acceptance record and MUST NOT depend on re-verifying
   the proof after the approver rotates its `operational` key (VTI-KEY-135).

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
the `attestation` key.

*Rationale for VTI-KEY-087 to VTI-KEY-089, VTI-KEY-234 and VTI-KEY-235.* Both
sign-in step responses (`auth/oob/claim`, `auth/oob/prove`) and approver
decisions (`auth/oob/grant`, `auth/step-up/approve-response`,
`task-consent/decision`) are single-exchange operational documents consumed by
one immediate recipient, not third-party attestations (VTI-KEY-082). Signing
them under `operational` for `authentication` keeps routine sign-ins and
approvals out of the VTA's `attestation` oracle at levels 2 and 3 while binding
each document to its recipient, window and single-use challenge under
VTI-KEY-107. Because delegated starter, session and portal keys also sign under
`authentication`, VTI-KEY-235 explicitly refuses delegated keys on approver
decisions, and VTI-KEY-089 requires explicit human user verification at the VTA
or device rather than inferring presence from the proof purpose.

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

**VTI-KEY-222** — Where the *reference version* of an identity's document binds
to `attestation` keys of more than one algorithm, those keys are the publication
VTI-KEY-105 asks for: each names a cryptosuite the identity's attestation
artefacts carry. The reference version is the latest version that binds the
artefact's signing key — the current document while it still binds the key —
except that a verifier MUST use an earlier version where the artefact's issuance
time, established under VTI-KEY-131 from evidence the signer cannot backdate,
falls within that version. A verifier MUST NOT choose the reference version from
an issuance time it has not so established. A verifier that implements the
cryptosuite of such a key SHOULD require a verifying proof under it
(VTI-KEY-104). A VTA, a VTC and a VTN MUST apply that policy when they verify
an attestation artefact, so that an artefact from which a proof has been
stripped is refused by every node able to check the stripped proof, while
artefacts shown to have been issued under an earlier single-algorithm document
version continue to verify against that version.

An object that a data room or one of its members signs under `RoomProof`
([TRUST-TASKS] `rooms/_shared`), such as a room's revocation list, MAY be accepted
with one proof where the reference version binds `attestation` keys of classical
algorithms only, even of more than one. Where it binds a key of a post-quantum
signature algorithm, this requirement applies to the object unchanged. In both
cases `RoomProof` also refuses the object where any of its proofs is under a
cryptosuite the verifier does not implement, which VTI-KEY-102 would leave
unevaluated.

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
`pq` — rather than key by key, as the key-role conventions (Appendix J,
`vta/dids/_shared` §21) define it: the posture determines the keys each role
binds, the messaging profiles its services accept, and what the identity
refuses. An identity declaring `hybrid` or `pq` MUST be at level 2 or 3 and
MUST bind every key the posture's suite requires for the roles and services it
has; a verifier MUST cap a declared posture at what the document binds. Under
`pq` a node MUST refuse an inbound message, a Trust Task request or reply, or a
sealed transfer that is not protected by a post-quantum or hybrid mechanism,
and MUST NOT fall back to a classical one.

*Rationale for VTI-KEY-104, VTI-KEY-105 and VTI-KEY-222.* An artefact stripped
of a post-quantum proof looks, unless the verifier knows what cryptosuites that
document version bound, like an artefact that never carried one. Evaluating the
required cryptosuite set against the document version in which the signing key
was bound (rather than only the current document) prevents both false rejection
of pre-upgrade classical credentials and downgrade stripping of hybrid
credentials across rotations.

*Rationale for the room objects of VTI-KEY-222.* `RoomProof` has a signer without
a post-quantum key write one proof, whichever classical keys its document binds,
so a verifier that required one under each would refuse objects that are correct.
What this gives up is protection against a break of one classical algorithm but
not the other: such an object is as strong as the weaker of the two. It gives up
no post-quantum protection, because the signer has published no key that could
provide it.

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

This recommendation applies only where the envelope's key agreement can
authenticate a sender. A key-encapsulation mechanism that is post-quantum, or a
hybrid of one, cannot: neither ML-KEM nor the hybrid KEMs built on it define an
authenticated encapsulation ([HPKE-PQ] §7.2, [RFC9180] §5), so an envelope that
uses one authenticates no sender by key agreement. A hybrid envelope that
authenticates its sender by its classical part alone, such as DIDComm
authcrypt's ECDH-1PU combined with ML-KEM for confidentiality, authenticates that
sender against a classical adversary only. Where a sender's authentication has
to resist a quantum adversary, a node MUST NOT rely on such an envelope for it,
and SHOULD authenticate the material by a signature from a post-quantum key
(VTI-KEY-223) made over the plaintext before it is encrypted, as DIDComm
requires of a message both signed and encrypted ([DIDCOMM]: a signed message
nested inside an anonymous encryption). Such a signature is transferable proof
that the node sent the material, which is the cost this requirement otherwise
avoids; it is accepted where no post-quantum authenticated encryption exists.

*Rationale.* DIDComm makes authcrypt its default because its authentication is
repudiable: only the recipient can verify it, and it proves nothing to anyone
else ([DIDCOMM], message formats). That property comes from the Diffie-Hellman
step ECDH-1PU performs with the sender's static key, which the post-quantum
KEMs do not have: HPKE's authenticated mode needs a KEM that offers
`AuthEncap` and `AuthDecap` ([RFC9180] §5.1.3), and every ML-KEM and hybrid KEM
registration states that it does not, naming a pre-shared key or a digital
signature as the alternatives ([HPKE-PQ] §7.2). The JOSE and COSE HPKE work
likewise uses only the base and pre-shared-key modes. Until a post-quantum
authenticated KEM is specified, sender authentication that survives a quantum
adversary is a signature, and the node chooses it knowing that it gives up
repudiability.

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
