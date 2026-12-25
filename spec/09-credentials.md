## Credentials and Presentations

This section is normative.

### In plain terms

A credential is a letter someone signed about somebody else.

Checking the signature tells you the letter is genuine and unaltered. It does
not tell you three things you probably wanted to know: whether the signer was
entitled to write it, whether they still are, and whether the person handing it
to you is the person it was written about.

The last of those is why presenting a credential is a conversation rather than
a delivery. The verifier picks a fresh number, the holder proves control of the
subject over it, and only then does the letter count for anything. Without that
step a credential is a bearer token: whoever picks it up — from a log, a relayed
message, a stolen laptop — can present it as their own.

### What this chapter defines

This chapter binds the DTG [[ref: VC]] specifications to VTI's requirements. It
does not restate credential data models: it states what a VTI node does when it
issues, holds, presents or verifies one.

### Issuance

**VTI-CRD-001** — An issuer MUST hold authority to issue in the context the
credential belongs to.

**VTI-CRD-002** — A credential MUST identify its issuer by a resolvable
identifier, and a verifier MUST resolve it rather than relying on a name
carried in the credential.

*Note.* Where the issuer is a VTA, a VTC or a VTN, the credential is an attestation
artefact. Where the issuer's identity is at key assurance level 2 or 3, a verifier
selects the issuer's key by role and refuses one that is not an `attestation` key
(VTI-KEY-080, VTI-KEY-094, VTI-KEY-101); whatever the level, the verifier's policy
decides the minimum level it accepts (VTI-KEY-200).

**VTI-CRD-003** — A credential MUST identify its subject in a form that permits
a verifier to establish, at presentation, that the presenter controls it.

### Status and revocation

**VTI-CRD-010** — A credential whose validity can change during its lifetime
MUST carry a status mechanism.

**VTI-CRD-011** — A verifier MUST check status before relying on such a
credential.

**VTI-CRD-012** — Where status cannot be determined, the outcome MUST be
indeterminate as required by VTI-CMP-080, and MUST NOT default to valid or to
revoked.

**VTI-CRD-013** — A status mechanism MUST NOT require a query that identifies
the individual credential or its subject to the party answering it.

**VTI-CRD-014** — The set a status query is answered over MUST be large enough
that observing the query does not identify the subject, and an issuer MUST NOT
allocate that set in a way that reconstructs the identification — by issuing a
set per subject, per cohort, or in an order that follows issuance.

*Rationale for VTI-CRD-013.* A status check that names the credential tells the
issuer, on every use, which of its subjects is transacting and roughly with
whom. The privacy cost is paid by the subject and collected by the issuer, and
it accrues precisely because the verifier did the responsible thing.

*Rationale for VTI-CRD-014.* A status list is a privacy measure only while the
crowd is real. An issuer that allocates a list per subject, or allocates
sequentially so that position implies issuance time, has built a mechanism with
the shape of herd privacy and the behaviour of a unique identifier — and the
verifier doing the responsible thing is the one generating the signal.

### Presentation

**VTI-CRD-020** — A presentation MUST name its audience, and the audience MUST
be the party the presentation is made to.

**VTI-CRD-021** — A verifier MUST establish that the presenter controls the
subject of each credential presented. A binding declared in the payload MUST
NOT be accepted in place of one established by the protocol.

**VTI-CRD-022** — The verifier MUST issue a single-use challenge bound to
itself, and MUST refuse a presentation whose holder proof does not commit to
that challenge.

**VTI-CRD-023** — A credential or set of credentials MUST NOT be accepted as
evidence of the presenter's identity without the proof of possession required by
VTI-CRD-021 and VTI-CRD-022.

*Rationale.* Without proof of possession, a credential is a bearer token:
anyone who captures it — from a relayed exchange, an audit log, a compromised
device — holds a replayable impersonation of its subject. The credential
formats do not make this mistake; compositions do, by treating a valid
signature over a valid credential as though it were an authenticated session.

**VTI-CRD-024** — Where a presentation arrives through a foreign-protocol
interface (VTI-OPS-095), the audience of VTI-CRD-020 MUST be the verifier's
identifier in that protocol — for OpenID4VP, its client identifier, prefix
included — and the challenge of VTI-CRD-022 MUST be one the exchange's own
beginning task issued.

