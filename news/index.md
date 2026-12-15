---
layout: section
title: Blog
summary: Releases, security advisories and articles from the Apache Wicket project.
---
{% comment %}
  Articles, major releases and security advisories as panels, then the newest posts of
  every kind as dated rows, then the archive by year.
{% endcomment %}
<h2 class="visually-hidden">Featured posts</h2>
{% include post-list.html posts=site.posts featured=6 rows=0 days=400 %}

## Recent items {#recent}

{% include post-list.html posts=site.posts featured=0 rows=12 %}

{% comment %} The first post that is not in the list. {% endcomment %}{% assign older = site.posts[12] %}{% assign older_year = older.date | date: "%Y" %}{% assign older_month = older.date | date: "%m" %}
<p class="hub-more"><a href="{{ site.baseurl }}/news/{{ older_year }}/#{{ older_month }}">Older posts in the {{ older_year }} archive</a></p>

## Archive {#archive}

Every post since 2009, by year: {% for year in site.years %}{% assign y = year.first.first.date | date: "%Y" %}[{{ y }}]({{ site.baseurl }}/news/{{ y }}/){% unless forloop.last %}, {% endunless %}{% endfor %}. All posts are also in the [Atom feed]({{ site.baseurl }}/atom.xml) and on the [announce mailing list]({{ site.baseurl }}/community/#announce).
