## Trust Contexts

This section is normative.

### In plain terms

A trust context is a **partition**. Everything a node holds — keys,
credentials, data, the authority it has delegated — belongs to one of them, and
a grant is always a grant over particular partitions rather than over the node.

Think of the bulkheads in a ship. They are not there to keep things tidy; they
are there so that a breach floods one compartment instead of the hull. The
payoff comes on the bad day: a credential that leaks reaches what its
partitions hold and nothing else, so "how bad is this?" is a question you
answer from the grant itself rather than by auditing everything its holder ever
touched.

Partitions nest, and authority over one reaches everything beneath it. That is
why the way a partition's name is compared matters so much: `acme` contains
`acme/eng`, and must not be read as containing `acme-evil`, which merely starts
with the same letters. One careless string comparison hands an organisation's
authority to anyone who can register a similar-looking name — which is why the
central requirement in this chapter is written as a prohibition.

### What this chapter defines

This chapter defines the boundary a VTI node organises everything it holds
into: what a trust context is, how it is named, how one context is decided to
contain another, and how contexts are created and retired. The three chapters
that follow build the authority model over it — Access Control and Authority
states how authority over contexts is granted, narrowed, delegated and
withdrawn; Approvals, Consent and Step-Up states when a single credential is
not enough; Audit states what is recorded. The Sessions, Client, Verifiable
Trust Agent and Verifiable Trust Community chapters express their requirements
in the terms these four chapters define.

### Trust contexts

A **trust context** is the isolation boundary within which a VTA holds keys,
credentials, stored data, agent memory and delegations, and it is the unit in
which authority is granted. A single VTA holds many contexts. Compromise of a
credential authorized in one context reaches what that context holds, and
nothing else.

**VTI-CTX-001** — Every key, credential, stored datum and delegation held by a
VTA MUST be associated with exactly one trust context.

**VTI-CTX-002** — A VTA MUST NOT perform an operation on a resource except
under authority whose scope covers the trust context that resource belongs to.

*Rationale.* Making the context the unit of grant, rather than the node or the
individual key, is what makes least privilege expressible: a purpose gets a
context, a client gets authority over that context, and the blast radius of
that client is legible without enumerating the resources it can reach.

### Context identifiers

A context identifier **is** the materialized path of the context within its
tree — `acme`, `acme/eng`, `acme/eng/team-a`. There is no separate parent
pointer, and no identifier that has to be resolved to discover where a context
sits.

**VTI-CTX-010** — A context identifier MUST be a non-empty sequence of
segments separated by U+002F SOLIDUS (`/`). SOLIDUS is the only separator.

**VTI-CTX-011** — Each segment MUST be non-empty, MUST NOT exceed 64 bytes, and
MUST consist only of the characters `A`–`Z`, `a`–`z`, `0`–`9`, FULL STOP (`.`),
LOW LINE (`_`) and HYPHEN-MINUS (`-`).

**VTI-CTX-012** — A context identifier MUST NOT contain a leading separator, a
trailing separator, or two consecutive separators.

**VTI-CTX-013** — A context identifier MUST NOT exceed 8 segments.

*Note.* The depth and segment-length limits are fixed by this specification
rather than left to implementations, so that an identifier valid at one node is
valid at every node. A limit chosen per deployment would make a context
creatable in one place and unaddressable in another, which is a failure that
appears only once the two are federated.

**VTI-CTX-014** — An implementation MUST NOT assign relative-path semantics to
any segment. A segment consisting of `.` or `..` is an ordinary segment naming
an ordinary context and MUST NOT be interpreted as a reference to the context
itself or to its parent.

**VTI-CTX-015** — Segments MUST be compared for equality octet by octet.
An implementation MUST NOT apply case folding, Unicode normalization or any
other transformation before comparison.

#### Ancestry

Ancestry is the predicate the authorization gate is built on. For identifiers
*a* and *d*, *a* is an **ancestor-or-self** of *d* when the segment sequence of
*a* is a prefix of the segment sequence of *d*.

**VTI-CTX-016** — Ancestry MUST be evaluated over whole segments. An
implementation MUST NOT decide ancestry with a byte-prefix or string-prefix
comparison over the complete identifier.

**VTI-CTX-017** — Authority over a context MUST extend to every descendant of
that context, except as VTI-CTX-031 provides, and MUST NOT extend to any context
of which it is not an ancestor-or-self.

*Rationale.* A byte-prefix comparison reports `acme` as an ancestor of
`acme-evil`, which hands authority over one organisation's subtree to anyone
who can name a context whose first segment merely begins with it. This is the
single most consequential rule in the chapter, and it is stated as a
prohibition rather than as a definition because the incorrect implementation is
the shorter one.

#### Purity of the authorization gate

**VTI-CTX-018** — The decision whether a caller's authority covers a target
context MUST be computable from the caller's verified authority and the target
identifier alone. An implementation MUST NOT require the resolution of stored
context records to reach that decision.

*Rationale.* Path-encoded identifiers are chosen over parent pointers precisely
to make this possible. A gate that has to traverse a store to resolve ancestry
acquires, inside the security check, a question about what to do when the store
errors — which is a fail-open waiting to be written — along with a
denial-of-service surface, the possibility of a cycle in the parent graph, and
a gap between the moment ancestry is resolved and the moment it is used. A pure
gate has none of these. The price is that a context cannot be moved
(VTI-CTX-024), and it is worth paying.

The grammar for a context identifier is given in Appendix D.

### Context lifecycle

**VTI-CTX-020** — Creating a context MUST require that the creator's entry
holds an administrative role and act authority covering the parent under which
it is created, or holds the `context-create` capability as VTI-CTX-026
provides. Act scope under a non-administrative role MUST NOT suffice. Creating
a root context MUST require an administrative role with unrestricted act
authority.

**VTI-CTX-021** — A context MUST be bound at creation to a key-derivation base,
and that base MUST NOT change for the lifetime of the context. A node MUST NOT
bind a derivation base, or one nesting under it, to any other context, including
after the context it was bound to has been deleted, and MUST keep the
retirement and revocation state of keys derived under it (VTI-KEY-125) when the
context is deleted (VTI-CTX-023), so that no later context re-derives a retired
or revoked key.

**VTI-CTX-022** — The derivation base of a child context MUST nest under the
derivation base of its parent.

