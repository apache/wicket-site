---
layout: post
date: 2026-12-14 22:30:00 +0100
title: Releasing Wicket through Apache Trusted Releases
description: Wicket releases now go through Apache Trusted Releases, the ASF's release platform, which checks that what we publish is what the PMC voted on and was built from our repository. It also gives us one release process for every line, and soon an SBOM with each release.
featured: false
lines: ["11", "10"]
---

Starting with [Wicket 10.13.0]({{ site.baseurl }}/news/2026/12/14/wicket-10.13.0-released.html) and
[11.1.0]({{ site.baseurl }}/news/2026/12/14/wicket-11.1.0-released.html), released today, our releases go
through Apache Trusted Releases (ATR), the release platform of the Apache Software Foundation. ATR is about one question: is the Wicket
you download exactly what the PMC voted on, built from the source in our repository, with
nothing added along the way? For you as a user nothing changes in how you get Wicket: it is
on Maven Central and on the download pages as before.

<!--more-->

What ATR is
-----------

ATR is the main project of [ASF Tooling](https://tooling.apache.org/), started in 2025. A
release candidate is uploaded to ATR and stays there until the vote has passed; nothing
reaches the distribution servers before that. While the candidate is in ATR, the platform
checks it: every signature against the keys registered with the project, every checksum, and
whether the source archive matches the release commit in git. A source archive that differs
from our repository is caught before anyone votes on it.

ATR then sends the vote email to the dev list and counts the votes. When the vote passes, it
moves the release to the ASF's distribution servers, holds the announcement until the files
can be downloaded, and adds the release to the foundation's release catalog.

> One goal of ATR is to deter and minimize the risk of a supply chain attack.
>
> — [ATR documentation: Scope](https://releases.apache.org/docs/scope)

What we changed
---------------

Our release process already did practically everything ATR does, step for step: build from
a tag, stage the Maven artifacts in the ASF's Nexus, sign and checksum the archives, upload
them for the vote, send the vote email, wait 72 hours, count the votes, move the release to
the distribution servers and announce it. Moving to ATR meant handing those steps to the
platform rather than rethinking them.

Our releases were also already reproducible: building a release tag again gives exactly the
same bytes as the jars on Maven Central. [Reproducible Central](https://github.com/jvm-repo-rebuild/reproducible-central/blob/master/content/org/apache/wicket/README.md),
part of the [Reproducible Builds](https://reproducible-builds.org/) project, rebuilds Java
releases independently, and has confirmed this for every Wicket release from 10.1.0 to
11.0.0, all 75 artifacts of each.

The release scripts in the Wicket repository now talk to ATR directly: they build the
release, stage it in Nexus and git, upload the archives, and record the release commit and
the staging repository with ATR. Along the way:

 * Release candidates are tagged in the Wicket repository itself, as
   `rc/wicket-<version>-rcN`, instead of in the release manager's own fork, so everyone can
   see exactly which commit is being voted on.
 * The vote email links the candidate's own staging repository in Nexus, instead of the
   shared staging group of the whole foundation.
 * The vote and announcement emails come from templates in the repository, with the settings
   of each release line.
 * Wicket's project page in ATR describes the [security model](https://github.com/apache/wicket/blob/master/SECURITY.md)
   of the framework and the standards it builds on.

Wicket 10.13.0 and 11.1.0 were the first releases to go through
[ATR](https://releases.apache.org/); their votes were on the [dev list]({{ site.baseurl }}/community/#dev) as
always.

What it means for our releases
------------------------------

With the [new release cadence]({{ site.baseurl }}/news/2026/09/11/release-cadence.html) we release a new major
version every three months, and the LTS line in between, often two or three releases at once.
That only works if a release is routine. ATR gives us one process for every release line,
with the checks done by the platform before the vote instead of by each voter by hand, and
the same process as every other Apache project that uses it.

> Rather than imposing one workflow across projects, it standardizes the underbelly and stays
> flexible on the surface.
>
> — [From Friction to Flow: How ASF Tooling Is Lowering Barriers for Maintainers](https://news.apache.org/foundation/entry/from-friction-to-flow-how-asf-tooling-is-lowering-barriers-for-maintainers), The ASF, August 2026

That takes most of the effort and the ceremony out of a release, and leaves the part that
matters: the PMC deciding, in public, what we publish.

What comes next
---------------

Our adoption of ATR is not done yet. We strive for full adoption of the platform, to provide
the most trustworthy releases we can build. Therefore we will start shipping SBOMs next, and
build our releases in CI.

### A bill of materials with every release

The next releases will come with a software bill of materials (SBOM) in the CycloneDX format:
a machine-readable list of everything a release contains and depends on. Every module on
Maven Central gets its own SBOM next to its jar, with the classifier `cyclonedx`, and the
binary distribution gets one for the whole release, signed and checksummed like the archives.
ATR checks the SBOM before the vote, against the minimum fields the US NTIA set for an SBOM.
If your organisation tracks its dependencies with SBOMs, you can feed Wicket's straight into
your tooling instead of reconstructing them.

### The release manager's machine

One link in the chain is still the same as before. A release is built and signed on the
computer of the release manager, and everything after it, the vote, the distribution servers,
Maven Central, trusts what came off that one machine. A compromised workstation, a tampered
library in a local Maven repository or a stolen signing key could put something into a
release that was never in our repository, and the signature would make it look legitimate.
ATR's checks catch a source archive that doesn't match git, but the binaries are still made
on that one machine.

ATR already offers the way out. The release is built and signed in a GitHub Actions workflow
of the project, with a signing key that ASF Infrastructure holds and the project never sees,
and uploaded to ATR without any stored credentials. The release manager then builds the same
release independently on their own machine and compares the two. Their computer goes from
being the place where a release is made to one of the places where it is checked.

> ATR is the staging area in this model, and the vote is where the comparison happens.
>
> — [ATR documentation: Uploads from GitHub Actions](https://releases.apache.org/docs/github-actions-uploads)

That only works if two builds of the same commit produce identical files, bit for bit. Ours
do, as Reproducible Central shows for every release it has rebuilt. What is ahead of us is the workflow
itself, and the approval of the ASF Security team that a project needs before it can
publish from CI.

Don't take our word for it
--------------------------

A trusted release is one you can check yourself. Every vote happens in public on the
[dev list]({{ site.baseurl }}/community/#dev), and anyone can verify a release candidate and vote on it: only
the votes of the PMC are binding, but every check helps. Rebuild 10.13.0 or 11.1.0 from its
tag, compare it with Maven Central, and tell us what you find; the next candidates are on the
[release calendar]({{ site.baseurl }}/news/2026/12/14/release-calendar-2027.html). And once the
SBOMs arrive, let us know whether they give your tooling what it needs.
