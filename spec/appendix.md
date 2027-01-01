## Appendices

### Appendix A: Client onboarding

This appendix is informative. It illustrates the sequence specified in the
Client Onboarding and Lifecycle chapter, and supplies test vectors for the
parts of it that are decidable without a running node.

#### A.1 Enrolment

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant H as Operator (human)
    participant A as Administrator
    participant V as VTA

    C->>C: Generate key pair (CSPRNG)<br/>VTI-CLT-001, VTI-CLT-002
    C->>C: Record as bootstrap identity<br/>VTI-CLT-004
    C-->>H: Display did:key
    H-->>A: Convey out-of-band (chat, email, QR)
    A-->>H: Confirm over a second channel<br/>VTI-CLT-015
    A->>V: Create entry: role, context, capabilities, expiry<br/>VTI-CLT-010 – VTI-CLT-014
    V-->>A: Entry created (audited)
```

The out-of-band hop is the exposed step, and the threat there is substitution
rather than disclosure — which is why step 5 exists, and why a client that
authenticates and finds no entry has to say so distinguishably (VTI-CLT-016)
rather than reporting an ordinary failure to connect.

#### A.2 First connection and the key roll

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant M as Mediator
    participant V as VTA

    C->>V: Authenticate as bootstrap identity
    V-->>C: Session established
    C->>C: Mint replacement key pair<br/>VTI-CLT-022
    C->>M: Prove replacement is reachable (bounded)<br/>VTI-CLT-023
    M-->>C: Reachable
    Note over C,V: Everything above this line is free to fail.<br/>The bootstrap entry is still authoritative.
    C->>V: Swap: current subject + proof of control of new subject<br/>VTI-CLT-025 – VTI-CLT-028
    V->>V: Verify caller is the current subject,<br/>new subject is the proven holder,<br/>authority preserved exactly
    V-->>C: Entry moved (audited, previous subject recorded)
    Note over C,V: COMMIT POINT. The bootstrap identity now has no standing<br/>and the replacement key exists only in memory.
    C->>C: Persist replacement key material<br/>VTI-CLT-033
    C->>C: Destroy bootstrap private key<br/>VTI-CLT-034
```

Nothing optional may be placed between the commit point and the persist. The
window cannot be removed, so the requirement is that nothing is put inside it.

#### A.3 Worked example

An AI-agent runtime is to summarise documents in one team's context and sign
nothing else.

| Step | Value |
|---|---|
| Bootstrap identity | `did:key:z6Mk…` minted by the runtime on first start |
| Context | `acme/eng/team-a/summariser` — a leaf per purpose |
| Role | the least role whose ceiling contains the capabilities below |
| Capabilities | the read capability for the document store, and per-envelope task signing; nothing that mints a session credential or reaches the generic signing oracle |
| Expiry | 30 days |
| Approve scope | none |

The context is a leaf of its own rather than `acme/eng/team-a`, because
authority over a context reaches every descendant, and a grant at the team
level would reach every purpose the team ever adds beneath it.

#### A.4 Failure cases around the commit point

| Failure | State afterwards | What the client does |
|---|---|---|
| Key generation fails | No change | Retry; nothing was communicated |
| Enrolment never happens | No entry | Authentication is refused for want of an entry; report distinguishably (VTI-CLT-016) |
| Reachability probe fails or times out | Bootstrap entry still authoritative | Report and retry when the transport is available (VTI-CLT-024, VTI-CLT-035) |
| Swap refused (authority would change) | Bootstrap entry still authoritative | Do not retry as a transport failure; the request was wrong (VTI-CLT-029, VTI-CLT-043) |
| Swap refused: the new identifier was revoked | Bootstrap entry still authoritative | The client offered an identifier it did not mint for this operation (VTI-CLT-036). Mint a new one and retry; do not ask for the record to be lifted (VTI-ACL-086) |
| Swap request lost, no reply | Unknown: the swap may have committed | Re-authenticate; if the replacement identifier has standing the swap committed, and the persisted key decides recoverability |
| Crash after commit, before persist | Entry moved; replacement key lost | Unrecoverable for this client. Re-enrol (VTI-CLT-054). This is the case VTI-CLT-033 exists to make as small as possible |

#### A.5 Test vectors — context paths

Valid (VTI-CTX-010 – VTI-CTX-013):

| Path | Note |
|---|---|
| `acme` | single segment |
| `acme/eng` | two segments |
| `acme/eng/team-a` | hyphen in a segment |
| `a.b_c/d-e` | full stop, low line, hyphen |
| `acme/..` | `..` is an ordinary segment name (VTI-CTX-014) |
| `s1/s2/s3/s4/s5/s6/s7/s8` | eight segments, the maximum |

Invalid:

| Path | Violates |
|---|---|
| *(empty)* | VTI-CTX-010 |
| `/acme` | leading separator, VTI-CTX-012 |
| `acme/` | trailing separator, VTI-CTX-012 |
| `acme//eng` | doubled separator, VTI-CTX-012 |
| `acme/ev il` | space in a segment, VTI-CTX-011 |
| `acme/eng/` + 65-byte segment | segment length, VTI-CTX-011 |
| `s1/s2/s3/s4/s5/s6/s7/s8/s9` | nine segments, VTI-CTX-013 |

#### A.6 Test vectors — ancestry

`is_ancestor_or_self(a, d)`, per VTI-CTX-016:

| a | d | Result | Note |
|---|---|---|---|
| `acme` | `acme` | true | self |
| `acme` | `acme/eng` | true | descendant |
| `acme` | `acme/eng/team-a` | true | deeper descendant |
| `acme/eng` | `acme` | false | ancestry is not symmetric |
| `acme` | `acme-evil` | **false** | shares a leading substring, not a leading segment |
| `acme` | `acme-evil/eng` | **false** | as above |
| `acme/eng` | `acme/engineering` | **false** | segment-wise, not prefix-wise |
| `ACME` | `acme/eng` | false | comparison is octet by octet (VTI-CTX-015) |

An implementation that returns true for any row marked **false** has the defect
VTI-CTX-016 exists to prevent.

#### A.7 Test vectors — act scope

Per VTI-ACL-020 and VTI-ACL-021, act scope is stated, not derived:

| `act` | `role` | Result | Note |
|---|---|---|---|
| `"all"` | administrative | acts in every context | a super-administrator |
| `"all"` | non-administrative | acts in every context, bounded by the role's ceiling | scope and role are independent (VTI-ACL-023) |
| `["acme/eng"]` | administrative | `acme/eng` and descendants | a context administrator |
| `["acme/eng"]` | non-administrative | `acme/eng` and descendants | |
| `["acme/eng", "beta"]` | any | both subtrees | |
| `"none"` | any | acts nowhere | valid, and the shape of a least-privilege approver |
| `[]` | any | **refused** | an empty list is not an act scope (VTI-ACL-021) |
| *(absent)* | any | **refused** | authority is stated, never defaulted (VTI-ACL-008, VTI-ACL-023) |

The last two rows are the ones a test suite is most likely to omit and most
needs. An implementation that accepts either — resolving it to any scope at all
— has reintroduced the inference this model removes.

### Appendix B: Access control entry

This appendix is informative, and illustrates the requirements in the Access
Control and Authority chapter.

A representative entry:

```json
{
  "subject": "did:key:z6MkexampleClientIdentifier",
  "role": "reader",
  "act": ["acme/eng/team-a/summariser"],
  "capabilities": ["vault-read", "sign-trust-task"],
  "keys": ["key-3f2a"],
  "approve": "none",
  "stepUp": { "require": "self" },
  "purposes": ["https://registry.trustoverip.org/dtg/purpose/task-execution/1"],
  "claimBy": "2026-09-11T09:14:00Z",
  "expiresAt": "2026-10-10T00:00:00Z",
  "label": "summariser agent, laptop",
  "createdAt": "2026-09-10T09:14:00Z",
  "createdBy": "did:webvh:{SCID}:example.com:acme-admin",
  "ext": {}
}
```

| Member | Meaning | Rule |
|---|---|---|
| `subject` | the party the entry authorizes | VTI-ACL-002; encrypted at rest with a keyed one-way digest for exact-match lookup (VTI-ACL-009) |
| `role` | the capability ceiling | VTI-ACL-010; an unrecognised role confers nothing (VTI-ACL-011) |
| `act` | where the subject may make a change: `"all"`, `"none"`, or a non-empty list | stated, never inferred (VTI-ACL-020, VTI-ACL-021, VTI-ACL-023) |
| `capabilities` | narrowing within the ceiling | VTI-ACL-030, VTI-ACL-031 |
| `keys` | which keys the subject may reach: `"all"`, `"none"`, or a non-empty list | VTI-ACL-006, VTI-ACL-007 |
| `approve` | where the subject may bless another's change | independent of `act` (VTI-ACL-040) |
| `stepUp` | a re-authentication or consent requirement carried on the entry | applied to every operation under the entry (VTI-APV-026) |
| `purposes` | what the subject may use content it reads for: `"any"` or a non-empty list | stated, never inferred (VTI-ACL-100, VTI-ACL-101); `any` excludes `modelTraining` (VTI-ACL-105) |
| `claimBy` | optional bootstrap claim deadline before first rotation | evaluated at every decision until first rotation clears it (VTI-ACL-002, VTI-ACL-004, VTI-CLT-014) |
| `expiresAt` | when the entry stops conferring | evaluated at every decision (VTI-ACL-004) |
| `delegator` | optional; makes the entry a delegation acting for the named subject's entry | lapses with the delegating entry's authority (VTI-ACL-071) |
| `redelegate` | optional; whether a delegation may be re-delegated | absent means not permitted (VTI-ACL-073) |
| `createdAt` / `createdBy` | provenance | VTI-ACL-002 |
| `ext` | ecosystem-defined content | confers no authority (VTI-ACL-005) |

Every authority-bearing member is a three-valued statement rather than a
collection whose emptiness carries meaning. `"act": []` is not a narrower grant
than `"act": ["acme"]`; it is a malformed entry, and so is an entry with no
`act` member at all. The same holds for `keys`, `approve` and `purposes`.

This shape is deliberately more verbose than the encoding it replaces, in which
authority was recovered by pairing a role with a possibly-empty list. The
verbosity is the point: a member that says `"none"` cannot be mistaken for a
member that says `"all"`, and neither can be produced by a serializer's default.

### Appendix C: Role and capability annex

This appendix is informative. **The contents are a proposal for working-group
ratification**; the normative requirements that reference it (VTI-ACL-010,
VTI-ACL-011, VTI-ACL-030 through VTI-ACL-034, VTI-ACL-111) are written so that
the annex can be settled without changing them.

#### C.1 Roles

| Role | Position |
|---|---|
| `administrator` | administers the contexts in scope, including the entries within them |
| `initiator` | initiates operations that change state within scope |
| `application` | a non-human consumer performing a defined function |
| `reader` | reads within scope; changes nothing |
| `monitor` | the least-privileged role; the safe default for an unspecified entry |

#### C.2 Capability registry

| Capability | Gates |
|---|---|
| `vault-read` | reading stored credentials and secrets |
| `vault-write` | receiving credentials and writing stored secrets |
| `credential-write` | changing the archival lifecycle of a stored credential |
| `sign` | the generic signing oracle |
| `sign-trust-task` | per-envelope task signing only |
| `sign-sshsig` | SSHSIG signatures (git commit and tag signing) only |
| `sign-attestation` | signing an attestation artefact as an identity the agent holds, with that identity's `attestation` keys, through the constrained attestation operation only (VTI-VTA-009; [TRUST-TASKS] `vta/dids/attest`) |
| `proxy-login` | minting a session credential on the principal's behalf |
| `fill-release` | releasing a stored value into an authorized flow |
| `key-mint` | creating new keys within scope |
| `key-export` | taking a key's private material out of the agent (VTI-VTA-003) |
| `policy-admin` | changing policy, including approval rules |
| `device-admin` | enrolling and managing devices |
| `memory-read` | reading agent memory |
| `memory-write` | writing or deleting agent memory |
| `room-present` | minting a scoped presentation for a data room (`rooms/keys/present`) |
| `room-open` | opening a sealed data-room record (`rooms/keys/open`) |
| `holder` *(additive)* | acting for the holder over their own identity across every context |
| `context-create` *(additive)* | creating child contexts beneath a context the entry acts in (VTI-CTX-020, VTI-CTX-026, VTI-CTX-027), and setting the primary DID of a context it so created (VTI-CTX-028, VTI-CTX-029) |
| `context-secrets-release` *(additive)* | releasing, through `vta/contexts/secrets` 2.0 only, the private keys of the DID recorded on the one context the entry's act scope names, derived under that context's own base and never a descendant's (VTI-CTX-030 – VTI-CTX-037) |
| `service-owner` *(additive)* | owning one context, the service root, and every context beneath it: creating contexts there, writing its sub-services' entries as delegations that reach only downward, and passing down the additive capabilities it holds; never `key-export` or the `administrator` role (VTI-CTX-039 – VTI-CTX-042) |
| `context-did-create` *(additive)* | giving a context within a service that has no primary DID a new `did:webvh` or `did:scid` identity that the node creates and remains key owner of (VTI-CTX-043) |
| `context-messaging-release` *(additive)* | releasing, through `vta/contexts/secrets` 2.0 only, the private `messaging` keys alone of the DID recorded on a context in the entry's reach (VTI-CTX-044, VTI-CTX-045) |
| `payment-instrument-read` *(additive)* | reading the payment instruments in scope: label, brand, last four digits, scope and state (VTI-PAY-020) |
| `payment-instrument-manage` *(additive)* | enrolling, suspending, resuming and deleting a payment instrument, from the owner's device only (VTI-PAY-010) |
| `payment-policy-manage` *(additive)* | a payment instrument's limits, scope and mandates; an agent holding it may only lower a limit (VTI-PAY-032) |
| `payment-pay` *(additive)* | asking the agent to pay, which it completes itself (VTI-PAY-021) |
| `payment-request` *(additive)* | receiving a payment credential, for a client that is not an agent (VTI-PAY-022) |
| `payment-history-read` *(additive)* | reading payment records and receipts in scope (VTI-PAY-091) |
| `payment-history-export` *(additive)* | exporting payment records (VTI-PAY-091) |

`holder` is marked additive because no role implies it: it reaches above the
context tree rather than within it, so deriving it from an administrative role
would hand it to every context administrator on upgrade. Granting it requires
unrestricted act authority (VTI-ACL-033).

