## References

The entries below name the specifications this document binds. An entry marked
*(pending)* names one whose stable citation the working group has yet to fix;
those, and the exact titles and locations of the rest, are confirmed against
their current versions before this specification leaves Working Draft.

### Normative References

**Requirements language and notation**

- [RFC 2119] *Key words for use in RFCs to Indicate Requirement Levels.*
  <https://datatracker.ietf.org/doc/html/rfc2119>
- [RFC 8174] *Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words* —
  with RFC 2119, BCP 14. <https://datatracker.ietf.org/doc/html/rfc8174>
- [RFC 5234] *Augmented BNF for Syntax Specifications: ABNF.*
  <https://datatracker.ietf.org/doc/html/rfc5234> — the notation used in
  Appendix D.

**Identifiers**

- [DID-CORE] *Decentralized Identifiers (DIDs) v1.0.*
  <https://www.w3.org/TR/did-1.0/>
- [DID-KEY] *The did:key Method* — the method required for client bootstrap
  identities by VTI-KEY-002.
- [DID-WEBVH] *The did:webvh Method* — the method required for durable node
  identities by VTI-KEY-001.
- [DID-SCID] *DID SCID Method Specification*, Working Draft 03, Trust over IP
  Foundation — the `did:scid` metamethod, whose `vh` format is the alternative
  form of a durable node identity under VTI-KEY-001 and VTI-KEY-160.
  <https://lf-toip.atlassian.net/wiki/spaces/HOME/pages/88572360/DID+SCID+Method+Specification>
- [DID-WEBS] *The did:webs DID Method Specification*, Trust over IP Foundation
  KERI Suite Working Group — a method, at alpha maturity, for durable node
  identities under VTI-KEY-001, which every node resolves (VTI-KEY-003), with its key-role designation
  extension (VTI-KEY-173).
  <https://trustoverip.github.io/kswg-did-method-webs-specification/>
- [DID-PEER] *Peer DID Method Specification*, Decentralized Identity
  Foundation — numalgo 2 and the long form of numalgo 4, the contacts of the
  `shared-connect` flow (VTI-LNK-150).
  <https://identity.foundation/peer-did-method-spec/>
- [DID-CONFIG] *Well-Known DID Configuration*, v1.0, Decentralized Identity
  Foundation — the DID configuration resource and Domain Linkage Credentials
  for route B of the contact rule (VTI-LNK-120, VTI-LNK-121).
  <https://identity.foundation/.well-known/resources/did-configuration/>

**Links and encodings**

- [RFC 3986] *Uniform Resource Identifier (URI): Generic Syntax* — relative
  reference resolution for the path form of `_type` (VTI-LNK-041).
  <https://datatracker.ietf.org/doc/html/rfc3986>
- [RFC 4648] *The Base16, Base32, and Base64 Data Encodings* — base64url,
  section 5, for the trigger link handle (VTI-LNK-033); base32, section 6, for
  the claim check (VTI-LNK-115).
  <https://datatracker.ietf.org/doc/html/rfc4648>
- [FIPS-180-4] *Secure Hash Standard (SHS)* — SHA-256, for the claim check
  (VTI-LNK-115) and the approval digest (VTI-APV-004).
  <https://csrc.nist.gov/pubs/fips/180-4/upd1/final>
- [RFC 8785] *JSON Canonicalization Scheme (JCS)* — the serialisation over
  which an approval digest is computed (VTI-APV-004).
  <https://datatracker.ietf.org/doc/html/rfc8785>
- [RFC 9110] *HTTP Semantics* — that a client sends no fragment in a request or
  in `Referer`, and that a redirect without a fragment carries the original one
  (VTI-LNK-010, VTI-LNK-083). <https://datatracker.ietf.org/doc/html/rfc9110>
- [URL] *WHATWG URL Standard* — `application/x-www-form-urlencoded` parsing and
  host parsing for trigger links (VTI-LNK-020). <https://url.spec.whatwg.org/>
- [RFC 6761] *Special-Use Domain Names*; [RFC 6762] *Multicast DNS*;
  [RFC 8375] *Special-Use Domain 'home.arpa.'* — names refused by the host
  rules (VTI-LNK-060).
- [ISO 18004] *ISO/IEC 18004:2024, QR Code bar code symbology specification* —
  the capacities behind the producer limits of VTI-LNK-081.

**Credentials**

- [CID] *Controlled Identifiers v1.0*, W3C — the `revoked` property of a
  verification method, by which a revocation for compromise is recorded
  (VTI-KEY-126). <https://www.w3.org/TR/cid-1.0/>