**VTI-CTX-037** — A context's derivation base MUST NOT lie at or strictly under
the base of any context other than its ancestors, and two contexts MUST NOT share a
base. A derivation path is attributed to the context whose base is the deepest
base strictly above it. A path exactly equal to a context's base is therefore
attributed to the context's parent, not to the context: a key derived at that
path is the parent's key, and since no operation releases a chain code with a
key (VTI-CTX-033 item 3, VTI-KEY-033), it derives nothing under the child's base.
A deleted context's base remains reserved to it, as VTI-CTX-021 requires, and
paths under it remain attributed to it. A node SHOULD NOT allocate a key
path equal to the base of a child context, or a child's base equal to a key
path already allocated.

*Rationale for VTI-CTX-037.* A context's key-derivation base is what bounds the
keys that are its own (VTI-CTX-033), so each path has to belong to exactly one
context. Bases that nest only along the context tree make "the deepest base
strictly above" a single answer. A node that allocates a context's key paths and
its children's bases from separate counters under the same base produces a key
at exactly a child's base path; the key is the parent's, and the private key at a
node without its chain code yields none of the keys beneath it. That is safe but
confusing to audit, hence the recommendation to keep the two apart.

**VTI-CTX-023** — Deleting a context MUST either refuse when the context has
descendants, or delete the entire subtree. An implementation MUST document
which behaviour it implements, and MUST NOT delete a context while leaving any
descendant reachable.

**VTI-CTX-024** — A context identifier MUST be stable for the lifetime of the
context. A node MUST NOT support re-parenting a context, and MUST NOT rewrite
an existing context's identifier.

*Rationale.* Identifier stability is what allows a grant, an audit record and a
derived key to refer to the same context years apart without a translation
step. Re-parenting is not deferred for want of effort: moving a subtree
rewrites every descendant identifier and every grant that names one, which
means an authority statement written yesterday no longer resolves, and the
window during which it resolves to the wrong thing is exactly the window an
attacker would choose. A deployment that needs a different shape creates the
new context and migrates into it, where each step is an audited grant rather
than a silent rewrite.

**VTI-CTX-025** — A context identifier MUST NOT be reused for a new context
while any access control entry names it. Reuse of an identifier after deletion
is NOT RECOMMENDED in any case.

*Rationale for VTI-CTX-025.* An identifier that comes back into use inherits
every grant that named it and was not cleaned up, which converts an
administrative convenience into a silent restoration of authority.

### Creating a context without administrative authority

Some callers create contexts as a matter of course and ought not to be
administrators. A process that mints a context for each software agent it
manages, on a host that faces the network, is the case this section exists for:
holding the administrative role would let a compromise of that process rewrite
the access control entries of everything it created, and creating a context is
the one power it needs.

**VTI-CTX-026** — A node MAY let an entry that holds the additive capability
`context-create` (Appendix C) create a context beneath a context that the
entry's act scope covers, whatever the entry's role. Such a creation MUST meet
every requirement on creating a context in this section, VTI-CTX-020 through
VTI-CTX-022 included.

**VTI-CTX-027** — The `context-create` capability MUST NOT permit creating a
root context, and MUST NOT permit creating a context beneath one that the
entry's act scope does not cover; both remain as VTI-CTX-020 states them. It
MUST confer no other authority. In particular, creating a context MUST NOT
write an access control entry for the creator and MUST NOT otherwise enlarge
what the creator may do, so that the authority a creator holds over what it
created is exactly what its entry already gave it over that part of the tree
(VTI-CTX-017).

A context's **primary DID** is the identifier the context is issued as and
names itself by: the issuer of what is issued as the context, and the identity
the node presents for it (VTI-KEY-165). A context has none from its creation
until one is set. "Has none" means that no primary DID is recorded for it; an
empty or placeholder value is not a primary DID and does not stand in for one.

**VTI-CTX-028** — An entry that holds `context-create` MAY set the primary DID
of a context that it created under VTI-CTX-026, and only while that context has
none. The identifier it sets MUST be a `did:key` of a key the context itself
holds whose published purposes (VTI-KEY-020) include signing; a key authorized
only for key agreement MUST NOT be named. The entry MUST NOT set the primary DID
of a context it did not create, and MUST NOT change or clear a primary DID once
set; each of these remains an act of administrative authority. Deleting or
rotating the named key afterwards MUST NOT clear or change the primary DID, and
replacing it is likewise an act of administrative authority. Because a
`did:key` carries no history through which verifiers could learn of a
compromise, a node MUST stop issuing as, and presenting, a primary DID whose
named key has been deleted, rotated away or revoked, refusing such requests
with a reason naming the primary DID, until an administrator replaces it. A node that
permits this MUST record, for each context created under VTI-CTX-026, which
entry created it (VTI-CTX-029). A node MUST refuse the request when it cannot
establish both that the caller's entry is the recorded creator of the context
and that the context has no primary DID, including when no creator is recorded
for the context and when reading either record fails.
An entry within a service that holds `context-did-create` MAY instead set a
durable identity as the primary DID, as VTI-CTX-043 provides.

**VTI-CTX-029** — The creator record VTI-CTX-028 requires MUST identify the
creating entry, not only its subject identifier, and MUST be bound to the one
context it was made for:

1. A rotation (VTI-CLT-025) moves the entry, so the record follows it: the
   rotated entry remains the creator.
2. Any separately written entry — including a replacement entry created by an
   administrator — is a different entry, so its holder is not the creator.
3. When the creating entry departs, the record is transferred to an adopting
   entry or suspended (VTI-ACL-075); a suspended record makes no entry the
   creator until it is re-established (VTI-ACL-077), and a withdrawn one makes
   no entry the creator. An entry later written for the same subject is a
   different entry and is not the creator.
4. Deleting a context MUST delete its creator record. A context later created at
   the same identifier (VTI-CTX-025) has a creator only if it is itself created
   under VTI-CTX-026, and then the creator is the entry that created it.

*Rationale for VTI-CTX-026 and VTI-CTX-027.* A context administrator can write
access control entries scoped to the context, so making a creator an
administrator of what it creates lets its authority accumulate, one context at a
time, for as long as it runs — and an automated creator is the process that
should hold it least. Making the capability additive (VTI-ACL-033) means no
role implies it, so no change to a role hands creation to every holder of that
role, and granting it needs unrestricted act authority: a single decision by a
person, not something a process acquires. What it confers is bounded by rules
that already hold. A root context still needs unrestricted act authority
(VTI-CTX-020), and ancestry is still evaluated over whole segments
(VTI-CTX-016), so the capability reads as "branch beneath what I already
cover", never "create anywhere". It applies to creating a context the
principle VTI-VTA-032 applies to provisioning, that the act confers no
authority: all authority still comes from an access control entry
(VTI-ACL-001), and creating a context writes none (VTI-CTX-027).