`context-create` is marked additive for the opposite reason: it exists so that a
non-administrative entry — an automated provisioner — can branch the tree
without administering it, and a capability an entry's role does not imply can
reach that entry only additively. It confers no root creation (VTI-CTX-020
still requires unrestricted act authority for that) and no reach the entry does
not already have. Its holder may set the primary DID of a context it created
while that context has none, and only to a `did:key` of a signing key the
context itself holds; changing or clearing an established primary DID, or
setting one on a context it did not create, remains an administrator's act. An administrator
creating a child context does not need it.

`context-secrets-release` is additive for the same reason as `context-create`,
and the two are separate so that neither implies the other: creating a context
confers nothing (VTI-CTX-027), and taking a context's keys is an export that
VTI-VTA-003 requires a distinct capability for. It is granted by name, under
unrestricted act authority, with second-party consent recommended
(VTI-CTX-032). It is held only on an entry whose act scope names exactly one
context, reaches that context alone, follows a rotation of its entry, passes by
no replacement entry and never revives for a later entry of the same subject; a change
to that entry's act scope, expiry, `stepUp` or key narrowing either drops it or
is held to the grant's authority (VTI-CTX-031). It serves only a context whose
DID is a durable identity whose keys the node changes, so an administrator sets
a `did:webvh` or `did:scid` identity on the context first: a context a
provisioner named itself with a `did:key` (VTI-CTX-028) is never releasable
under it. It releases only material derived strictly under that context's own
derivation base, as VTI-CTX-037 attributes paths, matched against the node's
key-role record and within the entry's key narrowing; never a key named by a
path outside that base, an `attestation` or `update` key, the DID's update
authority, a non-exportable, imported or generated key, a revoked or retired
key, a chain code, or a key that authenticates as the subject of an access
control entry (VTI-CTX-033). Keys the task leaves out — revoked, retired, retiring past their
hold, and staged or retiring ones for any requester whose entry is not a holder
of record — are left out here too; any other failure refuses the whole request,
with the task's own refusals to an entitled entry and the same
`permissionDenied` for every condition the capability adds, a binding that is
not end to end refused before the context is looked up (VTI-CTX-034). Delivery
is the 2.0 version 3 seal to the request's `sealingKey`, on an end-to-end
binding the task alone does not require, and adds the entry as a holder of
record, removed again with the entry (VTI-CTX-035, VTI-CTX-032). No DID the node
presents as itself is ever released under it.
Every release and refusal is audited as an export (VTI-CTX-036). An entry that
also holds `key-export` for the context is answered under `key-export` alone
(VTI-CTX-030); an administrator holding it does not need this capability.

`service-owner`, `context-did-create` and `context-messaging-release` serve a
service: one operator's software that works in a subtree of its own. An
administrator grants `service-owner` once, on an entry whose act scope names
one context, the service root; the entry may not be an `administrator` or hold
`key-export` (VTI-CTX-039). Within the service, authority grows downward only:
each entry reaches the context its act scope names and everything beneath it,
never a sibling or an ancestor, and that holds for its additive capabilities
too, as an exception to the one-context rule of `context-secrets-release`
(VTI-CTX-040). The service owner creates contexts beneath its root and writes
its sub-services' entries as delegations, each scoped to a strict descendant of
its writer's context, never wider than its writer and falling with it; a
delegation may carry down an additive capability its writer holds without
unrestricted act authority (VTI-CTX-041, VTI-CTX-042). `context-did-create`
lets an entry within a service give a context a new durable identity only where
its grant or delegation carries it (VTI-CTX-043). `context-messaging-release`
releases key-agreement keys only, never a key that signs, and answers a DID
with none with an empty array (VTI-CTX-044). Each release records a holder of
record per DID, and the grant to a service owner states that its reach covers
contexts not yet created (VTI-CTX-045).

`sign-attestation` is implied by the `administrator` role, for the identities
within the entry's act scope: an administrator whose act scope reaches the
context a VTC's or VTN's identity belongs to holds it for that identity without
a separate grant, and for the agent's own identity it is implied only by
unrestricted act authority. Issuing a node's credentials is part of
administering the node, and an administrator who could not cause it would have
to grant the capability to itself or to a delegate to do so.

Three role ceilings contain `sign-attestation` (VTI-ACL-030):
`administrator`'s, which implies it as above, and `initiator`'s and
`application`'s, each of which contains it only by an explicit grant qualified
by the DID of one identity (VTI-ACL-035, VTI-ACL-111) and covering that identity
alone, so that a VTC's or VTN's service process can be granted its own seal on
whichever of the two roles its other work needs. Neither role implies it, and an
entry holding the whole of either ceiling holds it for no identity. It is outside
the `reader` and `monitor` ceilings, so a grant of it to a `reader` or `monitor`
entry, or an unqualified grant to an `initiator` or `application` entry, is
refused when written (VTI-ACL-031). An `administrator` entry carries no
qualified grant: one is refused when written to it, and a promotion of an entry
holding one to `administrator` is refused (VTI-ACL-111), because for the
identities in its scope the grant is redundant and for the agent's own identity
the route is unrestricted act authority. A grant is written only by a party that
itself holds `sign-attestation` for the identity, and lapses when that writer,
the entry that wrote it, followed through its rotation (VTI-CLT-025), no longer
does; once that entry is removed the grant never revives,
even if its subject is enrolled again (VTI-ACL-112, VTI-ACL-071). For the agent's
own identity, an explicit grant confers `sign-attestation` only when it is
qualified by that DID (VTI-ACL-035) and written by an entry with unrestricted
act authority; an unqualified grant never covers the agent's own identity. The
writer's unrestricted act authority is checked when the grant is written and
again at each use, so a grant whose writer has since lost it is no longer
honoured. A qualified grant does not make its identity reachable: the grantee's
act scope must still reach the context that identity belongs to. One
consequence: once the agent's own identity has an `attestation` key (level 2 or
3), provisioning an integration, whose authorization credential is an
attestation artefact of that identity, requires `sign-attestation` for the
agent's own DID, so a context administrator, an ephemeral bootstrap identifier
enrolled as one included, cannot provision; at level 1 provisioning is
authorized as before.
Without that rule a context administrator who cannot use the agent's seal could
hand it to an `initiator` or `application` entry of its own making: holding the
capability by role within its scope, its grant would read as no wider than its
own (VTI-ACL-037).

`initiator` admits the grant because a node's service process often needs both:
its seal, and powers only `initiator` carries, such as minting the keys of the
rooms it owns and writing their credentials and secrets to the vault. It has one
entry at its agent, so a ceiling admitting the grant on `application` alone left
it to choose, or to be given the `administrator` role, which implies the
capability for every identity in its scope and `key-export` besides. Admitting it
on `initiator` widens nothing a grant confers: the grant covers one named
identity, its writer must hold the capability for that identity, and the
operation it gates parses, signs and records the same artefacts whichever role
the caller holds. Widening `application`'s ceiling with the room powers instead
would hand them to every application entry, the narrow non-human consumers that
role exists for. Admitting them on `application` only as qualified grants fits
no better: the keys of a community's rooms are minted one per room, as rooms are
created, so no qualifier written beforehand names them, and an unqualified
grant is the widening just rejected. Admitting the grant on `reader` or `monitor` would let a role
that changes nothing issue a node's decisions. Changing an entry's role between
`initiator` and `application` keeps its qualified grants; changing it to
`reader`, `monitor` or `administrator` is refused where the entry keeps one, as
any write leaving a capability outside the new ceiling is (VTI-ACL-031); a write
that changes the role and removes the grants together is not. The party
making any such write must itself hold `sign-attestation` for each identity the
entry's grants name (VTI-ACL-112).

Using the seal is not changing it:
adding, rotating or retiring an `attestation` key stays the higher authority
the key-role operations require ([TRUST-TASKS] `vta/dids/_shared` conventions,
*Authorization*). Its usual explicit holder is a node's own service process,
which obtains its credentials and status lists through it rather than holding
the keys (VTI-KEY-111); what a compromise of that process then yields is a
caller of the operation, bounded by its parsing and recorded (VTI-VTA-006),
never the key. It is satisfied by no other signing capability and satisfies
none (VTI-VTA-007), and the operation it gates is the only path by which an
`attestation` key signs, including for the agent's own identity (VTI-VTA-009).

The separations in this table are deliberate and each has a reason worth
keeping: `sign-trust-task` exists so that an agent can sign an envelope without
holding the generic oracle; `sign-sshsig` exists so that a commit signer can sign
without either holding the generic oracle or exporting the key, the agent building
the SSHSIG signed data itself so the signature verifies as nothing else; `sign-attestation`
exists so that a node can obtain an attestation artefact without holding the generic oracle
or the key, the agent parsing the artefact and choosing every key that signs it, so the
signature verifies as nothing but that identity's artefact; `credential-write` exists so that a consumer can
receive credentials without being able to destroy them; `memory-read` and
`memory-write` are split so that a read-only consumer of a context cannot
rewrite what it reads; `key-export` is distinct from `sign` because VTI-VTA-003
requires it — a caller that may ask for an operation loses that ability when its
entry changes, while one that has taken the key keeps it — and so no role but
`administrator` implies it; `room-present` and `room-open` are distinct from
`sign`, and from each other, so that an agent can obtain a scoped,
audience-bound room presentation without holding the generic oracle, and can
index a room without being able to read it.

A grant of `sign` is not a grant of `sign-sshsig`, and neither includes the
other. An agent signs what is asked of it under `sign` behind a fixed frame, so
that grant cannot yield an SSHSIG signature, and accepting it for one would
silently widen every existing `sign` grant into the capability the frame exists
to withhold. An agent SHOULD NOT accept `sign` where `sign-sshsig` gates an
operation, and SHOULD require `sign-sshsig`. An agent that accepts `sign` there
today MAY keep doing so for a transition period, while the entries concerned are
granted `sign-sshsig` ([TRUST-TASKS] `keys/sign-sshsig`, *Authorization*).

#### C.3 Community capabilities and roles

A community expresses its administration in the same model (VTI-VTC-020). The
registry below is proposed for the community node; a capability marked
*conferring* is authority-conferring in the sense of VTI-APV-018. Capabilities
marked *qualified* take a resource qualifier (VTI-ACL-035).

| Capability | Gates | Conferring | Qualified |
|---|---|---|---|
| `vtc.roles.assign` | granting, changing and removing roles and capabilities on other entries | yes | yes |
| `vtc.approvals.admin` | the community's approval rules | yes | — |
| `vtc.policy.admin` | uploading and activating community policy | yes, for policy purposes that decide authority | by purpose |
| `vtc.config.admin` | community configuration, including consent thresholds | yes | — |
| `vtc.backup.export` | exporting the community's state | — | — |
| `vtc.backup.restore` | restoring the community's state | yes | — |
| `vtc.audit.read` | reading and verifying the audit trail | — | — |
| `vtc.did.admin` | the community's own identifier | yes | — |
| `vtc.members.manage` | suspending, removing and erasing members | — | — |
| `vtc.join.decide` | admission decisions held for review | — | by criterion |
| `vtc.invitations.manage` | issuing and revoking invitations | — | — |
| `vtc.credentials.issue`, `vtc.credentials.revoke` | issuing and revoking community credentials | — | — |
| `vtc.vetting.manage` | granting and revoking vetters | — | by criterion |
| `vtc.surface.admin` | the community's public profile, website, schemas and admission criteria | — | — |
| `vtc.registry.admin` | trust registry publication and recognition | — | — |
| `vtc.sessions.revoke` | ending other subjects' sessions and console keys | — | — |
| `vtc.rooms.admin` | hosting the community's data rooms: storage configs and their credentials, which config each room stores to, room limits and usage | — | — |
| `vtc.rooms.manage` | the data rooms the community itself owns: creating them, offering admission, and admitting and removing their members | — | — |
| `vtc.directory.admin` | the member directory: its fields and their ceilings, administrator-asserted values, the defaults new cards take, and exporting it | — | — |
| `vtc.directory.notes` | reading and writing administrators' notes about members (VTI-DIR-030 – 033) | — | — |
| `vtc.groups.manage` | community groups: creating, changing and deleting them, their membership, and their bindings to rooms and capabilities | — | by group (`group:<id>`) |
| `vtc.elections.manage` | the community's elections: creating, closing early, cancelling and certifying them (VTI-VOT-080) | — | — |
| `vtc.boards.manage` | the community's boards: creating and running them, deciding their ideas, hiding notes on them, closing them (which ends their elections), appointing their facilitators and, unqualified, deleting them (VTI-BRD-002, VTI-BRD-006, VTI-BRD-007, VTI-BRD-013, VTI-BRD-090) | — | by board (`board:<id>`) |
| `vtc.badges.admin` | the community's badges: defining, changing, retiring and promoting them, seeing every giving of a kudos badge, and issuing and withdrawing claim codes for any community badge (VTI-BDG-003, VTI-BDG-025, VTI-BDG-042, VTI-BDG-044) | — | — |
| `vtc.events.manage` | the community's calendars and events: creating and changing calendars, creating, changing, publishing, cancelling and deleting events, deciding and removing registrations, appointing hosts and, unqualified, receiving reports of events (VTI-EVT-013, VTI-EVT-070, VTI-EVT-073, VTI-EVT-081) | — | by group (`group:<id>`) or by event (`event:<id>`) |
| `vtc.events.checkin` | an event's door: obtaining door challenges, recording check-ins and reading the names the event's hosts see (VTI-EVT-160 – 163) | — | by event (`event:<id>`) |
| `vtc.events.chair` | a meeting's chair: its agenda, opening its motions and approving its minutes (VTI-EVT-256, VTI-EVT-257, VTI-EVT-262, VTI-EVT-265) | — | by event (`event:<id>`) |
| `vtc.payments.manage` | the community's payment cards: enrolling them, their limits, opening and closing them to groups, freezing, deciding payments outside a group's mandate, and seeing every payment and whom it was for (VTI-PAY-111, VTI-PAY-114) | — | by card (`card:<id>`) |
| `vtc.events.secretary` | a meeting's secretary: its agenda, recording its minutes and its action items (VTI-EVT-256, VTI-EVT-257, VTI-EVT-265, VTI-EVT-266) | — | by event (`event:<id>`) |
| `vtc.resources.manage` | the community's bookable resources: creating, changing and retiring them, deciding bookings that need approval, cancelling any booking of them, and reading who booked them and for which event (VTI-RES-002, VTI-RES-022, VTI-RES-024, VTI-RES-050) | — | by resource (`resource:<id>`) |
| `vtc.notifications.read` | listing and reading the notifications addressed to the community (VTI-NTF-070) | — | — |
| `vtc.notifications.relay` | deciding that the community relays a notification it received to its members (VTI-NTF-071) | — | by group (`group:<id>`) |
| `git.ns.admin` | a repository namespace | yes, within the namespace | by namespace |
| `git.repo.manage` | creating, adopting, archiving and transferring repositories | — | by namespace or repository |
| `git.commit.sign` | the commit right a namespace's checks accept | — | by namespace or repository |

