# Requirements: search

## Introduction
What search engines, AI search and link previews read. The first feature built through the harness (12).

- SR-01 Every page SHALL carry a search block (canonical address, link preview tags, structured data) that matches its own title, description and h1.
- SR-02 Titles, descriptions and canonical addresses SHALL be unique. Only a page without a homepage card may say `noindex`.
- SR-03 Every page SHALL have a 1200 by 630 JPEG preview image.
- SR-04 The structured data SHALL name Samer as the author of every case study, with one id across the site.
- SR-05 `sitemap.xml` SHALL list the homepage and every page it links, and `robots.txt` SHALL let every search engine in.
- SR-06 The structured data SHALL say nothing the homepage does not say.
- SR-07 The homepage SHALL keep the `google-site-verification` line. Google Search Console checks it again from time to time and drops the site if it is gone.