The alternative considered was a separate, always-available service that holds
unrestricted act authority and creates contexts on callers' behalf. It was
rejected because it is a new component whose only purpose is to hold the most
powerful grant in the system.

*Rationale for VTI-CTX-028.* A context with no primary DID exists but can be
issued as nothing, so a creator that cannot name one has made something it
cannot make usable and would need an administrator to finish every context it
creates, which defeats the grant. Naming is permitted once and only once
because changing a context's identity is how an automated process would quietly
become something else, and that is rare enough to be an administrator's
decision.

The identifier is limited to a `did:key` of a key the context holds because
that is the one form whose control can be checked from the identifier alone: the
key is the identifier, so a node confirms the context holds it without
resolving anything. Any other method would make the node trust a resolution, or
the creator, to establish that the context can sign as what it is named, and a
creator could otherwise name an identifier the context cannot sign as, so that
anything issued as that context would claim an issuer nothing in it can
produce. A context that needs a different primary DID gets it from an
administrator.

Naming is limited to contexts the entry created, rather than to every context
its act scope covers, so that the capability completes the creator's own work
and nothing more. Without that limit a provisioner could fill the blank on a
context an administrator made and deliberately left unnamed, deciding its
identity for it. Recording the creator is what makes the limit enforceable.

The identifier is further limited to a signing key because a key-agreement key
is held by the context but cannot sign as it, and naming one reopens the gap
the `did:key` limit closes. A name set once does not follow its key: if the key
is later deleted or rotated, the context keeps the name and an administrator
decides what replaces it, for the same reason a creator cannot rename.

The check is written to refuse when the node cannot answer it, because it reads
two stored records. VTI-CTX-018 keeps the context-authority gate free of stored
state; this permission cannot be, so it states the outcome of a missing record
or a failed read instead of leaving it to be decided, wrongly, in code.

*Rationale for VTI-CTX-029.* The creator record grants a power, so it has to
mean one entry and one context. Keyed by subject identifier, it would fail a
provisioner that rotated its key before naming its context, and would pass a
later, unrelated entry that happened to reuse the subject. Left behind after the
context it describes is deleted, it would let its creator name a context an
administrator re-created at the same path and chose to leave unnamed — which is
the outcome VTI-CTX-028's limit exists to prevent. A rotation keeps the entry
and so keeps the record; a separately written replacement entry is created
under an administrator's decision, and a successor holding a new entry that
needs to name a context asks an administrator.

### Releasing a context's secrets without administrative authority

A service that operates as a context's DID — the software agent a provisioner
created the context for, a host provisioned with it — needs that DID's private
keys at every start, before anyone is awake to approve anything. The
provisioner that fetches them on its behalf ought not to be an administrator,
for the reason VTI-CTX-026 gives, and ought not to hold `key-export`, which
reaches every key its act scope covers (VTI-VTA-003). This section defines the
one narrow grant that lets it fetch the keys of one context's DID, and nothing
else.

**VTI-CTX-030** — A node MAY let an entry that holds the additive capability
`context-secrets-release` (Appendix C) release the private key material of the
DID recorded on one context through `vta/contexts/secrets` version 2.0
([TRUST-TASKS]), the version that seals the released keys inside the response,
whatever the entry's role and without `key-export`. A release under it MUST
meet every requirement in this section, VTI-CTX-031 through VTI-CTX-038; any other release of a context's secrets, except one under
`context-messaging-release` (VTI-CTX-044), remains an export under
VTI-VTA-003. The capability:

1. MUST NOT be implied by any role, by `context-create`, by having created the
   context (VTI-CTX-028, VTI-CTX-029), or by any other capability;
2. MUST NOT satisfy a request for any other operation, `keys/export-secret` and
   provisioning (VTI-VTA-030) among them, nor a request for a 1.x version of
   `vta/contexts/secrets`, which carries keys in the clear and which a node MUST
   refuse to an entry that holds
   the capability and not `key-export`; and
3. MUST NOT be combined with `key-export` in answering one request. Where the
   entry's effective capability set holds `key-export` for the context, a node
   MUST answer under `key-export`, as an export under VTI-VTA-003, and this
   section does not apply; otherwise it MUST answer under this section alone.
   The authority relied on is recorded (VTI-CTX-036).

**VTI-CTX-031** — The capability MUST be bound to the entry that holds it, not
to the entry's subject identifier, and to exactly one context:

1. It MUST be held only on an entry whose act scope is a list of exactly one
   context, and it MUST reach that context alone. VTI-CTX-017 extends the
   entry's other authority to the context's descendants; this capability it
   does not extend, and it reaches no ancestor or sibling either. A node MUST
   refuse, when it is written, a grant of it to an entry whose act scope is
   `all`, `none` or more than one context. On an entry within a service, it
   reaches the entry's reach instead (VTI-CTX-040).
2. A change to an entry that holds the capability MUST either remove the
   capability in the same write or be made under the authority, and with the
   consent, that VTI-CTX-032 requires of a grant, where the change alters the
   entry's act scope (including a change from one single context to another,
   or to a descendant), extends or removes its expiry, removes or weakens its
   `stepUp` member, widens its `keys` member, or changes its subject other than
   by a rotation.
3. A rotation (VTI-CLT-025) moves the entry, so the capability follows it.
4. Any separately written entry, including a replacement entry an
   administrator creates for the same holder, is a different entry and MUST NOT
   hold the capability except by a grant of its own.
5. Once the entry is removed, the capability MUST NOT revive: an entry later
   written for the same subject MUST NOT hold it except by a grant of its own.

**VTI-CTX-032** — Granting `context-secrets-release`, or adding it to an
existing entry, MUST require unrestricted act authority (VTI-ACL-033), except
by a delegation within a service (VTI-CTX-042), and
MUST name the capability: a grant that does not name it confers it under no
other form. Such a grant SHOULD require consent from a party other than the
requester; VTI-APV-022 governs a node that does not require it. The grant, and
its removal, MUST be audited, naming the entry, the context and the granter.
When the capability is removed from an entry, the entry holding it is removed,
or its act scope is changed so that the capability no longer reaches the DID's
context, the node MUST remove the holder-of-record record that VTI-CTX-035 made
for that entry, so that a change under VTI-KEY-228 never waits on a holder that
no longer exists or no longer fetches the keys. It MUST remove only that record: a holder-of-record record
made by any other delivery stays, including one for the same entry or subject
made by an export under `key-export`, since the keys that delivery handed over
are still held. When the capability, or the entry holding it, is removed, or the
entry's act scope is changed so that the capability no longer reaches the DID's
context, after a release under it, the node SHOULD alert its administrators and
recommend rotating the keys of the DID whose keys were released.