| Role | Ceiling |
|---|---|
| `community-admin` | every `vtc.*` capability and `git.ns.admin` |
| `moderator` | `vtc.members.manage`, `vtc.join.decide`, `vtc.invitations.manage` |
| `vetting-lead` | `vtc.vetting.manage`; approves the same |
| `repo-manager` | `git.repo.manage` and `git.ns.admin`, qualified; approves the same |
| `credential-officer` | `vtc.credentials.issue`, `vtc.credentials.revoke` |
| `auditor` | `vtc.audit.read` |
| `approver` | no act authority; approve authority as granted (VTI-ACL-041) |

`vtc.rooms.admin` is the host's authority over rooms, never a room's own: what
a member may do inside a room is decided by the credentials that room issued, and
this capability confers none of it. It is not conferring, but the storage changes
it gates — creating, changing and retiring a storage config, setting a stored
credential, and reassigning or migrating a room — are parked for other
administrators' consent by their own task definitions, because they decide where
members' files are kept and what reaches them.

`vtc.rooms.manage` is the community's authority as a room's **owner**, where
`vtc.rooms.admin` is its authority as a room's **host**; a community may let
someone run its board room without letting them reassign every room's storage,
and the reverse. The community exercises ownership through its own agent, which
holds the room's keys and its place in the room's group; the capability decides
only who may ask the community to. It is not conferring: it grants no community
authority, and the room authority it has the agent issue never includes `admin`
on the room, which stays the community's own. It confers nothing inside a room
on its holder: reading a room takes an admission, made and audited like any
other. Like `vtc.rooms.admin`, it is within `community-admin`'s ceiling, which
holds every `vtc.*` capability, and a community may place either in a narrower
role's.

`vtc.directory.admin`, `vtc.directory.notes` and `vtc.groups.manage` serve the
Community Directory and Groups chapter. `vtc.directory.notes` is apart from
`vtc.directory.admin` so that a community can let a moderator keep notes about
members without letting them change what the directory discloses, and the
reverse. None of the three is conferring. `vtc.groups.manage` decides who may
change a group, not what changing it costs: binding an authority-conferring
capability to a group, and adding a member to a group that carries one, are
grants in their own right and take the consent VTI-APV-018 recommends however
the requester came to manage the group (VTI-DIR-104); a binding to a room also
takes `vtc.rooms.manage` over the room (VTI-DIR-090). Qualified by a group, it
lets a member run that group alone, and its grant is a delegation bounded by the
granter's own (VTI-DIR-071). All three are within `community-admin`'s ceiling.

`vtc.elections.manage` serves the Community Voting chapter. It is not
conferring: a result decides what its manifest says and grants nothing by itself
(VTI-VOT-080), and creating a binding election takes the consent VTI-VOT-081
recommends however the requester came to hold the capability. It confers no
access to ballots, which the community never holds (VTI-VOT-001). It is within
`community-admin`'s ceiling.

`vtc.boards.manage` serves the Community Boards chapter. It is not
conferring: selecting an idea grants nothing (VTI-BRD-042). Unqualified it lets
its holder create boards, together with `vtc.elections.manage`, which a board's
election template needs because accepting an idea opens an election from it
(VTI-BRD-002). Qualified by a board, it lets a member facilitate that board
alone: accept, decline and merge its ideas, hide its notes and select among its
ideas and appoint other members its facilitators, opening elections only from
the template a holder of `vtc.elections.manage` fixed, which is never binding
(VTI-BRD-030). A member with no administrative role holds it this way by
appointment (VTI-BRD-090). It confers
no authority to close, cancel or certify those elections (VTI-BRD-032). It is
within `community-admin`'s ceiling.

`vtc.badges.admin` serves the Community Badges chapter. It is not conferring:
a badge grants nothing (VTI-BDG-002). It defines what badges the community
offers; giving a community badge out and deciding who asks for it belong to the
badge group's managers, that is to `vtc.groups.manage` qualified by the badge
group (VTI-BDG-011), so a member with no administrative role owns a badge by
appointment. It is within `community-admin`'s ceiling.

`vtc.events.manage` serves the Community Events chapter. It is not conferring:
an event grants nothing (VTI-EVT-002). Unqualified it runs the community's own
calendar and every event; qualified by a group it runs that group's calendar,
which the group's managers also run through `vtc.groups.manage` (VTI-EVT-013);
qualified by an event it is a host's appointment to that one event, which sits
beside any role the entry holds so that a member with no administrative role
hosts an event by appointment (VTI-EVT-070). It is within `community-admin`'s
ceiling.

`vtc.events.checkin` is the door's capability, apart from `vtc.events.manage` so
that a host can let someone check people in without letting them change the
event or decide registrations (VTI-EVT-160). It is not conferring, is held by
appointment to one event, and is within `community-admin`'s ceiling.

`vtc.events.chair` and `vtc.events.secretary` are a meeting's two roles
(VTI-EVT-257), each held only by appointment to one meeting, qualified by it,
and granted by one of its hosts, so that the grant's appointer is reviewed as a
host's is (VTI-EVT-074). They are apart from `vtc.events.manage` so that a host
can let a member chair or take the minutes without letting them change the
event or decide registrations. A community MUST read a meeting's chair and
secretary from these appointments alone, never from a role's ceiling: they are
within `community-admin`'s ceiling, but an administrator chairs no meeting they
were not appointed to. Neither is conferring: nothing a meeting records confers
authority (VTI-EVT-002).

`vtc.resources.manage` serves the Community Resources chapter. It is not
conferring: a booking grants nothing, and a resource is a thing the community
owns, not authority. Unqualified it lets its holder create resources and run
every one; qualified by a resource it lets a member run that resource alone —
decide its bookings, cancel them and see who booked it — so that a community can
put its van in one member's hands without the hall. It gives its holder no
reading of an event a booking is for beyond what the events chapter allows them
(VTI-RES-052). It is within `community-admin`'s ceiling.

`vtc.notifications.read` and `vtc.notifications.relay` serve the Notifications
chapter. They are apart so that a community can let an administrator see what
the community has been told without letting them pass it on: what a community
has been told says what it belongs to, and a relay tells members so
(VTI-NTF-046). Qualified by a group, `vtc.notifications.relay` permits a relay
decision only to that group's members, so that a group's manager can pass a
notification to their own group and no further. Neither is conferring: a
relay grants its recipients nothing (VTI-NTF-004). Both are within
`community-admin`'s ceiling.

A community MAY define further roles, each a ceiling drawn from this registry;
defining one is itself subject to VTI-APV-018.

### Appendix D: Context path grammar

This appendix is normative. It states the grammar referenced by VTI-CTX-010
through VTI-CTX-013.

```abnf
context-path  = segment *7( "/" segment )
segment       = 1*64( segment-char )
segment-char  = ALPHA / DIGIT / "." / "_" / "-"
```

`ALPHA` and `DIGIT` are as defined in [IETF RFC 5234]. The repetition limits
carry two of the constraints directly: a path holds between one and eight
segments, and a segment holds between one and sixty-four characters. Because
`/` cannot appear inside a segment, the grammar admits no leading, trailing or
doubled separator, and no empty segment.

**Ancestry.** Let `segments(x)` be the ordered sequence of segments of a valid
context path `x`. A path `a` is an *ancestor-or-self* of a path `d` exactly
when `segments(a)` is a prefix of `segments(d)`, where segments are compared
octet by octet (VTI-CTX-015).

Note that ancestry is defined over the segment sequences and not over the
strings: `acme` is an ancestor-or-self of `acme/eng` and of `acme`, and is not
an ancestor of `acme-evil`, which shares a leading substring but not a leading
segment. See VTI-CTX-016.

### Appendix E: Composition proposition catalogue

This appendix is the record required by VTI-CMP-120. Section E.1 is
normative: it fixes the form of that record and the classification vocabulary,
which VTI-CMP-002 and VTI-CMP-120 rely on. The remainder of the appendix is
informative — it is the record itself, and its content changes as evidence is
produced without changing any requirement.

#### E.1 Record form

This section is normative.

Each requirement in the Composition Requirements chapter is recorded in this
appendix. A record consists of:

- the requirement identifier or identifiers it covers;
- an ownership classification, which is exactly one of the values in the table
  below;
- the evidence supporting the requirement;
- the legitimate counter-cases considered — behaviour that resembles the
  failure the requirement prevents but is not one;
- a pointer to each executable pressure test, or a statement that none is
  published; and
- the current disposition.

Several requirements supported by the same evidence may share one record, as
the evidence families in E.2 do.

| Classification | Meaning |
|---|---|
| `COMPONENT-OWNED` | The requirement belongs to a component specification, and appears here only as a cross-reference. |
| `COMPOSITION-OWNED` | No component can establish it; this specification owns it. |
| `JOINTLY-OWNED` | A component owns the underlying semantics, and this specification owns their survival across composition. |
| `ASSURANCE-ONLY` | Not a normative requirement on an implementation; a property an assessment programme examines. |
| `UNRESOLVED` | Supported by evidence, not yet resolved to an owner. Published with that status visible. |

`JOINTLY-OWNED` carries most of the difficulty. A component specification may
properly own the semantics of authority, delegation, lifecycle state, privacy,
provenance or evidence, while the question of whether those semantics survive a
multi-component interaction belongs here. Recording a requirement as jointly
owned is not a step toward moving it into this specification.

#### E.2 Evidence families

This section is informative.

Each family is a record in the form of E.1. It carries a set of related
propositions through the same path: threat proposition, falsifiable invariant,
executable pressure test, legitimate counter-case, disposition. Families are
added as the evidence is produced.

**Family 1 — false independence.** Seven threat classes sharing one unsafe
inference, each with an executable test and a legitimate counter-case. Supports
VTI-CMP-070 through VTI-CMP-074.

| Threat class | Preserved judgment |
|---|---|
| Sybil | multiplicity is not independence |
| False diversity | nominal diversity is not governance independence |
| Trust laundering | provenance depth is not assurance depth |
| Sock puppet | persona multiplicity is not social independence |
| Quorum capture | threshold arithmetic is not independent or legitimate approval |
| Collusion | distinct actors are not necessarily independent actors |
| Selective evidence | valid evidence is not necessarily complete evidence |

Corpus-level result: apparent multiplicity, depth, threshold satisfaction, actor
distinctness or artefact validity is not evidence independence or evidence
completeness. The corpus equally preserves the opposite boundary — legitimate
plurality, pseudonymity, shared infrastructure, transformation, coalitions,
independent agreement, selective disclosure and privacy-preserving minimisation
are not failures merely for resembling an adversarial pattern (VTI-CMP-074).

Current disposition: `UNRESOLVED`, with strong `COMPOSITION-OWNED` evidence.
Source material is cited in the Informative References.

**Family 2 — validity is not completion.** One unsafe inference: that a
credential citing a Trust Task exchange, having verified, shows the exchange
completed. Supports VTI-CMP-022, VTI-CMP-023 and VTI-CMP-064.

| Proposition | Pressure test | Legitimate counter-case |
|---|---|---|
| A credential verifies in full for an exchange that never completed | A statement credential passing signature, status, predicate and every profile constraint, citing a session with no terminal document | A credential that cites an exchange only to identify it, not as evidence it completed, is not a failure |
| Outcome evidence of the wrong kind reads as completion | A cancelled session's control response, a response signed by the holder itself, an error response, and a counterfeit initiating document reusing the cited `id`, each checked against the pairing rule | An exchange closed by the response to a task conducted on its thread under another specification is complete when that response is the declared outcome evidence |
| Completion evidence is private because the credential's proof is | Outcome evidence carried beside a selectively disclosed credential, measured for the identifiers it discloses | A relying decision that does not depend on completion needs no outcome evidence, and carries none |

Ownership: `JOINTLY-OWNED` — [DTG-CRED] owns credential validity and
[TRUST-TASKS] owns the outcome-evidence checks; whether a relying party keeps
the two apart holds only across their composition. Executable pressure test for
the second proposition: [KEYRING-REF-07G], which runs four pairing rules
against seven exchanges built from real Trust Task documents and proofs. The
first and third propositions have no published pressure test yet.

Current disposition: `UNRESOLVED`, with `JOINTLY-OWNED` evidence.

#### E.3 Assessment submissions

This section is informative.

Submissions received under the assessment interface defined in the Conformance
chapter are recorded here, each citing a requirement identifier, a disposition
of `supported`, `refuted` or `indeterminate`, the method and artefacts, and the
assessor and date. Where two submissions disagree, both are recorded.

None have been received at the time of publication. An empty section here means
no programme has submitted evidence, and not that evidence was sought and none
found.

### Appendix F: Divergence register

This appendix is informative. It records known differences between this
specification and implementations, per VTI-CNF-015.

An entry states what the specification requires, what an implementation is
reported to do instead, and the resolution. **An entry is a statement about an
implementation, never a qualification of a requirement** (VTI-CNF-014): an
implementation listed here does not conform to the requirement listed beside
it. Entries are contributed by implementers and by the working group, and are
removed when the divergence is closed.

The register is deliberately part of the specification rather than a separate
document. A divergence that is written down is one an evaluator can ask about
and a maintainer can plan against; a divergence that is only known is one that
gets rediscovered by whoever is composing the system next.

Each entry states how it was established. An entry marked *reported* rests on a
maintainer's account; one marked *observed* rests on an inspection of a running
implementation's source at a stated point in time. An entry marked *open*
records a requirement whose status has not been established, which is a
different thing from a requirement that is met.