- [VC-DATA-INTEGRITY] *Verifiable Credential Data Integrity 1.0* — proof sets,
  and the rule that a proof's verification method is listed in the
  relationship its proof purpose names (VTI-KEY-100, VTI-KEY-102).
  <https://www.w3.org/TR/vc-data-integrity/>

- [VC-DATA-MODEL] *Verifiable Credentials Data Model.*
  <https://www.w3.org/TR/vc-data-model/>
- [VC-DI-EDDSA] *Data Integrity EdDSA Cryptosuites v1.0* — the
  `eddsa-jcs-2022` cryptosuite for Domain Linkage Credentials (VTI-LNK-121).
  <https://www.w3.org/TR/vc-di-eddsa/>
- [RFC 7519] *JSON Web Token (JWT)*; [RFC 7518] *JSON Web Algorithms (JWA)*
  — `ES256`; [RFC 8037] *CFRG Elliptic Curve Diffie-Hellman (ECDH) and
  Signatures in JSON Object Signing and Encryption (JOSE)* — `EdDSA`; the JWT
  form of a Domain Linkage Credential (VTI-LNK-121).
  <https://datatracker.ietf.org/doc/html/rfc7519>
- [DTG-CRED] *Decentralized Trust Graph Credentials — Core Specification* — the
  credential families a VTI node issues, holds and presents, and the
  `taskContext` and `taskDigestMultibase` properties by which a credential
  cites the exchange that attests it (VTI-CMP-022).
  <https://github.com/trustoverip/dtgwg-cred-spec>
- [STATUS] The credential status mechanism relied on by VTI-CRD-010 through
  VTI-CRD-013. *(pending)*

**Operations and transports**

- [TRUST-TASKS] *Trust Tasks Specification* — the framework every Trust Task
  specification conforms to, including the outcome evidence of a cited exchange
  (VTI-CMP-022), with the canonical operation catalogue whose precedence is
  required by VTI-OPS-001 published in its registry at <https://trusttasks.org/>.
  <https://github.com/trustoverip/dtgwg-trust-tasks-spec>
- [DIDCOMM] *DIDComm Messaging v2.*
- [RFC9180] *Hybrid Public Key Encryption*, RFC 9180, IRTF CFRG — the
  authenticated modes and the `AuthEncap` / `AuthDecap` interface a KEM must
  offer to support them (VTI-KEY-152). <https://www.rfc-editor.org/rfc/rfc9180>
- [HPKE-PQ] *Post-Quantum and Post-Quantum/Traditional Hybrid Algorithms for
  HPKE* (`draft-ietf-hpke-pq`), Internet-Draft — states that ML-KEM and the
  hybrid KEMs do not support HPKE's authenticated modes (VTI-KEY-152). Cited at
  version -05. <https://datatracker.ietf.org/doc/draft-ietf-hpke-pq/>
- [TSP] *Trust Spanning Protocol (TSP) Specification*, Release 1.0, Trust Over
  IP Foundation — the protocol every TSP binding and TSP-transported message in
  this specification refers to. <https://doi.org/10.5281/zenodo.24987936>
  <https://trustoverip.github.io/tswg-tsp-specification/>
- [HCP] *Human Context Protocol*, version 2.0-draft-3 — the protocol a VTA
  serves under the Human Context Protocol at an Agent chapter (VTI-HCP-*).
  Cited at commit `b790561`.
  <https://github.com/loyalagents/hcp-spec/blob/b790561/spec/2.0-draft-3/specification.md>
- [HCP-TASKS] *The `hcp/*` Trust Tasks*, status `draft` — the Trust Task
  specifications that carry HCP's operations (VTI-HCP-*), published in the
  Trust Tasks registry. <https://github.com/trustoverip/dtgwg-trust-tasks-tf/tree/main/specs/hcp>
- [PAYMENTS-TASKS] *The `payments/*` Trust Tasks*, status `draft` — the Trust
  Task specifications that carry agent payments (VTI-PAY-*), under the type URI
  prefix `https://trust-tasks.affinidi.com`. Published outside the Trust Tasks
  registry while in draft. *(pending: the repository that holds them)*
- [MPP] *The `Payment` HTTP Authentication Scheme* (`draft-httpauth-payment`),
  Internet-Draft — the HTTP 402 challenge and credential exchange a VTA pays a
  seller over (VTI-PAY-073). *(pending: the draft version cited)*

**Calendaring**

- [RFC 5545] *Internet Calendaring and Scheduling Core Object Specification
  (iCalendar)* — the public calendar feed (VTI-EVT-280) and the resolution of
  a local time a time zone skips or repeats (VTI-EVT-005).
  <https://datatracker.ietf.org/doc/html/rfc5545>
- [RFC 7953] *Calendar Availability* — the shape of a booking page's
  availability (VTI-BKG-020). <https://datatracker.ietf.org/doc/html/rfc7953>
