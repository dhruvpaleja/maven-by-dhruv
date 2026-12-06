# Maven's free lessons, all in the sitemap (concept)
Unsolicited concept by Dhruv Paleja, not affiliated with Maven.

Live: https://maven-by-dhruv.chindhru.workers.dev

Checked 6 Dec 2026: maven.com/lightning-lessons shows 5,466 free lessons. maven.com/sitemap.xml lists exactly 5,000 lesson URLs (/p/xxxxxx), in creation order, with no <lastmod> on any of its 11,104 URLs. A random sample of 30 listed lessons ran from Oct 2024 to Nov 18, 2026. 19 of the 24 lessons on the Free lessons page are not in the sitemap; 17,818 people have signed up for those 19.

What's here, in Maven's own system (Sentient Bold, Font Bureau serif and sans from maven.com, #080c28 navy, #cdff92 lime, their stripes):
- A live feed of the 24 lessons, each marked in or out of the sitemap.
- "The 5,000 line": all 5,466 lessons as squares, Today vs Fixed.
- The 24 lessons with filters and a "with the fix" switch; each links to maven.com.
- The fix: a sitemap index, a newest-first paged lesson query (a sketch of the likely spot), and a CI check.

The lesson data in `site/src/lessons.js` was read from maven.com's public pages on 6 Dec 2026.

```
cd site && npm install && npm run build
```

The logo, fonts, lesson titles and share images belong to Maven and its instructors.
