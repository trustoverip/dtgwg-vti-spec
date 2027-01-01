## Approvals, Consent and Step-Up

This section is normative.

### In plain terms

**Acting** is separate from **approving**. The person who writes the cheque
and the person who countersigns it are doing different jobs, and an approver
who can also act is not a control.

Some operations are too consequential to rest on one credential, and there are
two different ways to ask for more. One asks the caller to prove again that
they are still there — a fresh factor, for a short window. The other asks
somebody else to agree to this exact change. They answer different questions,
and a design that uses one where the other was needed provides the appearance
of a control and none of its effect.

### What this chapter defines

This chapter defines approval rules: how a node states that an operation needs
more than the caller's own authority, the difference between re-authentication
and consent, how a consent is bound to what was approved, and how a node
refuses a rule that could never be satisfied. Who may approve is stated by the
approve scope defined in the Access Control and Authority chapter.

### Approval rules

Some operations are not safely authorized by a single credential. A node
expresses that with **approval rules**, evaluated before the operation runs.

There are two kinds of requirement, and they are not interchangeable.

| | Re-authentication | Consent |
|---|---|---|
| Who decides | the caller, re-proving with an additional factor | one or more parties other than the caller |
| Bound to | the caller's session, for a bounded window — or exactly one operation, by digest (VTI-APV-015) | the exact payload, by digest |
| Establishes | that the caller is still present | that a different party agreed to this change |
| Threshold | not applicable | N-of-M, optionally excluding the requester |

**VTI-APV-001** — An approval rule MUST name the operation it applies to, and
MAY additionally name the contexts it applies in. A context-scoped rule applies
in each context it names and in every descendant of one (the ancestry predicate
of the Trust Contexts chapter). In a given context, the rule that applies to an
operation MUST be the context-scoped rule naming the deepest context that is
the same as, or an ancestor of, that context; an unscoped rule for the
operation MUST apply only where no context-scoped rule does. An operation that
reaches several contexts MUST satisfy the rule that applies in each.

**VTI-APV-002** — A node MUST evaluate applicable approval rules before the
operation's handler runs, and MUST reach the same decision on every transport.

**VTI-APV-003** — A re-authentication requirement MUST be satisfied only by the
caller, and MUST NOT be treated as evidence that any party other than the
caller agreed to anything. It MUST either raise the assurance level of the
caller's session for a bounded window, or be bound to exactly one operation
under VTI-APV-015.

**VTI-APV-004** — A consent requirement MUST be bound to the digest of the
exact payload approved. An approval MUST NOT be redeemable for a payload other
than the one approved, and MUST NOT be redeemable more than once. Where the
Trust Task that carries the consent defines how the digest is computed, as
`task-consent/decision` does [TRUST-TASKS], it MUST be computed as that task
defines; otherwise it MUST be the SHA-256 [FIPS-180-4] of the JSON
Canonicalization Scheme [RFC 8785] serialisation of the operation's request
document with its proof removed, so that an approver on another device or
implementation computes the same digest. Digests MUST be compared as octets.

**VTI-APV-005** — A node MUST NOT implement a consent requirement by elevating
the requester's session on the strength of another party's approval. Approval
of one action MUST NOT admit any other action.

**VTI-APV-026** — Where an entry carries a step-up requirement (its `stepUp`
member, VTI-ACL-002), a node MUST apply it as an approval requirement to every
operation the subject performs under that entry, on every transport
(VTI-APV-002), in addition to any approval rule that applies. A weaker or absent
rule MUST NOT satisfy it, and a token's claim of assurance MUST NOT stand in for
the re-authentication the node records. A requirement that the subject alone
meets (`self`) is a re-authentication requirement (VTI-APV-003). One that names
another party is a consent requirement, met only as VTI-APV-004 – VTI-APV-008
provide. A node that cannot satisfy the requirement an entry carries MUST refuse
each operation under the entry, and MUST NOT ignore the member. The requirement
does not apply to the operations that answer it, or to the subject ending its
own session.

