## Key Custody, Rotation and Recovery

This section is normative.

This chapter specifies how keys of each [[ref: key role]] defined in *Key Roles
and Assurance Levels* are held across protection boundaries, how [[ref: recovery custodian]]s
and [[ref: threshold custodian]]s safeguard level-3 identities, how keys are
rotated, delivered to external holders of record, or revoked for compromise,
how historical signatures are judged after rotation, and how a level-1 service
DID is raised in place to level 2 or 3.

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
and one from which a signing key is derived exposes it. A secret that shares an
origin with another is backed up, recovered and compromised together with it,
whether or not anyone intended the two to be linked.

*Rationale for VTI-KEY-110, VTI-KEY-112 and VTI-KEY-116 to VTI-KEY-118 at level
3.* A key derived from a base that can be backed up is not non-exportable:
whoever holds the backup and its separately held material can re-derive it, so the
backup becomes a second copy of the community's seal and of control of its
identifier, kept wherever backups are kept. Generating the keys removes that copy.
The cost is that a lost VTA loses them, and level 3 pays it with mechanisms that
exist for other reasons: the recovery key recovers control of the identifier, and
re-issuance replaces the artefacts. Commitment to a next key protects an identity
against compromise only if the key that authorizes the next change is out of reach
of whoever compromised the current one; a successor key generated and held by the
same VTA is pre-rotation in form and nothing in substance against compromise,
which is why VTI-KEY-116 requires the recovery key to be held elsewhere and
VTI-KEY-118 says what elsewhere means. Against a quantum-capable adversary able to
forge a signature from a published public key, a pre-rotation hash commitment
still protects routine updates, which is why VTI-KEY-224 recommends next-key
commitments at every level.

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
signer, and the only new rule is who counts. With distinct operators, that is the
two-approver rule of VTI-KEY-181 enforced by the proof set, counted outside the
VTA, rather than by the VTA's policy; where one person approves at every member,
it is one approver however large t is, which is why VTI-KEY-211 item 4 forbids
one subject approving at t members.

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
revocation and re-issuance.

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

**VTI-KEY-125** — When an `attestation` key is retired by planned rotation:

1. at level 3 (and at level 2 where the key was generated), the VTA MUST destroy
   the private key within its protection boundary; at level 2, copies in
   encrypted VTA backups persist only until those backups are rotated or
   destroyed; and
2. at level 2 where the key was derived from the context's derivation base
   (VTI-KEY-030, VTI-KEY-110), the VTA MUST destroy any cached private key
   material and permanently mark that key record and derivation path retired so
   the VTA refuses to re-derive or sign with it; the issuance-time bound of
   VTI-KEY-132 then rests on the integrity and custody of the VTA, its seed and
   its backups.

*Rationale for VTI-KEY-122.* A verifier holding a cached document learns of a new
key only when it re-resolves. A key used before every cache could have seen it
fails at every verifier holding the old document, and the failure looks like a
forgery. Publishing first, and using only after the validity period has run, is
what makes a planned rotation invisible to the parties relying on the node;
ceasing to sign with the old key at once is what keeps the overlap from
becoming a second active key.

*Rationale for VTI-KEY-125.* Destruction at level 3 ensures a retired
`attestation` key no longer exists anywhere, so the retirement history entry
strictly bounds issuance time from above (VTI-KEY-132). At level 2, a seed-derived
key remains mathematically computable from the context's seed, so VTI-KEY-125
requires retiring its key record and derivation path in the VTA oracle alongside
wiping any cached key bytes, matching the custody guarantee stated in
VTI-KEY-132.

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
   (VTI-KEY-197);
3. names a different recovery commitment from the entry before it, or omits it,
   unless the entry is authorized by the previous recovery key (by t of its
   members, for a threshold custodian under VTI-KEY-215), or the witness is
   shown the approvals VTI-KEY-181 requires for a replacement; or
4. removes the witness, alters the witness set, or lowers the witness threshold
   from the entry before it, unless the entry is authorized by the previous
   recovery key (by t of its members, for a threshold custodian under
   VTI-KEY-215), or the witness is shown the approvals VTI-KEY-181 requires.

A level-2 identity SHOULD be witnessed by a witness whose policy refuses item 1.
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
compromise is what makes the two events distinguishable (VTI-KEY-120).