#### F.1 Authority encoding

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-ACL-020, VTI-ACL-021, VTI-ACL-023 | Act scope stated explicitly as `all`, `none`, or a non-empty list, independent of role | Act scope recovered from the pair (role, context list), where an empty list means *unrestricted* for an administrative role and *nowhere* for every other | Add the explicit member to the stored and transmitted forms; refuse an empty list on write; retain the derivation only for reading entries written before the migration |
| VTI-ACL-006, VTI-ACL-007, VTI-ACL-008 | Key narrowing stated explicitly as `all`, `none`, or a non-empty list | Absent and present-but-empty distinguished by serializer discipline, with absent meaning every reachable key | Add the explicit member; treat absent as malformed once written entries have been migrated |
| VTI-ACL-061 | A context-filtered listing without a direction is refused | An absent direction is treated as `acting-in` | Require the direction; a transition may warn before refusing, but MUST NOT ship as the long-term behaviour |
| VTI-ACL-060 | Every context-filtered listing can express both directions | At least one canonical listing operation defines no direction member, and its payload is closed, so the subtree question cannot be asked through it at all | A change to the operation definition; until then a subtree sweep cannot be performed through that operation and MUST NOT be reported as complete |
| VTI-ACL-066 | A pagination cursor binds the direction it was minted under | At least one paginated listing does not bind direction, so a resumed listing can change question mid-sweep | Include the direction in the cursor binding and refuse a mismatched resume |
| VTI-APV-006 *(observed, 2026-12-23)* | A party satisfying a consent requirement holds approve authority covering every context the operation reaches, and approve scope `all` where the operation reaches every context or none, or creates or widens unrestricted act scope | At the agent, an approver is checked against the operation's whole reach when the request is raised, at each decision and when the grant is consumed, and approve scope `all` is required for node-wide operations and widenings; but for a specific context, administrative standing over that context is accepted in place of approve scope, so a context administrator with no approve scope can satisfy a consent rule there. Enforcing approve scope alone would refuse every deployment that names administrators as approvers | Give each administrator who approves an explicit approve scope, warn when an approver qualifies only by administrative standing, then refuse that case once deployments have migrated |
| VTI-APV-026 *(observed, 2026-12-23)* | An entry's step-up requirement is applied to every operation under the entry; a requirement naming another party is met by that party's consent | The agent applies a `self` requirement on every path, but refuses every operation under an entry whose requirement names another party (`delegated`, `delegated-any`), because meeting it by raising the subject's session would breach VTI-APV-005; it refuses such a requirement on write | Implement the delegated modes as consent bound to each operation's digest (VTI-APV-004), or retire them from the entry's schema |
| VTI-ACL-083 – VTI-ACL-089 *(observed, 2026-12-12)* | A revocation writes a durable record; a write that would give the revoked subject an entry reaching the revoked scope is refused; the record is removed only by a separate, audited lift | Revoking an entry deletes it and keeps no record, at both the agent and the community implementations. A revoked identifier can be enrolled again by a grant, a rotation, or as the successor of a hand-off, and at the agent this has happened: a client reused a revoked key as a hand-off's successor | Implement the record and the refusal at the agent first, where the failure was observed, then at the community. Until then an operator re-checks the subject of every hand-off and rotation against the revocations it has made |

#### F.2 Operations and versioning

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-OPS-021 | Document addressing and proof on every transport | Addressing and signing applied on the transports without sender authentication, and omitted on those with it | Apply uniformly; the transport's own authentication is not a substitute |
| VTI-OPS-041, VTI-OPS-042 | A breaking change increments the major version, at every version number, including changes to permitted values | Catalogues published below 1.0 relying on the `0.x` exemption; changes to enumerated values shipped as minor increments | Drop the exemption; re-publish affected families at a major increment |
| VTI-OPS-043 – VTI-OPS-045 | Served versions published, a common version selected, and an unsupported version refused explicitly | Discovery exists; run-time selection does not. An unsupported version surfaces as a timeout on asynchronous transports | Implement selection, and refuse explicitly naming the versions served |
| VTI-CLT-026 | The rotation request carries proof of control of the replacement identifier | The proof is optional in the operation definition and required by deployment policy | Make it required in the definition; a security property that depends on configuration is not a property |
| VTI-OPS-027 *(observed, corrected)* | The record of accepted document identifiers is shared across every binding a node exposes | A replay guard claims each document identifier with its digest, on the dispatch path every binding shares, bounded by an acceptance window tied to the record's retention — so the requirement holds **within a process**. The guard is in memory, so a horizontally scaled deployment holds one record per replica and can accept the same document once per replica | Share the record across replicas. Note that the acceptance window and the retention are one bound: widening either alone reopens the gap |
| VTI-OPS-046, VTI-OPS-047 *(open)* | Discovery responses are authenticated, and each operation has a version floor a peer cannot argue a node below | Not established | Determine whether discovery is authenticated on each binding, and whether a floor exists |
| VTI-OPS-024, VTI-OPS-028 *(observed)* | A document stating an expiry is acceptable until that expiry, up to thirty days after its time of issue; the maximum age applies only to a document stating none | Both node types refuse every document more than their maximum age of ten minutes, plus sixty seconds of skew, past its time of issue, whatever expiry it states, so an expiry can only shorten acceptance. The framework library both build on applies the maximum age whether or not an expiry is stated. The community node also caps its record of accepted identifiers at that bound, so that a producer cannot choose how long it is remembered | Close the window at the acceptance end of VTI-OPS-024: the stated expiry, clamped to the horizon of VTI-OPS-028, and the maximum age only where none is stated. Keep the record of accepted identifiers (VTI-OPS-029) and of keyed operations (VTI-OPS-066) to the same end. The change starts in the framework library's freshness check, and needs the next entry first |
| VTI-OPS-029 *(observed)* | The record of accepted document identifiers is kept to each document's acceptance end and survives a restart | The agent keeps its record in memory, bounded by capacity, so a restart forgets every identifier and a document accepted shortly before it is acceptable again for the rest of its window. Keyed operations are protected across a restart by the agent's idempotency record, which is persistent; operations without a key are not. The community node's record is persistent | Persist the agent's record in its store, on the dispatch path every binding shares. While windows close ten minutes after issue, the exposure is a restart inside those minutes; once the previous entry is closed, windows of up to thirty days make a restart inside one routine |
| VTI-OPS-030 *(observed, 2026-12-22, corrected)* | A response conforms to the definition of the task it answers, a refusal's details included, carrying only what its code's declared details schema admits; where a condition has no defined code, the discriminator goes in the details (VTI-OPS-033) | The sign-in service the community node uses answers `auth/oob/redeem/0.2`, the version it serves to browsers, with the refusal `auth/oob/redeem:declined` carrying `details.reason` (`notAdministrator`) beside `details.state`. It sends this when it declines an identity that is not an administrator of the console the browser asked to open. The code is a defined one, so VTI-OPS-033 does not license the member: the code's declared details schema, in every version that declares it (0.2 to 0.4), admits only `state`, under `additionalProperties: false` ([TRUST-TASKS]). The administrator check runs only after the person has approved, at an approving `auth/oob/respond` and again at redemption; the proof step checks membership alone, so a wallet's proof no longer reveals to whoever started the request that the member is not an administrator (VTI-OPS-035, closed by OpenVTC/verifiable-trust-infrastructure#3477). The community's administrative console reads that member to tell the person why their approval did not open the console. This entry was first recorded against VTI-OPS-030 and VTI-OPS-035, with the administrator check at the proof step and the value `notAnAdmin`; it is corrected to the behaviour that remains | `auth/oob/redeem/0.7` ([TRUST-TASKS], trustoverip/dtgwg-trust-tasks-tf#1656) gives a declined `login` an optional `reason`, `notAdministrator`, for a decline made only after the person approved. The implementation then pins redeem 0.7 and moves browsers from redeem 0.2 to it, which also changes the waiting answer (a next step, not a refusal) and the decline (a response, not a refusal), sending `reason` only under 0.7 and no longer under 0.2 |

#### F.3 Transports, sessions and resolution

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-TRN-052, VTI-TRN-053 | Reachability is re-falsifiable; health reports current ability to send | Reachability latched at start-up in some components; health reporting last-known state | Re-evaluate on use and on failure |
| VTI-TRN-060 – VTI-TRN-063 *(observed)* | Receipts requested per message by a binding delivery id, sent by the receiver only on request, to the authenticated sender, after durable hold and deduplication, and settled only from the addressed party, as the `messaging/receipt` Trust Task | Both node types and the agent's client session construct their messaging service without receipts, so they never send one; the delivery layer they build on now has a packer that sends receipts, but it sends one to any transport-authenticated sender that asks, with no test of standing or relationship and no charge to the VTI-TRN-029 bound (VTI-TRN-061); the push engine stamps no delivery id and no thread identifier its outbox key could be matched on; and receipts over TSP cannot be correlated, because TSP inbound carries no thread identifier. Consuming receipts in the earlier form is always on, and settles only from the entry's recipient, so VTI-TRN-062's sender check holds for that form | In the delivery layer, gate the packer on the sender's standing or relationship and charge it to the VTI-TRN-029 bound (VTI-TRN-061), with receipts only on request, the Trust Task form and the TSP `deliveryId`; then enable receipts in both node types and the client session, and stamp a delivery id from the push engine's attempt key |
| VTI-TRN-064, VTI-TRN-042 *(observed)* | A sender establishes which evidence classes are available on the path, polls for none it has established is unavailable, and may record a delivery with no available class as unconfirmable rather than escalate | The delivery layer reports a stored-message identifier for every DIDComm send and both node types poll their own mediator's status for it every ten seconds for the whole delivery window, including for messages that mediator relayed to another mediator and can only ever answer `unknown` for. Every such delivery settles unconfirmed at the end of its window with a warning, and the push engine escalates it over the next transport | Record per entry whether the recipient's mediator is the sender's own, skip the status poll for relayed entries, settle them unconfirmable with a distinct reason and no warning, and escalate only for recipients known to send receipts |
| VTI-TRN-070 – VTI-TRN-074, VTI-APV-024 *(observed)* | A node with no wake binding for a peer wakes it only through the peer's own mediator, contentlessly, once per pending request | The agent reads a wake channel only from the recipient's access-control device binding, so a named approver with no entry is never woken and collects its consent request on next opening; the mediator now serves `messaging/wake/set/0.1` and `messaging/wake/request/0.1`, answering every request with the same empty outcome. The agent rings once per push and never on a status poll, so VTI-TRN-072 holds for the path that exists | Add the mediator path to the agent's wake step as the fallback when no binding exists, sent once per push and fire-and-forget; have clients give their mediator their handle after registering with the gateway, and register a self-controlled handle (`push/register/0.3`) where they have no agent of their own |
| VTI-APV-025, VTI-KEY-064, VTI-VTA-021 *(observed, 2026-12-18; re-filed 2026-12-18)* | A community room's purge waits a stated minimum delay, announced to the other administrators and cancellable by any of them; the room's identity is retired by its current owner through the VTA holding its keys, which deactivates it | The community purges at the requester's chosen grace period, `0` included, and tells no other administrator; it removes the room's served identity log and asks its VTA to delete the identity, which the VTA refuses because the community's entry is not an administrator of the context, so the identity stops resolving while the VTA keeps its keys and collects for it (issue #3179). The VTA bounds the collection retries and the community retries the request and raises an action-list item naming an administrator's delete command | Define the room owner's retire operation in the Trust Task catalogue and implement it in the VTA; have the community announce scheduled removals in its action list, enforce the minimum delay with second-party consent to shorten it (in single-administrator mode, the requester's re-authentication bound to the purge stands in for that consent, VTI-APV-025 as amended), and retire rooms through the new operation, serving the deactivated log in place of the removed one |
| VTI-SES-042 | Where a session is bound to a client-held key, a request that does not demonstrate the key is refused | The binding is honoured by some services and silently ignored by others that accept the field | Implement uniformly, or refuse the field where it is not enforced. Accepting a security parameter and ignoring it is worse than not offering it |
| VTI-KEY-061 | Negative resolution results cached briefly, and never when the failure was a transport failure | Long-lived negative caching that does not distinguish the two | Bound the lifetime; never cache a transport failure |
| VTI-TRN-045 *(observed)* | A sender takes a recipient's acceptance window from what the recipient advertises | Both node types now advertise, in `trust-task-discovery/0.3`, the window they apply: a maximum age of ten minutes and a skew tolerance of sixty seconds, drawn from the same value their consumers enforce, so VTI-TRN-047 is met and the advertisement cannot be wider than what is applied. The push engine of both node types still reads no advertised window: it applies that same value, documented, to every recipient, which is VTI-TRN-045's final tier. Between the two node types this is correct, because it is the window each advertises. It is not correct for a recipient that applies a narrower window. Reading one needs what the engine lacks: pushes are one-way with no correlated reply path for a discovery exchange; the recipients pushed to today (approvers' devices, members' wallets, requesters) serve no discovery; the window matters only while a document is held, which is when the recipient cannot answer; and the engine does not observe an `expired` refusal, so the discovery definition's re-ask rule has nothing to trigger it | When a class of push recipient advertises a window: a per-recipient cache keyed by DID, with a lifetime, filled only from authenticated discovery responses, a per-type entry preferred to the response-level one and absence meaning nothing was learnt, read by the engine's staleness decisions. That first needs a correlated reply path, or a refusal routed back to the engine |
| VTI-TRN-048 *(observed)* | A sender whose delivery can outlast the recipient's maximum age states an expiry on the document, no later than the close of its delivery window | The push engine shared by both node types states no expiry on the documents it pushes. A push whose deadline runs to a day, or thirty days for a removal notice, is acceptable at the recipient for the maximum age only, and is carried after that by new documents under VTI-TRN-046 | Stamp the push's deadline, at most thirty days after the time of issue, as the expiry of the documents it sends, once recipients close their window at VTI-OPS-024's acceptance end. Until they do, a recipient refuses the document at its maximum age whatever expiry it states, so the stamp changes nothing |

