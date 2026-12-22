## The Verifiable Trust Agent

This section is normative.

### In plain terms

A VTA is the safe, and the person who operates it on your behalf.

It holds the keys, so the first rule is that the keys do not leave: a caller
asks it to sign something rather than asking for the key to sign with. That
difference is what makes withdrawing access mean anything — take away a key
someone is holding and they still have it, while taking away permission to ask
takes effect immediately.

It also delegates. An assistant acting for you gets its own identity, its own
narrow permissions and its own record, rather than borrowing yours. An
assistant using your credentials is not a delegate; it is a copy of you, and
you cannot revoke it without revoking yourself.

### What this chapter defines

This chapter specifies what a VTA does beyond the common model. It is the key,
credential and authority root for its principal, and every requirement here
follows from something else in a deployment depending on that.

### Custody

**VTI-VTA-001** — A VTA MUST hold its root derivation material within a
protection boundary, and MUST NOT export it other than through the backup
mechanism specified in this chapter.

**VTI-VTA-002** — A VTA MUST perform key operations on behalf of an authorized
caller rather than exporting the key for the caller to use.

**VTI-VTA-003** — Where a VTA supports exporting derived key material, that
export MUST be gated by a capability distinct from the capability to use the key,
and MUST be audited.

*Note.* No capability permits the export of an `attestation` or `update` key:
VTI-KEY-110 and VTI-KEY-113 permit them to leave the VTA only in its own backup, at
level 2, and never at level 3.

*Note.* `key-export` is a capability of the kind this requirement names.
`context-secrets-release` is another, narrower one: it releases the keys of one
context's DID only, under the bounds of VTI-CTX-030 through VTI-CTX-036, and is
audited as an export.

*Rationale.* The distinction in VTI-VTA-002 is what makes revocation
meaningful. A caller that holds a key retains it after its authority is
withdrawn; a caller that can ask for an operation loses the ability at the
moment the entry changes.

### The signing oracle

A VTA signs on behalf of its principal at the request of a delegate. What it
agrees to sign is therefore an authorization decision, not a cryptographic one.

**VTI-VTA-004** — A VTA MUST NOT sign material whose structure it cannot parse
and constrain. A request to sign opaque octets MUST be refused.

**VTI-VTA-005** — Before signing, a VTA MUST verify that the material is
well-formed for its stated type, that its stated issuer is the principal, and
that its audience and subject are within what the requesting entry authorizes.

**VTI-VTA-006** — A VTA MUST record what it signed, for which caller, under
which authority.

**VTI-VTA-007** — A capability to request signing of a constrained document
type MUST be distinguishable from a capability to request signing generally,
and a node MUST NOT satisfy a request of the second kind under a grant of the
first.

**VTI-VTA-008** — A VTA MUST hold the `attestation` and `update` keys of its own
identity, and of every VTC and VTN provisioned on it, wherever that identity is at
key assurance level 2 or 3, with the custody VTI-KEY-110 and VTI-KEY-113 require at
its level, and MUST be the only party that signs with them.

**VTI-VTA-009** — A VTA MUST sign with an `attestation` key only material it has
parsed as an attestation artefact (VTI-KEY-080, VTI-KEY-082) of the identity whose
key it is, requested under a capability that gates attestation-artefact signing
for that identity (VTI-VTA-007). It MUST NOT sign an attestation artefact with a
key of any other role, and MUST NOT sign any other material with an `attestation`
key.

*Rationale.* A signing oracle that will sign anything is a general-purpose
forgery service for its principal, reachable by whichever delegate holds the
capability. The constraint is what makes delegation to an agent survivable: a
compromised agent can produce documents of the shapes it was authorized to
produce, addressed to the parties it was authorized to address, and nothing
else. Blind signing removes every one of those bounds at once, and does so
invisibly, because the resulting signature is indistinguishable from an
intended one.

*Rationale for VTI-VTA-008 and VTI-VTA-009.* The keys whose signatures others
rely on without asking — the `attestation` keys that sign a community's
credentials and status lists, and the `update` keys that control what its
identifier means — are the keys this chapter's custody requirements exist for.
Holding them in the VTA, rather than in the process that serves the
community's traffic, means a compromise of that process yields a caller of this
oracle, bounded by VTI-VTA-004 through VTI-VTA-007, rather than a holder of the
key. The VTA's own identity follows the same key roles (VTI-KEY-070) at level 2 and 3: it issues
credentials under its `attestation` key and signs its own messages under its
`operational` key. A VTA identity at level 1 is conformant, and is raised in place
rather than replaced when its operator wants more (VTI-KEY-147). For a VTA's own
identity, level 2 separates what the VTA signs by role without separating custody,
since the VTA is its own service process; level 3 is what protects it against its
own compromise or loss.

### Credentials held for the principal

**VTI-VTA-010** — Every credential a VTA holds MUST belong to a trust context.

**VTI-VTA-011** — The ability to receive a credential and the ability to remove
one MUST be separately gated.

**VTI-VTA-012** — A VTA MUST NOT present a credential on the principal's behalf
except under authority that covers both the credential's context and the act of
presenting.