**VTI-CTX-033** — A node MUST release under the capability only key material
for which every one of the following holds:

1. The DID is the one recorded on the context the entry's act scope names,
   which is the context named in the request, and it is a durable identity
   whose verifiable history the node holds and whose keys only the node may
   change: its [[ref: key owner]] in the sense of VTI-KEY-226, whether or not
   the DID is a service DID. Key material of a DID of any other kind, a
   `did:key` included, MUST NOT be released under the capability, and neither
   may that of any DID the node presents as itself.
2. The material backs a verification method of that DID according to the
   node's own key-role record for the DID, in an entry that is `active`,
   `staged` or `retiring` (the pending, current and outgoing keys of
   [TRUST-TASKS] `vta/dids/_shared` conventions §8), and its public half is the
   public key that record holds for that method. The current published document
   alone does not establish this, since a staged key is not yet in it and a
   retiring key may already be gone.
3. The material is derived at a path strictly under a derivation base, and the
   context whose base is the deepest base strictly above that path
   (VTI-CTX-037) is this context. A key record of the context that names a path
   attributed to any other context — an ancestor, which VTI-KEY-032 permits a
   key of the context to be derived from, a sibling, a descendant or any
   other — MUST NOT be released under the capability, whatever else the record
   states. Material that is not derived, whether generated or imported, MUST
   NOT be released under it. What is released is the key alone, never a chain
   code or any other value from which a further key can be derived.
4. The key is one `vta/contexts/secrets` 2.0 puts in the answer to this
   requester: its key record's status is not `revoked`, its state in the
   identity's roles (conventions §8) is not `retired` or `revoked`, and, if it
   is `retiring`, its `holdUntil` has not passed. A `staged` or `retiring` key
   is released only where the entry itself is recorded as a
   [[ref: holder of record]] of the DID (VTI-KEY-227, VTI-CTX-035); to any
   other requester the node answers with the `active` keys alone. A `messaging`
   key that a history entry has already removed from the DID's document is
   `retiring`, not `retired`, until that entry's cache horizon (conventions §8).
   During that decryption hold it is released to the holder of record alone, for
   decryption only, with the `holdUntil` the node recorded when it published the
   entry (VTI-KEY-236). It is never released to any other requester, and a key
   revoked for compromise is never released at all.
5. The key is not one that no caller may export: not an `attestation` or
   `update` key (VTI-KEY-110, VTI-KEY-112, VTI-VTA-033), not the DID's update
   authority in whatever form its method gives it, not a key marked
   non-exportable when it was created, and not a key the node would refuse to
   release to any caller under `keys/export-secret`. For a method with
   pre-rotation, such as `did:webvh` with `nextKeyHashes`, the update authority
   is the set of keys the current head commits as next keys, since only those
   can sign an entry that extends the log; a key in the head's active
   `updateKeys` that the commitment no longer admits is not update authority
   for this item (see VTI-CTX-038).