#### F.4 Signing, audit and identifiers

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-SES-042 *(observed, corrected)* | Where a session is bound to a client-held key, a request that does not demonstrate the key is refused | Not implemented at one node type: its challenge request carries no such member, the internal field is set to absent at every call site, and no request path enforces a binding. The shared session type carries the member and other node types populate it, so the plumbing exists and this node does not use it | Implement the binding, or state that this node type does not offer it. This is an unimplemented SHOULD rather than a parameter accepted and ignored — the earlier entry said otherwise and was wrong |
| VTI-AUD-006 *(open)* | Reading the audit trail is authorized and audited | The read operation exists; whether the read is itself recorded has not been established | Establish, and record the read |
| VTI-AUD-005 *(observed)* | An audit record refers to personal data by reference or by salted commitment, never by embedding it | At one agent node, the chained trail committed actor and DID-shaped target identifiers (closed below) but kept any other resource in the clear inside the hashed event, on the rule that only a DID is personal data. An agent-memory item's key is not a DID and is personal — it names what was remembered, often a person — so every memory write recorded before the change named its item in the clear, where no erasure can reach it without breaking verification. Records written since name each item by a keyed commitment under the audit key, and reads record which items they returned the same way, so the trail still answers which agent touched which item. The records already written cannot be rewritten | The earlier records leave the trail at the retention sweep, behind its watermark, and nothing else removes them. A node that must honour an erasure of one of those keys before then can only shorten retention. The rule that a non-DID resource is not personal data is still applied to the node's other actions, and has not been established for each of them |
| VTI-KEY-006 *(observed; re-filed 2026-12-22)* | A client identifier is not presented beyond the node it is enrolled with, and a client uses a distinct identifier at each node | A client holds one identifier per node it is enrolled with, used in every context that entry is scoped to, which VTI-KEY-006 as amended permits (it was recorded against a requirement for one identifier per context). Whether a client ever presents that identifier to another node or party has not been established | Establish; close the entry if a client's identifier never leaves the node it is enrolled with |
| VTI-KEY-013, VTI-TRN-026, VTI-APV-013 *(open)* | Retirable algorithms; per-relationship routing identifiers; the approver sees the octets that are digested | Not established | Establish each. VTI-APV-013 is the one to establish first: it is the requirement whose failure is invisible to everyone including the approver |
| VTI-KEY-003, VTI-KEY-009 *(open)* | Every node resolves `did:webvh` and `did:key`; `did:scid:vh:1` is an optional profile and `did:webs` an optional alpha profile whose resolver (where supported) implements the key-role designation extension (VTI-KEY-173); any party receiving material under an unsupported method refuses with `unsupportedDidMethod` | The agent, community and mediator nodes resolve `did:webs`; the push gateway now resolves `did:webs` as well; the browser client library resolves `did:webvh` and `did:scid:vh:1` without `did:webs`. The mediator, the Rust TDK and the push gateway retain no `resolvedMethods` send gate, but the mediator emits no `unsupportedDidMethod` refusal. Whether every component that omits `did:webs` refuses cleanly with `unsupportedDidMethod`, and whether the legacy `resolvedMethods` send gate (withdrawn VTI-KEY-008) has been removed everywhere, has not been established | Confirm deterministic `unsupportedDidMethod` refusals at components that do not support `did:webs`, and remove any remaining `resolvedMethods` declaration gate |

#### F.5 Community-defined authority and publication

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-VTC-021, VTI-APV-003, VTI-APV-015 *(observed)* | An administrative action on the community is subject to the Approvals, Consent and Step-Up chapter; a re-authentication on a signed document is the caller's own additional factor, bound to that one operation | At one community node, the design of the `git-ns/*` task family, which governs repositories on external forges, places a step-up in front of granting or revoking the ownership and repository-creation rights, and of transferring, archiving and adopting a repository; and a step-up with a confirmation in front of binding or unbinding a namespace and granting or revoking the namespace-administration right. The node has no step-up a member can perform on a signed document: its only step-up raises an administrator's session, and a document has no session. In its place a configuration switch, on by default, accepts an action in either class only from a community administrator — a subject whose entry holds the administrative role with unrestricted act scope — in addition to the right the action requires. The stand-in narrows and never widens, but it is not re-authentication: it establishes who signed, not that the signer is present, and an administrator's signing key alone satisfies it. The classes are fixed in code rather than expressed as approval rules under VTI-APV-001 — the node evaluates none on this path — and the check runs inside each operation rather than at the policy gate (VTI-OPS-051). Under the default, a repository owner cannot transfer, archive or name a co-owner without an administrator; with the switch off, nothing stands in for the step-up at all | Implement operation-bound re-authentication under VTI-APV-015 for signed documents, express the classes as approval rules evaluated at the policy gate, and retire the switch. Until then the switch stays on by default, and a deployment that turns it off runs these actions under the rights model alone |
| VTI-REG-004 *(observed, re-filed)* | A community publishing personal data for a purpose other than recognition states the purpose, tells the subject before publication, and publishes nothing beyond what the purpose needs | At one community node, for every live right in a bound namespace of the `git-ns/*` task family, the node publishes to its Trust Registry an authorization record naming the holder's identifier, the right and the repository, with the period it is active; the registry answers anonymous queries. That lets a repository's CI check verify a commit's signer against the community, and it is not recognition. It publishes more than the check needs — verifiers ask only for the commit right, and the namespace-administration, repository-creation, ownership and maintenance rights are published beside it (item 3). The task family's own specification requires the publication, and requires that the administrator binding a namespace be told that rights under it are public; the member whose identifier is published is neither asked nor told (item 2). Whether the record states its purpose (item 1) has not been established. Who granted a right, the reason given, and members' forge accounts are not published. This entry was first recorded against VTI-REG-001, with a change proposal as one route to resolution; that proposal has landed — VTI-REG-001 now bounds publication for recognition, and VTI-REG-004 bounds every other — so the entry is re-filed against the requirement that now governs the behaviour, which it still does not meet | Publish the commit right only, which is all a verifier asks for; that needs the task family's specification to stop requiring the rest. Tell each member, before their identifier is first published under a namespace, what is published and why, and state the purpose in the record. Item 4 does not apply: a right is the community's grant, not the member's statement about themselves |

#### F.5a Administrative authority at a community

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-APV-019 *(observed)* | Removing another subject's unrestricted authority takes consent from a third party where one exists | At one community node an administrator removes, demotes or narrows another unrestricted administrator alone; only the last unrestricted administrator is protected | Implement: the removal is held for the other unrestricted administrators' consent, excluding the subject; with no third party it takes the requester's re-authentication, a notice to the subject and a highest-severity audit row |
| VTI-APV-020 *(observed)* | Lowering a consent threshold takes consent at the threshold as it stood | At one community node the consent threshold for unrestricted grants can be lowered by one administrator; only a threshold that cannot be met is refused | Implement: lowering is consent-gated at the current threshold; raising stays immediate |
| VTI-VTC-022, VTI-APV-018 *(observed)* | Community policy cannot confer authority, and authority-conferring changes take another party's consent | At one community node any administrator, including one scoped to contexts, may replace the policy for role changes and removals — including the default rule that refuses removing an administrator | Implement: policy changes are gated by the `vtc.policy.admin` capability per purpose, and those deciding authority are consent-gated |
| VTI-APV-023 *(observed)* | Changes to join criteria, the trusted-witness list and personhood policy take another administrator's consent | At one community node the trusted-witness list is consent-gated, but join criteria are added, replaced and deleted, hidden vetting is published on and withdrawn from them, and the personhood policy is replaced or activated, by one administrator alone | Implement: every runtime change to a join criterion (hidden-vetting publication and withdrawal included) and to the personhood policy is held for the other administrators' consent; single-administrator mode waives it on the requester's operation-bound re-authentication (VTI-APV-022) |

#### F.5b The Human Context Protocol at an agent

The divergence below was observed on 2026-12-07 by inspection of the agent's
source at commit `a23dd43` of `OpenVTC/verifiable-trust-infrastructure` (two
companion divergences from that inspection, concerning `VTI-ACL-001` and
`VTI-TRN-029`, were closed when *The Human Context Protocol at an Agent* landed
and are archived in `DIVERGENCES_CLOSED.md`).

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-TRN-002, VTI-TRN-003, VTI-OPS-092 *(observed 2026-12-07, corrected)* | The same request under the same authority gets the same decision on every transport, and an operation is not refused on one transport and served on another for any reason but the caller's authority | At one agent, every HCP task is refused over HTTPS and served over TSP and DIDComm, so the decision depends on the transport: the refusal is made on the transport alone, even to a session-authenticated caller whose request carries a valid proof by its issuer | Serve the HCP tasks over HTTPS through the same handler, verifying the issuer's proof against the session's subject or external scoped grant token so each transport produces the same decision |

#### F.6 Key roles and custody

