---
layout: post
title: The Apache Wicket release calendar for 2027
description: The 2027 Apache Wicket release calendar, as a table and a subscribable .ics file. Monthly releases on the first Friday of each month, a new major every quarter, and Wicket 10 running through October 2027.
lines: ["10", "11"]
---

The 2027 Apache Wicket release calendar is now available to
[subscribe to](webcal://wicket.apache.org/wicket-release-calendar.ics) or
[download]({{ site.baseurl }}/wicket-release-calendar.ics). We plan to start building a
release on the first Friday of every month, with the release available on the Monday or
Tuesday after: a new major release every quarter (January, April, July and October) and a
minor release in the months between. Wicket 14 in July 2027 is our next LTS, and Wicket 10
gets its last planned release, 10.23.0, in October 2027, giving teams a quarter of overlap
to move over.

<!--more-->

This puts dates on the [release cadence]({{ site.baseurl }}/news/2026/09/11/release-cadence.html)
we outlined in September. Every fourth major is an LTS release, and we aim to keep two
lines active at a time: the current release line and the current LTS. When a new major
goes out, the previous non-LTS line gets its last scheduled release on the same day. For
LTS lines, keeping an overlap quarter after the new LTS arrives gives teams room to
upgrade at their own pace.

The dates in the calendar are release days, meaning the Friday when we cut and stage the
release and start the 72-hour vote on the [dev list]({{ site.baseurl }}/community/#dev).
We picked Fridays so people have the weekend to test and vote. Once the vote closes on
Monday, the artifacts go out to Maven Central and the
[announce list]({{ site.baseurl }}/community/#announce) on Monday or Tuesday. If a vote
turns up a problem, we fix it and stage a new candidate, which pushes publication back by
a few days.

Release days in 2027
--------------------

| Release day      | Releases                                          |
|------------------|---------------------------------------------------|
| 8 January 2027   | 10.14.0, 11.2.0 (last 11.x), **12.0.0**           |
| 5 February 2027  | 10.15.0, 12.1.0                                   |
| 5 March 2027     | 10.16.0, 12.2.0                                   |
| 9 April 2027     | 10.17.0, 12.3.0 (last 12.x), **13.0.0**           |
| 7 May 2027       | 10.18.0, 13.1.0                                   |
| 4 June 2027      | 10.19.0, 13.2.0                                   |
| 9 July 2027      | 10.20.0, 13.3.0 (last 13.x), **14.0.0 (LTS)**     |
| 6 August 2027    | 10.21.0, 14.1.0                                   |
| 3 September 2027 | 10.22.0, 14.2.0                                   |
| 8 October 2027   | 10.23.0 (last 10.x), 14.3.0, **15.0.0**           |
| 5 November 2027  | 14.4.0, 15.1.0                                    |
| 3 December 2027  | 14.5.0, 15.2.0                                    |
| 7 January 2028   | 14.6.0, 15.3.0 (last 15.x), **16.0.0**            |

Subscribe to the calendar
-------------------------

Subscribe in your calendar app using this URL:

    https://wicket.apache.org/wicket-release-calendar.ics

In Google Calendar, use *Other calendars* then *From URL*; in Outlook, use *Add calendar*
then *Subscribe from web*. On macOS and iOS, the
[webcal link](webcal://wicket.apache.org/wicket-release-calendar.ics) opens the
subscription directly. You can also [download the file]({{ site.baseurl }}/wicket-release-calendar.ics)
to import the dates once. Each entry is a free, all-day event so it will not mark you as
busy, and we plan to add future years to the same file so a subscription keeps working.

If you are planning an upgrade, the
[migration guide](https://cwiki.apache.org/confluence/display/WICKET/Migrations) tracks
changes between majors, and you can ask on the [users list]({{ site.baseurl }}/community/#user)
if you run into questions.

— The Apache Wicket PMC
