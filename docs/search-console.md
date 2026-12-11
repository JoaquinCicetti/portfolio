# Google Search Console

How to get the lab into Google search. The site already serves `/robots.txt`, `/sitemap.xml` and a title, description and structured data per page (ADR 0011).

## 1. Add the property

1. Open <https://search.google.com/search-console> and choose **Add property**.
2. Pick **Domain** and enter `joaquincicetti.com.ar`. A domain property covers every subdomain and both `http` and `https`.
3. Google shows a TXT record like `google-site-verification=…`.

## 2. Verify with DNS

Add the TXT record in Cloudflare, either in the dashboard (**DNS → Records → Add record**, type TXT, name `@`) or as code in `infra/cloudflare.tf`:

```hcl
resource "cloudflare_dns_record" "google_verification" {
  zone_id = var.cloudflare_zone_id
  name    = var.domain
  type    = "TXT"
  content = "google-site-verification=PASTE_THE_TOKEN"
  ttl     = 3600
}
```

Then `tofu apply` and press **Verify** in Search Console. Keep the record: removing it un-verifies the property.

## 3. Submit the sitemap

In **Sitemaps**, submit `https://joaquincicetti.com.ar/sitemap.xml`. Google reads it again on its own; resubmitting is only needed after a big change.

## 4. Ask for the first crawl

In **URL inspection**, paste `https://joaquincicetti.com.ar/` and press **Request indexing**. Do the same for a project room, for example `/p/find-joaqui`. **Test live URL → View tested page → Screenshot** shows what Googlebot rendered.

## Checks

- <https://search.google.com/test/rich-results> reads the JSON-LD of any page.
- <https://www.opengraph.xyz> previews the share card.
- Indexing takes days to a few weeks. **Pages** in Search Console lists what is indexed and why anything is not.

## Cloudflare

Cloudflare's managed robots.txt is on: it prepends rules that block AI training crawlers and keeps `User-agent: *` allowed, then appends the lab's own robots.txt. Googlebot is not blocked. `Google-Extended` is, which only opts out of Gemini training and does not affect search.