- [RFC 8984] *JSCalendar: A JSON Representation of Calendar Data* — how an
  event's time is stated (VTI-EVT-005).
  <https://datatracker.ietf.org/doc/html/rfc8984>

**Cryptography**

- [RFC 8032] *Edwards-Curve Digital Signature Algorithm (EdDSA)* — Ed25519, as
  required by VTI-KEY-010. <https://datatracker.ietf.org/doc/html/rfc8032>
- [RFC 7748] *Elliptic Curves for Security* — X25519, as required by
  VTI-KEY-010. <https://datatracker.ietf.org/doc/html/rfc7748>
- [FIPS-204] *Module-Lattice-Based Digital Signature Standard* — ML-DSA, an
  OPTIONAL algorithm under VTI-KEY-011, named in VTI-KEY-103 as the second
  member of a hybrid `attestation` proof set.
  <https://csrc.nist.gov/pubs/fips/204/final>
- [VC-COND] W3C Credentials Community Group, *Verifiable Conditions*, draft
  community group report — the threshold-condition shape (`threshold`,
  `conditionThreshold`) that a threshold custodian's declaration follows
  (VTI-KEY-210). Informative. <https://w3c-ccg.github.io/verifiable-conditions/>
- [RFC 9162] *Certificate Transparency Version 2.0* — the Merkle tree log, its
  signed heads, and its inclusion and consistency proofs, as the form of an
  election's board (VTI-VOT-050). <https://datatracker.ietf.org/doc/html/rfc9162>
- [PCS] *Predicate credential system* — the class credentials, blind issuance and
  tags a ticket and a cast are made with (VTI-VOT-020, VTI-VOT-031), as hidden
  vetting uses them. *(pending)*

### Informative References

- [RFC 8252] *OAuth 2.0 for Native Apps*, section 8.1 — why any app can claim a
  custom scheme (VTI-LNK-013). <https://datatracker.ietf.org/doc/html/rfc8252>
- [KEYRING-LINKS] *One-scan trigger links*, keyring-wallet pull request #354 —
  the proposal the Trigger Links chapter was agreed from, with its annex on
  platform link handling, device tests and conformance vectors.
  <https://github.com/berkmancenter/keyring-wallet/pull/354>
- [BELENIOS] *Belenios specification* — the separation of credential authority,
  voting server and trustees the Community Voting chapter draws on.
  <https://www.belenios.org/specification.pdf>
- [RFC 6973] *Privacy Considerations for Internet Protocols.*
  <https://datatracker.ietf.org/doc/html/rfc6973>
- [TOIP-GOV] *ToIP Governance Metamodel Specification.*
  <https://trustoverip.org/wp-content/uploads/ToIP-Governance-Metamodel-Specification-V1.0-2021-12-21.pdf>
- [AS] *Autonomous system (Internet)* — the aggregation and announcement model
  the Verifiable Trust Network chapter draws its comparison from.
  <https://en.wikipedia.org/wiki/Autonomous_system_(Internet)>
- [AYRA] *Ayra.* <https://ayra.forum/about/> — named in the Verifiable Trust
  Network chapter to illustrate a conformance and interoperability body in the
  position of a network owner.
- [FIRSTPERSON] *First Person Network*, First Person Collective.
  <https://www.firstperson.network/> — named in the Verifiable Trust Network
  chapter to illustrate a curation criterion that is neither a sector nor a
  jurisdiction.
- [DTG-PURPOSES] *DTG purpose registry*, Trust Over IP Decentralized Trust
  Graph Working Group — the purpose entries whose IRIs Appendix H names as
  canonical identifiers. <https://github.com/trustoverip/dtgwg-vsc-registry/tree/main/purposes>
- [TOIP-GLOSSARY] *ToIP Main Glossary.* <https://glossary.trustoverip.org>
- [TOIP-IT-GLOSSARY] *ToIP General IT Glossary.*
  <https://trustoverip.github.io/ctwg-general-glossary>
- [KEYRING-REF-07G] *Keyring reference implementation,
  `tsp-reference/ref-07g-outcome-evidence-pairing`* — the executable
  pressure test for Appendix E, Family 2: four pairing rules run
  against seven exchanges built from real Trust Task documents and proofs.
  <https://github.com/berkmancenter/keyring-wallet/tree/c3a7f1d2a547d7a602cf93b87f5672d7a158d4c1/tsp-reference/ref-07g-outcome-evidence-pairing>
- [COMPOSITION-EVIDENCE] Composition assurance evidence informing the
  Composition Requirements chapter and Appendix E, including the
  false-independence corpus recorded there. *(pending — the working group is to
  fix a citable reference for each evidence family it admits.)*
