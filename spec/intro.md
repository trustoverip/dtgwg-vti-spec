## Introduction

This section is informative.

### The idea in plain terms

Imagine a company where every employee has a keyring. One key opens the
stationery cupboard, another the server cabinet, another the safe. Nobody carries
a master key, because a master key is one lost keyring away from a disaster.
When someone joins a team they get the keys that team needs, and when they
leave, those keys stop working — not because they hand them back, but because
the locks stop recognising them.

Now imagine the same company has to work with a hundred other companies, none
of whom share a building, a keyring, or a security desk. Someone from another
firm arrives and says they are authorised to collect a document. How do you
check? You can look at their card. You can ring their office. What you cannot
do is assume that because their card is genuine, they still work there, or
that the person holding it is the person it was issued to.

That is the problem this specification is about. The keys are cryptographic,
the buildings are organisations, and the cards are credentials — but the
questions are the old ones: **who is this, what are they allowed to do, who
says so, and is that still true right now?**

#### The three things that go wrong

Almost everything in this document exists to prevent one of three failures,
and each is easier to understand than the machinery that prevents it.

**A key that opens too much.** The simplest failure and the most common. An
application is given access to everything because giving it access to exactly
what it needs was harder. This specification's answer is the **trust context**:
a boundary you put things inside, so that authority is always authority over
*something in particular* rather than authority as such.

**A credential that says more than it knows.** A signature proves who wrote a
document and that nobody changed it. It does not prove that the writer was
entitled to write it, that they still are, or that the thing they described is
still the case. A letter signed by a manager who left last year is perfectly
genuine and completely worthless. Much of this document is about keeping *this
was signed by them* and *they are allowed to do this* as separate questions,
because systems that merge them fail in ways that look like success.

**A system that works in pieces and fails as a whole.** Every component can be
correct and the arrangement still be wrong. A privacy-preserving proof, carried
under a name that never changes, is not private. A task that completes exactly
as specified has not necessarily achieved what it was invoked to achieve. This
is the hardest of the three, because there is nobody to blame: each part is
doing its job. The Composition Requirements chapter exists for it.

#### Why the writing is careful

Several requirements here prohibit something that is easy to build, widely
done, and wrong only under conditions you will not meet during testing. Those
requirements are written as prohibitions rather than recommendations, and each
carries a *Rationale* paragraph saying what goes wrong without it — usually
because the obvious simpler version has already been built somewhere and has
already failed.

If a requirement seems fussy, the rationale is where to look before deciding it
is.

### What this specification covers

A [[ref: VTI]] is the running infrastructure in which Decentralized Trust Graph
(DTG) components are composed into an operating trust system. This
specification defines:

- **the common model** every node shares — [[ref: trust context]]s, the
  authority model built over them, identity and keys, transports and delivery,
  sessions, the [[ref: client]] lifecycle, the operation surface, and credential
  handling;
- **the nodes** themselves — the [[ref: VTA]], the [[ref: VTC]], the
  [[ref: VTN]] and the supporting hosts — and, where two of them could each
  plausibly own an authority decision, which one actually does;
- **the composition requirements** — properties that must hold across a
  complete interaction and that no single component specification can
  establish.

### What this specification does not cover

VTI does not define identifier methods, credential data models,
[[ref: trust task]] definitions, transport protocols, or governance frameworks. It
references those specifications and states how they compose. Where a
requirement belongs to a component specification, this document says so rather
than restating it.

### The vocabulary in one paragraph

A [[ref: principal]] — a person, an organisation or a software agent — is
represented by a [[ref: VTA]], which holds their keys and organises what it
holds into [[ref: trust context]]s. A [[ref: client]] acts under authority the
VTA granted it, recorded in an [[ref: access control entry]]; so does any other
[[ref: delegate]]. A client with no standing yet begins with a
[[ref: bootstrap identity]] and rotates off it. Authority in a context may be
unrestricted, in which case the entry is a [[ref: super-administrator]], or
scoped to part of the tree, in which case it is a [[ref: context administrator]]
of that subtree. Sensitive operations may additionally require the caller to
re-prove control — [[ref: step-up]] — or require a different party, an
[[ref: approver]], to give [[ref: consent]]. Nodes reach each other through a
[[ref: mediator]] and depend on [[ref: host service]]s, and each node and client
is run by an [[ref: operator]] — the boundary within which two services are one
trust domain. A [[ref: VTC]] decides
who is a [[ref: member]] of a community and publishes to a
[[ref: trust registry]] so that other communities can extend
[[ref: recognition]]. A [[ref: VTN]] aggregates communities and other networks
into a curated set, where an entry — a [[ref: listing]] — is the network's to
make and need not be agreed to by the party listed. Everything above is a
component or a node; what happens when they are operated together is
[[ref: composition]], and a property that no component can establish on its own
is a [[ref: composition-owned requirement]]. Where the evidence does not settle a
question, the answer is [[ref: indeterminate]], which is a result rather than
an error.