**VTI-CRD-025** — The presenter whose control VTI-CRD-021 establishes is the
holder of the presented credential. Where a presentation is made into an
exchange another party began, the verifier MUST NOT treat the holder as that
party unless the protocol binds the two, and MUST record them separately.

*Rationale for VTI-CRD-025.* A wallet presenting into an exchange that someone
else began — the usual shape when a person scans a code shown by the device they
are applying from — proves possession of its own key and nothing about who
showed the code. Anyone who can see the code can answer it. Recording the holder
and the party who began the exchange as one identity would turn a relayed
presentation into an impersonation; recording them apart leaves the decision of
how much the link is worth with the policy that consumes the evidence.

### What verification establishes

**VTI-CRD-030** — Successful verification MUST be treated as establishing the
provenance and integrity of the credential at the time it was issued, and
nothing further. See VTI-CMP-030.

**VTI-CRD-031** — Where a relying decision depends on the issuer's authority at
the time of the decision, the verifier MUST establish that separately, as
required by VTI-CMP-032.

**VTI-CRD-032** — Successful verification of a credential that cites a Trust
Task exchange MUST NOT be treated as establishing that the exchange completed.
Completion is established only by the outcome evidence VTI-CMP-022 requires.

### Minimisation

**VTI-CRD-040** — A verifier MUST NOT require disclosure beyond what the
relying decision needs.

**VTI-CRD-041** — Where a credential supports selective disclosure, a holder
SHOULD present only the attributes the decision requires, and a verifier MUST
NOT refuse a presentation solely because it was selectively disclosed.

**VTI-CRD-042** — A verifier MUST NOT retain presented attributes beyond what
the decision and its audit record require.

**VTI-CRD-043** — A verifier MUST NOT disclose presented attributes, or the
fact of a presentation, to a third party except where the decision requires it
and the holder was told so before presenting.

### Anonymous class attestations and scoped tags

Several community workflows — elections (Community Voting), anonymous or persona
event registrations, anonymous event boards, anonymous feedback forms, and
anonymous session seats (Community Events) — let a member prove membership of a
class and prevent duplicate actions within one scope without identifying which
member acted. They share one ceremony over a predicate credential system [PCS].

**VTI-CRD-050** — A node issuing class credentials under a predicate credential
system [PCS] MUST use a dedicated protocol key (VTI-KEY-078, VTI-KEY-079) per
purpose, and MUST issue each credential blind so that the issuer cannot link the
issued credential or any attestation made with it to the requesting member.
Eligibility MUST be checked against live membership records at issuance, and a
member's VTA MUST derive its holder secret for each purpose independently of
every other purpose.

**VTI-CRD-051** — An attestation made with a class credential toward a scoped
context (one election, one event, or one feedback form, each given an identity
used for nothing else) MUST produce a deterministic **tag** determined by the
holder's secret and that scope alone: identical across repeat actions by the
same holder in that scope, and cryptographically unlinkable across different
scopes or holders.

**VTI-CRD-052** — An attestation MUST be bound to the operation document
carrying it (the target scope, the operation type, the document identifier and
its one-time signing key) and MUST NOT be accepted twice. A node receiving an
attestation MUST verify it cryptographically under the verification key of the
class credential's issuer — its own, where it issued the class — and MUST check
that the attested class is a live class eligible for the scope, before acting
on it; presence and binding alone MUST NOT suffice. A document carrying an
anonymous attestation MUST be signed by an ephemeral key generated for that
document alone and discarded after use, MUST NOT be sent over a session or
identifier linked to the member, and SHOULD be submitted directly by the client
after a randomised delay so issuance and use cannot be paired by timing.

**VTI-CRD-053** — A node MUST NOT open or disclose an anonymous interaction
whose eligible class holds fewer than the deployment's minimum anonymity crowd
floor, which MUST NOT be below 10 except where a chapter explicitly permits a
disclosed lower threshold for written survey answers (VTI-VOT-065) or a small
group vote, whose voters are told it is not secret and confirm it
(VTI-VOT-067).

**VTI-CRD-054** — Every operation authenticated solely by an anonymous class
attestation (or sent by a guest without standing) MUST be charged to the node's
resource budget for senders without standing (VTI-TRN-029), never to a member's
or client's budget, and audit records MUST NOT pair a member identifier with a
tag or expose a tag to viewers.