6. No access control entry at the node has as its subject an identifier that
   authenticates with the key or names the DID, established in two parts:
   1. *By lookup.* No subject is in this set, each member looked up as an
      identifier: the DID; each identifier that the node's records or the DID's
      document make an alias of it (for a `did:webvh`, its `did:web` form, and
      each identifier its `alsoKnownAs` lists); and each `did:key` of the key,
      including, for an Ed25519 key, the `did:key` of its X25519 form.
   2. *By decoding.* No subject of a method that carries key material in the
      identifier itself — `did:jwk`, `did:peer:0`, `did:peer:2` and
      `did:peer:4` — embeds the key's public material or, for an Ed25519 key,
      its X25519 form. Such identifiers have more than one spelling (a JWK's
      members in any order, a peer DID's keys in any position), so they are
      compared by the key material they carry, never as strings. A node MUST
      decode every subject of those methods and compare, or MUST keep, written
      with each entry whose subject is of those methods, a one-way digest of
      every public key the subject carries (and of the X25519 form of an
      Ed25519 one) and look the key up there. A subject of those methods that
      the node cannot decode MUST be treated as embedding the key, and the
      release refused.

   A node whose subject index is a keyed one-way function (VTI-ACL-009) cannot
   decode the index, so it decodes those subjects from their protected stored
   form or keeps the digests of part 2; one that can do neither MUST refuse
   every release under the capability. Neither part needs the node to
   enumerate subjects of any other method.
7. Where the entry narrows the keys its subject may reach (VTI-ACL-006,
   VTI-ACL-034), the key is within that narrowing; an entry whose key
   narrowing is `none` releases nothing under the capability.

The node MUST establish each condition from its own records when the request
is answered, and MUST refuse when it cannot establish one, including when
reading a record fails. Where a key has been released under the capability, a
node SHOULD warn a party writing a later access control entry whose subject
item 6 would match for that DID or key, and SHOULD require that party's
explicit acknowledgement, because the holder of the released keys can
authenticate as that subject.

**VTI-CTX-034** — The keys that ought to be in an answer are the keys
`vta/contexts/secrets` 2.0 puts in it for this requester, less an `attestation`
or `update` key, whose role the DID's document publishes. A key the task itself
leaves out — a `revoked` or `retired` key, a `retiring` key past its
`holdUntil`, and a `staged` or `retiring` key withheld from a requester that is
not a holder of record — is left out under the capability too, without
refusing, and so is an `attestation` or `update` key. Where any key that ought to
be in the answer fails VTI-CTX-033, the node MUST refuse the whole request and
release nothing; it MUST NOT answer with the keys that pass.

A node answering under the capability MUST make the checks of
`vta/contexts/secrets` 2.0 in the order that version gives, and refuse as
follows:

1. A `sealingKey` the task rejects is refused with
   `vta/contexts/secrets:sealingKeyInvalid`, as the task says, before anything
   about a context is decided.
2. An entry that lacks the capability, holds it for another context, or asks
   by a 1.x version, and a request carried on a binding that fails
   VTI-CTX-035, are refused with the framework's `permissionDenied`, the task's
   entitlement refusal, before the context is looked up, so that no task
   refusal about the context is said to such a request. A binding is a
   condition of the request alone, which 2.0 lets a recipient refuse at its
   entitlement check with a message that names what to change; the refusal for
   a binding MAY name the bindings the node accepts, since the requester knows
   its own binding and the message tells it nothing it does not hold.
3. An entitled entry receives the task's declared refusals where their
   conditions hold, in the task's order: `vta/contexts/secrets:notFound`,
   `vta/contexts/secrets:failedPrecondition` (the context has no DID recorded,
   the DID is deactivated, or every key held for it is withdrawn in 2.0's
   sense: its key record `revoked`, its role state `retired` or `revoked`, or
   `retiring` past its `holdUntil`)
   and `vta/contexts/secrets:notReleasable` (a key that ought to be in the
   answer fails VTI-CTX-033 item 5, which no caller may take).
4. Then a condition this section adds — a DID or key that fails VTI-CTX-033
   items 1, 2, 3, 6 or 7 — MUST be refused with `permissionDenied`, the same
   answer as in item 2, at the place 2.0 gives a profile's refusals about the
   caller, and MUST NOT state, in its message or details, which condition
   failed or which entry, DID or key it concerned.
5. Last, `vta/contexts/secrets:responseTooLarge` where the task's bound is
   exceeded.

A duplicate of a request already answered MUST be checked again under this
section, as 2.0 checks it again, and MUST be refused where it would now be
refused: an earlier answer is never a reason to release again after the entry,
the capability or the keys have changed.

**VTI-CTX-035** — A release under the capability MUST be delivered as
`vta/contexts/secrets` 2.0 delivers it: sealed with sealed transfer version 3
to the `sealingKey` the request carries and to no other key, under the
`PinnedOnly` producer assertion, with no key outside the seal; never as a 1.x
version carries keys, in the clear inside the payload. That seal is
post-quantum, so it meets, for every post-quantum key-establishment key the
release includes, the requirement that such a key be released only under
post-quantum protection, which `keys/export-secret` 0.6 states for a
`mlkem1024p384` key ([TRUST-TASKS] `keys/export-secret` 0.6, Conformance) and
which this section applies to every such key; and it meets any floor the node
applies to sealing an export under VTI-VTA-003. In addition to what 2.0
requires, which permits a binding confidential only hop by hop, a release under
the capability MUST be carried on a binding confidential end to end between the
entry's subject and the node — the TSP or DIDComm binding — and never on one
confidential only hop by hop, the HTTPS binding included. Before the response
is sent the node MUST record the entry as a [[ref: holder of record]] of the DID
(VTI-KEY-227), beside any holders already recorded and never in place of them,
so that it follows the entry through a rotation as the capability does; it MUST
refuse when it cannot.

**VTI-CTX-036** — Every release under the capability, and every refusal, MUST
be audited as VTI-VTA-003 requires of an export, naming the entry, the context,
the DID, the binding, the authority it was released under (this capability, as
distinct from `key-export`) and either the key identifiers released and the
bundle's digest or the condition and key that caused the refusal; the record
MUST NOT contain key material. This specification requires no approval for
each release. A node MAY require consent or re-authentication for it by an
approval rule (VTI-APV-001) and MUST apply the entry's `stepUp` member to it
(VTI-APV-026).

**VTI-CTX-038** — A node SHOULD have the verifiable history of every DID whose
keys it has released under the capability witnessed, or watched by a party
outside the node and the key holder, so that a replacement for the head entry
signed with a released key is detected; and where that DID's log advertises
witness or watcher endpoints, a node resolving it SHOULD cross-check the latest
version against them, as VTI-KEY-162 provides for a `did:scid` identity.

*Rationale for VTI-CTX-030 through VTI-CTX-032.* The process that fetches a
context's keys is the one that runs unattended on a host that faces the
network, so it is the process that should hold least. `key-export` reaches
every key in the entry's act scope, and the `administrator` role that implies
it can rewrite entries; either would make a compromise of that process a
compromise of everything it can reach. A named capability that no role implies
means no change to a role hands the power to every holder of that role, and
granting it needs unrestricted act authority: a person decides, per entry, that
this entry may take the keys of this one context. Binding it to the entry
rather than to the subject identifier gives it the properties VTI-CTX-029
gives the creator record: it survives a rotation, does not pass to a
separately written replacement entry,
and does not revive for a later entry that reuses the subject. Binding it to
exactly one context, descendants excluded, keeps one grant from becoming the
keys of a whole subtree as the provisioner creates more contexts beneath it.
The decision a person made covered one context, one expiry and one step-up
requirement, so moving the entry to another context, even a single one, or
lengthening or loosening it, is a new decision and is held to the grant's
authority. The capability confers no access control authority, so it is not an
authority-conferring capability under VTI-APV-018; it carries a second-party
recommendation of its own (VTI-CTX-032) because the grant puts every key of a
DID in the hands of its holder until those keys are rotated, which is also why
its removal comes with advice to rotate.

A residual risk is accepted. A level-1 `did:webvh` DID has one key, which signs
and is also an active `updateKey`. With pre-rotation on, VTI-CTX-033 item 5
refuses only the keys the head commits as next keys, because only those can
extend the log; the released key cannot sign a successor to the head. It is,
however, committed by the previous entry's `nextKeyHashes`, so it could sign a
replacement for the head entry: a fork at the head. Exploiting that needs
control of the DID's host, or a resolver that holds no copy of the head, and a
witness or watcher detects it, which is why VTI-CTX-038 recommends one.
Refusing every active `updateKey` instead would make the keys of every level-1
DID unreleasable, since its one key is always one; a DID that cannot accept the
risk is raised to level 2, where the update keys are separate and never
released (VTI-KEY-113).

Binding the capability to one context has a cost this version accepts and
leaves open: a node writes one access control entry per subject, so a
provisioner serving several contexts needs a subject identifier per context.
The alternative, a capability qualified by the context it reaches, as a
community's capabilities are qualified by resource, would let one entry hold it
for several contexts; it would need VTI-ACL-036, which keeps qualifiers off
contexts, to make an exception, and is left for the working group.

The alternative considered was to let the creator of a context release its
secrets, with "creator" taken as owner. It was rejected for three reasons.
VTI-CTX-027 requires that creating a context confer no authority, and a power
to take the keys of everything one creates is authority that grows with each
context created, which is the accumulation VTI-CTX-026 exists to prevent.
`key-export` is distinct because VTI-VTA-003 requires it, and no role but
`administrator` implies it (Appendix C); deriving an export from an act rather
than from a grant would put the most consequential power over a key outside
the access control model. And the creator record (VTI-CTX-029) exists to
complete one act, naming the context, once; reading it as ownership would turn
a record that a node keeps for one narrow check into a standing grant that no
administrator ever wrote and none could see in the creator's entry.

The capability serves only a context an administrator has given a durable
DID. VTI-CTX-028 lets a provisioner name the context it created, but only with
a `did:key`, and VTI-CTX-033 item 1 releases no `did:key`'s keys. So a context
a provisioner created and named itself is never releasable under the
capability: before the capability releases anything, an administrator sets a
`did:webvh` or `did:scid` identity on the context. That is deliberate. A
`did:key`'s key is the whole identifier and cannot be rotated, so a release of
it could never be undone by the rotation that ends every other release, and
only a DID whose keys the node can change can have released keys replaced.
Giving a context a durable identity that others will rely on is an
administrator's decision in any case, as replacing a primary DID already is
(VTI-CTX-028).

Where an entry holds both `key-export` and this capability, the request is
answered under `key-export` alone so that one decision, under one set of rules,
stands behind each response: mixing them would let a key that only `key-export`
permits travel under this section's record, or the reverse.

*Rationale for VTI-CTX-033.* That a key record belongs to a context does not
bound the material it names. VTI-KEY-032 lets a key of a context be derived
from an ancestor's base, and a caller whose reach is wider than the context it
may release could otherwise write records into that context naming paths from
other contexts, the ancestor's own identity included, and then release them as
the context's keys. Attributing a path to the context whose base is the deepest
base strictly above it, which VTI-CTX-037 makes unambiguous, makes the
context's derivation base, which cannot change (VTI-CTX-021), the bound, rather
than anything a caller can write. Matching the public half against the node's
own key-role record keeps a record from naming a verification method its
material does not back, while still reaching the staged and retiring keys a
holder of record needs during a change (VTI-KEY-228, VTI-KEY-229). Material
that is not derived has no base to bound it, and is left to an administrator
holding `key-export`.

The keys excluded are those no caller may take, and two the capability's holder
must not take. A key that authenticates as the subject of an access control
entry is a key that carries that entry's authority, which may be wider than the
holder's own and which nothing in this grant was written to confer; the same
holds in the other order, which is why a later entry for such a subject is
flagged. The check is written to be complete and implementable at once. The DID,
its aliases and a key's `did:key` forms have one spelling each and are looked
up. An identifier that carries a key inside it — `did:jwk`, `did:peer:0`, `:2`,
`:4` — has many, so it is compared by the key it carries; and an Ed25519 key's
X25519 form is included because a DIDComm authcrypt sender authenticates with
it. Decoding means reading those subjects, which is cheap because it touches
only those methods. VTI-ACL-009 protects stored subjects at rest and indexes
lookups under a keyed one-way function; the index cannot be decoded, but the
protected stored subject can be read by the node itself, and a node that prefers
not to read it keeps, when it writes each entry, digests of the keys the
subject carries, which reveal no subject and answer the question by lookup. Where a subject cannot be read, the release is refused
rather than guessed at. The entry's own key narrowing still applies, because a capability
narrows nothing it does not mention, and an entry narrowed to some keys was not
meant to take others.

*Rationale for VTI-CTX-034.* A partial answer would name, by what it leaves
out, the key that failed, and a refusal that says why would tell its holder
which DIDs and keys are subjects of access control entries at the node, which
VTI-ACL-009 keeps out of reach. So every condition this section adds has one
answer, the one a caller without the capability receives, which distinguishes
nothing among those refusals; the reason goes to the audit trail, where an
administrator reads it. The task's own refusals are kept, in the task's order,
because they say nothing about access control entries: whether a context the
entry may reach exists, whether its DID can still be used, and whether a key is
one no caller may take are facts about that context, told only to an entry
already entitled to it. A non-exportable or imported key refuses the whole
release rather than being left out: its absence would reveal only its marking,
which is not secret, but a holder given a bundle short of one of the DID's
usable keys would sign or decrypt with some keys and silently fail with the
missing one, the failure that VTI-KEY-228 exists to prevent. A context with no
DID gets the task's own `failedPrecondition`: it is a fact about a context the
entry may reach, not about access control. A refusal for the binding comes
before the context is looked up, so a request on a binding the capability does
not accept learns nothing about the context, and it may name the accepted
bindings because the requester already knows which binding it used. A
duplicate is checked again because the entry, its capability and the DID's
keys can all change between two copies of one request. What is left out without
refusing is what the task leaves out for every caller, revoked and retired
keys and retiring ones past their hold, which no one may use; what it keeps
from anyone but the holder of record; and the roles the DID's document
publishes.

*Rationale for VTI-CTX-035 and VTI-CTX-036.* The capability is for an
unattended release, so the controls are in the grant, the bounds and the
record rather than in a person approving each fetch; a node that wants a
person in the loop as well can add a rule. What crosses the wire is every key
of a DID. A response document is signed and kept as evidence, so a key carried
in the clear inside it travels into every store and log that keeps the
document; sealing it post-quantum to a key the requester made for that one
exchange keeps it out of them, and keeps a recorded exchange from being opened
later. `vta/contexts/secrets` 2.0 then lets the binding be hop by hop, because
the seal protects the keys; a release under the capability is still held to an
end-to-end binding, because what the seal leaves in the clear — which DID,
which bundle version, how much key material, and so whether a change is under
way — is metadata about an unattended service that a relay has no reason to
see. Recording the entry as a holder of record before the keys leave is what
lets a later change to them wait for the holder (VTI-KEY-228, VTI-KEY-229), and
follows the holder through a rotation of its entry. It is added beside the
holders other deliveries recorded, because another party may hold the same
keys, and it is removed with the entry or the capability, because a change that waited on a
removed entry, or on an entry that no longer holds the capability, would wait
forever for an adoption that cannot come.

### Services: authority that grows down a subtree

A service that opens one connection point per relationship — an agent gateway,
for instance — creates a context for each (VTI-CTX-026), gives each a DID, and
decrypts the traffic addressed to it, while it signs as that DID through the
VTA (VTI-VTA-002). Some of its parts, its **sub-services**, run apart from it
and need only their own part of its tree. Under `context-secrets-release` each
connection point would need a grant of its own (VTI-CTX-031), and so an
administrator's act each time the service opens one. This section lets an
administrator grant a service, once, the ownership of one context and
everything beneath it. Within that subtree, authority grows downward only:
from the service to its sub-services and from each sub-service to those
beneath it, never across to a sibling and never up to an ancestor. Ownership
confers no `key-export`: a service owner takes keys only as a release
capability it was granted names.

**VTI-CTX-039** — A node MAY let an administrator grant the additive capability
`service-owner` (Appendix C). The entry that holds it is a **service owner**,
and the one context its act scope names is its **service root**. The grant:

1. MUST be made under unrestricted act authority, MUST name the capability, and
   SHOULD require consent from a party other than the requester, VTI-APV-022
   governing a node that does not require it; the grant and its removal MUST be
   audited, naming the entry, the service root and the granter;
2. MUST be refused, when it is written, where the entry's act scope is `all`,
   `none` or more than one context, where its role is `administrator`, or where
   its effective capability set holds `key-export`; and a later write that would
   give a service owner either MUST be refused unless the same write removes
   `service-owner`;
3. is bound to the entry as VTI-CTX-031 items 2 to 5 bind
   `context-secrets-release`: a rotation moves it, a separately written entry
   does not hold it except by a grant of its own, it does not revive once the
   entry is removed, and a change to the entry's act scope, expiry, `stepUp`
   member or key narrowing either removes it in the same write or is made under
   the grant's authority.

**VTI-CTX-040** — The **reach** of an entry within a service is the context its
act scope names and every descendant of that context: for a service owner, its
service root and every descendant; for an entry a service owner or a
sub-service delegated (VTI-CTX-042), the one context its act scope names and
every descendant of it. Within a service:

1. every capability the entry holds, the additive ones included, MUST reach
   every context in its reach and MUST reach no other: no ancestor of the
   context its act scope names and no sibling of it, nor any context outside
   the service root's subtree. This is an exception to VTI-CTX-031 item 1 for an
   entry within a service, and to nothing else;
2. a context in the reach of a service owner is in it whoever created it,
   including one an administrator created beneath the service root, and from
   the moment it is created: the grant of `service-owner`, and of each
   capability held with it, is the approval for every context later created
   beneath the service root, and a node MUST NOT require a further approval
   for a context to enter that reach. A node MAY require approval for an
   operation within the reach by an approval rule (VTI-APV-001), as for any
   other operation; and
3. a node MUST decide reach from the entry and the context tree when each
   request is answered, and MUST refuse, as it refuses a request outside an
   entry's act scope, where it cannot establish that the context named is in
   reach, including where reading the context tree fails.

**VTI-CTX-041** — Being a service owner confers, over every context in its
reach and over nothing else:

1. creating contexts beneath any context in its reach, as `context-create`
   would (VTI-CTX-026, VTI-CTX-027), without `context-create`;
2. creating, modifying and removing the entries of its sub-services, as
   VTI-CTX-042 provides, and modifying or removing any other entry whose reach
   lies wholly within its own, where VTI-ACL-050 and VTI-ACL-053 would permit
   an administrator whose act scope was the service root and whose authority
   was the service owner's own; and
3. nothing else. It MUST NOT confer `key-export`, the `administrator` role, or
   any capability the entry was not granted by name; it MUST NOT confer
   authority over the service root's own entry or over any entry whose reach
   is not wholly within its own; and it MUST NOT let any entry take a key
   except under a release capability (VTI-CTX-030, VTI-CTX-044) that entry
   itself holds.

**VTI-CTX-042** — A service owner, and a sub-service whose entry permits
re-delegation (VTI-ACL-073), MAY write a delegation (VTI-ACL-070) for a
**sub-service**: an entry whose act scope is a list of exactly one context, a
strict descendant of the context the writer's own act scope names. Such a
delegation:

1. MUST meet VTI-ACL-053 and VTI-ACL-071 to VTI-ACL-073: it holds no
   authority its writer does not hold, and it is narrower than its writer in
   every axis; where its writer departs, or loses the authority it was written
   under, it is transferred or suspended (VTI-ACL-075, VTI-CTX-045 item 2) and
   confers nothing on the departed writer's authority;
2. MAY carry `service-owner`, `context-did-create` (VTI-CTX-043),
   `context-messaging-release` (VTI-CTX-044) or `context-secrets-release`
   where the writer holds it, without the unrestricted act authority that
   VTI-ACL-033 and VTI-CTX-032 require of a grant of an additive capability;
   this is an exception to those requirements for a delegation within a
   service, and to nothing else;
3. MUST be audited, naming the writer's entry, the delegated entry, the context
   and each additive capability it carries; and
4. reaches its own context and every descendant, by VTI-CTX-040, and never the
   writer's context, a sibling, or any ancestor.

**VTI-CTX-043** — A node MAY let an entry that holds the additive capability
`context-did-create` (Appendix C) set, on a context in its reach that has no
primary DID, a `did:webvh` or `did:scid` identity as the primary DID, in
addition to what VTI-CTX-028 allows, only where:

1. the entry is a service owner or a sub-service, and holds the capability by
   a grant that named it or a delegation that carried it (VTI-CTX-042), so that
   no entry sets a durable DID unless the authority it acts under allows it;
2. the node creates the identity for that context in the same operation, as its
   [[ref: key owner]] (VTI-KEY-226), with every key derived strictly under that
   context's own derivation base (VTI-CTX-037); an existing identity MUST NOT be
   named, and no key of another context may back any of its verification
   methods;
3. its `messaging` keys are distinct from every key that signs, so that no key
   in its `keyAgreement` is the X25519 form of a signing key; and
4. the operation is audited as setting a primary DID, naming the entry, the
   context and the identity.

The grant or delegation of `context-did-create` is itself the approval of such
a creation at key assurance level 2, and the node need not ask for the step-up
VTI-KEY-180 recommends there, provided that, when it begins to apply the
creation, the context has no primary DID and the grant or delegation still
stands. No other step-up is affected: creating a level-3 identity and raising an
identity's level require one as VTI-KEY-180 provides, and an approval rule
(VTI-APV-001) or an entry's own step-up requirement (VTI-APV-026) still applies.

Changing or clearing that primary DID once set, and deactivating the identity,
remain acts of administrative authority, as VTI-CTX-028 provides for any
primary DID.

**VTI-CTX-044** — A node MAY let an entry that holds the additive capability
`context-messaging-release` (Appendix C) release, through
`vta/contexts/secrets` version 2.0 ([TRUST-TASKS]), the private `messaging`
keys of the DID recorded on a context in its reach — the one context its act
scope names, or, within a service, any context in its reach (VTI-CTX-040).
VTI-CTX-030 items 1 to 3 and VTI-CTX-031 through VTI-CTX-038 apply to it, with
this capability's name in that one's place, "the context named in the request"
in place of the context the entry's act scope names, and these differences:

1. It MUST release only a key that the node's key-role record for the DID gives
   the `messaging` role (VTI-KEY-072) and whose only verification relationship
   is `keyAgreement`; never an `operational`, `attestation`, `update` or
   `authenticator` key, a key in any other verification relationship, or the
   DID's update authority, whatever the DID's document lists.
2. A key it does not release is left out of the answer without refusing, as an
   `attestation` key is under `context-secrets-release`. A context whose DID has
   no key it releases is answered with an empty `secrets` array, as
   `vta/contexts/secrets` 2.0 answers a context with no releasable key material;
   it MUST NOT be answered with `vta/contexts/secrets:failedPrecondition`, which
   tells a holder to stop operating as the DID and destroy its keys.
3. A request naming a context outside the entry's reach is refused at
   VTI-CTX-034 item 2, before the context is looked up.
4. Where the entry's effective capability set holds `key-export` for the
   context, the node MUST answer under `key-export`; otherwise, where it holds
   `context-secrets-release`, under that; otherwise under this capability.
   The authority relied on is recorded (VTI-CTX-036).

`context-secrets-release`, held on an entry within a service, reaches the
entry's reach by VTI-CTX-040 and is otherwise unchanged.

**VTI-CTX-045** — For every release under a capability held within a service:

1. the node MUST record the releasing entry as a [[ref: holder of record]] of
   each DID whose keys it releases, separately for each DID (VTI-CTX-035), and
   MUST remove that record when the context is deleted, or when the entry's act
   scope is changed so that the capability no longer reaches the DID's context,
   as when the capability or the entry is removed (VTI-CTX-032);
2. removing `service-owner` from an entry, or removing the entry, is a
   departure (VTI-ACL-074) for every entry written under it, and moving the
   entry of a service owner or a sub-service to another context is one for
   every entry it wrote within the service and no longer covers: each is
   transferred to an adopting entry or suspended, as VTI-ACL-075 to
   VTI-ACL-078 provide, and never left standing on the removed authority; an
   adopting entry may be another service owner of the same service whose
   reach covers the dependant (VTI-ACL-075 item 1). The node SHOULD then alert
   its administrators, naming every DID whose keys any entry of the service
   took, and recommend rotating those keys; and
3. before a grant of `service-owner`, or of `context-messaging-release` or
   `context-secrets-release` to a service owner, or a move of an entry that
   holds one of them within a service, the node MUST show the
   granter that the capability reaches every context beneath the service root, or
   beneath the context the entry is moved to, those not yet created
   included, and that a holder of a `messaging` key can read everything
   encrypted to it and, under an envelope that authenticates its sender by key
   agreement (VTI-KEY-152), send messages that authenticate as the DID.

*Rationale for VTI-CTX-039 to VTI-CTX-042.* A service is one operator's
software, and the subtree it works in is the service's own: it creates the
contexts, runs the parts that use them, and answers for them. Making the
service root the one decision a person takes, and letting authority flow down
from it, puts the decision where the knowledge is — the administrator decides
which service owns which subtree, and the service decides how to divide it
among its parts. Flowing only downward is what keeps that safe: an entry's
reach is its own context and what lies beneath, so no sub-service reaches a
sibling's keys or its owner's, and no service reaches another's. Expressing a
sub-service as a delegation reuses what the access control model already
guarantees of delegations: it can never be wider than the entry that wrote it,
and it never stands on that entry's authority once the entry has gone. When the
service owner's entry is replaced, its sub-services follow the departure rules
every other dependant follows (VTI-ACL-074 to VTI-ACL-078): another service
owner of the same service can adopt them in the same operation, so replacing a
service's entry does not take every connection point down, and those not
adopted are suspended rather than left on the departed entry's word.

The service owner is not an administrator, and holds no `key-export`, because
it is the process that runs unattended and faces the network; the reasons
VTI-CTX-030's rationale gives for keeping `key-export` from such a process
apply to it in full. What it may take is what its grant names: a service that
needs only key-agreement keys is granted `context-messaging-release`, and its
signing keys never leave the node.

VTI-CTX-030's rationale binds `context-secrets-release` to one context so that
one grant does not become the keys of a whole subtree as a provisioner creates
more contexts beneath it. Within a service that growth is the intent, not the
risk, and the grant approves it in advance: a person approves the service root
once, knowing that every context later created beneath it enters the service's
reach (VTI-CTX-045), and no context waits for a further approval. That keeps
the rule simple — what an entry reaches is its context and everything beneath
it, at every moment — consistent with how VTI-CTX-017 extends every other
authority, and predictable to the service, which never finds a context it
created outside its own reach. The bounds that make this safe are where the
growth can happen: only beneath the service root, never across or up, and
never into `key-export`. A provisioner that is not a service
owner is bound to one context as before.

*Rationale for VTI-CTX-043.* A connection point's DID is relied on by the peers
of one relationship, not by everyone the node serves, and a service that had to
ask an administrator to name each connection point would not be able to open
one unattended. So an entry may give a context in its reach a durable DID where
the grant or delegation it acts under says so, but only a new identity the node
creates and remains the key owner of, so that every key a release hands out can
be rotated. A step-up at each creation would need someone there to answer it;
the person who made the grant has already approved these creations. A `did:key`
primary DID set under VTI-CTX-028 stays unreleasable, because its key cannot be
rotated.

*Rationale for VTI-CTX-044 and VTI-CTX-045.* Decrypting each message through the
VTA is not practical at the rate a service receives traffic; signing through it
can be, and VTI-VTA-002 keeps signing there. Releasing only `messaging` keys
removes the gravest consequence of a released key: its holder cannot sign as
the DID, and cannot sign an entry of its log, so the head-fork risk VTI-CTX-038
records cannot arise. What remains exposed is confidentiality, and sender
authentication wherever an envelope authenticates its sender by key agreement.
An empty answer for a DID with no `messaging` key follows
`vta/contexts/secrets` 2.0, which distinguishes that case from
`failedPrecondition`; using the latter would tell a working holder to destroy
its keys.