### This specification is written first

This document states how a Verifiable Trust Infrastructure is to work. It is
not a description of any existing implementation, and where a running system
behaves differently, it is the system that diverges.

That direction matters more here than it does for a specification written after
the fact. Several requirements in this document prohibit an encoding or a
default that is easy to implement, widely used, and wrong in a way that only
appears under adversarial conditions — an authority inferred from an empty
collection, a query direction supplied by default, a send reported as
successful because nothing objected. A specification written to describe such
an implementation would record the behaviour and add a warning. This one states
the behaviour that is correct and treats the difference as work to be done.

Known divergences between this specification and implementations are recorded
in Appendix F. The register exists so that the difference is visible and
tracked rather than argued about, and so that a reader evaluating an
implementation knows which requirements to ask about. An entry in it is a
statement about the implementation, never a qualification of the requirement.

### Structure of this document

The specification is in four parts.

| Part | Chapters | Binds |
|---|---|---|
| **A — Foundations** | Introduction; Terminology; Architecture and conformance targets | nothing normatively; fixes the vocabulary and names the targets |
| **B — The common model** | Trust contexts; Access control and authority; Approvals, consent and step-up; Audit; Identity and DIDs; Key roles and assurance levels; Key custody, rotation and recovery; Transports, messaging and delivery; Notifications; Sessions and authentication; Client onboarding and lifecycle; Trigger links; Operation surface; Credentials and presentations | each node type as the Conformance chapter's targets table assigns its profiles (`Core` is optional for a Mediator, a Host service and a Trust registry) |
| **C — Node specifications & optional profiles** | **Core agent & community:** The Verifiable Trust Agent; The Verifiable Trust Community; Membership lifecycle and community credentials; Trust registries and cross-community recognition.<br/>**Optional agent profiles:** The member's calendar; Events hosted by a person; The Human Context Protocol at an agent; Agent payments.<br/>**Optional community profiles:** The Verifiable Trust Network (curation role); The community directory and groups; Community voting; Community boards; Community badges; Community events; Community booking pages; Community resources | the named node target and claimed optional profiles |
| **D — System properties** | Composition requirements; Operational and assurance requirements; Considerations; Conformance; References; Appendices A–J | the deployment and the relying party |

A node type's chapter in Part C states what it adds to the common model, not
what it replaces in it. The Conformance chapter states which parts each target
implements.

### How requirements are stated

Normative statements carry stable identifiers of the form `VTI-<AREA>-<nnn>` —
for example `VTI-CTX-016`. The area is a three-letter code for the subject
matter, listed in the Conformance chapter, and the number is allocated in order
within its area.

Identifiers are permanent. A withdrawn requirement is marked withdrawn rather
than renumbered, and an identifier is never reused for different text. This is
what allows a conformance test, an implementation's conformance claim, and an
independent assessment to cite the same requirement without any of them having
to agree on the document's structure.

Paragraphs marked *Rationale* record why a requirement is written as it is.
They carry no normative force. They are kept in the document because the common
failure mode for these requirements is a reader reasonably concluding that the
obvious simpler formulation would do — and in most cases the simpler
formulation is one that has already been implemented, and has already failed.

### Reading this document for a purpose

| If you are | Read |
|---|---|
| Deciding whether VTI fits your ecosystem | This chapter, then Architecture and conformance targets |
| Implementing a client | Client onboarding and lifecycle; Sessions and authentication; Operation surface; Trigger links, for a wallet or agent reader that dispatches links |
| Implementing or operating a core VTA | Trust contexts; Access control and authority; Approvals, consent and step-up; Audit; Identity and DIDs; Key roles and assurance levels; Key custody, rotation and recovery; The Verifiable Trust Agent; Operational and assurance requirements |
| Adding agent calendar or person-hosted events to a VTA | The Verifiable Trust Agent; Notifications; The member's calendar; Events hosted by a person |
| Serving a principal's context to external AI clients as an HCP provider | The Verifiable Trust Agent; The Human Context Protocol at an agent; Access control and authority; Trigger links; Approvals, consent and step-up; Audit; Appendix F |
| Letting agents pay, or holding a community card | The Verifiable Trust Agent; Agent payments; Approvals, consent and step-up; Audit; for a community card, The Verifiable Trust Community and The community directory and groups |
| Implementing or operating a core VTC | Trust contexts; Access control and authority; Approvals, consent and step-up; Audit; Key roles and assurance levels; The Verifiable Trust Community; Membership lifecycle and community credentials; Trust registries and cross-community recognition |
| Adding optional community features (directory, voting, boards, badges, events, booking, resources) | The Verifiable Trust Community; Credentials and presentations (for PCS anonymous class attestations); and the chapters for the profiles offered: The community directory and groups; Community voting; Community boards; Community badges; Community events; Community booking pages; Community resources |
| Curating communities into a network | The Verifiable Trust Community; The Verifiable Trust Network; Trust registries and cross-community recognition |
| Assessing a deployment | Composition requirements; Conformance; Appendix E |
| Writing a governance framework | Access control and authority; Approvals, consent and step-up; Governance Considerations |

