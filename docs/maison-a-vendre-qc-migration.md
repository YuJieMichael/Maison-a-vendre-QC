# Maison à vendre QC domain and email migration

## English

The new brand is **Maison à vendre QC**, the canonical origin is `https://maisonavendreqc.ca`, and the contact address is `info@maisonavendreqc.ca`. Preserve the production Supabase project, user accounts, listings, enquiries, storage, GitHub repository and Worker resource identity.

This branch prepares the cutover; it does not establish that DNS, email or account changes are live. Keep its PR as a draft until the prerequisites below are verified.

1. Activate the new Cloudflare zone using the assigned nameservers `kurt.ns.cloudflare.com` and `melany.ns.cloudflare.com` in Namecheap. Compare all existing DNS records before switching. The initial scan found Namecheap parking records, five forwarding MX records and an SPF record. The new apex and www use Worker Routes on their existing proxied DNS records, preserving those records. The Worker handles every matching path through ASSETS and never fetches the parking origin. Preserve working email delivery until the replacement is ready.
2. Configure and verify inbound delivery for `info@maisonavendreqc.ca`, using the existing verified forwarding destination or the user's mailbox. Keep the old address receiving during transition. Verify the new Resend sending domain, including its returned DKIM, SPF and return-path records; configure DMARC consistently with the existing policy. Check actual delivery before switching notification recipients.
3. In Supabase Auth, add the exact new `/#auth/callback` redirect, retain the old redirect during transition, and update Site URL to the new origin at cutover. Update `APP_ORIGIN` and the existing sender configuration (`STAFF_EMAIL_FROM`, `ENQUIRY_EMAIL_FROM`, listing-notification sender and custom SMTP settings where configured). Rebrand the hosted authentication email subjects and templates while preserving their verification tokens and links. Do not replace the database or alter existing user emails in bulk.
4. Deploy the changed Edge Functions after verifying the new inbox and sender. Public intake and traffic endpoints accept the old and new exact origins during transition; private endpoints retain their configured `APP_ORIGIN` and authorization requirements. The Centris OIDC audience remains unchanged as an existing service identity.
5. Merge the reviewed PR only after the new zone is active and the apex and www hostnames can bind. Confirm the Cloudflare build for the exact merge commit. Verify all four HTTPS domains: the new apex serves the site, while new www and both old domains return HTTP 301 with the original path and query. Check French, English and Chinese home, catalogue, property, registration and enquiry routes, plus canonical/hreflang/sitemap/share images.
6. After the new inbox is proven, migrate the requested service-account login emails individually through each service's normal verification flow. Inspect whether each account is shared with other projects and preserve memberships and sign-in methods. Complete any required manual authentication with the user. Verify each change before proceeding.

Historical enquiry snapshots and already-claimed notification attachments retain their recorded URLs for idempotent retries. The old domain redirects those URLs to the same new property path. Do not rewrite historical migrations or old enquiry payloads solely for branding.

## Français

La marque devient **Maison à vendre QC**, le domaine principal `maisonavendreqc.ca` et le courriel `info@maisonavendreqc.ca`. Le projet Supabase, les comptes, les annonces et les demandes sont conservés. Vérifiez le DNS, la réception et l’envoi des courriels avant la publication et les changements de courriel de connexion. Les anciens domaines redirigent vers le nouveau en conservant le chemin et les paramètres.

## 中文

新品牌为 **Maison à vendre QC**，主域名为 `maisonavendreqc.ca`，邮箱为 `info@maisonavendreqc.ca`。现有账号、房源、询盘及数据库保留。先验证新域名与邮箱收发，再发布网站并逐项变更相关服务的登录邮箱。历史询盘和已领取的通知附件不重写，旧链接通过域名跳转继续访问。