**VTI-APV-006** — A party satisfying a consent requirement MUST hold approve
authority covering every context the operation reaches. Where the operation
reaches every context of the node or none, or creates or widens unrestricted
act scope (VTI-APV-014), the party MUST hold approve scope `all`.

**VTI-APV-007** — Where a rule excludes the requester, the requester MUST NOT
count toward the threshold. A single subject MUST NOT count more than once
toward a threshold.

**VTI-APV-008** — A consent request MUST expire, and an expired approval MUST
NOT be redeemable.

**VTI-APV-009** — A node MUST refuse, at the time it is written, an approval
rule that cannot be satisfied. At minimum this includes: a rule naming an
approver set that does not exist or is empty; a threshold larger than the set
it draws on; approver configuration on a re-authentication rule; and two rules
for one operation that both name one context, or that are both unscoped. An
unscoped rule and a context-scoped rule for one operation, and two whose
contexts are nested, do not conflict: VTI-APV-001 decides which applies. A node
MUST also refuse a rule that would require more than one approval for a
revocation for compromise (VTI-KEY-182).

**VTI-APV-010** — A node MUST be able to report, for a given operation and
context: which rule applies, what it requires, which subjects can satisfy it,
and whether it can be satisfied at all.

**VTI-APV-011** — The description presented to an approver MUST identify the
operation, the party requesting it, the context it acts in, and the effect of
approving it.

**VTI-APV-012** — A node MUST provide a means of removing an approval rule that
has rendered itself unsatisfiable, and the use of that means MUST be audited.

**VTI-APV-013** — What is presented to an approver MUST be derived from the
same octets that are digested under VTI-APV-004. A node MUST NOT present a
rendering produced from a different source than the one it commits to.

**VTI-APV-014** — Creating an entry with unrestricted act scope, or widening an
entry to unrestricted act scope, SHOULD require consent from a party other than
the requester. A node that does not require it MUST do so only as VTI-APV-022
describes.

**VTI-APV-015** — A re-authentication bound to one operation MUST be bound to
the digest of that operation's exact type and payload, computed as VTI-APV-004
computes a consent digest. It MUST be redeemable only by the caller who
performed it, only for that digest, and only once; it MUST expire; and it MUST
NOT raise the assurance level of any session. The gesture MUST be the caller's
own additional factor, verified against the challenge the node issued for that
operation — a proof the caller could produce without the factor, such as a
signature by a key the caller already holds, does not satisfy it.
A signature satisfies it only where the key is bound to the caller as a
re-authentication factor under VTI-APV-016, is distinct from every key that can
sign the caller's operations, and is held where its use requires user
verification.
The caller is the subject the operation acts as: an operation signed by a key
the subject has delegated to sign for it redeems the subject's
re-authentication, but the re-authentication itself MUST be the subject's own
gesture and MUST NOT be made with the delegated key. A node MAY deliver the
challenge to the subject's own agent, rather than to the party that sent the
operation, as the `step-up` trigger-link flow does (VTI-LNK-125 – VTI-LNK-131).

**VTI-APV-016** — A node MUST bind a re-authentication factor to a subject only
on evidence independent of the subject's signing keys: a single-use token
delivered out of band, a factor the subject already holds, the authority of
another administrator exercised under that administrator's own
re-authentication, or administrative access to the host. The binding MUST
prove possession of the factor, and MUST be audited, naming the evidence it
rested on.

**VTI-APV-017** — Where a node holds an operation pending a consent requirement
and executes it when the consent completes, it MUST re-evaluate, at execution
and against the state at execution, every authorization check that applies to
the operation; MUST execute it at most once; and MUST NOT execute it after the
pending request has expired. A re-authentication the caller performed when
submitting the operation MAY stand for that execution only under these
conditions.