*Rationale for VTI-KEY-129.* VTI-KEY-119 binds a conforming VTA, and a
compromised VTA is not one. Under a method such as `did:webvh` where every entry
is authorized by a committed successor, the routine successor is in the VTA, so
an attacker holding the VTA could otherwise append an entry dropping the
recovery commitment, lowering the level, or first rotating the witness set to a
colluding witness in entry *N* and dropping recovery in entry *N+1*. Requiring
witness enforcement of level continuity (item 1), recovery-commitment validity
and continuity (items 2 and 3), and witness-set continuity (item 4) — coupled
with verifier level-capping in VTI-KEY-199 item 3 — closes both direct and
two-step witness-replacement attacks. Because the recovery custodian is already
outside the VTA's boundary, it is a natural operator of the witness.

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
Through a network-reachable interface, a VTA MUST change its record of the key
owner only where the identity's published verifiable history, which it has fetched
and verified for that change, already shows that the new key owner can be one:
that a party other than the VTA can write the next entry, or, where the VTA itself
becomes the key owner again, that it can and no other party can. The holder of a
recovery commitment is not such a party. The change MUST require the requester's
re-authentication bound to it (VTI-APV-015), and SHOULD require the consent of a
second administrator; VTI-APV-022 governs a node that does not apply that.

**VTI-KEY-227** — A key owner MUST record, for each identity whose `operational` or
`messaging` private keys it delivers to another party, that party as a
[[ref: holder of record]]: by the access control entry through which it took
delivery where VTI-CTX-035 records it so, by its own identifier where it has
one, and by the identity's trust context otherwise. Recording a holder adds it
beside any holders already recorded for the identity and never replaces them.
Any delivery of an identity's private keys —
provisioning (VTI-VTA-030), an export of the context's secrets, a re-delivery —
MUST be treated as evidence of a holder of record, from that delivery for the life
of the identity, unless an administrator removes the record by an audited action
or VTI-CTX-032 removes it. An identity the VTA's own transport depends on — the mediator through which it is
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
where VTI-KEY-230 or VTI-KEY-231 applies. Once it has published a change made on
that acknowledgement, it MUST tell each holder of a key the change removed or
replaced, as VTI-VTA-063 requires for a removal without the holder's switch.

**VTI-KEY-236** — A key retired by planned rotation, or revoked for compromise,
MUST be refused for every use — signing, encryption and decryption alike — by
every party and at every interface, from the moment it is retired or revoked,
with one exception. That exception is the **decryption hold** of a `messaging` key
a [[ref: holder of record]] holds. After the history entry that removes such a key
from the identity's document, the key stays `retiring` ([TRUST-TASKS]
`vta/dids/_shared` conventions §8) until that entry's cache horizon (VTI-KEY-134).
The key is `retired` only when that hold ends. During the hold:

1. the key owner MUST record the hold's end, `holdUntil`, when it publishes the
   entry, from the entry's publication time and the cache horizon it computes for
   it, and MUST keep that record until the instant has passed. Before the entry is
   published, the key's `holdUntil` is its planned hold, the end of the overlap
   plus the cache horizon. The hold does not end before the removal is published,
   and a later removal moves `holdUntil` to the value the removing entry gives.
   The key owner tells the holder the recorded value ([TRUST-TASKS]
   `vta/contexts/secrets/changed`, `retire`), and the holder keeps the key until
   the latest value it was given;
2. the key owner MUST release the key's private half to the holder of record of
   its role and to no other party, whatever that party's authority, only through
   `vta/contexts/secrets` (VTI-CTX-033 item 4), and only as a `retiring` key with
   its `holdUntil`;
3. the holder MUST use the key for decryption only, and MUST NOT sign,
   authenticate, encrypt or name a sender key with it; and
4. every other interface — a key export, a decryption performed by the key
   owner, a signing operation — MUST treat the key as retired.

A key revoked for compromise has no hold. It MUST NOT be released to any party,
the holder of record included. A key only the key owner decrypts with, and every
signing key, is retired when the entry removing it is published.

*Rationale for VTI-KEY-236.* A retired or revoked key that is still used
anywhere keeps open what its withdrawal was meant to close. Decryption is
included because a key kept to decrypt keeps readable whatever an adversary
holding the same key can read. The decryption hold is the one place where
refusing a removed key costs more than it protects. Senders holding a document
cached before the removal still encrypt to the key until the removing entry's
cache horizon, and VTI-KEY-229 removes a held key only after its holder has the
successor so that those senders are still served. A holder that restarts during
the hold, and cannot get the key back, loses those messages for no security
gain: the holder held the key already, and releasing it again to the holder
alone, for decryption alone, gives no other party anything. The exception is
held to a recorded instant, so that it is bounded and a restart cannot extend
it. It does not extend to a revoked key, because the reason for revoking is that
an adversary may hold the key.

