# MONCAJ Fragebogen-Portal

Next.js 16 auf Cloudflare Workers (OpenNext) mit D1.

- Fragen, Durchgänge und Antworten liegen in der D1-Datenbank, nicht im Code.
- Passwörter werden nur als PBKDF2-Hash gespeichert.
- Geheimnisse (ADMIN_KEY, W3F_KEY) sind Cloudflare-Secrets.

Build: `npx opennextjs-cloudflare build` · Deploy: `npx opennextjs-cloudflare deploy`