**VTI-APV-024** — A node that sends a consent request to an approver MAY wake
the approver's device only as VTI-TRN-070 – VTI-TRN-074 provide where the
approver holds no entry and no wake binding at that node, which is the expected
case for a named approver. It MUST NOT require an approver to hold an entry, a
device binding or any other standing in order to be woken, and MUST NOT wake an
approver again for a request that is still pending (VTI-TRN-072), including when
the requester asks for the request's status. Waking an approver confers no
authority on it, and its decision is evaluated exactly as an unwoken
approver's would be.

**VTI-APV-018** — Granting a capability that permits its holder to create or
widen authority — an **authority-conferring capability** — or widening an
entry to hold one, SHOULD require consent from a party other than the
requester. VTI-APV-014 is the instance of this recommendation for unrestricted
act scope, and VTI-APV-022 governs a node that does not apply it.

**VTI-APV-019** — Removing or narrowing another subject's unrestricted act
scope or authority-conferring capability SHOULD require consent from a party
other than both the requester and the subject, wherever such a party exists.
Wherever no such consent is obtained — none exists, or the node does not
require it under VTI-APV-022 — the node MUST require the requester's
re-authentication, MUST notify the subject, and MUST audit the removal at its
highest severity.

**VTI-APV-020** — A change that lowers the number of approvals a consent
requirement needs, or removes the requirement, SHOULD itself require consent
meeting the requirement as it stood before the change.

**VTI-APV-021** — A node SHOULD bound the number of pending consent requests a
single requester may hold, and SHOULD alert the other eligible approvers to a
burst of requests from one requester.

**VTI-APV-022** — Second-party consent (VTI-APV-014, VTI-APV-018 – 020,
VTI-APV-023, VTI-APV-025, VTI-CTX-032, VTI-KEY-226) is recommended practice, not
every deployment's requirement: a community run by one person has no second
party to ask, even where that person administers it under several identifiers,
such as one per device. A node MAY operate in **single-administrator mode**, in
which an operation those recommendations cover is authorized by the requester's
re-authentication bound to that operation under VTI-APV-015 in place of another
party's consent, whether or not other administrators' entries exist. A node that
does not apply those recommendations MUST do so only through this mode, and the
mode:

1. MUST be enabled only by a party with administrative access to the host, and
   MUST NOT be settable, or clearable, through the node's operation surface;
2. SHOULD be enabled only where every administrator is the same person;
3. MUST be reported to every administrator, in every session, for as long as
   it is in effect; and
4. MUST be audited at the node's highest severity when it takes effect, each
   time the node starts with it in effect, and for every operation whose
   consent it waived.

**VTI-APV-023** — A change to configuration that decides who may become a
member (join or admission criteria), what evidence counts towards that decision
(the list of witnesses whose credentials a community trusts), or who is
recognised as a person (personhood policy) SHOULD require consent from an
administrator other than the requester. The recommendation covers every change
made through the node's operation surface — adding, replacing or removing an
entry alike — and not only one that loosens the configuration. A criterion's
requirements include every way it can be met, so publishing or withdrawing a
means of meeting one — such as a hidden-vetting requirement, which lets an
applicant prove vetting without naming the vetters — is a change to the
criteria under this requirement. Such a change is
configuration that alters trust semantics (VTI-CMP-090); where it is expressed
as community policy, the policy still MUST NOT confer authority
(VTI-VTC-022). VTI-APV-022 governs a node that does not apply it.

**VTI-APV-025** — An operation that irreversibly destroys what a community
holds in common — purging a data room the community owns, its content and its
identity — MUST NOT take effect sooner than a minimum delay the node states
after it is requested, unless it is brought forward under item 3 or item 4, and
the node:

1. MUST tell every other party eligible to request it, when it is requested,
   what will be destroyed and when, and tell them again of the new time if it
   is brought forward;
2. MUST let any party eligible to request it cancel it until it takes effect,
   and not only its requester;