*Rationale.* Delivering private keys first (VTI-KEY-228) ensures a sender
resolving the new document reaches a holder that can already decrypt; removing
retiring keys last (VTI-KEY-229) ensures senders holding cached documents are
still served. Confining last-key revocation of a holder of record or active
mediator to an offline operator command (VTI-KEY-230, VTI-KEY-231) prevents a
stolen remote administrator credential from bricking transport reachability
while preserving immediate emergency revocation capability.

*Rationale for the published history in VTI-KEY-226.* A record that names another
key owner makes the VTA refuse to revoke the identity's keys, and one that names
the VTA lets it write, or remove, a history that somebody else is writing. Offline,
access to the host protects that record. Online the history does: a false hand-over
of an identity that only the VTA can write is refused whoever asks for it. The
history is a condition and never a cause, since it shows which keys may write and
not who holds them.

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

*Rationale for VTI-KEY-131 and VTI-KEY-135.* Every date in a credential or
commit is a claim by the signer; if a key is stolen or remains in an external
holder's custody, the holder can backdate signatures arbitrarily. Planned
retirement bounds issuance for node `attestation` keys because the VTA retires
or destroys them (VTI-KEY-125), whereas member keys held by external VTAs
(VTI-VTC-013) must verify against current keys at the moment of verification.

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
entry makes, including any movement of the update authority or witness
configuration — before creating a level-3 identity, before raising an
identity's level (VTI-KEY-147), before adding, rotating, retiring or revoking
an `attestation` or `update` key, before replacing a recovery commitment,
before altering the witness set or lowering the witness threshold of a level-3
identity, and before a recovery under VTI-KEY-117. It SHOULD require one before
creating a level-2 identity, except where VTI-CTX-043 makes a grant the
approval of that creation. A session elevation MUST NOT satisfy it, and the
VTA MUST apply exactly the previewed change or nothing.

**VTI-KEY-181** — A recovery commitment MUST be replaced, and a level-3
identity's witness set altered or witness threshold lowered, by an entry
authorized by the current recovery key (VTI-KEY-128), unless the recovery key
is lost. Where it is lost (or where an entry alters the witness set under
routine authority), the change MUST require approvals from two distinct
approvers wherever two eligible approvers exist, and so MUST raising an
identity to level 3. Adding, rotating or retiring an `attestation` key, and
rotating a routine update key, SHOULD. The initiator counts once at most. Where
the recovery custodian is a threshold custodian whose members satisfy
VTI-KEY-211, a change it authorizes needs no further approval: its t members'
proofs (VTI-KEY-215), each made after its own check and approval (VTI-KEY-206),
are the quorum.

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
delegation — MUST NOT count as an approval; a key of the identity being
changed, or of any node's own identity, MUST NOT count as an approver.

*Rationale.* Replacing the attestation seal, altering the level-3 witness set,
or disarming recovery are the first acts an attacker holding one administrator
credential would attempt. Binding a VTA-computed preview into the step-up
(VTI-APV-013) and requiring recovery-key authorization or a two-approver quorum
for recovery and witness changes (VTI-KEY-181) stops single-credential capture,
while keeping compromise revocation immediate on a single approval
(VTI-KEY-182).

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
route.

**VTI-KEY-185** — A party encrypting to an identifier whose keys are a KERI key
state (`did:webs`, `did:keri`) MAY use the X25519 key converted from each Ed25519
key of its current key state when the identifier has never designated a key
agreement key or a key role, as KERI practice does. It MUST NOT use a converted
key for an identifier of any other method, for a key-role identity, or for an
identifier that has designated key agreement keys, even if every designation is
since revoked. VTI-KEY-184 still applies: a node MUST NOT publish a converted key
for an identity of its own.

*Rationale.* An identifier made by KERI software holds its key state and nothing
else, and its controller decrypts with the converted key; confining conversion to
un-designated KERI identifiers preserves interoperability with standard KERI
endpoints without weakening VTI key-role separation.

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
conformant, and no requirement that VTI-KEY-195 does not apply to level 1 binds
it.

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

A raise MUST NOT keep a key in its place unless its custody already meets the new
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

*Rationale for VTI-KEY-146 to VTI-KEY-148.* A raise never retrofits an old
service-held key as an `attestation` key: it publishes fresh keys under the
tightened custody and judges historical artefacts at the level of the key that
signed them (VTI-KEY-201), sparing members, registries and relying parties an
unnecessary DID migration. Prohibiting level downgrades (VTI-KEY-148) ensures
witnesses (VTI-KEY-129) and verifiers (VTI-KEY-199 item 4) can treat any
lowered level as a compromise attempt.

*Note.* In-place raising applies to an identifier whose method meets VTI-KEY-170 for
the target level. An identifier under a method that does not — a `did:web` identity,
for example — reaches a higher level only as a new identity.
