## Trigger Links

This section is normative.

### In plain terms

A community wants a member to sign in on a laptop, or an operator wants a
phone to claim an agent. The easiest thing to hand a person is a QR code on a
screen or a link in a message. The person points a camera at it, or, when the
wallet is on the same device, clicks it, and the wallet they already use should
open.

The code is not a key and not an instruction. It is a note that says *this is
who wants to talk to you, and this is the reference number of the
conversation*. The wallet does not believe a word of it until it has checked.
It shows the person who claims to be asking, looks that party up in its own
published records, and only then, and only if the person agrees, sends a signed
first message. Everything the exchange needs after that comes from the
verified records, never from the note.

Two decisions in this chapter look fussy and are not. The note travels after
the `#` in the link, because that is the part a browser never sends to a
server: the host serving the link never learns the reference number. And a
wallet ignores any parameter it does not recognise, because mail systems and
link shorteners append their own; a link that breaks when a newsletter adds a
tracking parameter is a link people stop trusting.

### Design principles

These apply to this chapter the principles the specification already states:
DTG specifications are "deliberately modular", each defining one component
that "can be conformed to on its own" (Abstract), and a requirement about what
an artefact is belongs to the component, while this specification owns how
components are composed (Architecture and Conformance Targets, Layering).

1. **Modular.** The trigger-link format names whom to contact and which flow
   to start; it does not choose the protocol of the exchange. Each flow states
   its first request, so the format can carry flows built on Trust Tasks,
   DIDComm, OpenID or anything else, and can be used beyond VTI.
2. **No central party.** Anyone may host trigger links on a domain they
   control and define flows under URIs they control. Taking part needs no
   registry, no shared link host and no namespace owner. Flow identifiers are
   whole URIs, so two owners' flows never collide, and the path form gives
   every host's own flows the same shorthand. A shared link host is a
   convenience for camera scans, not a requirement.
3. **Simple inside VTI.** VTI's own use is deliberately narrow: one kind of
   first request (the Trust Task first request) and a small registry of
   flows. Breadth belongs in the format; VTI's flows stay simple.

*Note.* Under Layering, the trigger-link format is a component: it defines
what a link is and what it means. It is drafted here, in its own part, so that
it can later move to a component specification of its own without changing
any requirement identifier, leaving this chapter with VTI's use of trigger
links. That move is deferred until the format has settled.

### What this chapter defines

This chapter specifies the [[ref: trigger link]]: the text an inviter shows as a QR
code or a link to start an exchange with a wallet it cannot otherwise reach. It
defines the link's form and how a reader parses it, the fields it carries, the
flows it can name, what a reader does after reading it, what a producer must
and must not emit, and the registered flows, `sign-in`, `vta-claim`,
`step-up`, `hcp-fetch`, `vta-ask`, `hcp-connect` and `shared-connect`.

It does not define the exchange that follows the first request. That is the
business of the flow. For the flows this specification registers, it is the
Trust Tasks the flow uses (Operation surface), carried over a transport the
inviter's DID document advertises (Transports, messaging and delivery).

The chapter has two parts. **The trigger-link format** is protocol-neutral:
any party can use it, with any kind of first request. **VTI's use of trigger
links** is what VTI adopts on top of it: the Trust Task first request
(VTI-LNK-054), the flow registry (VTI-LNK-046), and the `sign-in`,
`vta-claim`, `step-up`, `hcp-fetch`, `vta-ask`, `hcp-connect` and
`shared-connect` flows. Every
VTI flow uses both parts; a party outside VTI can use the format alone.

Terms used in this chapter:

| Term | Meaning |
|---|---|
| **Trigger link** | The text defined by this chapter. |
| **Inviter** | The party that produces a trigger link and receives the first request. For `sign-in`, the service offering sign-in, such as a VTC; for `vta-claim`, the VTA Farm; for `step-up`, the service that holds the operation; for `hcp-fetch`, the site, whose first request comes from the reader's own VTA (VTI-LNK-134); for `vta-ask`, the site, which receives the VTA's signed answer (VTI-LNK-141); for `hcp-connect`, the site's grant client, which sent the request the reader decides on (VTI-LNK-146); for `shared-connect`, the person who shows or sends the code, through their app (VTI-LNK-150). |
| **Reader** | A client that reads a trigger link and acts on it: a wallet. |
| **Producer** | Anything that emits a trigger link on the inviter's behalf: the inviter, or a page or service it operates. For `step-up`, the party whose operation the inviter holds, from the hand-off the inviter gave it (VTI-LNK-127). |
| **Link host** | The host named in the link's authority, which serves the platform association files and a page for people with no wallet. |
| **Flow** | A named kind of exchange a trigger link can start, identified by a URI. |

**VTI-LNK-001** — A target that reads, produces or hosts trigger links MUST
implement the `Links` profile, and MUST satisfy the requirements of this
chapter that bind the role it plays.

### The trigger-link format

This part is protocol-neutral. Everything in it applies to any party that
reads, produces or hosts trigger links, inside or outside VTI.

#### The link

A trigger link has the form:

```
https://<link host>/<path>#_from=<VID>&_id=<handle>[&_exp=<n>][&_type=<flow>]
```

The proposed shared link host is `link.trustoverip.org`, with the path `/t`.
Every parameter a reader uses sits in the fragment.

**VTI-LNK-010** — A producer MUST emit a trigger link as an `https` URL, with
`_from` and `_id`, and `_exp` and `_type` where used, each exactly once, in the
fragment. A producer MUST NOT put any of them in the query.

**VTI-LNK-011** — A reader MUST read from the fragment only the four **core
reserved names** `_from`, `_id`, `_exp` and `_type`, together with any
**flow-declared display hints** (`_label`, `_c` or `_agent`) that the registered
flow named by `_type` explicitly admits (VTI-LNK-046). A reader MUST ignore
every other name, whatever its value, and MUST NOT read the query.

**VTI-LNK-012** — A reader MUST accept the same fragment on any link host that
meets the host rules (VTI-LNK-060). A reader MAY also read the same text under a
custom scheme it registers for its own scanner (an **alias scheme**), with the
same host, path and fragment.

**VTI-LNK-013** — A producer MUST NOT emit a trigger link under a custom scheme,
and MUST NOT offer one for a handle that can be spent.

*Rationale.* A client sends no fragment in a request or in `Referer` [RFC 9110],
so a host serving the link, a CDN in front of it and a link-preview fetch all
see the path and never the handle. Ignoring unknown names is what lets a link
survive a mail system or a redirector appending its own parameters; rejecting
them would break links and buy nothing, because every field that matters is
read by name and checked by grammar. A custom scheme is refused to producers
because any app on a phone can register one [RFC 8252], so the app that opens it
is not the one the person chose. Which app opens an `https` link is decided by
the operating system, from association files the link host publishes and from
what each installed app declares.

#### Reading a link

Parsing follows the WHATWG `application/x-www-form-urlencoded` parser [URL]
applied to the fragment: split on `&`, skip empty sequences, split each at its
first `=`, replace `+` with a space, percent-decode once (a malformed `%`
sequence stays as written), and decode as UTF-8. Names are compared
case-sensitively after decoding. A raw `=` inside a value therefore reads the
same as `%3D`; an unencoded `&` or `#` ends the value.

**VTI-LNK-020** — A reader MUST evaluate a trigger link in the following order,
and MUST stop at the first failure with the reason given. A reader MAY evaluate
in another order if it always reports the same reason for the same text.

1. Trim leading and trailing ASCII whitespace. More than 1,536 code points:
   `too-long`.
2. The text does not begin with `<scheme>://`, compared case-insensitively,
   where the scheme is `https`, `http` or an alias scheme: `not-ours`. No
   reserved name in the fragment: `query-form` if the query has one, otherwise
   `not-ours`. Scheme `http`: `insecure-scheme`.
3. Any code point from U+0000 to U+0020 or U+007F anywhere in the text, or a
   second `#`: `bad-grammar`.
4. The authority has userinfo or a port, or its host, after WHATWG host
   parsing as for an `https` URL, fails the host rules (VTI-LNK-060):
   `bad-authority`.
5. A reserved name occurs more than once: `repeated-param`.
6. `_from` is absent: `missing-from`. `_from` is empty: `bad-from`. `_from`
   contains `/@` (VTI-LNK-032): `unsupported-vid`, before any check of DID
   syntax. `_from` begins with `did:` and is not a DID [DID-CORE], or fails the
   syntax of an identifier type the reader supports (VTI-LNK-030): `bad-from`.
   `_from` is a DID of a method the reader does not support, or is not a DID
   and not of another identifier type the reader supports (VTI-LNK-031):
   `unsupported-vid`.
7. `_id` is absent or not as VTI-LNK-033 requires: `bad-id`. `_exp` is present
   and not as VTI-LNK-036 requires: `bad-exp`.
8. `_type` is present and not as VTI-LNK-040 requires: `bad-type`. The resolved
   flow's path, without its version segment, is the path of a flow the reader
   implements, on a different host (VTI-LNK-043): `wrong-host`.
   The resolved flow, without its version segment, is not a flow the reader
   implements: `unknown-flow`. Its version is one the reader does not accept
   (VTI-LNK-044): `unsupported-version`.
9. The flow does not allow the contact (VTI-LNK-031), such as a contact no
   route of the contact rule (VTI-LNK-118) can qualify: `from-not-allowed`. The
   flow requires an expiry and `_exp` is absent: `missing-exp`. Then the flow's
   own field rules, in this order: the text is longer than the flow allows
   (`hcp-connect`, VTI-LNK-145): `too-long`; `_id` is not of the form the flow
   requires (a UUID for `vta-ask` and `hcp-connect`, VTI-LNK-140,
   VTI-LNK-145; 22 characters for `shared-connect`, VTI-LNK-150): `bad-id`;
   `_exp` is present for a flow that carries none (`hcp-connect`), or is
   further ahead than the flow allows (`hcp-fetch`, `vta-ask` and
   `shared-connect`, VTI-LNK-133, VTI-LNK-140, VTI-LNK-151): `bad-exp`.
10. `_exp + 60 <= now`, by the reader's clock: `expired`.
11. Accept.

**VTI-LNK-021** — A reader MUST show the person only the message for the
outcome of the reason, from the table below, and MUST NOT say which field
failed or whether a contact was on a list.

| Outcome | Reasons | Message |
|---|---|---|
| `update` | `unsupported-vid`, `unknown-flow`, `unsupported-version` | "This code needs a newer version of the app." |
| `expired` | `expired`, `step-up-gone` (VTI-LNK-129), `not-fetched` (VTI-LNK-138) | "This code has expired. Get a new one." |
| `unreachable` | `no-common-transport` (VTI-LNK-053) | "This service can't be reached from your wallet." |
| `pass-on` | `not-ours` | None. The text goes to the reader's other handlers, unchanged. |
| `invalid` | every other reason | "This code can't be used." |

**VTI-LNK-022** — After `unsupported-vid`, `unknown-flow` or
`unsupported-version`, a reader MUST NOT try another flow, version or parser on
the same text.

*Rationale.* The outcomes are few because the person can act on only a few:
update the app, get a new code, or give up. A message that names the failing
field teaches an attacker which field to adjust and teaches the person nothing.
`unsupported-vid` maps to `update` because a newer wallet may support that kind
of identifier, and a reader without a resolver for a method says so with it;
`from-not-allowed` maps to `invalid` because no update changes a flow's rule.
`domain-not-linked` (VTI-LNK-123) maps to `invalid` because the fault is the
service's, and no update to the reader repairs it. The 60-second allowance in step 10 absorbs phone clock error
without outlasting a short-lived code; the inviter still decides expiry by its
own clock.

#### The fields

##### `_from`: the contact

**VTI-LNK-030** — `_from` MUST be a VID [TSP]: a DID of any method, or another
verifiable identifier. A reader MUST percent-decode it once and MUST check it
against the syntax of its identifier type.

**VTI-LNK-031** — A flow MAY restrict the identifier types it accepts as a
contact. A reader MUST refuse a contact the flow does not allow with
`from-not-allowed`, and MUST refuse an identifier type it does not support with
`unsupported-vid`. A value that is neither a DID nor an agent name, such as an
identifier of a type the reader does not know, is an identifier type the reader
does not support unless the reader implements that type: a reader cannot tell
a type it does not know from one that does not exist.

**VTI-LNK-032** — A value of `_from` containing the two characters `/@` is
reserved for agent names. Until this specification defines agent names as a
contact form, a reader MUST refuse such a value with `unsupported-vid`, and a
producer MUST NOT emit one.

*Note.* An agent name (`example.com/@alice`) is a domain-rooted, human-readable
name that resolves to a DID, verified in both directions: the domain points the
name at a DID, and that DID's document lists the name in `alsoKnownAs`. It is a
third the length of a `did:webvh` and shows the person a domain they recognise.
Its canonical form, what a community name (`example.com/@`) resolves to, and the
redirect contract are not yet settled; the reservation lets a later revision
admit it without changing how existing links are read. A DID cannot contain `/`
outside a DID URL, so no valid DID is mistaken for an agent name; the `/@` test
comes before the DID syntax test (VTI-LNK-020, step 6), so
`did:web:example.com/@alice` is `unsupported-vid`, not `bad-from`.