3. SHOULD require consent from a party other than the requester to bring it
   forward within the minimum delay; and
4. in single-administrator mode (VTI-APV-022), MAY bring it forward within the
   minimum delay on the requester's re-authentication bound to that operation
   under VTI-APV-015 in place of the consent item 3 describes, and MUST then
   audit it at the node's highest severity and report it to every
   administrator. The mode waives that consent and nothing else: items 1 and 2
   still apply.

The minimum delay SHOULD be at least seven days. A node MAY state a minimum of
zero, and items 1 and 2 still apply; a node stating a minimum under seven days
MUST report it to every administrator. A governance framework MAY lengthen it
(VTI-VTC-030). A change that lowers the stated minimum SHOULD require consent
as VTI-APV-020 describes for lowering a consent requirement; made without that
consent, the lower minimum MUST NOT take effect until the minimum it replaces
has run from the change — except in single-administrator mode, where the
requester's re-authentication bound to the change under VTI-APV-015 stands in
for that consent, and the change MUST be audited at the node's highest
severity.

*Rationale for VTI-APV-025.* A community room is the community's, not its
creator's, so any administrator holding the authority may remove one, and none
should be able to destroy it alone and at once. Removal is already two acts
(archive, then remove) and each is re-authenticated, but re-authentication
proves only that the requester meant it; it says nothing about whether the
community agrees, and a compromised or departing administrator means it too.
The delay is what turns one person's decision into one the others can see and
reverse, and it costs nothing for a removal nobody objects to. Consent can
shorten the delay because a second person has then seen it. Single-administrator
mode has no second person to ask, and its one administrator already holds every
authority the community has; a delay that administrator could not shorten would
protect the community from no one but the person who runs it, and would keep
online for its whole length content the community may be liable for holding,
such as material that is unlawful to host. So the mode lets the requester's
bound re-authentication stand in for the consent, as it does for every consent
it waives: it shows that the holder of the additional factor meant this purge,
not merely that someone holds a key (VTI-APV-015), and the highest-severity
audit and the notices still leave a record others can read. The same reasoning
allows a minimum of zero where a deployment needs one, reported so that no
administrator mistakes it for the recommended delay. Lowering the minimum is
guarded as lowering a consent requirement is (VTI-APV-020), because a minimum
anyone could cut at once without consent would be no minimum. Telling the other administrators is what makes the
delay mean anything: a cancel nobody knows to make protects no one. Hardware
key-destruction schedules follow the same rule for the same reason.

*Rationale for VTI-APV-013.* An approval is only as good as the correspondence
between what the human saw and what the system committed to. Where the display
is rendered from one structure and the digest computed over another, the
approver's decision is about a document that need not exist — and every part of
the ceremony still functions, which is what makes the gap hard to notice.

*Rationale for VTI-APV-014.* Unrestricted authority is the one grant from which
every other grant can be made, including the removal of the controls that
governed it. Requiring a second party is not a statement about the requester's
trustworthiness; it is the recognition that a single compromised credential
should not be able to end the deployment's ability to constrain anything.

*Rationale for VTI-APV-015.* A request that arrives as a signed document, rather
than over a session, has no session to raise, and binding the gesture to one
of the caller's sessions after the fact cannot say which one — while a window
opened on any of them is one a process holding the caller's signing key can
spend on acts the caller never saw. Binding the gesture to the one operation
it was made for closes that: one gesture admits one act. It is strictly
narrower than the session form, not an alternative to it, and it is still the
caller's own presence that it establishes — never another party's agreement,
which remains the business of consent.

*Rationale for VTI-APV-005.* A design in which a third party ratifies an action
and the requester's session is then elevated for a period is consent with the
binding removed: the approver believes they approved one change, and what they
actually granted was a window in which every gated change passes. The
distinction is invisible in the approval interface and decisive in effect.