| Requirement | This specification requires | Reported behaviour | Resolution |
|---|---|---|---|
| VTI-KEY-196, VTI-VTC-040, VTI-VTA-008 *(observed, re-filed; narrowed 2026-12-13)* | A VTC and a VTN are at key assurance level 2 or higher, and a VTA's own identity is | The identity a community node is provisioned with publishes three keys: an Ed25519 signing key listed in both `assertionMethod` and `authentication`; an X25519 key in `keyAgreement`; and an optional second signing key in `assertionMethod` only, ML-DSA-44 where the provisioning agent can generate one and a second Ed25519 key where it cannot. The first key signs everything the node signs — the credentials and status lists it issues and its own operational traffic alike. The agent's own identifier has the same one-key shape, signing everything the agent signs under its own identity and naming its public half as the update key of the agent's own identifier log. Both identities are at level 1, which is conformant (VTI-KEY-146); what they do not meet is the SHOULD of VTI-KEY-196. This entry was first recorded against an in-place migration (VTI-KEY-140 to VTI-KEY-145), then against VTI-KEY-146 to VTI-KEY-148 as non-conformance; both are withdrawn, and the behaviour is unchanged | Raise each identity to level 2 in place (VTI-KEY-147), or create new ones at level 2 or 3. The paths are specified — `vta/dids/upgrade` and `vta/dids/create` (levels 2 and 3), from a key-role (`schemaVersion` 3) DID template whose layout names roles and never relationships, with the key-role operations `vta/dids/keys/*`, `vta/dids/update` and `vta/dids/recover` and their method profiles ([TRUST-TASKS]) — and at level 2 they are implemented for `did:webvh` identities: creation from a key-role template, with built-in templates for a VTA, a VTC, a VTN and a persona; the raise from level 1 to level 2; and adding, rotating and retiring keys and updating the identity. Revocation for compromise is in progress; level 3 and recovery (`vta/dids/recover`) are not implemented. No identity has moved yet: the provisioning flows still create level-1 identities, the raise refuses the agent's own identity while the agent runs, and a community identity raised today would leave its service process no key to sign its credentials with until the attestation signing path exists (VTI-VTA-009 row). The order still matters: the relationship check in verifiers first (VTI-KEY-100 row below), then the attestation signing path (VTI-VTA-009 row), then the agent's own identity, then the nodes provisioned on it. A raise needs no new identifier, so members, registries and relying parties need not learn one |
| VTI-KEY-150 *(observed, narrowed)* | Verification method identifiers do not reveal a key's role and should be derived from the key | Verification method identifiers are positional (`#key-0`, `#key-1`, `#key-2`) rather than derived from the key. They reveal no role, so VTI-KEY-150's MUST is met and its SHOULD is not. The agent's key rotation also keeps each verification method's identifier while replacing its material, so one identifier names different keys in different versions. This entry was first recorded also against VTI-KEY-090 to VTI-KEY-096; those bind only an identity at level 2 or 3, and every identity is at level 1 (VTI-KEY-196 row above) | Mint a fresh identifier, derived from the key, for every new key, including a rotation's successor and every key a raise in level publishes |
| VTI-KEY-110, VTI-KEY-111, VTI-KEY-115, VTI-VTA-008, VTI-VTA-033, VTI-VTC-041 *(observed, at level 2 and 3)* | At level 2 and 3, `attestation` keys are held by the VTA, which alone signs with them; the node's service process holds none, and never receives one in a provisioning bundle; compromise of that process yields no attestation artefact except by a request the VTA authorizes and records | The community node's service process holds every private key of its identity, delivered to it in its provisioning bundle, and signs its credentials and status lists itself; the agent is not asked and holds no record of what was issued. A compromise of the service process therefore yields the key that signs the community's decisions, not a caller of a signing oracle, and what it signs is indistinguishable from what the node issued. At level 1 this is permitted; it is what keeps a community node from being raised to level 2 | Move attestation signing to the agent under VTI-VTC-041, with `attestation` keys generated there under VTI-KEY-110 and never delivered. This depends on the signing path in the next row. The keys the service process then holds are the `operational` and `messaging` keys VTI-VTA-033 permits |
| VTI-VTA-009, VTI-KEY-111 *(observed; narrowed 2026-12-15)* | A VTA signs, with an `attestation` key, only material it has parsed as an attestation artefact of the identity whose key it is, requested under a capability that gates that signing | The operation and its capability are now specified: `vta/dids/attest` ([TRUST-TASKS]) parses the request as an attestation artefact of the named key-role identity, refuses anything else, signs it with every active `attestation` key as a proof set (VTI-KEY-103) and records it (VTI-VTA-006), gated by `sign-attestation` (Appendix C.2). The agent implements neither. Its general signing operation frames every payload it cannot parse under a domain tag before signing — the change recorded as closing VTI-VTA-004 and VTI-VTA-005 in F.7 — so a node can obtain no attestation artefact from its agent: the general operation's signatures are correctly unusable as a credential proof, and nothing else exists. The agent's own credentials, those it mints on request and the authorization credential it issues when it provisions an integration, are signed by an internal path that parses no request as an artefact, is gated by no attestation capability, and, on an agent identity with key roles, signs with the first `attestation` key alone, so an identity with a post-quantum `attestation` key would issue credentials that VTI-KEY-222 verifiers refuse | Implement `vta/dids/attest`, gated by `sign-attestation`, and move every signature the agent makes with an `attestation` key behind its rules, the agent's own issuance included, so that no other path reaches the key. The general operation's domain framing stays as it is. Until then a node's identity cannot be raised to level 2 without losing the means to issue (VTI-KEY-196 row) |
| VTI-KEY-093, VTI-KEY-113 *(observed, at level 2 and 3)* | The identifier's update authority is held by an `update` key distinct from every other key, held by the VTA, never listed as a verification method; a process holding an `operational` or `messaging` key cannot produce a history entry | The genesis entry of the community node's identifier log names the public half of its Ed25519 signing key as the update key, so the key listed as a verification method in two relationships is also the update authority, and the service process holds its private half. The committed next update keys have since been established: they are Ed25519 keys derived from the agent's seed under the identity's own context path, held as records in the same agent, so the current and every committed update key share one protection boundary. Pre-rotation is off by default for an identity created by an operation request (no successor committed) and on, with one successor, for the agent's identity at setup | Transfer the update authority to an `update` key held by the agent (VTI-KEY-113) in the entry that raises the identity to level 2 (VTI-KEY-147); at level 3, generate it, and commit with it a recovery key held outside the agent (the VTI-KEY-116 row) |
| VTI-KEY-114 *(observed)* | An `operational` or `messaging` key is not used to derive any other secret; storage, audit and enrolment secrets are generated or derived independently of every signing key | At the community node, the key that signs installation tokens, the key that chains the audit log and the storage encryption key are each derived by a key-derivation function from the private Ed25519 signing key, under distinct labels. The labels keep the three apart from one another, but they share an origin: each is exposed with the signing key, recoverable from any copy of it, and cannot be replaced independently of it | Generate each secret independently of every signing key, and migrate the state encrypted or chained under it. VTI-KEY-114 binds at every level, so this does not wait for a raise; it has to happen before the level-1 key is retired by a raise (VTI-KEY-147), or retiring the key also removes what the node's stored state and audit log depend on |
| VTI-KEY-112, VTI-VTC-043 *(observed, at level 2 and 3)* | At level 2 and 3, no backup of a VTC contains an `attestation` or `update` key | The community node's backup export includes its key bundle, and with it the private key that signs its credentials and status lists and holds its identifier's update authority. A backup is therefore a second copy of the community's seal and of control of its identifier, kept wherever backups are kept | Exclude the keys from the export once the identity is raised to level 2: from then the node holds neither, and a backup may carry the `operational` and `messaging` keys and nothing else. At level 1 the export is permitted, and is what a restore of a level-1 identity relies on |
| VTI-KEY-100, VTI-KEY-101 *(observed)* | A verifier refuses a proof whose verification method is not listed in the relationship its `proofPurpose` names, and accepts an attestation artefact only under an `attestation` key | No verifier in the implementation checks that a proof's verification method is listed in the relationship its proof purpose names: a method the controller lists is accepted whatever purpose the proof states. With one key in both relationships the check would refuse nothing today, but once the keys are separated it is the check that makes the separation mean anything | A change adding the check to every verifier is in progress. It has to be deployed before the migration of any identity, so that no artefact is accepted under a key of the wrong role from the first moment one exists |
| VTI-KEY-101, VTI-KEY-102 *(observed)* | An attestation artefact is accepted only where every evaluated proof verifies under an `attestation` key | The member client stores the credentials it is issued without verifying their proofs. A relying party that verifies is unaffected, so this does not by itself admit a forged credential there; but the holder cannot tell a credential signed under the wrong key, or not validly signed at all, from a sound one, and learns of it only when a relying party refuses it | Verify every credential on receipt, under VTI-KEY-100 through VTI-KEY-102, and refuse to store one that fails. A change doing so is in progress |
| VTI-KEY-120 – VTI-KEY-127 *(observed, 2026-12-13, at level 2 and 3; narrowed)* | Planned rotation and revocation for compromise, per role, distinguishable in the history and recorded with `revoked`; publish before use; no overlap on compromise; update keys used with pre-rotation; retired generated `attestation` keys destroyed and retired level-2 seed-derived `attestation` keys permanently retired at their key record and derivation path (VTI-KEY-125) | The key-role operations (`vta/dids/keys/*`) are implemented for level-2 identities (staging, cache-horizon switch, overlap, retirement without `revoked`, pre-rotation update-authority advancement, and retirement of derived key records and derivation paths). Revocation for compromise (`vta/dids/keys/revoke`), with its compromise time, no overlap and an emergency replacement (VTI-KEY-121, VTI-KEY-123, VTI-KEY-126, VTI-KEY-127), is in progress and not yet released, and rotation, retirement and revocation still refuse a level-3 identity and the agent's own identity. Separately, the companion key-role task conventions ([TRUST-TASKS] §5.1 vs. §10.3) derive `operational` and `messaging` keys at every level while requiring destruction at retirement | Release revocation for compromise for key-role identities and enable rotation, retirement and revocation for level-3 identities and the agent's own identity; align [TRUST-TASKS] §10.3 with VTI-KEY-125 so seed-derived keys are marked retired rather than reported destroyed |
| VTI-KEY-133, VTI-KEY-149 *(observed, 2026-12-13)* | On a revocation of an `attestation` key for compromise, and on a raise that revokes the keys it replaces, the node re-signs every status list at once and re-issues every attestation artefact still in force that its VTA's record of what it signed (VTI-VTA-006) shows it issued; the key-role operations report what is due in `followUp` (`statusListsToResign`, `artefactsToReissue`) ([TRUST-TASKS] `vta/dids/keys/revoke`, `vta/dids/upgrade`) | Neither the agent's revocation for compromise (in progress, row above) nor its raise from level 1 to level 2 with `previousKeys: revoke` reports `followUp`. The agent's record of what it signed holds which key signed, for which caller and under which authority, but not what the signed material was, so it cannot tell a status list from a credential or say which of a key's artefacts are still in force, and cannot count either. In its place the preview warns `attestationReissuanceRequired`, and for a revocation the step-up states the obligation in words. The node is left to establish what to re-sign and re-issue from its own issuance records; a node that relies on the response to tell it re-issues nothing. The raise reports no `followUp` with `previousKeys: retire` either, where the status lists are still due at once (VTI-KEY-149) | Record, for every signature made under an `attestation` key, what was signed — at least the artefact's identifier, whether it is a status list, and its expiry — so that what is still in force can be counted, and report `followUp` from that record on a revocation and on a raise. The record belongs to the constrained attestation signing operation (VTI-VTA-009 row), which parses what it signs; the general signing operation cannot say what its caller's bytes are. Until then the preview warning stays, and the node re-issues from its own records, at a community through its re-issuance operation |
| VTI-KEY-110, VTI-KEY-118 *(observed, at level 3)* | At level 3, `attestation` and `update` keys are generated within the VTA and, at rest, protected under a key not derivable from its seed nor present in any backup | The agent generates internal keys from a CSPRNG and excludes them from backups, but stores them in its store with no wrapping of their own: unencrypted in its plain mode, and in its hardened and enclave modes under the store's encryption key, which is derived from the seed. The backup carries the seed, so a backup together with a copy of the store decrypts every internal key, and the agent's own documentation describes them as sealed to the enclave measurement when only the seed is. Internal keys can be Ed25519 or P-256 only; an X25519 or ML-DSA key cannot be generated as one | Wrap internal keys under a key independent of the seed — in an enclave, a data key released by the key service only to the measurement; in hardened mode, a separately held secret — and support generating ML-DSA keys internally. A plain-mode agent reports its protection truthfully and warns. At level 2 the store's protection is sufficient, so this blocks level 3 only |
| VTI-KEY-116, VTI-KEY-119, VTI-KEY-128, VTI-KEY-129, VTI-KEY-205 *(observed, at level 3)* | At level 3, every version commits a recovery key held by a recovery custodian outside the VTA's protection boundary, named in `keyAssurance`, carried forward unchanged and used once; a witness enforces its continuity and the level | The agent has no second protection boundary of any kind and no notion of a recovery key: every committed successor update key is derived from its own seed (row above), so the loss of the agent loses every key that could recover its identities, and its compromise yields all of them | Accept a recovery commitment with a proof of possession when creating or raising a level-3 identity, and refuse either without one; carry it forward in every entry; implement recovery (`vta/dids/recover`) and the boundary-compromise revocation (`vta/dids/keys/revoke` with `scope: boundary`). The witness rule of VTI-KEY-129, now a MUST at level 3, needs a witness policy, which the workspace's witness service would carry. None of this binds a level-1 or level-2 identity, so it blocks level 3 only. The second-VTA and threshold custodians of VTI-KEY-205 are not implemented either; a separately held key is the first to build |
| VTI-KEY-154 *(observed)* | A passkey appears only in its holder's own identity, bound to `authenticator`; never on a node's identity | The agent enrols a passkey verification method on any `did:webvh` identity it manages that the caller administers, the agent's own included, and lists it in `authentication` with no statement of role; the enrolment appends an entry that also rotates the identity's update key | Refuse enrolment on a VTA's, VTC's, VTN's or integration's identity; bind the method to `authenticator` in `keyRoles` on a person's persona DID (VTI-KEY-191) |
| VTI-KEY-236 *(observed, 2026-12-25)* | A removed `messaging` key held for its holder of record is destroyed, and `did.keys.destroy` audited, when its `holdUntil` passes ([TRUST-TASKS] `vta/dids/keys/retire` 1.5, Conformance item 4) | The agent records the hold at publication and releases the key, for decryption only, to the holders of record named in it until `holdUntil`; every other door refuses it. When `holdUntil` passes the release stops, the key is reported `retired`, and the hold record is swept, but the key is not destroyed and no `did.keys.destroy` is recorded: a seed-derived key is a function of the seed and its derivation path, so it is permanently retired at its key record and path instead (the VTI-KEY-120 row) | Audit the hold's end when it is swept, and align [TRUST-TASKS] `vta/dids/keys/retire` 1.5 with VTI-KEY-125 so a seed-derived held key is reported retired rather than destroyed |
| VTI-KEY-180 – VTI-KEY-183 *(observed, 2026-12-13; narrowed from open; re-filed 2026-12-27)* | Key-role changes need a step-up bound to a VTA-computed preview (except a level-2 creation approved by a grant of `context-did-create`, VTI-CTX-043), a quorum to replace the recovery commitment, never a quorum to revoke; only the approver's own evidence counts | The key-role operations exist for level-2 identities (VTI-KEY-120 row). Every change they make — a creation other than one approved by such a grant, a raise, and adding, rotating or retiring a key of any role or updating the identity — is held for a step-up bound to a preview the agent computed and stored; a session elevation never satisfies it, and the apply is of the previewed plan only (VTI-KEY-180). An approval counts only if it is the initiator's own, and no key of the identity being changed nor any of the node's own identities is accepted as an approver (VTI-KEY-183). The agent now serves the approve-response version in which a passkey assertion by the approver is evidence on its own and a delegated key's proof never counts. No second approver is ever counted: the quorum VTI-KEY-181 recommends for adding, rotating or retiring an `attestation` key and for rotating a routine update key is not asked for, and the changes for which it is a MUST — replacing a lost recovery commitment and raising an identity to level 3 — are refused, as is every change at level 3. Revocation for compromise, which must need no more than one approval and must not be blocked by a change in flight (VTI-KEY-182), is in progress. The earlier operations that change a level-1 identity take no step-up bound to a preview, and refuse every key-role identity | Count a second approver where VTI-KEY-181 recommends one and two eligible approvers exist; implement the quorum for a lost recovery commitment and for a raise to level 3 together with level 3 itself. Release revocation for compromise with a single approval, never blocked by a change in flight, and within the context administrator's authority for `attestation`, `operational` and `messaging` keys (VTI-KEY-182) |
| VTI-OPR-010, VTI-OPR-011 *(observed)* | Secret material is encrypted at rest, and the material protecting it is not obtained with the protected data | The agent's store is in plaintext unless its operator enables encryption, and its session-token signing key may be held in its configuration in clear. Where encryption is enabled, the store key is derived from the seed, and the seed may be held in a plaintext file beside the store | Encrypt every store by default, with no plaintext mode; migrate existing stores in place on upgrade; move a seed held in a plaintext file to a protected backend on upgrade, and refuse to start where none is available |
| VTI-KEY-104, VTI-KEY-222 *(observed)* | A node verifying an attestation artefact requires a verifying proof under each cryptosuite the issuer's `attestation` keys publish and the node implements | The verifiers evaluate every proof they implement and set aside proofs under cryptosuites they do not, as VTI-KEY-102 requires, but no verifier requires a cryptosuite: a credential from an issuer publishing Ed25519 and ML-DSA-44 keys, stripped of its ML-DSA-44 proof, is accepted | Derive the required cryptosuites from the issuer's document in the shared proof-set verifier, so that every verifier applies the policy |
| VTI-KEY-224 *(observed)* | A VTA commits a next update key in every version by default | Identities are created without next-key commitments unless the operator asks for them | Commit one next key by default |
| VTI-KEY-223, VTI-KEY-225 *(observed)* | An identity at level 2 or 3 binds post-quantum keys beside its classical ones in each role that uses them, managed through one declared posture | The agent's own identity, once raised to level 2, binds ML-DSA-44 in `attestation` and ML-KEM-1024 in `messaging`; no identity binds ML-DSA-65 in `operational` or an MLKEM768-X25519 key for the Trust Spanning Protocol, and no identity declares a posture | Implement `vta/dids/posture/set` and the posture's suite, with the agent's own identity moved through its own-identity change path |
| VTI-KEY-087, VTI-KEY-088 *(observed, 2026-12-16)* | A responder at level 2 or 3 signs the step 1 and step 2 responses of the sign-in exchange with its `operational` key for `authentication` and serves no version of the exchange's tasks that requires them under `assertionMethod`; a wallet accepts them only under an `operational` key, bound to its lock key by VTI-KEY-107, and never as evidence of membership | The community node signs both responses with its identity's primary signing key for `assertionMethod`, as every version of `auth/oob/claim` and `auth/oob/prove` it pins requires ([TRUST-TASKS]). On a key-role identity that key is its `attestation` key, which the service process then holds (VTI-KEY-110 row); once that key is held by the agent, which signs with it only parsed attestation artefacts (VTI-VTA-009), the node cannot sign the responses at all, so a community at level 2 cannot offer sign-in | New versions of the two tasks that sign and verify the responses for `authentication` — `auth/oob/claim` 0.4 and `auth/oob/prove` 0.6, proposed in trustoverip/dtgwg-trust-tasks-tf#1595 ([TRUST-TASKS]); the community node serves them and signs with its `operational` key, and a level-2 community stops serving the earlier versions. Wallets verify the new versions as operational material |
| VTI-KEY-089, VTI-KEY-234, VTI-KEY-235 *(observed, 2026-12-21)* | An approver at level 2 or 3 signs the sign-in grant, a step-up approval and a task-consent decision with its `operational` key for `authentication`, using only the versions whose specifications have them verify under `authentication` (`auth/oob/grant/0.5`, `auth/step-up/approve-response/0.8`, `task-consent/decision/0.3`); the party that receives them accepts those versions, only under an `operational` key from an approver at level 2 or 3, and every receiver refuses a delegated key's proof on them whatever relationship it names | The implementation pins and speaks only the versions that require `assertionMethod`: `auth/oob/grant` 0.3 and 0.4, `auth/step-up/approve-response` 0.7 and `task-consent/decision` 0.2 ([TRUST-TASKS]). Its sign-in service verifies the grant against `assertionMethod`, and its agent signs the grant for that relationship. Once the agent's own identity is raised to level 2, `assertionMethod` lists only `attestation` keys, which the agent's Trust Task signing may not use (VTI-VTA-009), so an approver whose identity it holds cannot complete wallet sign-in | Pin the new versions, `vault/sign-trust-task/0.4` among them; make the SDK's choice of proof purpose by document type (`ATTESTATION_SLUGS`, which matches by slug and would sign approve-response 0.8 and task-consent/decision 0.3 for `assertionMethod`) select by version as `vault/sign-trust-task/0.4` does; have the agent sign the new versions with the principal's `operational` key for `authentication`, on the principal's user verification for an approval, and refuse the `assertionMethod` versions for a principal at level 2 or 3; have the wallet build them; have every service that verifies a grant, a step-up approval or a task-consent decision accept them under `authentication`, beside the earlier versions for approvers at level 1; and have every relying party that holds an operation for a step-up add an `expects` entry naming `auth/step-up/approve-response/0.8` beside the one naming an earlier version (`auth/step-up/approve-response/0.8` consumer item 6a, a MUST for a relying party that accepts 0.8), until the specifications of those holds name 0.8 themselves; carry the principal's user verification in `vault/sign-trust-task/0.4`'s `userVerification` member (item 7a): a `task-consent/decision` over the envelope's digest, proved by the device's user-verification key or with `task-consent/decision/0.3` evidence — `webauthn`, `approverSigned`, or the new `pin`, whose proof signs `task-consent/decision/0.3/pin|<recipient>|<challenge>|<payloadDigest>` in place of today's `pinProof` beside the decision over `org.openvtc.uv-pin/v2|<digest>` — or `{ "remote": true }`, whose pending answer is a next step with a `UserVerificationPending` hint in place of today's `oobUvPending` refusal, and whose request to the approver device binds `envelopeDigest`, `requester` and `approver`; record a decision, statement or remote approval as spent only when the signature is made; have the agent refuse an approval without one (`notSignable` with `details.reason`) and never accept a step-up in its place, while keeping today's user verification for the earlier versions a level-1 principal signs; for the PIN, also keep the guess count across a re-enrolment (it is keyed to the enrolment instant today), require a salt unique to each enrolment (only its length, 16 to 64 bytes, is checked today; the 600,000-iteration floor is already enforced), have the wallet refuse a PIN shorter than six digits, confirm that the verifier's keyspace is encrypted at rest, and drop the PIN proof from what is kept with a grant's decision; for a remote approval, ask the approver device about the sign-trust-task request itself (`entryId`, `unsignedEnvelope`, `userVerification`) in place of today's `{grantDigest, device, approver}`, render the envelope's deciding members from it, show the match code on the requesting surface too, accept the resubmission only from the requesting device, and bound pending remote requests per device; and refuse with `userVerificationFactorRefused` a factor that does not meet a step-up's named method; and warn the operator on creating or raising an approving identity at level 2 or 3 |
| VTI-KEY-078, VTI-KEY-079, VTI-KEY-114 *(observed, 2026-12-16)* | A protocol key — the voting key, a predicate credential system's issuer keys — is generated, or derived from a root no key of any role can produce and that produces none, never from the identity's signing key | The community node derives its hidden-vetting issuer keys and its voting key by a key-derivation function, under labels of their own, from a 32-byte derivation root. For a bundle that stores no root — every community at level 1 — the root is the private half of the identity's Ed25519 signing key. A key-role bundle stores a root so that a rotation of the signing key leaves the derived keys unchanged, but the stored root is carried over from the signing key the community was set up with, which on a key-role identity is its `attestation` key, so each protocol key can be computed from a key of a role. The same root also derives the storage, installation-token and audit keys (VTI-KEY-114 row above) | Generate an independent derivation root, or have the agent derive one under a path of its own (VTI-KEY-030), and derive each protocol key from it; keep the current root only to re-derive the keys already published until the protocol's next period or election moves them to the new root. As for the VTI-KEY-114 row, this does not wait for a raise, and has to happen before the key the current root comes from is retired, or the retirement removes the root of every credential the protocols issued |
| VTI-KEY-147, VTI-KEY-229, VTI-KEY-228 *(observed, 2026-12-20, by inspection of the agent's source at commit 982040c44; incident on a staging deployment)* | A raise retires every key it replaces with overlap, removing it only once the holder of record has proved it holds the successor and the cache horizon has passed; new keys are delivered to the holder before they are published | The agent's raise from level 1 to level 2 replaces every level-1 key in the one entry that publishes the new role keys, its key-agreement keys included, whatever the caller chooses for the replaced keys; it follows the earlier wording of the key-role conventions ([TRUST-TASKS] `vta/dids/_shared` §3.5), which said the raise removes every replaced key. Lowering a posture retires post-quantum keys in one entry, a level-1 same-identifier rotation replaces every key's material in one entry, and a retirement or the end of an overlap removes a key without regard to any holder. Nothing tells a holder its keys changed. On a staging deployment a raise of the agent's own mediator left the mediator unable to decrypt anything sent to it, and the agent, which reaches the world through it, unable to deliver the fix | Refuse each of these operations on an identity with a holder of record, with an audited acknowledgement as the only override, and outright for the agent's own mediator (VTI-KEY-231, VTI-KEY-233); then implement delivery, acknowledgement and overlap ([TRUST-TASKS] `vta/contexts/secrets/changed`, `adopted`) |
| VTI-KEY-226, VTI-KEY-227, VTI-VTA-063 *(observed, 2026-12-20)* | Every identity has one recorded key owner; the key owner records each holder of record and tells it of every change to its keys over a channel independent of them | The agent records that an identity was minted for another party, but not which party, nor who owns the identity's rotation; who fetched a context's secrets can be recovered only from the audit log. A hosting service that rotates its own key generations, and the agent that minted its first identity, could each rotate the same identity | Record the key owner and the holder of record for every identity, from provisioning, re-delivery and each export of a context's secrets; refuse a key change on an identity the agent does not own |
| VTI-KEY-230, VTI-KEY-231 *(observed, 2026-12-20)* | An online revocation leaves every role it empties with another key the holder holds; the last key, and any change stranding the agent's own transport, only by an offline command | Revocation for compromise is applied online whatever the holder holds, and mints an emergency replacement the holder does not have where the role would otherwise be empty; no offline revocation command exists | Refuse both online; add the offline command |
| VTI-KEY-232 *(observed, 2026-12-20)* | No entry leaves a service advertising a capability its keys cannot serve; a raise carries post-quantum key-agreement keys | A raise from level 1 drops the identity's ML-KEM-1024 key and leaves its messaging service advertising the post-quantum hybrid envelope, which no listed key can then serve | Carry the key into the `messaging` role on a raise, and check every entry's services against its keys before signing |
| VTI-VTA-064 *(observed, 2026-12-20)* | Re-delivered key material changes the holder's key material and nothing else | The mediator's setup tool, installing a re-delivered sealed bundle into a configured mediator, rewrote its whole configuration, resetting its cross-origin policy, access control mode and default, administrator, extensions file and privacy mode, even when pointed at the existing configuration | Install only the key material; show and confirm any other change |
| VTI-KEY-094 *(observed, 2026-12-20)* | A key is selected by role and relationship, never by fragment | The community node falls back to the fragments `#key-0` and `#key-1` for its own message keys when resolution fails, and its setup bundle reader names them, so a level-2 identity, whose fragments are derived from the key, is misread | Select by role and relationship everywhere |
| VTI-MEM-030, VTI-VTC-041 *(observed, 2026-12-21, by inspection of the community node's source at commit 8a7971b6e)* | A suspension or removal is reflected in the status of the member's credentials and takes effect for verifiers that check status; at level 2 or 3 the status list is an attestation artefact the community obtains only from its VTA | At level 2 the community node signs a status list only through its agent, and only after the list changes; a request for the list is served from the last signed copy and never signs. While the agent is unreachable, a change to the list — a suspension, a removal, a revoked endorsement — is committed and left unpublished, and the node goes on serving the copy signed before it, logging a security alert and retrying with backoff capped at five minutes. A verifier that checks status in that time reads the member as not suspended. Fifteen minutes after the list first fell behind its copy (a time the node stores, so a restart does not reset it) the node stops serving the copy and answers HTTP 503, so a verifier gets a status retrieval error ([STATUS]) and the credential's status is unknown rather than valid. A suspension can therefore take up to fifteen minutes to take effect for verifiers that check status, plus whatever a verifier's own cache adds. The node never signs a list itself in the agent's place (VTI-VTC-041), and the level-1 path, which signs locally, has the same lag only for as long as one signature takes. Changed by OpenVTC/verifiable-trust-infrastructure#3396 (signing through the agent) and #3397 (the fifteen-minute bound persisted across restarts) | VTI-MEM-030 states no time within which a suspension must take effect, so no implementation can meet it to the letter, and an unbounded reading would let a node serve a stale list indefinitely. Propose a change to VTI-MEM-030, under F.8, stating that a node whose status-list signer is unavailable MAY serve its last signed list for a stated bound after the list changes — fifteen minutes is proposed, the longest a node may leave a suspension unpublished — and MUST then answer an error in its place rather than serve a list that omits a status it has decided; and that a node SHOULD alert its operator as soon as a change is unpublished. The entry closes when that change lands and the node's bound is within it; if the working group sets a shorter bound, the node's `UNPUBLISHED_BOUND` is lowered to match |

#### F.7 Closed

Entries removed from the active tables above once their divergences are
resolved are archived in [`DIVERGENCES_CLOSED.md`](https://github.com/trustoverip/dtgwg-vti-spec/blob/main/DIVERGENCES_CLOSED.md)
in the specification repository, preserving the closure record and residual
engineering notes without expanding the rendered specification.

#### F.8 How to add an entry

An entry needs the requirement identifier, how the behaviour was established,
the behaviour itself, and the intended resolution. It does not need the implementation to be named — the
register describes behaviour so that it is useful to every implementer facing
the same question — and it does not need the divergence to be resolved before
it is recorded.

Where a divergence is evidence that the requirement itself is wrong rather than
the implementation, that is a change proposal against the requirement, not an
entry here. Both are welcome; they are different things, and conflating them is
how a register turns into a set of exemptions.

**Re-file an entry whose requirement has changed, and mark it re-filed.**
Where a change proposal alters the requirement an entry is recorded against,
the entry is re-filed against the requirement that now governs the behaviour,
saying what changed, and closed only if the behaviour now conforms. A change to
a requirement is not a closure of the divergences recorded against it.

**Correct an entry that turns out to be wrong, and mark it corrected.** An
entry is a factual claim about an implementation, and one made from a partial
reading is worth exactly what it costs to check. Entries in this register have
already been corrected: one reported a replay defence as absent when the
mechanism existed and the gap was narrower, and one described a security
parameter as accepted-and-ignored when the node in question never accepted it.
A register that quietly drops such entries teaches its readers not to trust the
ones that remain.

### Appendix G: Notification kind registry

This appendix is normative. It is the registry of notification kinds that
VTI-NTF-010 names. A kind is registered by a change to this appendix that adds
its row and the definition VTI-NTF-011 requires, and registering one changes no
operation: the notification operation's schema fixes only the form of a kind's
name — a lowerCamelCase name registered here, or `<reverse-DNS domain>:<name>`
for a kind defined under a domain its definer controls, which needs no row.

A registered kind's name MUST NOT be reused for another kind, and a kind
withdrawn from use is marked withdrawn and keeps its row (VTI-CNF-004 applies to
kind names as it does to requirement identifiers).

| Kind | Thing | Holder / identifier | Opened by | Audience | Carries beyond VTI-NTF-002 | Relayable | A relay discloses | Lapses | Defined by |
|---|---|---|---|---|---|---|---|---|---|
| `election` | an election, poll or survey of a community | the community / the election's identifier | the catalogue's operation for reading one election | the identifier a credential roll names, or the community's own | nothing; the period is the voting period | yes | that the relayer is a member of the community | when voting closes | VTI-NTF-060 – VTI-NTF-063 |
| `event` | an event of a community | the community / the event's identifier | the catalogue's operation for reading one event | the invited member's membership identifier, or a partner community's identifier | nothing; the period is the event's start and end | yes | that the relayer is a member of the community, or a partner it named | when the event ends | VTI-NTF-064 – VTI-NTF-067 |
| `schedulingPoll` | a community's scheduling poll the member may answer | the community / the poll's identifier | the catalogue's operation for reading one poll | the member's membership identifier | nothing; no period | no | — | when the poll closes | VTI-NTF-075; issued as VTI-EVT-274 states |
| `bookingHost` | an invitation to host a community member's team booking page | the community / the booking page's identifier | the catalogue's operation for reading one booking page | the invited member's membership identifier | nothing; no period | no | — | when the member accepts the invitation or leaves the page | VTI-NTF-069; issued as VTI-BKG-068 – VTI-BKG-069 state |
| `eventFeedback` | a feedback form after an event the respondent checked in to | the community / the form's identifier | the catalogue's operation for reading one feedback form | the identifier the respondent's check-in was recorded under | nothing; no period | no | — | when the form closes or the respondent answers | VTI-NTF-076; issued as VTI-EVT-293 states |
| `eventSpeaker` | a request to speak at a session of a community's event | the community / the request's identifier | the catalogue's operation for listing the requests made to an identifier | the identifier the hosts named | nothing; no period | no | — | when the party accepts or declines | VTI-NTF-077; issued as VTI-EVT-306 states |
| `findTime` | a person's request to find a time to meet | the host / the request's identifier | `vta/findtime/invitee/show` | the invited identifier | nothing; no period | no | — | when the request closes | VTI-NTF-078; issued as VTI-PEV-051 states |

### Appendix H: Purpose registry

This appendix is normative. It is the registry of purposes that VTI-ACL-109
names. A purpose is registered by a change to this appendix that adds its row; a
purpose defined elsewhere is named by an absolute IRI and needs no row. A
registered identifier MUST NOT be reused for another purpose, and a purpose
withdrawn from use is marked withdrawn and keeps its row.

A purpose's **canonical identifier** is the IRI of its entry in the DTG purpose
registry [DTG-PURPOSES] where this appendix names one, and otherwise its
registered name. A registered name that is no longer canonical is kept as a
**deprecated alias**: a node accepts it wherever a purpose is named, and maps it
to the canonical identifier before any comparison (VTI-ACL-109). A node SHOULD
write the canonical identifier in the entries, grants and credentials it issues,
and MUST NOT write a deprecated alias in a new one.

| Canonical identifier | Deprecated alias | The subject uses the content to | Notes |
|---|---|---|---|
| `https://registry.trustoverip.org/dtg/purpose/personalisation/1` | `personalisation` | adapt what it does for the principal to the principal: tone, preferences, context carried between sessions | |
| `https://registry.trustoverip.org/dtg/purpose/task-execution/1` | `taskExecution` | carry out a task the principal asked of it | |
| `analytics` | | derive aggregate measures or statistics, about the principal or across principals | |
| `modelTraining` | | train, fine-tune or evaluate a machine-learning model | never granted by `any` (VTI-ACL-105) |

*Note.* A DTG registry entry carries its version in its IRI (`/1`). A later
version is a different purpose for the comparison of VTI-ACL-109 until a change
to this appendix maps one to the other; a node does not infer it. `analytics`
and `modelTraining` keep their registered names as canonical until the DTG
registry publishes entries for them; a later change gives each its IRI the same
way.

### Appendix I: Acknowledgements

This specification draws on composition-assurance work carried out elsewhere in
the DTG portfolio, recorded in Appendix E, and on operational experience from
implementations of the infrastructure it describes, recorded in Appendix F.

Further acknowledgements are added here as the Working Group records them.

### Appendix J: Companion Trust Task version matrix

This appendix is informative. It consolidates the minimum compatible task
versions in [TRUST-TASKS] referenced by normative requirements in this Working
Draft, isolating pre-1.0 companion task version numbers from core prose so they
can be tracked and updated in one table prior to ratification (see
*Specification Versioning* in the Introduction).

| Task or family | Minimum version | Required property | Referenced by |
|---|---|---|---|
| `binding/tsp` | `0.3` | Carries the envelope in TSP 1.0 [TSP] messages and refuses TSP drafts (MAJOR `0`); envelope `deliveryId` for receipts | VTI-TRN-023, VTI-TRN-060 |
| `trust-task-discovery` | `0.3` | Advertises recipient acceptance window (`acceptanceWindow.maxAgeSeconds`, `acceptanceWindow.clockSkewSeconds`) | VTI-TRN-045, VTI-TRN-047 |
| `auth/oob/claim`, `auth/oob/prove` | `0.4`, `0.6` | Responder step-1 and step-2 proofs verify under `authentication` (`operational` key role) | VTI-KEY-087, VTI-KEY-088 |
| `auth/oob/grant` (in `auth/oob/respond`) | `0.5` (`0.5`) | Approver sign-in grant verifies under `authentication` (`operational` key role) and excludes approval tasks from delegated `signingScope` | VTI-KEY-089, VTI-KEY-234, VTI-KEY-235, VTI-SES-044 |
| `auth/oob/redeem` | `0.7` | Supports post-approval decline `reason` (`notAdministrator`) and next-step waiting replies | Appendix F.2 (VTI-OPS-030) |
| `auth/step-up/approve-response` | `0.8` | Step-up approval verifies under `authentication` (`operational` key role) or passkey assertion | VTI-KEY-089, VTI-KEY-234 |
| `task-consent/decision` | `0.3` | Consent decision verifies under `authentication` (`operational` key role) and carries user-verification evidence | VTI-KEY-089, VTI-KEY-234 |
| `vault/sign-trust-task` | `0.4` | Selects proof purpose by task version and enforces bound principal `userVerification` for approval tasks | VTI-KEY-089 |
| `vta/dids/_shared` | `0.5` | Key-role method profiles and cryptographic posture suites (`classical`, `hybrid`, `pq`) | VTI-KEY-172, VTI-KEY-225 |
| `vta/dids/changes/request` (with `request/status`) | `0.2` | A holder of record asks for a rotation, and follows its request; `vta/dids/_shared` 0.7, conventions §22.9 | VTI-VTA-075 |
| `vta/dids/changes/request/decline` | `0.1` | An administrator declines a holder's request | VTI-VTA-075 |
| `vta/contexts/secrets/{changed,adopted}` | `0.3` | A `removed` phase tells a holder that a key it holds was removed, or replaced under the same key identifier, without its switch, and carries its answer; a notice of keys that are gone already ends after 90 days without an answer | VTI-KEY-233, VTI-VTA-063, VTI-VTA-073 |
| `auth/challenge` | `0.2` | Challenge bound to the named subject; the per-subject limit neither refuses nor evicts, issuing statelessly beyond it; no disclosure of whether the subject is enrolled | VTI-SES-002, VTI-SES-005, VTI-SES-007 |
| `auth/step-up/requests/show` | `0.2` (`0.1` during transition) | Read signed by the step-up's subject; any other reading is answered `notFound` without spending the handle; the hand-off travels as a second `expects` entry of the next step carrying the inline request (`auth/step-up/approve-request/0.7`) | VTI-LNK-126, VTI-LNK-129 |
| `acl/_shared` (AclEntry) | `0.5` | Ordinary entry distinguished from delegation (`delegator`), explicit `redelegate`, `claimBy`, recorded `writer`, and `suspension` of a departed writer's dependants | VTI-ACL-002, VTI-ACL-053, VTI-ACL-071, VTI-ACL-073, VTI-ACL-074, VTI-ACL-075, VTI-CLT-014 |
| `acl/{grant,update,show,list}` | `0.5`, `0.6`, `0.5`, `0.6` | Read and write AclEntry 0.5 | VTI-ACL-002, VTI-ACL-050 – 053, VTI-ACL-071, VTI-ACL-073 |
| `acl/swap-key` | `0.3` | Self-service rotation preserves every axis of authority and clears `claimBy` | VTI-CLT-014, VTI-CLT-025, VTI-CLT-029 |
| `acl/revoke` | `0.4` | A removal states the disposition of the removed entry's dependants (adopting entry or suspension; a compromised entry's are all suspended) | VTI-ACL-074 – 076, VTI-ACL-079, VTI-ACL-080, VTI-ACL-083 |
| `acl/change-act` | `0.1` | Moves an entry to other contexts in one write, by an administrator of both; suspends what an entry of a service wrote there and no longer covers | VTI-ACL-050, VTI-ACL-052, VTI-ACL-053, VTI-ACL-074, VTI-ACL-075, VTI-CTX-031, VTI-CTX-032, VTI-CTX-045 |
| `acl/suspended/{list,re-establish}` | `0.1` | Disclosure of suspended dependants to covering administrators, and their re-establishment by an adopting administrator | VTI-ACL-002, VTI-ACL-077 – 079 |
| `voting/_shared` | `0.5` | `ManifestProjection` and the manifest digest over the projection (conventions §10.1); `committedCast`, `revealedCast` and `ticketCount` board entries; `crowdFloor`; `smallGroup` | VTI-VOT-011, VTI-VOT-012, VTI-VOT-014, VTI-VOT-061, VTI-VOT-066, VTI-VOT-067 |
| `voting/election/register` | `0.5` | Registers the manifest or its projection under the projection digest, with `crowdFloor`; refuses a manifest that allows a result before close; a floor of 2 for a small group vote, and only for one | VTI-VOT-012, VTI-VOT-014, VTI-VOT-066, VTI-CRD-053, VTI-VOT-067 |
| `voting/election/ticket-count` | `0.1` | The community's signed count of tickets issued, recorded on the board under every roll rule | VTI-VOT-066 |
| `voting/ballot/cast` | `0.2` | Commits an open cast until close; a receipt's unpublished head is the ballot box's commitment | VTI-VOT-043, VTI-VOT-054, VTI-VOT-061 |
| `voting/board/{read,head,consistency}`, `voting/election/show` | `0.3`, `0.2`, `0.2`, `0.5` | Hourly batch publication until close; consistency proved from any signed head, a receipt's included; `show` answers a registered projection | VTI-VOT-012, VTI-VOT-050, VTI-VOT-054 |
| `voting/result/show`, `voting/election/close` | `0.2` | Result counts revealed casts; reveal before tally on early close; no result below the crowd floor or, where written answers are asked for, below the text threshold | VTI-VOT-061, VTI-VOT-065, VTI-VOT-066 |
| `voting/trustees/decrypt` | `0.2` | Ballot box refuses partial decryption below the crowd floor (`belowCrowdFloor`) or the text threshold (`belowTextThreshold`) | VTI-VOT-065, VTI-VOT-066 |
| `vtc/elections/{create,show,certify}` | `0.6`, `0.9`, `0.2` | Projection digest; crowd floor at creation (`belowCrowdFloor`) and disclosed (`crowdFloor`); no certification while a committed cast is unrevealed or mismatched; a small group vote refused to a group the floor could cover (`smallGroupNotAllowed`) and identified wherever it is shown | VTI-VOT-011, VTI-VOT-061, VTI-VOT-066, VTI-VOT-071, VTI-VOT-090, VTI-VOT-067 |
| `vtc/elections/list` | `0.7` | A small group vote is marked as not secret in a list (`ballotSecrecy`) | VTI-VOT-067 |
| `vta/pcs/{voter/register,vote,vote-encrypted}` | `0.7` | Takes the manifest with its texts and refuses a projection; projection digest, or the earlier whole-manifest digest learnt from the community-published `manifestDigest` (`manifestMismatch`); records a committed cast; a vote is harmless to repeat, and neither its ballot nor its response is kept to answer a repeat; no ticket request for a small group vote until the member has confirmed its warning (`smallGroupNotConfirmed`) | VTI-VOT-011, VTI-VOT-012, VTI-VOT-014, VTI-VOT-041, VTI-VOT-061, VTI-OPS-026, VTI-OPS-060, VTI-VOT-067 |
| `vta/pcs/voter/receipt` | `0.2` | Checks the reveal of the voter's committed cast (`revealed`, `revealMismatch`) and accepts an unpublished receipt head | VTI-VOT-053, VTI-VOT-054, VTI-VOT-061 |
| `voting/trustees/status` | `0.2` | Carries the community's signed count of tickets issued, so that a trustee can check it on a private board | VTI-VOT-066 |
| `vta/pcs/voter/read` | `0.9` | Signs `vtc/elections/show` `0.9`, which answers the digest an election runs under and its crowd floor, and can answer a small group vote | VTI-VOT-011, VTI-VOT-066, VTI-VOT-067, VTI-VOT-090 |
| `vta/pcs/trustee/{enrol,deal,keys,justify}` | `0.5`, `0.6`, `0.6`, `0.6` | Take the manifest or its projection; the key ceremony runs under the digest recorded at enrolment, the projection digest or the earlier whole-manifest one (`manifestMismatch`) | VTI-VOT-011, VTI-VOT-012, VTI-VOT-062 |
| `vta/pcs/trustee/read` | `0.5` | Signs `voting/trustees/status` `0.2` and `voting/election/show` `0.5` | VTI-VOT-012, VTI-VOT-066 |
| `vta/pcs/trustee/decrypt` | `0.3` | Trustee verifies the ticket count itself against the larger of 10 and its deployment's floor (`belowCrowdFloor`), and the casts authorized against the text threshold (`belowTextThreshold`); a floor of 2 only where the manifest recorded at enrolment is a small group vote's | VTI-VOT-065, VTI-VOT-066, VTI-CRD-053, VTI-VOT-067 |
| `vtc/boards/{create,update,show,list}` | `0.2` | Event-scoped board audiences (`event:<eventId>`) | VTI-EVT-250 |
| `vtc/boards/show`, `vtc/boards/ideas/select` | `0.3`, `0.2` | An idea's election shows its crowd floor, that it is a small group vote, and why it will have no result; an idea whose election will never have one can be recorded as not selected | VTI-BRD-033, VTI-BRD-040, VTI-VOT-065 – 067 |
| `vtc/boards/ideas/decide` | `0.3` | An event board's idea election is enfranchised by a `listed` roll, refused at a `hidden` or `anonymous` roster (`rosterNotListable`), and may close early; it is created under the rules of `vtc/elections/create` `0.6` | VTI-EVT-250, VTI-BRD-030, VTI-BRD-031, VTI-VOT-066, VTI-VOT-067 |
| `vta/pcs/member/{enrol-request,enrol-accept,attest}` | `0.2` | Anonymous board, feedback-form class enrolment, and session-seat attestations | VTI-CRD-050 – 052, VTI-EVT-253, VTI-EVT-295, VTI-EVT-309 |
| `vtc/events/{create,update,show,list,publish,cancel}` | `0.4` (`show`, `list` `0.5` for `parties`; `publish` `0.5` for persona-enabled events) | Delegated event sub-identity, guests, recurring series, PCS anonymity, sessions, and `parties` booking scope; a persona-enabled event advertises its scope identity in `anonymity` | VTI-EVT-140 – 313, VTI-BKG-050 |
| `vtc/events/polls/{show,answer}` | `0.2` | Agent-computed scheduling-poll answers and member-override locking | VTI-EVT-274 – 276, VTI-PEV-054 |
| `vtc/events/registrations/register`, `vtc/events/personas/register` | `0.4`, `0.2` | An identified registration on a persona-enabled event carries an attestation; one registration per tag across identified and persona registrations | VTI-EVT-230 |
| `vtc/events/meeting/motions/open` | `0.3` | Refuses a motion at a `hidden` or `anonymous` roster (`rosterNotListable`); the motion's election is created under the rules of `vtc/elections/create` `0.6` | VTI-EVT-262, VTI-VOT-066, VTI-VOT-067 |
| `vtc/events/meeting/show` | `0.2` | A motion says that its election is a small group vote | VTI-EVT-262, VTI-VOT-067 |
| `vtc/events/feedback/_shared`, `vtc/events/feedback/show` | `0.3` | Includes community PCS verification key and deployment parameters on anonymous forms, and the number of the form's class credentials issued (`credentialsIssued`) | VTI-EVT-296, VTI-EVT-313 |
| `vtc/events/feedback/{anonymous/answer,results}` | `0.2` | Refuses answers until the credentials issued reach the floor (`belowFloor`), and withholds the results of a form closed below it (`resultsWithheld`) | VTI-EVT-295 – 297, VTI-CRD-053 |
| `vtc/resources/{create,update,show,list}` | `0.2` | Manager-only rotatable 256-bit `guests`-tier Trigger Link | VTI-RES-013, VTI-RES-014 |
| `vtc/resources/bookings/book` | `0.2` | A booking for an event is admitted by a tier of the resource | VTI-RES-020 |
| `vtc/booking/{bookings/book,slots/list}` | `0.2` | A pending booking holds its slot except a `guests`-tier booking against a `members`-tier booker; pending bookings bounded (`pendingLimitReached`) | VTI-BKG-022, VTI-BKG-041, VTI-BKG-051 |
| `vta/events/invitee/{show,mine/list,withdraw}` | `0.2` | Accepted from a registrant whose registration the host still holds after its invitation left force | VTI-PEV-020, VTI-PEV-023, VTI-PEV-040 |
| `messaging/receipt` | `0.2` | Receipts only to senders with standing or a counted relationship; envelope `deliveryId` of TSP binding `0.3` | VTI-TRN-061 |
| `vta/calendar/connectors/*` | `0.3` (`providers/list` `0.2`; `list` `0.4`) | Multi-context external calendar connectors and sealed `icsBusy` feeds; a `contextId` filter answers every connector that serves the context | VTI-CAL-100 – 132 |

Copyright © 2026 Trust Over IP (ToIP) Contributors  
This work is licensed under a Creative Commons Attribution 4.0 International License.