##### `_id`: the handle

**VTI-LNK-033** — `_id` MUST be 16 to 32 bytes written as unpadded base64url
[RFC 4648], using only `A-Za-z0-9-_`: 22 to 43 characters. A value of length 25,
29, 33, 37 or 41 characters, which no whole number of bytes produces, is
malformed. The unused bits of the last character MUST be zero.

**VTI-LNK-034** — A producer MUST generate the handle's bytes from a
cryptographically secure random source.

**VTI-LNK-035** — An inviter MUST compare a handle as a string.

*Rationale.* Requiring the unused bits to be zero gives each handle exactly one
spelling, so a handle compared as a string cannot be presented twice under two
spellings. 128 bits is the floor for a value nobody can guess; 256 bits leaves
room for an inviter that encodes state in the handle.

##### `_exp`: the expiry

**VTI-LNK-036** — `_exp` MUST be UTC epoch seconds written as a decimal
integer: `0`, or with no leading zero, and at most 2^53−1.

**VTI-LNK-037** — A producer MUST set `_exp` no later than the end of the
inviter's own lifetime for the handle.

#### Flows

##### `_type`: the flow

A flow is named by an absolute `https` URI whose last segment is the version,
`<MAJOR>.<MINOR>`. In a link, a flow on the link's own host is written as a
path, and resolved against that host. Any party may define a flow under an
`https` URI it controls, without registering it here; a reader implements
whichever flows it chooses, and the path form gives every host's own flows
the same shorthand.

**VTI-LNK-040** — `_type`, where present, MUST be either a **path form** or an
**absolute form**. The path form is a path starting with exactly one `/`,
containing only `A-Za-z0-9-._~/`, with no empty, `.` or `..` segment and no
percent-encoding, whose last segment is `<MAJOR>.<MINOR>` in decimal with no
leading zeros. The absolute form is `https://` in lower case, then a host in
lower case that meets the host rules (VTI-LNK-060), with no userinfo and no
port, then a path that meets every constraint of the path form, and no query or
fragment. A reader MUST check `_type` as written in the link, before
percent-decoding, MUST refuse any other value with `bad-type`, and MUST NOT
normalise one into shape.

**VTI-LNK-041** — A reader MUST resolve a path form against `https://` and the
link's host, lowercased, whatever the link's scheme. The flow is identified by
the resolved URI, compared as a whole string.

**VTI-LNK-042** — A producer MUST use the path form when the flow URI is on the
link's own host, and MUST use the absolute form otherwise.

**VTI-LNK-043** — A reader MUST refuse with `wrong-host` a resolved flow whose
path, without its version segment, is the path of a flow the reader implements,
but whose host differs from that flow's. The comparison is of the path only;
the flow is still identified by its whole string (VTI-LNK-041), so a match on
the path never makes the two the same flow.

*Rationale.* A flow is identified by its whole string, never by its final name
alone, so the same name under another host is a different flow. The path form
is a standard relative reference [RFC 3986], not a name completed against an
assumed registry, and it removes the scheme and host from the code, which is
most of `_type`'s length. Resolving against `https` and the lowercased host,
whatever scheme the link arrived under, keeps an alias scheme and an
upper-cased host from producing a URI that matches no flow; the absolute form
gets no such repair, because it is written out in full, and is held to the
path form's constraints so that one flow has one spelling. A path that names a
known flow on another host is refused as `wrong-host` rather than
`unknown-flow`, because telling the person to update the app would be wrong.

##### Versions

**VTI-LNK-044** — A reader MUST refuse a MAJOR version it does not implement,
and SHOULD accept a higher MINOR of a MAJOR it implements. For a flow whose
status is draft, a reader MUST accept only the MINOR versions it implements.

**VTI-LNK-045** — A published flow identifier MUST NOT be edited. A change to a
flow MUST be a new version, and a security-relevant field added to a flow MUST
come with a new version that a reader without the field refuses.

*Rationale for VTI-LNK-045.* A reader ignores names it does not know, so an
unsigned link can lose any optional field in transit. A field that matters to
security is only enforced if a reader that does not know it refuses the link,
and only a new version achieves that.

#### After the link

**VTI-LNK-050** — Before any network activity, DID resolution included, a
reader MUST show the person who the contact claims to be, marked unverified,
and, except as VTI-LNK-051 allows, MUST wait for the person to continue. For a contact with a domain, the
reader shows the domain, followed by the path where the identifier has one (for
example `dids.example.org/farm-auth` for
`did:webvh:<SCID>:dids.example.org:farm-auth`, and the source for
`did:scid:vh:1:<SCID>?src=dids.example.org/farm-auth`). For one without, it shows its own label for that
contact if it has one, and otherwise says the contact has no domain to show.

**VTI-LNK-051** — For a flow that acts only for contacts already in the reader's
own records, a reader MAY resolve such a contact before the person continues.
A reader that received the link from a person's activation on a page
(VTI-LNK-056) MAY also resolve and verify the contact before the person
continues, for any flow except `vta-claim` (VTI-LNK-111). A link read by a
camera or pasted MUST NOT be resolved early on that ground. Early resolution
fetches only what resolving and verifying the DID document needs. The
domain-linkage fetch of route B (VTI-LNK-120) is not part of resolution, and a
reader MUST NOT make it early on any ground (VTI-LNK-122). A reader MUST NOT
send anything to the contact's services, or fetch any endpoint the document
lists, before the person approves (VTI-LNK-052), except that fetch, which it
makes after the person continues.

**VTI-LNK-052** — A reader MUST resolve the contact's DID document and verify it
before sending anything. Each method defines what verification means: for
`did:webvh`, the log and its SCID chain verify; for `did:scid:vh:1`, the
log verifies as for `did:webvh`, through the source the contact names
(VTI-KEY-161); for `did:webs`, the KERI key
event log verifies; for a ledger method, the document matches the ledger's
state. If it cannot, it MUST stop with `did-document-unverified` (outcome
`invalid`) and send nothing. After verification it MUST show the verified
details, and MUST send nothing until the person approves, except as
VTI-LNK-106 allows for `sign-in`; the domain-linkage
fetch of route B (VTI-LNK-120) sends nothing to the contact's services and is
not held back by this rule. A reader MUST NOT show any field of the link other
than the contact — and any flow-declared unverified display hint explicitly
marked unverified under that flow's rules — as a statement of what the exchange
is.

**VTI-LNK-053** — A reader MUST take the transport and endpoint from the
verified DID document, and never from the link. Candidates are the services of
the document whose `type` maps to a binding the reader implements, matched on
`type` and never on `id`, whose endpoint is an `https` URL or a DID, and whose
endpoint host meets the host rules: the URL's host, or, for a DID endpoint, the
host the DID names where its method names one (VTI-LNK-060). The reader's own
preference order chooses among bindings; among candidates of one type the first
in document order wins. With no candidate the reader MUST stop with
`no-common-transport`, MUST send nothing, and MUST NOT fall back to anything in
the link. A reader MUST resolve the document afresh for each exchange. The
document of a self-certifying DID, encoded in the identifier (`did:peer` of
numalgo 2) or carried in it and bound to it by hash (the long form of
`did:peer` of numalgo 4), is the contact's document for this rule, not the
link. For `shared-connect` only, VTI-LNK-153 admits further endpoint forms.

**VTI-LNK-055** — Where `_type` is absent, a reader MAY ask the inviter what it
supports, through a discovery mechanism of a protocol both implement (for
Trust Tasks, `trust-task-discovery`), and MAY refuse a link it cannot place
with `untyped` (outcome `invalid`).

**VTI-LNK-056** — A reader that receives a trigger link from the activation of
a link on a page, such as a browser extension, MUST record the origin of that
page at activation, and MUST NOT act on an activation the person did not make.

**VTI-LNK-057** — Each flow MUST declare one of two **dispatch topologies** and
state the request a reader sends first:

1. **Direct topology** (`Reader → Contact`): after the person approves
   (VTI-LNK-052, and VTI-LNK-106 for `sign-in`), the reader sends the first
   request directly to the contact over the transport chosen under VTI-LNK-053,
   carrying the handle. A signed first request MUST use a key generated for this
   exchange alone, unless the flow states why it requires an existing identifier
   (such as the VTA's in `vta-ask`, VTI-LNK-141) and the reader tells the person
   before approval which identifier the contact will learn.
2. **Agent-mediated topology** (`Reader → Principal's VTA [→ Contact]`): the
   reader sends nothing to the contact; after the person approves, it sends its
   first message to the person's own VTA as Management Client (`hcp-fetch`,
   VTI-LNK-134; `hcp-connect`, VTI-LNK-147), and the VTA either fetches from the
   contact or acts on a held request. Before sending, the reader MUST tell the
   person what the contact will learn about them or their VTA.

```mermaid
flowchart LR
    subgraph Direct["Direct Flow (sign-in, vta-claim, step-up)"]
        R1["Wallet (Reader)"] -- "1. Verify DID doc & send ephemeral-key task" --> C1["Service / Farm (Contact)"]
    end
    subgraph Mediated["Agent-Mediated Flow (hcp-fetch, hcp-connect)"]
        R2["Wallet (Management Client)"] -- "1. Authenticated task" --> V2["Principal's VTA"]
        V2 -- "2. SSRF-checked fetch / grant" --> C2["Site (did:peer / did:key)"]
    end
```

*Rationale.* The link is unauthenticated text that has been on screens,
photographed, previewed and logged. Showing the contact as unverified before
any network activity stops a code from making a phone contact a host the person
never chose. VTI-LNK-051 relaxes that in two cases. Where the reader already
knows the contact, the host contacted is one the person chose when they
joined. Where the person activated the link on a page, the person has already
chosen to act on that page, and resolving early lets the reader show verified
details, and refuse a page that is not the portal (VTI-LNK-105), before the
person is asked anything; a camera scan carries no such choice, and a
`vta-claim` Farm is a first contact. Even then only the DID document is
fetched: the contact's services learn nothing until the person approves, and
the domain-linkage fetch of route B waits for the person to continue in every
case (VTI-LNK-122). The
transport comes only from the verified document, so a link cannot point a
wallet at an endpoint of the link-maker's choosing. A fresh identifier for the
first request means a code seen by a stranger cannot be used to correlate the
person's other exchanges, which is why VTI-LNK-057 admits an identifier the
person already uses only where the flow says why it needs one. VTI-LNK-057
leaves the kind of first request to the flow so that the format can carry
flows that are not Trust Tasks, such as a DIDComm or OpenID exchange.

#### The host rules

**VTI-LNK-060** — The host rules apply to the link host, to the host of a
contact that has one, to the host a DID endpoint names (for `did:web` and
`did:webvh`, the domain segment after percent-decoding, and for a
`did:scid:vh:1` identifier, the host of its `src` parameter after
percent-decoding, so that
`did:web:localhost` and `did:web:example.com%3A8443` both fail), and to every
endpoint host a reader contacts. A host MUST
be a DNS name of at least two labels and at most 253 characters, with no
trailing dot. Each label is 1 to 63 of lowercase `a-z`, `0-9` and `-`, not
beginning or ending with `-`, and the last label is not all digits. A host MUST
NOT be an IP address in any form, including the forms that WHATWG host parsing
turns into an address, MUST NOT carry a port, and MUST NOT be `localhost`, a
name under `localhost` or `local` [RFC 6761] [RFC 6762], or a name under
`home.arpa` [RFC 8375].