*Rationale for VTI-APV-009.* An unsatisfiable rule is a lockout that has not
happened yet. Refusing it when it is written costs the author one error
message; discovering it at the moment it blocks an operator costs an incident,
and the error at that point names a condition the operator cannot act on. A
rule that would hold a revocation for compromise for a second approver is
refused for the same reason: it is a lockout timed for the moment an identity
is compromised.

*Rationale for VTI-APV-011.* Several requirements in this specification depend
on a human understanding what they are approving. An approval a person cannot
comprehend is not consent, and a control built on it provides assurance to
everyone except the person exercising it. See also the Accessibility
Considerations.

*Rationale for VTI-APV-016.* A second factor bound on the strength of the
first is the first factor twice. The binding is where a re-authentication
factor gets its independence, so it is the binding that has to rest on
something the signing key cannot produce; every later use of the factor
inherits exactly the assurance its binding had.

*Note.* A re-authentication factor named by a DID, and a key a subject has
delegated to sign for it (VTI-APV-015), are identifiers the node records:
in the binding, its audit and its list of the subject's keys. The same one
bound or delegated at two nodes lets those nodes tell that one subject stands
behind both, by comparing what each recorded, however distinct the subject's
own identifiers there are (VTI-KEY-005, VTI-KEY-006). Neither node can detect
the reuse, since each sees only its own records; only the party holding the
key can. An agent that creates such a key for its principal therefore creates
a distinct one for each node, and a node that shows a subject how to bind or
delegate one says so.

*Rationale for VTI-APV-017.* Holding an operation until its approvers are
available is what lets a team that is not online together use consent at all.
The cost is that the community may move between the request and its execution
— an approver removed, the subject's entry changed — and an operation executed
on the state its approvers saw, rather than the state it acts on, is an
operation nobody approved. Re-evaluating at execution makes a long wait fail
closed instead.

*Rationale for VTI-APV-019 and VTI-APV-020.* Second-party consent for granting
authority can be defeated without granting anything: remove the other
administrators one at a time, or lower the threshold to one, and every later
grant needs nobody. Both are the same attack on the same control, and both are
closed the same way. Where no third party exists — two administrators, one
removing the other — refusing would make a compromised administrator
irremovable, so the requirement settles for making the removal loud.

*Rationale for VTI-APV-022.* Second-party consent presupposes a second party.
A community run by one person — a household, a test deployment — has none, and
without this mode its administrator can neither add a colleague nor change a
rule except through the offline break-glass, which is less visible, not more.
Counting entries does not find the second party either: one person holding an
administrator entry per device would otherwise be asked to approve their own
requests from another of their own devices, which is ceremony without a second
mind. The node cannot tell one person's identifiers from two people's, so the
mode does not try; it is a statement by whoever controls the host that the
administrators are one person (item 2), and it keeps what consent was for
wherever it still can: every operation still takes the requester's own second
factor bound to that operation, the mode cannot be switched on by anyone the
consent rules are meant to restrain, and it is never quiet. An administrator
who is in fact a different person sees it in every session (item 3) and can
have it turned off on the host, at which point ordinary consent applies again.

*Rationale for VTI-APV-023.* Authority over a community is not only who
administers it; it is also who is let in. Admission criteria, the witnesses
whose word is evidence, and the rule that recognises a person are the inputs
from which every membership decision follows, and a change to any of them
alters the community's trust behaviour without granting anyone anything — so
the consent rules that guard grants (VTI-APV-018) never see it. One
administrator who can rewrite them alone can admit whomever they choose by
changing what admission means, and the other administrators learn of it only
from the members who arrive. Treating these changes as governance changes
(VTI-CMP-090) means holding them for the same second party as a grant. Every
change is covered, not only a loosening, because whether an edit widens or
narrows admission depends on the rest of the configuration and on the evidence
applicants hold, which the node is badly placed to judge; and removing the one
criterion an applicant cannot meet is as decisive as adding one they can.