*Rationale for VTI-VTA-011.* Receiving a credential adds to what a principal
holds; removing one destroys evidence the principal may need. A consumer that
should be able to do the first is not thereby a consumer that should be able to
do the second.

### Context and key authority

**VTI-VTA-020** — A VTA MUST be the only node that creates trust contexts and
derives keys for its principal, as required by VTI-ACL-090.

**VTI-VTA-021** — A VTA MUST retire a data room's identity that it holds — its
final revocation list withdrawing every credential the room issued, then the
identity deactivated (VTI-KEY-064) — when the room's current owner asks it to,
as the room's own authority establishes that owner, and MUST NOT decide who may
retire a room from who created its identity. It MUST refuse when it does not
hold the room's keys, and MUST answer a repeated request with the outcome of the
first. Retiring a room MUST NOT require authority to delete identifiers in the
room's trust context, and withdrawing the VTA's record of the retired identity
remains an administrator's act.

*Rationale for VTI-VTA-021.* A room's ownership can move — handed over, or
claimed by a nominated successor — so the party that minted its identity is not
necessarily the one that may end it, and the room's authority chain already says
who is. Ending a room is a room operation, decided by its owner (for a community
room, under the community's own governance, VTI-APV-025) and carried out by the
custodian of its keys as one step, so that no caller sequences key operations it
cannot finish. Deleting the identity instead would make it unresolvable, which is
what VTI-KEY-064 forbids.

### Provisioning integrations

A VTA provisions the identities of the infrastructure its principal depends on
— mediators, hosts, agents — and hands each one its key material.

**VTI-VTA-030** — Private key material for a provisioned identity MUST be
delivered sealed to the holder, such that a party relaying it cannot read it.

**VTI-VTA-031** — A provisioning bundle MUST be accompanied by a verification
value transmitted over a channel distinct from the bundle, and the holder MUST
verify it before use.

**VTI-VTA-032** — Provisioning MUST NOT confer authority. Any authority the
provisioned identity is to hold MUST be recorded as an access control entry.

**VTI-VTA-033** — A provisioning bundle MAY carry the `operational` and
`messaging` keys of the identity it provisions, and MUST NOT carry an
`attestation` or `update` key.

*Rationale for VTI-VTA-031.* Sealing protects the material from the relayer;
it does not tell the holder that the bundle they opened is the one that was
sealed for them. The second channel is what closes that, and it is required
rather than recommended because the relaying party is precisely the party in a
position to substitute.

**VTI-VTA-063** — A VTA that is the [[ref: key owner]] of an identity with a
[[ref: holder of record]] (VTI-KEY-227) MUST tell the holder of every change to the
keys it holds — before publication of a key it adds (VTI-KEY-228), at the switch,
and at removal with the time until which the holder must keep decrypting with the
removed key — and MUST record the holder's acknowledgement before the next phase.
The notice and the acknowledgement MUST travel over a channel that does not depend
on the keys being changed, such as between the VTA and the holder's own VTA
credential, and the notice MUST NOT carry private key material: the holder fetches
the keys as VTI-VTA-030 requires.

**VTI-VTA-064** — A component that installs re-delivered key material into an
already configured holder MUST change the holder's key material and nothing else.
It MUST NOT reset or rewrite any other setting of the holder — its access control
mode, administrator, cross-origin policy, privacy mode or extensions among them —
and where installing the material would require another setting to change, it MUST
show the change and require the operator's confirmation.

*Rationale for VTI-VTA-063 and VTI-VTA-064.* Provisioning was written as a one-off:
deliver the keys, and the holder holds them. Keys change, and the holder that
signs and decrypts with them is the party that must act on the change, so the VTA
has to tell it, on a channel that still works while the keys it would use are in
flux. Re-delivery is how every such change, and every recovery from one, reaches
the holder; a re-delivery that also rewrites the holder's configuration turns a key
recovery into a silent change of its access control, as happened when a mediator
re-installed its keys after a raise.

**VTI-VTA-034** — A VTA MUST let its operator configure the identifier form in
which it presents the durable identities it creates (VTI-KEY-165): `did:webvh`
or the `did:scid:vh:1` form. The default MUST be `did:webvh`. A request to
create an identity MAY name a form, and a VTA MUST then use that form in
place of any configured one. A VTA MUST refuse to create an identity in the
`did:scid` form when it cannot have the log witnessed from its first version
(VTI-KEY-165).

**VTI-VTA-035** — A VTA MUST let its operator configure whether a new
`did:webvh` log lists its `did:scid` form in `alsoKnownAs` (VTI-KEY-166), and
the default MUST be to list it. A request MAY override the configuration,
except where the identity is presented in the `did:scid` form.

**VTI-VTA-036** — A VTA MUST apply, for each identity it creates, the first of
these that states a value: the request; the configuration of the VTC the
identity is created for, where there is one (VTI-VTC-004); the VTA's own
configuration; the defaults of VTI-VTA-034 and VTI-VTA-035. It MUST report in
its response to the request the form it presented and whether it listed the
alias.

**VTI-VTA-037** — A VTA MUST let a caller authorised to update a `did:webvh`
identity it holds the update authority for list or remove that log's
`did:scid` alias (VTI-KEY-167) by asking for it by name, without supplying the
document or the DID URL, and MUST derive the DID URL itself. It MUST gate the
request as it gates any other update to that identity, and MUST NOT publish a
version that changes nothing.

**VTI-VTA-038** — A VTA MUST let a caller authorised to update a `did:webvh`
identity it holds switch the form in which the VTA presents it (VTI-KEY-168),
in either direction, gated as any other update to that identity. It MUST
refuse a switch to the `did:scid` form while the log's latest version does not
list the alias or is not witnessed (VTI-KEY-165), and MUST NOT list the alias
or add witnesses as part of the switch; MUST refuse to
switch the VTA's own identity or one it holds as another node's durable
identity; and MUST refuse a switch to the form already presented. On a switch
it MUST re-point to the new form every trust context whose primary DID is
either form of the log, and MUST report the form it now presents.

**VTI-VTA-039** — When it switches an identity, a VTA MUST migrate
(VTI-KEY-169) the standing it has itself recorded for either form of that
identity — access control entries, consent grants, passkeys and the holder of
each credential it has issued — to the form it now presents, in the same
change as the switch, and MUST end the sessions open under the former form.

*Rationale for VTI-VTA-034 to VTI-VTA-039.* The VTA is the only node that
creates durable identities (VTI-VTA-020), so it is the one place where a
deployment's choice of form takes effect. The choice is configuration rather
than a fixed rule because the forms trade off differently by deployment: the
`did:webvh` form names its host and is what every existing peer expects, while
the `did:scid` form survives a move of the log. Reporting what was applied lets
a caller that named nothing find out what it got without resolving the new
identity. VTI-VTA-037 extends the choice to identities that already exist, and
puts the derivation of the DID URL in the VTA because its `src` encoding is the
part a client gets wrong; refusing an empty version matters because every
version of a pre-rotation log moves its update key. VTI-VTA-038 keeps the
switch apart from listing the alias for the same reason: listing rotates the
update key and is consented to as an update, while a switch publishes nothing,
so a caller who wants both asks for each. The VTA is both the holder of the
identity and the node that recorded its own standing for it, so VTI-VTA-039
has it migrate that standing with the switch rather than leave its own records
to recognition; the identity's peers carry theirs by recognition, or migrate
them when the subject asks.

### Delegation to software agents

**VTI-VTA-040** — A software agent acting for the principal MUST have its own
identifier and its own access control entry, and MUST NOT operate under the
principal's own credential.

**VTI-VTA-041** — An agent SHOULD be scoped to a trust context of its own.

**VTI-VTA-042** — A VTA MUST provide a means of immediately withdrawing an
agent's authority, and that means MUST cover every grant within the agent's
scope, as required by VTI-ACL-081 and VTI-ACL-082.

**VTI-VTA-043** — Every action a VTA performs at an agent's request MUST be
recorded such that the principal's operator can observe what the agent did.

**VTI-VTA-044** — An entry a VTA writes for a software agent SHOULD state the
purposes the agent's task needs (VTI-ACL-100) rather than `any`, and a VTA that
offers its operator a way to delegate to an agent SHOULD ask for them.

*Rationale for VTI-VTA-040.* An agent operating under the principal's own
credential cannot be revoked without revoking the principal, cannot be
distinguished from the principal in any audit trail, and cannot be narrowed. It
is not a delegate; it is a copy.

### Backup, restore and succession

**VTI-VTA-050** — A backup MUST be encrypted, and MUST NOT be usable without
material held separately from it.

*Note.* What a backup restores depends on each identity's key assurance level
(VTI-KEY-194). At level 1 and level 2, the identity's keys are in the VTA's backup
(VTI-KEY-112), and a restore brings the identity back as it was. At level 3,
`attestation` and `update` keys are generated rather than derived, and are never
part of a backup (VTI-KEY-110, VTI-KEY-112, VTI-KEY-116): a VTA restored from a
backup recovers those identities through their recovery keys, publishes new
`attestation` keys, and re-issues (VTI-KEY-117).

**VTI-VTA-051** — A restore MUST be recorded in the audit trail, and a node MUST
be able to report that its current state derives from a restore and from when.

**VTI-VTA-052** — Where a VTA supports succession — the transfer of control to
another party on the principal's incapacity — the process MUST require
authority at least equal to the authority it confers, and MUST be auditable
after the fact by the receiving party.

*Rationale for VTI-VTA-051.* A restore silently reinstates authority as it
stood at the time of the backup, including entries revoked since. Recording the
restore is what allows the difference to be reconciled deliberately rather than
discovered later as a grant nobody remembers making.

### The operator surface

**VTI-VTA-060** — An operator MUST be able to enumerate every access control
entry, every delegated agent and every active session on their VTA.

**VTI-VTA-061** — An operator MUST be able to terminate any session and withdraw
any entry.

**VTI-VTA-062** — Every action a VTA performs on the principal's behalf MUST be
recorded such that the operator can observe it.

*Rationale.* An action that cannot be observed cannot be governed, and a
control the operator cannot reach is a control that belongs to whoever operates
the software rather than to the principal it acts for.