### Specification Versioning

This specification distinguishes two version numbers that read as if they mean the same thing but do not:

- **`_Version:_`** states the version of VTI that the working group is converging toward — the number a wider ratifying body confirms when this specification reaches Working Group Approved Deliverable or ToIP Approved Deliverable status. It changes only when the specification is re-targeted, not with each Working Draft revision.
- **`_Document Status:_`** carries the semantic version of *this Working Draft* — `Working Draft MAJOR.MINOR.PATCH` — and is what editors and implementers use to coordinate day-to-day while the specification converges.

Document Status follows [Semantic Versioning 2.0.0](https://semver.org/):

- **MAJOR** — a change that breaks conformance for existing implementations, such as removing or tightening a MUST requirement, changing the semantics of an existing requirement, or withdrawing a conformance target or profile.
- **MINOR** — a backward-compatible addition, such as a new OPTIONAL or MAY requirement, a new profile, or a new informative chapter.
- **PATCH** — an editorial or clarifying change with no effect on conformance.

Before this specification's first ratification, a breaking change MAY be released as a MINOR increment instead of a MAJOR one, and `Document Status`'s MAJOR component MUST NOT advance past `0` until ratification — SemVer 2.0.0 §4 already treats `0.y.z` as carrying no compatibility guarantee, so there is no need to spend a MAJOR increment confirming that. See [Ratification and the Stable Release Line](#ratification-and-the-stable-release-line) below for what happens to `Document Status` and `_Version:_` at and after ratification.

> **Note on cross-specification versioning:** VTI composes companion specifications — including [DTG-CRED] and [TRUST-TASKS] (see [References](#references)) — that are versioned independently of VTI and of each other, each using the same `_Version:_` / `_Document Status:_` split; a MAJOR release of one does not imply, require, or correspond to any particular release of another. Where this specification's conformance requirements depend on a mechanism defined by a companion specification, this specification states the minimum Document Status of that companion specification with which VTI's stated Document Status is compatible, and the companion specification is expected to do the same in reverse. Implementers integrating multiple specifications MUST check the stated minimums rather than assuming that matching or adjacent version numbers imply compatibility. Minimum compatible versions for [DTG-CRED] and [TRUST-TASKS], whose citations are fixed in [References](#references): VTI-CMP-022, VTI-CMP-023 and VTI-CRD-032 require the first Document Status of [DTG-CRED] that defines `taskDigestMultibase`, and the first Document Status of [TRUST-TASKS] that defines outcome evidence for a cited exchange. VTI-TRN-045 and VTI-TRN-047 take an advertised acceptance window from the first Document Status of [TRUST-TASKS] whose discovery definition carries one; before it, VTI-TRN-045's fallback applies to every recipient. *Editor's note: these minimums are pending — each definition is proposed for its specification and not yet released; the Document Status values are recorded here once they are.*
>
> `_Version:_` is set to `1.0`, the release VTI is converging toward; it is not yet ratified.

#### Ratification and the Stable Release Line

At the moment a wider body ratifies this specification as a Working Group Approved Deliverable or ToIP Approved Deliverable, `Document Status`'s MAJOR component crosses from `0` to `1`, the header's status label changes from `Working Draft` to the ratified label, and `_Version:_` is confirmed at the matching `MAJOR.MINOR`. From that point on, `_Version:_` and `Document Status`'s `MAJOR.MINOR` carry the same value — they differ only in the status label — until a breaking change resumes drafting toward the next MAJOR: `Document Status` advances to the new `MAJOR.0.0` immediately, but `_Version:_` stays at the last-ratified release until that new line is itself ratified. This is the same convention adopted across the DTGWG's specifications; see [Ratification and the Stable Release Line](https://github.com/trustoverip/dtgwg-trust-tasks-spec/blob/main/spec/body.md#ratification-and-the-stable-release-line) in the Trust Tasks specification for the full rationale.

This section governs the version of *this document*. Compatibility between peers at the operation level — negotiating a common operation version, refusing one that is unsupported, and maintaining a version floor — is a separate, already-specified concern: see VTI-OPS-005 and VTI-OPS-043 through VTI-OPS-047 in [Operation Surface](#operation-surface), and the conformance-claim rules VTI-CNF-002 and VTI-CNF-008 in [Conformance](#conformance).

## Requirements Language

The key words “MUST”, “MUST NOT”, “REQUIRED”, “SHALL”, “SHALL NOT”, “SHOULD”,
“SHOULD NOT”, “RECOMMENDED”, “NOT RECOMMENDED”, “MAY”, and “OPTIONAL” in this
document are to be interpreted as described in BCP 14
[RFC 2119](https://datatracker.ietf.org/doc/html/rfc2119)
[RFC 8174](https://datatracker.ietf.org/doc/html/rfc8174) when, and only when,
they appear in all capitals, as shown here.