**VTI-LNK-061** — A reader, and any node fetching an endpoint derived from an
unauthenticated message, link or document (including an untrusted contact's
document, route B under VTI-LNK-120, an agent-mediated fetch under
VTI-LNK-134 and a site's use of a `vta-ask` answer under VTI-LNK-142), MUST
verify at connection time — after DNS resolution — that every address it connects to is a globally reachable
unicast address, and MUST refuse any other. Before checking, it MUST convert an
IPv4-mapped (`::ffff:0:0/96`) or IPv4-compatible IPv6 address, and an address
of a well-known IPv4/IPv6 translation prefix (`64:ff9b::/96`), to the IPv4
address it embeds. An address is not globally reachable where the IANA IPv4 or
IPv6 Special-Purpose Address Registry marks it so, or it is multicast; this
includes `0.0.0.0/8`, loopback (`127.0.0.0/8`, `::1`), private
(`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), shared address space
(`100.64.0.0/10`), link-local and cloud metadata ranges (`169.254.0.0/16`,
`fe80::/10`), unique-local (`fc00::/7`), and the unspecified address. The node
MUST connect to the address it checked, not resolve the name again, and MUST
refuse any redirect to a host or address that fails VTI-LNK-060 or this
requirement.

**VTI-LNK-160** — A reader that cannot learn the address a name resolves to,
such as a web page or a browser extension using the browser's network
interfaces, cannot meet VTI-LNK-061 and MUST instead: refuse a host that is an
IP address literal VTI-LNK-061 would refuse, after the conversion it requires;
refuse `localhost`, and every name ending in `.localhost`, `.local`,
`.internal`, `.home.arpa` or `.lan`; and MUST NOT disable or ask the person to
lift the browser's own restrictions on requests to private or local networks.
A node that is not such a reader MUST meet VTI-LNK-061.

*Note.* A reader under VTI-LNK-160 can still be sent to a public name that
resolves to a private address. That is a known limitation: the browser's own
blocking of requests from public sites to private networks is the remaining
defence, and it differs between browsers.

#### Security of the handle

**VTI-LNK-070** — A trigger link MUST NOT confer authority. Acting on it is the
reader's decision; granting anything is the inviter's, on the signed first
request.

**VTI-LNK-071** — An inviter that treats possession of a handle as authority
MUST make the handle single use and short lived.

**VTI-LNK-072** — Fetching a trigger link MUST NOT spend its handle. A handle is
spent, if at all, by the signed first request. A trigger link MUST NOT cause a
fetch by reference.

**VTI-LNK-073** — A reader MUST NOT log the link, the handle or the contact, and
MUST NOT put them in an error, a notification or analytics, or send them
anywhere other than to the first-request recipient defined by the flow's
topology under VTI-LNK-057 (the contact for a direct flow, or the person's own
VTA for an agent-mediated flow). A reader MAY log the outcome
of a link. A reader MAY show the contact, and the detail of a refusal that names
it, to the person in the reader's own window; that is not an error,
notification or analytics within this rule.

*Rationale for VTI-LNK-072.* Link previews, mail scanners and browsers fetch
links nobody tapped. A handle spent by a GET is spent by whichever of them gets
there first.

#### Producers

**VTI-LNK-080** — A producer MUST emit only ASCII.

**VTI-LNK-081** — Unless a registered flow carrying an inline `did:peer`
document declares an extended QR budget (VTI-LNK-139, VTI-LNK-144,
VTI-LNK-157), a producer
MUST NOT emit a trigger link whose `https` form exceeds 251 bytes where the code
is rendered at QR error-correction level M, or 177 bytes where it is rendered at
level Q [ISO 18004]. A flow's field limits follow from these.

**VTI-LNK-082** — A page that carries or shows a trigger link MUST be served
with `Referrer-Policy: no-referrer` and `Cache-Control: no-store`, MUST load no
third-party scripts, and MUST NOT copy the fragment into a request, a log or a
script that sends it.

**VTI-LNK-083** — A redirect from a page that carries a trigger link MUST give
the target an explicit fragment, possibly empty.

**VTI-LNK-084** — A producer MUST NOT show a trigger link whose link host is, or
shares a registrable domain [URL] with, the host of the page showing it.

**VTI-LNK-085** — An inviter MUST publish in the contact's DID document a
service a reader can select under VTI-LNK-053.

**VTI-LNK-086** — A page that shows a trigger link as a QR code SHOULD also make
the code a link to the same `https` text, so that a person whose wallet is on
the same device can click or tap the code instead of scanning it.

*Rationale.* The two byte limits are the capacity of a version 11 QR code at
levels M and Q, which scan comfortably from a laptop or monitor. Limiting the
producer, not the reader, keeps a valid link valid after something appends to
it. Emitting only ASCII matters because QR byte mode does not say which
character set it carries: the standard assumes ISO-8859-1 and many scanners
guess UTF-8. A redirect with no fragment of its own carries the original
fragment to its target [RFC 9110]. A universal link tapped on a page of the same
domain opens in the browser on iOS, not in the app, which is why the link host
is kept off the page's domain.

##### Rendering guidance

The following is guidance for producers and carries no normative force:

- Render in byte mode at level M. Use level Q with a centre logo covering at most
  about 15% of the area, and keep the link within 177 bytes. Do not use level L:
  on a screen, glare damages a code as a scratch does.
- Keep a quiet zone of at least 4 modules, draw at least 4 CSS pixels per module
  and larger where there is room, and draw dark modules on a light background
  in every colour theme, never inverted.
- Draw as SVG or a crisp canvas, never scaled with smoothing.

#### The link host

**VTI-LNK-090** — A link host MUST publish platform association files that claim
only its trigger path, so that a flow identifier on the same host opens its page
and not a wallet.

**VTI-LNK-091** — A link host MUST serve, at its trigger path, a page for a
person with no wallet. The page MUST NOT read the fragment, MUST NOT send it
anywhere, and MUST NOT redirect to a custom scheme. It SHOULD say what the code
is for, and SHOULD offer the reader stores and an "open in the app" action that
uses the `https` link itself.

**VTI-LNK-092** — A link host SHOULD serve, at each flow identifier, a page that
describes the flow.

*Note.* One shared link host listed in every participating wallet's build is the
only way one link can open whichever wallet a person has, because each
platform opens an `https` link only in an app whose build declares that host.
To prevent a shared link host from becoming a central gatekeeper over which
wallets may participate, any shared link host operated for an ecosystem (such as
`link.trustoverip.org`) SHOULD publish an open, vendor-neutral policy for
listing conforming readers in its platform association files. Until a shared
host exists, or where a community self-hosts its links, a link on any host that
meets the host rules is equally valid, and works through any reader's own
scanner, by pasting, and by camera in every reader that declares that host.
Whether a platform keeps the fragment through every camera, browser and app
hand-off is not yet verified on real devices; if a platform drops it, the handle
cannot travel in the fragment there.

### VTI's use of trigger links

This part is VTI's adoption of the format. Every VTI flow uses it; a party
outside VTI need not. It keeps VTI's own stack simple: one kind of first
request, and a registry of the flows this specification defines.

#### The first request for VTI flows

**VTI-LNK-054** — Every flow in this specification's registry (VTI-LNK-046)
starts on the Trust Task operation surface according to its topology
(VTI-LNK-057):

1. For a **direct** flow whose first request is signed by the reader (`sign-in`,
   `vta-claim`, `step-up`), the first request MUST be a Trust Task document
   whose issuer is a `did:key` identifier [DID-KEY] for a fresh Ed25519 key
   generated for this exchange alone, whose recipient is the contact, with a
   unique `id`, carrying the handle as `parentThreadId`, sent only after the
   person approves (VTI-LNK-052) over the transport chosen under VTI-LNK-053.
   For `step-up`, the issuer is instead the step-up's subject, as VTI-LNK-129
   states.
   For `vta-ask`, the one direct message is signed by the person's VTA as
   VTI-LNK-141 states. For `shared-connect`, the first request is the
   proposal VTI-LNK-155 states, whose issuer is a peer DID, not a `did:key`.
2. For an **agent-mediated** flow (`hcp-fetch`, `hcp-connect`), the reader sends
   nothing to the contact; its first request is a Trust Task signed by the
   person's Management Client and addressed to the person's VTA, as VTI-LNK-134
   and VTI-LNK-147 state.

*Rationale for VTI-LNK-054.* VTI-LNK-057 leaves the kind of first request to
each flow. VTI makes one choice for all of its flows, so that every VTI
exchange starts on the Trust Task operation surface, with one way to sign the
first request and one way to verify it. A `did:key` needs no resolution, so the
inviter can verify the first request from the request alone, and a fresh one
links the exchange to nothing else the person does.

#### The flow registry

This registry holds the flows this specification defines. They are named
under `https://link.trustoverip.org/vti/flow/` and governed by this
specification. A flow names the purpose of an exchange, not the Trust Task
a reader sends first; the tasks a flow uses may change without changing its
identifier.

**VTI-LNK-046** — A new flow MUST be added to this registry by a change to this
specification that states its identifier, the contact it expects, its expiry
rule, which contacts it accepts, and test vectors, with an owner on the inviter
side and on each reader that implements it.

| Flow | Identifier (version 0.1, draft) | Contact | Expiry |
|---|---|---|---|
| Sign in to a service's portal | `https://link.trustoverip.org/vti/flow/sign-in/0.1` | the service's VID (a VTC, or another service offering sign-in, such as a DID hosting service) | required |
| Claim a VTA from a VTA Farm | `https://link.trustoverip.org/vti/flow/vta-claim/0.1` | the Farm's VID | required |
| Approve one operation a service holds for a delegated key | `https://link.trustoverip.org/vti/flow/step-up/0.1` | the VID of the service that holds it | required |
| Let a site ask for a grant of the person's context with one scan | `https://link.trustoverip.org/vti/flow/hcp-fetch/0.1` | the site's peer DID | required |
| Tell a site which VTA serves the person (the connect scan, first step; stopgap) | `https://link.trustoverip.org/vti/flow/vta-ask/0.1` | the site's peer DID | required |
| Decide on a grant request a site's client has already sent (the connect scan, second step; stopgap) | `https://link.trustoverip.org/vti/flow/hcp-connect/0.1` | the site's grant client, a `did:key` | none |
| Connect two people across apps | `https://link.trustoverip.org/vti/flow/shared-connect/0.1` | the inviting person's peer DID, made for the one encounter: `did:peer:2`, or long-form `did:peer:4` in a link meant to be sent | required: at most 10 minutes for a code shown in person, 7 days for a link meant to be sent |

*Note.* Device enrolment, if started by a trigger link, is a separate flow,
named when it is designed.

#### The `sign-in` flow

The `sign-in` flow starts a person's sign-in to a service's portal from a code
the portal shows. The contact is the service's VID: a VTC, or another service
offering sign-in, such as a DID hosting service.

**VTI-LNK-100** — For `sign-in`, `_exp` is required, and MUST be no later than
300 seconds after the code is made.

**VTI-LNK-101** — For `sign-in`, a reader MUST act only for a service already
in its own records. For one that is not, it MUST send nothing to it until the
person has added it to those records. It SHOULD offer the relationship the
contact's verified document advertises (for example, joining a community, or
using a DID hosting service), and MAY then continue with the same link.

**VTI-LNK-102** — For `sign-in`, the contact's verified DID document MUST list
a service of type `SignInPortal` whose endpoint is an `https` URL meeting the
host rules (VTI-LNK-060). Its origin is the portal's origin. Without one, a
reader MUST stop with `no-portal-service` (outcome `invalid`) and send
nothing. A reader MUST accept as a contact only a DID that qualifies under the
contact rule (VTI-LNK-118), and MUST refuse with `from-not-allowed` a contact
that no route of that rule can qualify.

**VTI-LNK-103** — A VTC SHOULD use a 16-byte handle (22 characters) for
`sign-in`.

**VTI-LNK-104** — Before the first request, a reader MUST show the name it
holds for the contact in its own records, and the portal origin from the
verified DID document, and never a name taken from the link. A reader acting
under VTI-LNK-106 shows them instead before the person approves anything
further. When a signed
reply from the contact gives a name that differs from that record, the reader
MUST flag the difference before the person approves anything further. A name
that is empty, is a DID, or is the host of the verified portal origin is not a
different name. Nor is any name different from a record whose name is that
host: such a record holds the label a reader made for itself, not a name the
person gave the contact. Names are compared after trimming, folding runs of white space
to one space, and ignoring case.

**VTI-LNK-105** — For `sign-in`, a reader that recorded the origin of the page
the link was activated from (VTI-LNK-056) MUST compare it with the portal's
origin in the verified DID document. If they differ, it MUST stop with
`wrong-origin` (outcome `invalid`) and send nothing. A service that offers
sign-in to several surfaces, such as an operator console, serves them from the
`SignInPortal` origin.

*Rationale for VTI-LNK-105.* A page can show a genuine sign-in code it obtained
from a portal, so that the person signs in a session the page's owner holds. A
camera scan cannot tell which page showed the code. A reader on the same device
as the page can, and a sign-in started from a page that is not the portal is
refused before anything is signed. On a phone the operating system opens the
wallet without telling it the page, so this check is available only to a reader
that sees the activation itself.

**VTI-LNK-106** — For `sign-in`, a reader that received the link from the
person's activation on a page (VTI-LNK-056), whose recorded origin matched the
portal's origin (VTI-LNK-105), for a service already in its own records
(VTI-LNK-101), MAY take that activation as the person continuing and approving
the first request (VTI-LNK-050, VTI-LNK-052, VTI-LNK-057), when its records
hold exactly one identity for that service. Records that name the same
identifier count once. With more than one identity it MUST let the person
choose, and continue only when they do. The activation stands for continuing
for every rule that waits for it, the domain-linkage fetch of route B
included (VTI-LNK-122). It approves nothing the exchange asks afterwards: a
reader MUST still show the person, before they approve the sign-in itself,
the service's name and portal origin (VTI-LNK-104) and what the exchange's
tasks require to be shown.

**VTI-LNK-107** — For `sign-in`, where the exchange asks the person to enter
a number the portal shows, the portal SHOULD mark the element that shows it,
while it shows it, with the attributes `data-oob-request-id`, whose value is
the handle (`_id`), and `data-oob-match-number`, whose value is the number. A
reader that received the link from the person's activation on that page
(VTI-LNK-056), whose recorded origin matched the portal's origin
(VTI-LNK-105), MAY read the number from the element of that page whose
`data-oob-request-id` equals the link's handle, and enter it for the person.
An element inside an open shadow root that contains the activated link is of
that page; a portal that draws its sign-in box in a closed shadow root hides
the number from the reader, and the person enters it.
It MUST read it only from the page the link was activated on, only for that
handle, and only while the page's origin is still the one it recorded, and
MUST NOT send anything to the page. When it does not find the number, or when
a signed reply from the service gives a name that differs from its records
(VTI-LNK-104), it MUST ask the person to enter the number.

*Rationale for VTI-LNK-106 and VTI-LNK-107.* On a phone, a reader cannot tell
which page showed a code, so the person's tap on Continue and the number they
type are what tie the exchange to them and to a screen they can see. The
number answers two attacks: a code relayed from an attacker's browser, and a
code sent by email or chat to someone with no screen showing a number. A
reader that saw the activation itself has already refused both under
VTI-LNK-105: a relayed page or a mailed link is not on the portal's origin.
What is left for the person to decide is which identity to use, when there is
a choice, and whether to approve the sign-in once the service has said where
the request came from. That decision, and the user verification that goes
with it, are not shortened. The number is still entered and still checked by
the service; the reader enters it from the screen the person clicked. A
reader that reads it from any other page, or for another handle, could be fed
a number for a request the person never saw, which is why the rule binds it to
the activation's page, origin and handle.

*Note on the size budget.* With the path form on `link.trustoverip.org/t`, the
parts of a `sign-in` link other than `_from` and `_id` take 86 bytes. At level
M, VTI-LNK-081 leaves 165 bytes for `_from` and `_id` together: `_from` at most
122 with a 43-character handle, or 143 with the recommended 22. At level Q they
share 91, so `_from` is at most 69 with a 22-character handle, and a `did:webvh`
then fits only with a host of 12 characters or fewer.

*Note on the exchange that follows.* The Trust Tasks of the sign-in exchange,
`auth/oob/*`, are specified separately (trustoverip/dtgwg-trust-tasks-tf#738)
and are not part of this revision. The first reader whose signed first request
the service accepts locks the request to itself; every later claim for the same
handle gets `alreadyClaimed`. Whatever the tasks, VTI-LNK-050 to VTI-LNK-057
order them: the reader shows the service from its own records, the person
continues (or, under VTI-LNK-106, has activated the code on the portal), and
only then is anything signed sent. The responses the service signs in the
exchange are its operational material, signed at key assurance level 2 or 3 with
its `operational` key for `authentication` and verified as such (VTI-KEY-087,
VTI-KEY-088). The grant in which the approver decides is the approver's
operational material in the same way: an approver at level 2 or 3 signs it, through
its VTA, with its `operational` key for `authentication`, and the service accepts
it as such (VTI-KEY-089, VTI-KEY-234, VTI-KEY-235).

#### The `vta-claim` flow

The `vta-claim` flow connects a wallet to a VTA that a VTA Farm provisions. A
visitor opens a claim page, which reserves a VTA and shows a code. The wallet
scans it and sends a fresh identifier, which becomes the VTA's first
administrator. The contact is the Farm, not the VTA: the VTA is what the
exchange produces, and the Farm returns its DID in the first response. The same
code serves a first administrator for a new VTA, an added device for a running
VTA and a claim of a pooled VTA; the Farm tells them apart from its own state,
and the reader cannot choose.

**VTI-LNK-110** — For `vta-claim`, `_exp` is required, and MUST be no later than
300 seconds after the code is made.

**VTI-LNK-111** — For `vta-claim`, a reader MUST NOT apply VTI-LNK-051: the Farm
is a first contact, and nothing is resolved before the person continues.

**VTI-LNK-112** — For `vta-claim`, the contact's verified DID document MUST list
the Farm's claim service. A reader MUST accept as a contact only a DID that
qualifies under the contact rule (VTI-LNK-118), and MUST refuse with
`from-not-allowed` a contact that no route of that rule can qualify. For a
contact that qualifies only through route B (VTI-LNK-120), the claim service's
endpoint MUST be an `https` URL meeting the host rules (VTI-LNK-060).

**VTI-LNK-113** — For `vta-claim`, the issuer of the first request (VTI-LNK-054)
is the identifier the claim makes an administrator of the VTA. A reader MUST NOT
use an identifier it already uses for another VTA or another exchange.

**VTI-LNK-114** — A Farm MUST accept at most one claim per handle, atomically,
and MUST refuse every later claim for it. A Farm MUST NOT treat a request that
does not carry a valid signed first request as a claim.

**VTI-LNK-115** — After a successful claim, a Farm SHOULD show on the claim page
a **claim check**, and a reader SHOULD show the same claim check computed from
its own identifier. The claim check is the first six characters of the base32
encoding [RFC 4648] (section 6, upper case) of the SHA-256 hash [FIPS-180-4] of
the identifier's UTF-8 string. A Farm SHOULD NOT release the VTA from the reservation until the person
confirms on the page that the two match, and SHOULD discard the identifier and
return the VTA to the pool when the person says they do not.

**VTI-LNK-116** — A Farm SHOULD use a 16-byte handle (22 characters) for
`vta-claim`.

**VTI-LNK-117** — A Farm that uses `vta-claim` to add an administrator to a
running VTA MUST show that code only to a signed-in account that already
controls the VTA, and MUST apply the claim check of VTI-LNK-115 before the
identifier is written.

*Rationale for VTI-LNK-114 and VTI-LNK-115.* A forged code is harmless: the
reader talks only to the endpoint in the Farm's verified document, so a made-up
handle earns a refusal. A real code is not: whoever scans it first becomes an
administrator, and a person behind the visitor can photograph the screen and
scan before the visitor does. `sign-in` meets that threat with a check before
the claim. A first contact has nothing to check against beforehand, so the claim
check catches it afterwards, before the VTA is handed over.

*Note on adding a device.* A code that adds an administrator to a running VTA
is worth more to an attacker than one for an empty VTA, which is why
VTI-LNK-117 makes the claim check a requirement there. The role the added
identifier gets is the Farm's choice; the VTA Farm grants the same role as the
first administrator.

*Note on the size budget.* With the path form on `link.trustoverip.org/t`, the
parts of a `vta-claim` link other than `_from` and `_id` take 88 bytes. At
level M, `_from` and `_id` share 163 bytes: `_from` is at most 141 with a
22-character handle. At level Q they share 89, so `_from` is at most 67 with a
22-character handle, and a Farm with a longer identifier renders its codes
without a logo.

#### The `step-up` flow

The `step-up` flow lets a person approve, on their own device, one operation
that a service holds until they step up, when the party that sent the
operation cannot gather their factor. That party acts for the person with a key
they delegated to it, such as an AI assistant's or an automation's, and it can
redeem a step-up but never make one (VTI-APV-015). The service gives it a
single-use handle beside the step-up request. It shows the person the handle as
a link, and the person's wallet fetches the step-up from the service, as the
person, shows the operation, and answers as the person. The contact is the
service's VID: the service that holds the operation.

The Trust Tasks of the exchange are `auth/step-up/requests/show/0.2`
([TRUST-TASKS]), which carries the handle, signed by the step-up's subject, and
returns the service's signed step-up request with the operation it is bound to,
and `auth/step-up/approve-response`, which carries the person's answer. The
service holds the operation with a `trust-task-next-step` whose first `expects`
entry carries the step-up request inline, as `auth/step-up/approve-request/0.7`
defines, and offers the hand-off as a second `expects` entry, naming
`auth/step-up/requests/show/0.2`, in the same next step.
`auth/step-up/requests/show/0.1`, which carries the hand-off in an error's
`details` and lets any issuer read the handle, is superseded; a service that
still answers it during a transition answers it under VTI-LNK-126 as it answers
0.2.

**VTI-LNK-125** — For `step-up`, `_exp` is required, and MUST be no later than
the `expiresAt` of the hand-off it carries, and no later than 300 seconds after
the link is made.

**VTI-LNK-126** — A service MUST issue a `step-up` handle only as the hand-off
entry of a next step that carries the step-up request inline, sent to the party
that sent the held operation, for an operation bound under VTI-APV-015, and
MUST NOT issue one in an error response. It MUST answer each handle at most
once, MUST answer every handle it cannot answer with the same refusal
(`notFound`), and MUST NOT treat the reading of a handle as any part of an
approval. It MUST answer a handle only to a reading signed by the step-up's
subject (VTI-LNK-129), and MUST answer any other reading with that same
refusal, without spending the handle. A service SHOULD use a 16-byte handle (22
characters).

**VTI-LNK-127** — The party that sent the held operation is the link's
producer:
`_from` is the VID of the service it sent the operation to, `_id` is the
handle, and `_exp` is as VTI-LNK-125 requires. It MUST show the link only to
the person the step-up's subject is, on the surface through which that person
directs it, and MUST NOT present the inline step-up request as something the
person approves: that request carries no proof, and what the person approves is
what their wallet fetches.

**VTI-LNK-128** — For `step-up`, a reader MUST act only for a service already
in its own records. For one that is not, it MUST stop with `not-in-records`
(outcome `invalid`), MUST send nothing, and MUST NOT offer to add it: a step-up
is never a first contact. The contact rule (VTI-LNK-118) does not apply; the
service qualified when the person added it.

**VTI-LNK-129** — For `step-up`, the first request (VTI-LNK-054) is
`auth/step-up/requests/show/0.2`, carrying the handle as `handle` as well as
`parentThreadId`; a reader MAY send `auth/step-up/requests/show/0.1` instead
to a service that does not yet answer 0.2, under the same rules. As an
exception to VTI-LNK-054 item 1, its issuer MUST be the identity the reader's
records hold for that service, signed by that identity's key; where they hold
more than one, the person MUST choose which, and the reader MUST NOT try
another after a refusal. A reader that receives the refusal for an
unanswerable handle MUST stop with `step-up-gone` (outcome `expired`).

**VTI-LNK-130** — On the response, a reader MUST verify the returned step-up
request as a Trust Task document in its own right: signed by the contact,
addressed to the step-up's subject, and valid against its specification. It
MUST stop with `not-the-subject` (outcome `invalid`), and send nothing further,
when its records hold no identity for that service that is the subject. It MUST
recompute the binding from the returned operation and the request's challenge
as VTI-APV-015 computes it, and MUST stop with `binding-mismatch` (outcome
`invalid`) when the result differs from the request's. It MUST then show the
person the name it holds for the service in its records, the identity, the
service's reason, and the operation itself, rendered from the operation as
returned (VTI-APV-013).

**VTI-LNK-131** — If the person approves, a reader MUST gather the evidence the
request accepts with user verification, and MUST send the answer as the
subject, signed by the subject's key, to the contact over the transport chosen
under VTI-LNK-053. It MUST NOT pass the evidence, or the answer, to the party
that made the link. If the person declines, the reader sends nothing, and the
step-up expires unanswered.

*Rationale for VTI-LNK-125 to VTI-LNK-131.* A delegated key exists so that a
person's assistant can act for them without holding their factor, so the
assistant must never be able to perform the step-up, and it must not be able to
get the person to approve something other than what it sent. The flow keeps
both. The wallet shows the operation from the service's own signed request and
the operation the service holds, not from anything the assistant says, and
recomputing the binding proves the two belong together. The assistant could
show a link to another service's step-up, but the wallet would then show that
service's operation, which is still the operation that service would perform.
The handle is the one thing an onlooker can take from the screen, and it is
worth nothing to them: the service shows the signed step-up request, with its
subject and its operation, only to a reading signed as the subject, and a
reading by anyone else neither reveals the request nor spends the handle. That
is why the first request is signed as the subject and not by a fresh key: the
service already knows the identity, so signing as it links nothing new. The
answer, in turn, takes the person's own factor and their own signature. The flow needs no new trust between the wallet and the service. The
service is already in the wallet's records and the subject is already the
person's identity there, so a step-up for anyone else is refused before the
person is asked anything.

*Note on the size budget.* With the path form on `link.trustoverip.org/t`, the
parts of a `step-up` link other than `_from` and `_id` take 86 bytes, as for
`sign-in`, and the same budget applies.

#### The `hcp-fetch` flow

The `hcp-fetch` flow lets a person start a grant of their context (the HCP
profile) with one scan. A site, such as a booking page or a front desk, shows a
link naming itself and a grant request it is ready to make. The person's wallet
does not contact the site. It asks the person's own VTA, as that VTA's
Management Client, to fetch the request. The VTA fetches the site's signed
grant request, holds it, and puts it to the person for consent (VTI-HCP-040).
On approval the grant goes from the VTA to the site and never through the link
or the wallet. The contact is the site.

The Trust Tasks of the exchange are `hcp/grants/fetch-request`
(wallet to VTA, then VTA to site), `hcp/grants/request` (the site's signed
request), the consent exchange of VTI-HCP-040 to VTI-HCP-043, and
`hcp/grants/issued` (VTA to site). `hcp/grants/fetch-request` is a draft, and
this flow is a draft with it.

**VTI-LNK-132** — For `hcp-fetch`, `_from` MUST be a `did:peer` identifier of
numalgo 2 whose DID document lists a TSP or DIDComm service that the person's
VTA can select, and `_id` is the `requestId` by which the site holds its offer.
A reader MUST refuse any other contact with `from-not-allowed`. The contact
rule (VTI-LNK-118) does not apply. For this flow, VTI-LNK-085 is met by a
service the VTA can select.

**VTI-LNK-133** — For `hcp-fetch`, `_exp` is required, and MUST be no later than
the end of the site's offer and no later than 600 seconds after the link is
made. A reader cannot see when a link was made, so it MUST refuse with
`bad-exp` a link whose `_exp` is more than 660 seconds after now by its clock:
the 600 seconds, and the 60 seconds of clock difference that VTI-LNK-020 step
10 allows.

**VTI-LNK-134** — For `hcp-fetch` (an agent-mediated flow under VTI-LNK-057),
the first request is leg A of `hcp/grants/fetch-request`: its issuer is the
person's Management Client, signed by that identifier, its recipient is the
person's VTA, and it carries the handle as `requestId` and the contact as
`sitePeerDid`, with no `parentThreadId`. A reader MUST NOT send the contact
anything. Because a `did:peer:2` document is encoded directly inside `_from`
rather than resolved from an independent host, the VTA MUST treat its service
endpoints as untrusted input: it MUST apply both the host syntax rules
(VTI-LNK-060) and resolved-IP blocking (VTI-LNK-061) to every endpoint or
mediator host it contacts, and SHOULD fetch using a pairwise or grant-scoped
relationship identifier (VTI-KEY-005, VTI-KEY-007) rather than disclosing the
VTA's durable identity before the person has consented to a grant.

**VTI-LNK-135** — A reader MUST send the first request only when the person's
VTA has it as Management Client, and only after the person approves asking.
Before that approval the reader MUST show that the contact is unverified and has
no domain, and MUST tell the person what identifier of their VTA the site will
learn. Approving the fetch approves no grant: the person consents to the grant
separately, at their VTA (VTI-HCP-040, VTI-HCP-041).

**VTI-LNK-136** — A producer of an `hcp-fetch` link MAY add the flow-declared
display hints `_label` (the site's name for itself, at most 64 code points with
no control or format characters) and `_c` with the value `site` (saying that the
code is shown on a website). A reader MUST read each only from the fragment of a
link whose `_type` names a flow that declares it, and MUST treat a name that
occurs more than once as absent. It MUST remove control and format characters
from `_label` and cut it to 64 code points before showing it, MUST show it only
as what the site says about itself, marked unverified and apart from any name
the reader holds, and MUST NOT use it to decide anything or keep it as the
site's name. It MUST ignore any other value of `_c`, and MUST NOT relax any
check because `_c` is present or absent.

**VTI-LNK-137** — A site MUST use each handle for one offer, MUST hand its
signed request to at most one VTA, and only while the offer is unexpired, and
MUST answer every fetch it cannot serve with the same refusal. It MUST show the
link only to the person it is meant for, and before binding an issued grant to a
waiting session or using context received under it, the site MUST either confirm
proximity with a match check between the session and the consenting wallet/VTA
(as VTI-LNK-107 or VTI-LNK-148 describes) or require the visitor at the screen
to confirm the connected session (as VTI-LNK-149 requires), so that a relayed
code cannot silently attach another person's context grant to an attacker's
session.

**VTI-LNK-138** — A reader MUST treat the VTA's
`hcp/grants/fetch-request:notFetched` as `not-fetched` (outcome `expired`), and
its `hcp/grants/fetch-request:invalidRequest` as outcome `invalid`. On success
it MUST present a consent request as the answer to this scan only when that
request's `parentThreadId` is the `requestThreadId` the VTA returned.

**VTI-LNK-139** — A producer MUST NOT emit an `hcp-fetch` link longer than
1,000 bytes, and MUST NOT render it at a QR error-correction level below M.
VTI-LNK-081 does not apply.

*Rationale for VTI-LNK-132 to VTI-LNK-139.* A site that has never seen the
person does not know which VTA to send a grant request to. Asking the person to
type or paste that is a second step. Here the person's VTA comes to the site
instead, and the grant request stays the site's own signed document, so the
rule that binds a grant to the party that asked is unchanged. The first request
goes to the VTA because the wallet has nothing to say to the site: the site's
consent counterpart is the VTA, which already holds the person's authority. A
peer DID carries its own keys and service, so a site needs no domain or hosted
document to make a code, which is also why nothing about it can be shown to the
person as verified. The link is longer than VTI-LNK-081 allows because that
identifier travels in it whole.

*Security considerations: relay and SSRF.* The link says nothing about where it
was seen, and its `did:peer:2` service endpoints are attacker-controlled text
until consent. VTI-LNK-134 therefore requires full SSRF and DNS-rebinding
checks (VTI-LNK-060, VTI-LNK-061) on the VTA's fetch and recommends a pairwise
fetch identity so a scan alone does not expose the VTA's durable DID. To stop an
attacker copying a genuine site's live QR code from the attacker's browser
session and tricking a victim into filling that session with the victim's
context, VTI-LNK-137 requires session-binding confirmation (a match check or
explicit visitor confirmation on the receiving page) alongside the short,
single-use handle and the person's separate consent at their VTA. `_c=site` lets
a reader add a warning for a code that should be on a website; it is
unauthenticated and can be removed by whoever relays the link.

*Note.* Implementing this flow takes the HCP profile, which is MAY. Owners:
for the inviter side, the maintainers of `vta-hcp-client` in
OpenVTC/verifiable-trust-infrastructure; for the reader, the maintainers of
OpenVTI Keyring (OpenVTC/openvti-keyring).

#### The `vta-ask` and `hcp-connect` flows

These two flows are the **connect scan**: the way a person starts a grant of
their context (the HCP profile) at a site that knows no VTA, with a wallet that
does not implement `hcp-fetch`.

**Stopgap.** Both flows are a stopgap, registered only so that wallets and sites
that already use them interoperate until wallets implement `hcp-fetch`
(VTI-LNK-132 – VTI-LNK-139), the one-scan form that replaces them. New work
SHOULD use `hcp-fetch`. The flows, VTI-LNK-140 – VTI-LNK-149, the two rows of
the registry and the exceptions they add to VTI-LNK-011, VTI-LNK-054,
VTI-LNK-057, VTI-LNK-073 and VTI-LNK-081 are removed together, in one change,
once the wallets that use them implement `hcp-fetch`. The numbers are then
retired, not reused. Each exception is the narrowest that lets these two flows
work: it names the two flows and the one field or message that needs it, and
changes nothing for any other flow, nor for `hcp-fetch`.

They are two flows because they are two screens
with two codes: the first asks the person to tell the site which VTA serves
them, and the second, which a wallet may build for itself from the first,
decides on the request the site then sends.

In the `vta-ask` flow the site shows a code naming a one-time request id, a
`did:peer` on its own mediator, and the DID of a grant client it has made. The
person's wallet asks the person; on yes the person's VTA sends the site a signed
answer, the Trust Task `hcp/grants/vta-answer` [TRUST-TASKS], whose `issuer` is
the VTA. The site contacts only a VTA that proves itself in that answer, sends
it `hcp/grants/request` from the grant client on the thread
`urn:uuid:<request id>`, and waits. In the `hcp-connect` flow the wallet
presents that held request, and the person approves or declines it through their
Management Client (VTI-HCP-040 – VTI-HCP-043). The grant goes from the VTA to
the site and never through the link or the wallet.

**VTI-LNK-140** — For `vta-ask`, `_from` MUST be a `did:peer` identifier of
numalgo 2 whose DID document lists a TSP or DIDComm service through which a VTA
can reach it, `_id` MUST be a lower-case version 4 UUID written with
hyphens (36 characters), and `_exp` is required and MUST be no later than 600
seconds after the link is made and no later than the end of the site's wait for
an answer. A reader cannot see when a link was made, so it MUST refuse with
`bad-exp` a link whose `_exp` is more than 660 seconds after now by its clock,
as VTI-LNK-133 states for `hcp-fetch`. A reader MUST refuse any other contact
with `from-not-allowed`. The contact rule (VTI-LNK-118) does not apply.

The `_id` of this flow is the request id of the grant client's request and
serves as its thread (`urn:uuid:<id>`), so it is a UUID, not a handle of
VTI-LNK-033's random bytes. Its written form meets VTI-LNK-033's syntax: 36
characters of the base64url alphabet, which is 27 bytes with no unused bits,
and a lower-case hyphenated UUID has one spelling. It does not meet the intent
of VTI-LNK-033 and VTI-LNK-034 in two respects: the 122 random bits of a version
4 UUID are fewer than the 128 that VTI-LNK-033's rationale sets as the floor, and
the bytes the written form stands for are not generated as bytes. A site MUST
generate the UUID from a cryptographically secure random source and MUST accept
one answer for it (VTI-LNK-142).

**VTI-LNK-141** — For `vta-ask`, the reader's one message is the answer. It is
the Trust Task `hcp/grants/vta-answer` addressed to the contact, carrying the
link's `_id` as `requestId`, whose `issuer` is the person's VTA and which the
VTA signs. The reader MUST send it only after the person says yes, and MUST
tell the person before they say it that the site will learn which VTA serves
them (the VTA's DID, and through its document the hosts it uses). The message
is signed by an identifier the person already uses, which VTI-LNK-057 allows
only where the flow says why: the site must learn which VTA to contact, and a
fresh key would tell it nothing it could use. Where the VTA
does not send the answer itself, the reader sends the VTA's signed document
without authenticating the transport sender as any identity other than the
VTA's. The reader MUST NOT send the answer from, or put in it, any other
identifier of the person. A reader MUST NOT send anything to the site when the
person says no, since a refusal has no identity to prove it; the site's wait
ends at the code's expiry. The answer MUST NOT be sent twice for one `_id`.
The contact's service is read from the contact's DID document, never from the
link (VTI-LNK-053).

**VTI-LNK-142** — A site MUST take the first answer for a code that meets the
requirements of `hcp/grants/vta-answer`, and MUST ignore every later one: a
second answer changes nothing the site holds, whatever it names. It MUST ignore
an answer with no proof or a proof that does not verify, and one that arrives
after the code's `_exp`. It MUST apply the host rules (VTI-LNK-060) to the
answering VTA's DID and to each endpoint host and mediator in its resolved
document before it contacts either, and MUST contact neither when they fail. It
MUST apply VTI-LNK-061 to every connection it makes to resolve that DID and to
reach those endpoints and that mediator, and MUST contact nothing further for
an answer once one fails it. Such an answer is ignored and does not count as
the first. A
reader (wallet) that scans a code its person has already answered MUST say so
and send nothing.

**VTI-LNK-143** — A producer of a `vta-ask` link MAY add `_label`, the site's
name for itself, and `_c` with the value `site`, as for `hcp-fetch`
(VTI-LNK-136, which applies unchanged), and `_agent`, the `did:key` (Ed25519,
`z6Mk`) of the grant client the site will send the request from. A reader reads
each only from the fragment of a link that names this flow in `_type`, treats a
name that occurs more than once as absent, and MUST NOT relax any check because
one is present. A reader that implements `hcp-connect` and finds `_agent` that
meets that flow's rules continues to it (VTI-LNK-146) after sending the answer.

**VTI-LNK-144** — A producer MUST NOT emit a `vta-ask` link longer than 1,000
bytes, and MUST NOT render it at a QR error-correction level below M.
VTI-LNK-081 does not apply.

**VTI-LNK-145** — For `hcp-connect`, `_from` MUST be an Ed25519 `did:key`,
`_id` MUST be a lower-case version 4 UUID written with hyphens (VTI-LNK-140
applies to it as to `vta-ask`), `_exp` MUST NOT be present (a reader refuses it
with `bad-exp`, VTI-LNK-020 step 9), and `_type` MUST be given.
A producer MUST NOT emit a link longer than 251 bytes, VTI-LNK-081's limit at
level M, and a reader MUST refuse a longer one with `too-long`. A reader MUST
refuse a link whose `_from` is any other contact with `from-not-allowed`. No
reserved name beyond `_from`, `_id` and `_type` is read except `_label` and
`_c`, as VTI-LNK-143 states for `vta-ask`. The link carries no expiry: the
request it names has its own, and a request that has expired or is unknown to
the person's VTA is `not-fetched` (outcome `expired`) as VTI-LNK-138 states.

**VTI-LNK-146** — A `hcp-connect` link names, as its `_from`, the client that
sent the request, and as its `_id` the UUID of the thread the request was sent
on: the thread is `urn:uuid:` followed by the `_id`. A reader that continues
from a `vta-ask` link builds the `hcp-connect` link itself from its `_agent` and
`_id`, with no network use. A reader MUST NOT treat the link as authority for
anything: it MUST show the contact as the grant client, unverified, and the
label as what the site says, as VTI-LNK-136 states, and it acts only on the held
request its person's VTA presents for that thread, whose `issuer` is `_from`
(VTI-LNK-147).

**VTI-LNK-147** — For `hcp-connect`, the reader sends the contact nothing. Its
first message is the person's decision on the held request, to their own VTA as
Management Client (VTI-HCP-040 – VTI-HCP-043), sent only after the person
approves and only for a request held by that VTA whose `issuer` is `_from` and
whose thread is the link's `_id`. Before the person approves, the reader MUST
tell them what the grant will give the site, which the consent request states
(VTI-HCP-041). A reader that finds no such request MUST say
the code is not ready and MUST NOT approve any other.

**VTI-LNK-148** — A reader MAY ask the person to type a **match number** before
the decision of VTI-LNK-147. It is a convention of readers that implement it,
not a requirement of this specification, and a request MUST remain decidable
without it where the reader offers another way to decide, such as a list of
requests. Where it is asked, the number is the first 4 bytes of
`SHA-256(UTF-8(threadId) || 0x00 || UTF-8(clientVid))`, `threadId` being the
full `urn:uuid:…` thread and `clientVid` the `_from`, read as an unsigned
big-endian integer, modulo 10,000, written as 4 digits with leading zeros. The
number is computed from what the link carries, so it can be computed by anyone
who sees the code: it shows that the person at the wallet saw the same code as
the site's screen, and is not authentication. It does not stop a code relayed
to another page.

**VTI-LNK-149** — A site's page for `vta-ask` or `hcp-connect` MUST show the
visitor what arrived, once the grant is issued, and have the visitor confirm it
before the site uses or stores it. The answer is signed but not
authenticated as the person at the screen: anyone who sees the code can answer it
first with a VTA of their own, and the site's page then fills with their data.
Confirmation is what limits that, and it relies on the visitor noticing.

*Rationale for VTI-LNK-140 to VTI-LNK-149.* A site that has never seen the
person does not know which VTA to ask, and typing the VTA's address is a second
step. The first flow lets the wallet say it. The answer is a signed Trust Task so
the site learns which DID answered and that the answer was not altered; the
private, unauthenticated message these wallets sent before this registration
told the site neither, and let any sender of a message to the code's address
name the VTA the site would contact. The wallet's one-time sending address,
which kept the person's other identifiers from the site, is kept by delivering
the VTA's signed document without a sender identity. The second flow is separate
because its code is shown on its own, by a client that skipped the first (a
command-line tool, for instance), and because it sends the site nothing.

*Departures from earlier practice, stated.* This registration departs from the
unregistered form in four places. (1) The answer is the signed task
`hcp/grants/vta-answer`, replacing `keyring/hcp/vta-answer/1.0`; a wallet that
sent the earlier message is a draft implementation of this flow until it moves.
(2) A refusal sends nothing: the earlier message sent `{ id, decision: 'no' }`
unsigned, which a site cannot tell from a forgery. (3) The match number is
optional and the specification does not require it (VTI-LNK-148). (4)
VTI-LNK-033's written form admits the `_id` of these two flows (a hyphenated
UUID is 36 characters of the base64url alphabet), but a version 4 UUID has 122
random bits where VTI-LNK-033's rationale sets 128, and VTI-LNK-034's
random bytes are not what it stands for, since the request id doubles as a
thread identifier, as VTI-LNK-140 states. These flows depart from VTI-LNK-033
and VTI-LNK-034 only in that. This
registration is the one VTI-LNK-046 asks of a flow, made as a stopgap.

*Security considerations: relay.* The links say nothing about where they were
seen. A copied code still names the session that first showed it, so an approval
fills that session. The match number, a checked site name and one scan do not
stop it, and a name the wallet shows for the real site's code is the real site's
name. The risk is limited by the short life of the code (at most 10 minutes), by
the single answer VTI-LNK-142 accepts, by a grant's short default life, by the
visitor's confirmation (VTI-LNK-149) and by the connection being listed in the
person's wallet, where it can be revoked (revoking stops new reads; it does not
recall what was read).

*Note.* Implementing these flows takes the HCP profile, which is MAY. Owners:
for the inviter side, the maintainers of `vta-hcp-client` in
OpenVTC/verifiable-trust-infrastructure; for the reader, the maintainers of
OpenVTI Keyring (OpenVTC/openvti-keyring).

#### The `shared-connect` flow

The `shared-connect` flow starts a relationship between two people who may use
different apps. One person, the inviter, shows a code on their phone to someone
they have met, or sends a link to someone they know. The contact is a person,
not a service: a peer DID [DID-PEER] the inviter's app makes for this one
encounter, whose document names the relays through which the inviter can be
reached. The other person's app, the reader, proposes a relationship through
one of those relays. The ceremony that follows,
`https://trusttasks.org/ceremony/shared-connect/0.1`, is defined in the Trust
Task registry (trustoverip/dtgwg-trust-tasks-tf#1034) [TRUST-TASKS]: the
reader proposes with `vrc/relationships/propose/0.2`, the inviter answers it
(declining with `accept: false`, not an error) and issues with
`vrc/relationships/issue/0.1`, and the reader issues in turn. This
specification states only how a link starts it.

**VTI-LNK-150** — For `shared-connect`, `_from` MUST be a peer DID made for
this encounter alone: a `did:peer` of numalgo 2, or the long form of a
`did:peer` of numalgo 4 [DID-PEER]. A producer SHOULD use numalgo 2 for a code
shown in person; the long form of numalgo 4 is for links meant to be sent, as
it does not fit the size VTI-LNK-157 sets for a code shown in person. A reader
MUST refuse any other contact, the short form of numalgo 4 included, with
`from-not-allowed`. A reader that resolves only one of the two numalgos MUST
stop with `unsupported-vid` (outcome `update`) for the other. `_id` is the
inviter's challenge and the ceremony's enactment identifier; a producer MUST
use a handle of 16 bytes (22 characters, VTI-LNK-033), and a reader MUST refuse
any other length with `bad-id`.

**VTI-LNK-151** — For `shared-connect`, `_exp` is required. A producer MUST
set it no later than 600 seconds after a code shown in person is made, and no
later than 604,800 seconds (7 days) after a link meant to be sent is made. A
reader cannot see how a link travelled or when it was made, so it MUST refuse
with `bad-exp` a link whose `_exp` is more than 604,860 seconds after now by
its clock: the 7 days, and the 60 seconds of clock difference that VTI-LNK-020
step 10 allows. The inviter enforces the shorter limit for a code shown in
person by its own clock (VTI-LNK-156).

**VTI-LNK-152** — For `shared-connect`, the contact rule (VTI-LNK-118 –
VTI-LNK-124) does not apply. The contact is a person, recognised by the person
reading the code face to face, or by the name they confirm, and not by a
domain. A reader verifies the contact's document under VTI-LNK-052 by
resolving it from the identifier alone, with no network activity: for numalgo
2, the document the identifier encodes; for the long form of numalgo 4, the
document it carries, once its hash matches the short form. If it cannot, it
MUST stop with `did-document-unverified` (outcome `invalid`). Before the
person continues, the reader MUST show that the contact is unverified and has
no domain, and MUST show the `_label` only as VTI-LNK-159 allows.

**VTI-LNK-153** — For `shared-connect`, a reader takes the transport from the
contact's document under VTI-LNK-053, which that document satisfies (it is
not the link), with these additions for this flow only. A reader MUST accept a
TSP relay named by a service of type `TSPTransport` or of type `tsp`, and
either type MAY name it in either of two ways: by a mediator DID, or by the
relay's URL, given as a string or as an object whose `uri` member is the URL.
A relay URL MAY be a `wss://` URL as well as an `https` URL. A reader that
understands only one of the two ways MUST treat a service using the other as no
candidate, and, with no other candidate, MUST stop with `no-common-transport`;
it MUST NOT guess a mediator for a URL, or a URL for a mediator DID. Every endpoint host the reader would
contact, including the hosts of a mediator DID and of its resolved document,
MUST meet the host rules (VTI-LNK-060), and every connection MUST meet
VTI-LNK-061. A reader MUST contact no endpoint before the person continues.
It MUST make the host of the relay it will send through available to the person
before they approve, and MUST show it without being asked where the reader has
not sent through that relay before. An inviter SHOULD list a service for every binding it can
receive on; a reader need implement only one. A TSP relay carries TSP Release
1.0 [TSP] messages, and a party MUST send and accept TSP 1.0 on this flow. A
relay of another protocol, such as a Nostr relay, is not a TSP relay even where
it is reached at a `wss://` URL: it is a binding of its own, which needs its
own service type and definition before a flow can name it, and a reader that
finds only such a service MUST stop with `no-common-transport`.

**VTI-LNK-154** — In `shared-connect`, each party MUST sign the document proof
of every Trust Task document it sends in the ceremony with a key listed under
`authentication` in its peer DID's document, and each party MUST verify such a
proof against the `authentication` keys of the signer's document and no other
verification relationship. A peer DID used in this flow MAY therefore list its
signing key under `authentication` alone, with no copy under
`assertionMethod`. This rule covers the Trust Task documents of the
ceremony, not a credential the ceremony issues, which is signed as the
ceremony states.

**VTI-LNK-155** — For `shared-connect`, as an exception to VTI-LNK-054 item 1,
the first request MUST be a `vrc/relationships/propose/0.2` Trust Task
document whose issuer is a peer DID that the reader makes for this exchange
alone (numalgo 2, or the long form of numalgo 4) and whose document lists a
service through which the inviter can answer; whose recipient is the contact;
whose `threadId` is its own `id`; and which carries the handle as
`ceremony.enactment`, not as `parentThreadId`. The reader MUST send it only
after the person approves (VTI-LNK-052), to a relay chosen under VTI-LNK-153.
The issuer, the signer of the document proof and the transport sender MUST be
one VID. Every document of the ceremony, in either direction, MUST carry a
document proof (VTI-LNK-154) and name its recipient in the document, covered
by the proof. A reader MUST accept an answer only when it is signed by the
contact and carries the same `threadId` and `ceremony.enactment`.

**VTI-LNK-156** — An inviter MUST NOT accept a relationship-forming first
contact (in TSP, a relationship-forming message) from a VID it has not seen
except while a `shared-connect` handle it issued is live and unexpired by its
own clock, and then only for a proposal whose `ceremony.enactment` is that
handle. It MUST
check that the proposal's issuer, proof signer and transport sender are one VID
(VTI-LNK-155). The handle is single use: an inviter MUST accept at most one
proposal per handle, atomically, MUST refuse every later one, and MUST answer
every proposal it cannot accept with the same refusal, except that it MAY answer
a proposal that is valid in every respect but that the handle has already been
spent with a decline saying so. Giving no answer counts as the same refusal. A
link meant to be sent
therefore connects one person; an inviter that wants to connect several sends
each a link of its own.

**VTI-LNK-157** — A producer MUST NOT emit a `shared-connect` link longer than
990 characters, SHOULD keep a code shown in person to about 450 characters or
fewer, and MUST NOT render it at a QR error-correction level below M.
VTI-LNK-081 does not apply. The link is ASCII (VTI-LNK-080), so characters and
bytes are the same.

**VTI-LNK-158** — A producer of a `shared-connect` link MAY add the
flow-declared display hint `_label`, a name the inviting person gives for
themselves, to a code shown in person or to a link meant to be sent, and only
when the person has chosen to for that code or link; a producer MUST NOT add it
by default to a link meant to be sent. It MUST NOT emit a `_label` longer than 96 characters as written, percent-encoded, in the
fragment. The flow admits no other display hint.

**VTI-LNK-159** — A reader MUST read `_label` only from the fragment of a link
whose `_type` names `shared-connect`. It MUST drop a `_label`, treating it as
absent, that occurs more than once, is longer than 96 characters as written in
the fragment, does not decode as well-formed UTF-8, or contains a control
character (Unicode general category Cc), a bidirectional formatting character
(U+061C, U+200E, U+200F, U+202A – U+202E, U+2066 – U+2069) or a zero-width
character (U+200B – U+200D, U+2060, U+FEFF). It MUST NOT truncate or strip
such a label, and MUST NOT refuse the link because of it; the rest of the link
is read as if `_label` were absent. A reader MAY show a label it keeps,
normalised to Unicode Normalization Form C, as unverified text written by the
sender, apart from any name the reader holds, and never as a link. It MUST NOT
let the label affect any check or the choice of transport, and MUST NOT log it
(VTI-LNK-073).

*Note on `_label`.* The rules differ from those of `hcp-fetch` and `vta-ask`
(VTI-LNK-136, VTI-LNK-143) on purpose. There a reader removes control and
format characters and cuts the label to 64 code points; here it drops a label
that does not meet the rules whole, because a label cut or cleaned into shape
shows the person something the sender did not write. The cap here is counted
in characters as written, percent-encoded, not in code points, because that is
what the label costs in the code: 96 characters are about 96 Latin letters, or
about 10 characters of a script that needs three bytes each. A producer of
those flows may add `_label` to any link; here only when the person chooses to,
because a link meant to be sent travels and can be forwarded for up to 7 days,
and a name in it is a privacy cost. It is allowed in a sent link because there
the reader does not see the inviter, and may have no other name to confirm
before sending identifiers of its own.

*Editorial note.* The cap on `_label` and the behaviour of VTI-LNK-158 and
VTI-LNK-159 are pending the working group's decision; the fallback, if the
group prefers not to admit `_label` here, is that the name travels only in the
ceremony's documents. The 990-character ceiling and the 450-character figure
of VTI-LNK-157, and the larger tier for the long form of numalgo 4 with it,
are provisional: the sizes are measured, but they are not yet scan-tested on
older or low-resolution phone cameras or a laptop webcam, and the figures may
move after that test. That readers resolve both numalgos, and that producers
use numalgo 2 in person, are provisional too, pending the owners of the
resolver libraries; VTI-LNK-150 holds whichever way they decide.

*Rationale for VTI-LNK-150 to VTI-LNK-159.* A person met face to face is not a
service: they have no domain to show and no public identifier worth checking,
and the contact rule would refuse them. A peer DID made for the one encounter
carries its own keys and relays, so the code names everything the reader needs
and ties the relays to nothing that outlives the relationship, and a scanner
learns no identifier it can correlate with the inviter's other relationships.
The reader proposes because nothing signed by the inviter is in the code: the
inviter's app cannot speak first. The reader's own peer DID is fresh for the
same reason VTI-LNK-054 gives for a fresh `did:key`, and it is a peer DID and
not a `did:key` because the inviter must be able to answer it. The issuer, the
proof signer and the transport sender are one VID so that what the transport
authenticates is what the document claims. Every step carries a document
proof with its recipient because the credentials the ceremony issues are kept
and shown later, and must stand without the transport that carried them. The
two expiry caps differ because a code on a screen is seen once, while a sent
link waits in a message; 10 minutes leave room for a challenge the inviter
keeps for 5 and for the difference between clocks. Accepting both spellings
of a TSP relay, and a `wss://` relay, lets the stacks that exist today interoperate without
listing each relay twice, which would cost 110 to 130 characters. Keeping the
key under `authentication` alone saves about 50 characters, and a `wss://`
relay in place of a mediator DID about 68, which together bring a code shown in
person to about 316 characters, QR version 13.

*Security considerations.* VTI-LNK-053 exists so that a code cannot steer a
wallet to an endpoint the inviter does not publish. Here the inviter's
document is in the code, and anyone can mint a peer DID naming any relay: the
self-certification proves only that the document and the identifier belong
together, not that the relay belongs to the person in front of the reader. The
only safeguard against a code that names a relay of an attacker's choosing is
the person's confirmation, which is why the reader shows the relay host before
approval when it is new to the reader, and offers it otherwise (VTI-LNK-153), contacts nothing before the person continues, and
holds every endpoint to the host rules and to connection-time address checks
(VTI-LNK-060, VTI-LNK-061), as VTI-LNK-134 does for `hcp-fetch`. An onlooker who
photographs a code can propose first; the single-use handle then refuses the
person it was meant for, whose app reports the failure while both are still
face to face, and the short life of a code shown in person limits the window. An
inviter's acceptance of a first contact from an unknown VID is bounded to a
live handle (VTI-LNK-156), so a code does not open the inviter to anyone at
any time. `_label` is text the sender wrote and can name anyone; the reader
shows it only as such, and drops rather than repairs a label that could
disguise itself (VTI-LNK-159).

*Note.* Owners: the maintainers of RLTP (real-life-org/trust-protocol) and of
Consensual, each for the inviter and the reader side. Implementation vectors,
including the peer DIDs and their resolution, a `did:peer:4` variant and
must-fail cases, are in real-life-org/trust-protocol#158.

#### The contact rule

The contact rule decides which DIDs `sign-in` and `vta-claim` accept as a
contact. It applies only to a flow whose contact is a service. A flow whose
contact is a person, `shared-connect`, states that it does not apply
(VTI-LNK-152), as `hcp-fetch`, `vta-ask` and `step-up` do (VTI-LNK-132,
VTI-LNK-140, VTI-LNK-128). It qualifies a contact by what the reader can
prove about it, not by its DID method: a contact qualifies through one of two routes, and a method
that meets either qualifies without a change to this specification. The
**contact's origin** is, for `sign-in`, the portal's origin (VTI-LNK-102), and,
for `vta-claim`, the origin of the claim service's endpoint (VTI-LNK-112).

**VTI-LNK-118** — A contact qualifies under the **contact rule** only if all of
the following hold, and it also qualifies through route A (VTI-LNK-119) or
route B (VTI-LNK-120):

1. The reader resolves the contact's DID with a method it supports, and
   verifies the document under VTI-LNK-052.
2. The document lists the service the flow requires: for `sign-in`, a
   `SignInPortal` service (VTI-LNK-102); for `vta-claim`, the Farm's claim
   service (VTI-LNK-112).

A reader that has no resolver for the contact's method MUST stop with
`unsupported-vid` (outcome `update`), not `from-not-allowed`. A reader MUST
refuse with `from-not-allowed` only a contact that no route can qualify, such
as a DID of a method whose documents cannot list services (`did:key`). For a
flow whose contact is a service, a reader MUST refuse a `did:peer` contact
with `from-not-allowed` by either route: a peer DID is made for one pairwise
relationship, not as a service's public identity, and it cannot be updated
where others can see the change. That is why a flow whose contact is a person
met for one relationship (`shared-connect`, VTI-LNK-150) takes a peer DID
and not this rule.

**VTI-LNK-119** — Route A, **host-named**: the contact's method names, in the
identifier, the host that serves its document, and resolution confirms that
the document came from that host; for example `did:webvh`, `did:web` and
`did:webs`, and a `did:scid:vh:1` DID URL with a `src` parameter, whose host
is the host of `src` (VTI-KEY-160). A producer MUST give a `did:scid:vh:1`
contact with its `src` (VTI-KEY-163). A contact without `src` names no host, so
route A cannot qualify it; a reader MUST refuse it with `from-not-allowed`. A contact that meets VTI-LNK-118 and qualifies through route A
needs no further check.

**VTI-LNK-120** — Route B, **domain-linked**: for a contact of any method that
route A does not cover, a reader MUST confirm, before it sends the first
request, that the contact's origin is linked to the contact's DID by the
Well-Known DID Configuration [DID-CONFIG]. The reader MUST fetch
`<contact's origin>/.well-known/did-configuration.json` with a `GET` that
carries no cookies and no credentials, follows no redirect to another origin,
gives up after a timeout, and reads at most 64 KiB. The resource MUST be a JSON
object whose `@context` is
`https://identity.foundation/.well-known/did-configuration/v1` and whose
`linked_dids` array holds Domain Linkage Credentials.

**VTI-LNK-121** — A reader MUST treat the contact's origin as linked only on a
credential in `linked_dids` that meets all of the following, and MUST ignore
every other credential there:

1. Its issuer and its `credentialSubject.id` both equal the contact's DID; for
   a JWT, so do `iss` and `sub`.
2. Its `credentialSubject.origin` equals the contact's origin exactly.
3. It is valid now, by its issuance and expiry dates, allowing the reader's
   clock 60 seconds either way, as for `_exp` (VTI-LNK-020, step 10).
4. Its signature verifies with a key listed under `assertionMethod` in the
   contact's verified DID document.

A credential MUST be either a JWT [RFC 7519] whose `alg` is `EdDSA` [RFC 8037]
or `ES256` [RFC 7518], or a JSON-LD credential with a Data Integrity proof
[VC-DATA-INTEGRITY] using the `eddsa-jcs-2022` cryptosuite [VC-DI-EDDSA]. A
reader MUST support at least one of the two formats and SHOULD support both. A
credential in a format the reader does not support links nothing.

**VTI-LNK-122** — A reader MUST make the fetch of VTI-LNK-120 only after the
person has continued (VTI-LNK-050), whatever the activation: a camera scan, a
paste or a page (VTI-LNK-056). It MUST NOT make it before, including under
VTI-LNK-051. This fetch is the reader's first contact with the host of the
contact's origin. Until the check succeeds, a reader MUST NOT show the
contact's origin as the contact's verified domain.

**VTI-LNK-123** — If the check of VTI-LNK-120 and VTI-LNK-121 fails for any
reason, a failed fetch included, a reader MUST stop with `domain-not-linked`
(outcome `invalid`) and MUST send nothing to the contact's services.

**VTI-LNK-124** — An inviter whose DID qualifies only through route B MUST
publish at the contact's origin a DID configuration that VTI-LNK-121 accepts
before it emits a `sign-in` or `vta-claim` link, and SHOULD include a credential
in each of the two formats. It MUST serve that resource with
`Access-Control-Allow-Origin: *` and without requiring credentials, so that a
reader running in a browser or a browser extension can read it; the resource is
public, so allowing every origin discloses nothing.

*Rationale for VTI-LNK-118 to VTI-LNK-124.* Qualifying a contact by what the
reader can prove, rather than by naming methods, lets a future method such as
`did:scid`, `did:webs` or a ledger method (`did:cheqd`, `did:ethr`, `did:ion`)
take part with no change to this specification: adding a method is a reader
capability. A reader without a resolver for the method says so with
`unsupported-vid`, so a newer wallet can act on the same link;
`from-not-allowed` is kept for a contact no route can ever qualify. Route B is
what makes an identifier that names no host safe to show the person as a
domain. Without it, a document could name any portal origin, and the person
would recognise a domain the contact has no claim to. Route A needs no such
check, because resolution already shows that the document came from the host
the identifier names. The page-origin check of VTI-LNK-105 proves that the page
is the portal the document names, not that the DID and the domain belong
together, so route B applies to page activations as well. The fetch is made
only after the person continues, so that a camera scan still makes the phone
contact no host the person did not choose (VTI-LNK-050); it carries no
credentials and is bounded, so the portal's host learns only that a wallet is
checking it, and only once the person has chosen to go ahead.

### Examples

These examples are informative. The DIDs are made up.

A `sign-in` link with a `did:webvh` contact, 184 bytes:

```
https://link.trustoverip.org/t#_from=did:webvh:QmPEQVM1JPTyrvEgBcDXwjK4TeyLGSX1PxjgyeAisPviUx:members.example.org&_id=Hk2pQ9xV4mT7rW1sZ8yN3A&_exp=1791460920&_type=/vti/flow/sign-in/0.1
```

| Input, as it differs from the link above | Result |
|---|---|
| The link above | accepted; flow `https://link.trustoverip.org/vti/flow/sign-in/0.1` |
| `_type=https://link.trustoverip.org/vti/flow/sign-in/0.1` | accepted; the same flow |
| Scheme `keyring://` (an alias scheme the reader registers) | accepted; the same flow |
| Authority `LINK.TRUSTOVERIP.ORG` | accepted; the same flow |
| `?utm_source=newsletter` inserted before `#` | accepted; the query is not read |
| `&utm_source=x` appended to the fragment | accepted; the name is ignored |
| Link host `invite.example.org` | `wrong-host` (`invalid`) |
| `_type=//evil.example/vti/flow/sign-in/0.1` | `bad-type` (`invalid`) |
| `_type=/vti/flow/../flow/sign-in/0.1` | `bad-type` (`invalid`) |
| `_type=/vti/flow/sign%2Din/0.1` | `bad-type` (`invalid`) |
| `_type=/vti//flow/sign-in/0.1` | `bad-type` (`invalid`) |
| `_type=https://LINK.trustoverip.org/vti/flow/sign-in/0.1` | `bad-type` (`invalid`) |
| `_type=https://link.trustoverip.org:443/vti/flow/sign-in/0.1` | `bad-type` (`invalid`) |
| `_type=https://flows.example.org/vti/flow/sign-in/0.9` | `wrong-host` (`invalid`) |
| `_id` of 23 characters | accepted |
| `_id` of 21, 25 or 44 characters | `bad-id` (`invalid`) |
| `_id` of 22 characters whose last character has non-zero unused bits | `bad-id` (`invalid`) |
| `_id` appears twice | `repeated-param` (`invalid`) |
| `_from=members.example.org/@` | `unsupported-vid` (`update`) |
| `_from=did:web:example.com/@alice` | `unsupported-vid` (`update`) |
| `_from=did:web:example.com/alice` | `bad-from` (`invalid`) |
| `_from=EKYLUMmNPZeEs77Zvclf0bSN5IN-mLfLpx2ySb-HDlk4` (not a DID) | `unsupported-vid` (`update`) |
| `_from=` (empty) | `bad-from` (`invalid`) |
| `_from=did:key:z6Mk…` | `from-not-allowed` (`invalid`) for `sign-in` |
| `_from=did:peer:2…` | `from-not-allowed` (VTI-LNK-118): a peer DID is never a service's contact, by either route (contrast `shared-connect`, VTI-LNK-150) |
| `_from=did:scid:vh:1:Qm…?src=dids.example.org/farm-auth`, for a reader that supports `did:scid` | accepted; the contact qualifies through route A, the reader shows `dids.example.org/farm-auth`, and records the contact as `did:scid:vh:1:Qm…` |
| `_from=did:scid:vh:1:Qm…?src=dids.example.org/farm-auth`, whose log at that source is older than one the reader has verified for that SCID | `did-document-unverified` (`invalid`) (VTI-KEY-162); nothing is sent to the contact's services |
| `_from=did:scid:vh:1:Qm…?src=localhost%3A8000` | refused at resolution: the host rules forbid `localhost` and a port |
| `_from=did:scid:vh:1:Qm…` (no `src`) | `from-not-allowed` (`invalid`): it names no host, so no route can qualify it |
| `_from=did:scid:vh:1:Qm…?src=dids.example.org`, for a reader with no `did:scid` resolver | `unsupported-vid` (`update`) |
| `_from=did:web:example.com%253A8443` | parses as `did:web:example.com%3A8443`, then refused at resolution: the host rules forbid a port |
| The reader's clock 59 seconds past `_exp` | accepted |
| The reader's clock 60 seconds past `_exp` | `expired` |

A `vta-claim` link with a path `did:webvh` contact, 193 bytes. Before the
person continues, the reader shows `dids.example.org/farm-auth`, unverified:

```
https://link.trustoverip.org/t#_from=did:webvh:QmXa7Rk2ZpLwT9vNc4HbYe1Jd8sMfU3qGo6PtVnEyKiBhW:dids.example.org:farm-auth&_id=Rv8LmQ2nX5tW9kPz3cJhYg&_exp=1791460920&_type=/vti/flow/vta-claim/0.1
```

A `step-up` link with a `did:webvh` contact, 184 bytes. The reader acts on it
only for a community already in its records:

```
https://link.trustoverip.org/t#_from=did:webvh:QmPEQVM1JPTyrvEgBcDXwjK4TeyLGSX1PxjgyeAisPviUx:members.example.org&_id=Hk2pQ9xV4mT7rW1sZ8yN3A&_exp=1791460920&_type=/vti/flow/step-up/0.1
```

| Input, as it differs from the link above | Result |
|---|---|
| The link above, for a community in the reader's records | accepted; the reader sends `auth/step-up/requests/show/0.2` once the person continues |
| The link above, for a community not in the reader's records | `not-in-records` (`invalid`); nothing is sent |
| `_exp` absent | `missing-exp` (`invalid`) |
| `_from=did:key:z6Mk…` | `not-in-records` (`invalid`): no service in a reader's records is a `did:key` |
| The service answers `notFound` (the handle was spent, the step-up settled or expired, or the reading was not signed by the subject) | `step-up-gone` (`expired`) |
| The returned request names a subject the reader holds no identity for at that community | `not-the-subject` (`invalid`); nothing further is sent |
| The returned operation's payload differs by one member from the one the binding was computed over | `binding-mismatch` (`invalid`); nothing further is sent |

An `hcp-fetch` link with a `did:peer` contact whose one service is a TSP
mediator, 324 bytes:

```
https://link.trustoverip.org/t#_from=did:peer:2.Vz6Mkf8TtQJcu4yRGkPeMGACtwMBPN2dbKgK48adQ2jWAE13B.Ez6LSjXk7cZuKujKSHp3KraSJCeUZAeyTKK6BfLK2ab5MnNCt.SeyJ0IjoidHNwIiwicyI6ImRpZDp3ZWI6bWVkaWF0b3IuZXhhbXBsZS5vcmcifQ&_id=u3Zq7Xb1Kc9VmT2pNw4Lr8Hs6Ye0Ja5FdQ1aB2cD3cE&_exp=1800000600&_label=Test%20site&_type=/vti/flow/hcp-fetch/0.1
```

| Input, as it differs from the link above | Result |
|---|---|
| The link above, for a reader that is its VTA's Management Client, read before `_exp` | accepted; nothing is sent until the person approves, then `hcp/grants/fetch-request` to the VTA with `requestId` `u3Zq7Xb1Kc9VmT2pNw4Lr8Hs6Ye0Ja5FdQ1aB2cD3cE` and `sitePeerDid` the value of `_from` |
| `&_c=site` appended | accepted; a code the site says is shown on a website |
| `&_c=app` appended | accepted; `_c` is ignored |
| `_label` appears twice | accepted; no label is shown |
| `_label` absent | accepted; no label is shown |
| `_id` appears twice | `repeated-param` (`invalid`) |
| `_id` ends `cD3cF` in place of `cD3cE` (an unused bit of the last character set, VTI-LNK-033) | `bad-id` (`invalid`) |
| `_id` is 44 characters, the vector's id with `A` appended (more than 32 bytes) | `bad-id` (`invalid`) |
| `_exp` absent | `missing-exp` (`invalid`) |
| `_exp=1800000600`, read at `now = 1799999939` (661 seconds before `_exp`) | `bad-exp` (`invalid`) |
| `_exp=1800000600`, read at `now = 1799999940` (660 seconds before `_exp`) | accepted |
| `_from=did:web:site.example.org` | `from-not-allowed` (`invalid`) |
| `_type` absent | the link is not an `hcp-fetch` link; `_label` and `_c` are not read |
| The VTA answers `hcp/grants/fetch-request:notFetched` | `not-fetched` (`expired`) |
| The VTA answers `hcp/grants/fetch-request:invalidRequest` | `invalid` |

A `vta-ask` link for a site whose peer DID has one TSP service, naming the grant
client it will send from, 387 bytes:

```
https://link.trustoverip.org/t#_from=did:peer:2.Vz6Mkf8TtQJcu4yRGkPeMGACtwMBPN2dbKgK48adQ2jWAE13B.Ez6LSjXk7cZuKujKSHp3KraSJCeUZAeyTKK6BfLK2ab5MnNCt.SeyJ0IjoidHNwIiwicyI6ImRpZDp3ZWI6bWVkaWF0b3IuZXhhbXBsZS5vcmcifQ&_id=7c2a9e41-5b3d-4f6a-8e1c-0a9b8d7c6e51&_exp=1800000600&_label=Test%20site&_c=site&_agent=did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK&_type=/vti/flow/vta-ask/0.1
```

| Input, as it differs from the link above | Result |
|---|---|
| The link above | accepted; nothing is sent until the person says yes, then `hcp/grants/vta-answer` to `_from` with `requestId` `7c2a9e41-5b3d-4f6a-8e1c-0a9b8d7c6e51`, signed by the VTA |
| `_agent` absent | accepted; the answer is sent and the reader goes no further |
| `_agent` a `did:web` | accepted; `_agent` is ignored |
| `_c=app` appended | accepted; `_c` is ignored |
| `_label` twice | accepted; no label is shown |
| `_id` a 22-character value | `bad-id` (`invalid`) |
| `_id` an upper-case UUID | `bad-id` (`invalid`) |
| `_id` a version 1 UUID | `bad-id` (`invalid`) |
| `_id` a 43-character value, a valid handle under VTI-LNK-033 | `bad-id` (`invalid`) |
| `_exp` absent | `missing-exp` (`invalid`) |
| `_exp=1800000600`, read at `now = 1799999939` (661 seconds before `_exp`) | `bad-exp` (`invalid`) |
| `_exp=1800000600`, read at `now = 1799999940` (660 seconds before `_exp`) | accepted |
| `_from=did:web:site.example.org` | `from-not-allowed` (`invalid`) |
| The person says no | nothing is sent; the site's wait ends at `_exp` |
| The same code scanned again after yes | the person is told it was answered; nothing is sent |
| A second signed answer for the code reaches the site | ignored; nothing the site holds changes |
| An answer with no proof, or whose proof does not verify | ignored; the site contacts nothing |
| An answer whose VTA DID or mediator breaks VTI-LNK-060 | ignored; the site contacts neither |
| An answer whose VTA endpoint resolves to `10.0.0.5` | ignored; the site refuses the connection (VTI-LNK-061) |

An `hcp-connect` link for the grant client above, 166 bytes:

```
https://link.trustoverip.org/t#_from=did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK&_id=7c2a9e41-5b3d-4f6a-8e1c-0a9b8d7c6e51&_type=/vti/flow/hcp-connect/0.1
```

The match number of that link's thread `urn:uuid:7c2a9e41-5b3d-4f6a-8e1c-0a9b8d7c6e51` and client
`did:key:z6MkhaXgBZDvotDkL5257faiztiGiC2QtKLGpbnnEGta2doK` is `2644` (VTI-LNK-148).

| Input, as it differs from the link above | Result |
|---|---|
| The link above, with the person's VTA holding a request on that thread from that client | accepted; the request is presented, and the decision goes to the VTA only after the person approves |
| The same link, the VTA holding no such request | `not-fetched` (`expired`); nothing is sent |
| `_from` a `did:web`, or a `did:key` that is not Ed25519 | `from-not-allowed` (`invalid`) |
| `_id` a version 1 UUID, or upper case | `bad-id` (`invalid`) |
| `_exp=1800000600` added | `bad-exp` (`invalid`) |
| `_type` the flow's `0.2` | `unsupported-version` (`update`) |
| `_label` and `_c=site` appended | accepted; the label and the website claim are read as VTI-LNK-143 states |
| Any link over 251 bytes | `too-long` (`invalid`) |

A `shared-connect` code shown in person, made at `now = 1800000000`, whose
contact is a `did:peer:2` with its key under `authentication` alone and one TSP
relay named by a mediator DID (the peer DID of the `hcp-fetch` example above),
with the label the person chose, 300 characters:

```
https://link.trustoverip.org/t#_from=did:peer:2.Vz6Mkf8TtQJcu4yRGkPeMGACtwMBPN2dbKgK48adQ2jWAE13B.Ez6LSjXk7cZuKujKSHp3KraSJCeUZAeyTKK6BfLK2ab5MnNCt.SeyJ0IjoidHNwIiwicyI6ImRpZDp3ZWI6bWVkaWF0b3IuZXhhbXBsZS5vcmcifQ&_id=Pq7Lm2Xc9Vn4Tz8Rb1Wd5g&_exp=1800000600&_label=Ana&_type=/vti/flow/shared-connect/0.1
```

| Input, as it differs from the link above | Result |
|---|---|
| The link above, for a reader that resolves numalgo 2, read before `_exp` | accepted; the reader shows `Ana` as unverified text written by the sender, a contact with no domain, and, as it has not sent through it before, the relay host `mediator.example.org`; nothing is sent until the person approves, then `vrc/relationships/propose/0.2` to the relay, with `ceremony.enactment` `Pq7Lm2Xc9Vn4Tz8Rb1Wd5g` |
| The link above, read by a reader that has sent through `mediator.example.org` before | accepted; the relay host is offered, not shown unprompted |
| The link above, read at `now = 1800000660` (11 minutes after it was made) | `expired` (`expired`) |
| `_exp=1800000600`, read at `now = 1799395739` (604,861 seconds before `_exp`) | `bad-exp` (`invalid`) |
| `_exp=1800000600`, read at `now = 1799395740` (604,860 seconds before `_exp`) | accepted |
| `_exp` absent | `missing-exp` (`invalid`) |
| `_label` appears twice | accepted; no label is shown |
| `_label=Ana%E2%80%AE` (ends with U+202E, a bidirectional formatting character) | accepted; no label is shown |
| `_label=An%E2%80%8Ba` (contains U+200B, a zero-width space) | accepted; no label is shown |
| `_label` of 97 characters as written | accepted; no label is shown |
| `&_c=site` appended | accepted; `_c` is ignored |
| `_id` of 43 characters, a valid handle under VTI-LNK-033 | `bad-id` (`invalid`) |
| `_from=did:peer:4…` in its long form, for a reader that resolves numalgo 2 only | `unsupported-vid` (`update`) |
| The link above, for a reader that resolves numalgo 4 only | `unsupported-vid` (`update`) |
| `_from=did:peer:4…` in its short form | `from-not-allowed` (`invalid`) |
| `_from=did:key:z6Mk…` or `_from=did:web:example.org` | `from-not-allowed` (`invalid`) |
| `_from=did:peer:2…` whose one TSP service is `tsp` with `{"uri":"wss://relay.example.org"}`, for a reader that reads only a mediator DID | `no-common-transport` (`unreachable`); nothing is sent |
| `_from=did:peer:2…` whose one TSP service is `TSPTransport` with `"wss://relay.example.org"`, for a reader that reads relay URLs | accepted; the relay host shown is `relay.example.org` |
| `_from=did:peer:2…` whose relay is `wss://localhost`, or whose relay host resolves to `10.0.0.5` | the relay is refused (VTI-LNK-060, VTI-LNK-061); nothing is sent to it |
| A link of 1,200 characters | accepted; the 990-character limit binds the producer (VTI-LNK-157) |
| A link of more than 1,536 code points | `too-long` (`invalid`) |
| The person declines | nothing is sent |
| A second proposal for the same handle reaches the inviter | refused, with the same refusal as any proposal it cannot accept; or, where the proposal is valid in every other respect, a decline saying the code was already used |
| A proposal reaches the inviter after the handle's lifetime by its own clock | refused |
| A relationship-forming first contact from an unseen VID whose proposal names no live handle | refused |
