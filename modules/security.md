# Security: the full check

Checked: 2026-12-19, against the Next.js 16.5, Astro 7.5, Vite 8.4, npm, pnpm, Yarn, Bun, GitHub and OWASP pages linked below.

Security is a target the user can choose, handled in Review mode by default: report first, and change files only for the findings the developer picks. This is a baseline check made while organizing code. It is not a security audit or a penetration test, and the report says so.

## How to work

- Read variable names from the example env file and from the code, and leave real env files unopened. A finding names the file and line, never the value.
- Report each gap with its location and evidence: the path, and the search or command that shows it.
- Draw the findings as callout figures and the variable inventory as an env figure with placeholder values only (see `modules/reporting/blueprint.md`).
- Check each item against the official documentation for the installed framework version, since the recommended mechanisms differ between versions. Name the pages used, and label an item unverified when its page could not be reached.
- A fix changes behavior, so it stays a proposal until the developer asks for it.

## The list

Work through the feature or project against every item.

1. **The baseline.** Every item under "Security and environment variables" in SKILL.md: the config module, the client prefix rule, secrets and fallback values in code, a tracked env file, and the rules for code the skill writes.
2. **Permission checks.** Each protected route, endpoint and server function has its own sign-in and permission check. A check that exists only in a proxy or middleware file, or only in the UI, is a gap.
3. **Access rules on the data platform.** Each table or collection that holds user data has access rules, such as row-level security policies in Supabase or security rules in Firebase. Report problems in the rules, and change them only when asked.
4. **File uploads** are limited by type and size and stored outside executable paths.
5. **Redirects and outbound requests.** A redirect target or an outbound request address taken from user input is restricted to an allowed list.
6. **Cross-origin settings** name specific origins.
7. **Rate limits** cover endpoints open to abuse, such as sign-in and password reset.
8. **Security headers** are set through the framework's own mechanism.
9. **Dependency audit.** Run the package manager's audit command where one exists and list its results. Upgrades stay proposals.

## Where to look, by stack

| Item | Next.js | Astro | Vite with React |
|---|---|---|---|
| Variables that reach the browser | `NEXT_PUBLIC_` prefix, inlined at build time | `PUBLIC_` prefix; `astro:env` rejects a secret in the client context | `VITE_` prefix, through `import.meta.env` |
| Permission checks | Inside each Server Function and route handler, and in the data access layer. `proxy.ts` alone is not a check | Inside each endpoint and action handler. Actions are public under `/_actions/` | In the backend the app calls |
| Security headers | `headers()` in `next.config`, or a nonce set in `proxy.ts` for a content security policy | Middleware (`onRequest`), or the host's configuration | The host's or the server's configuration |

Pages: https://nextjs.org/docs/app/guides/data-security, https://nextjs.org/docs/app/guides/content-security-policy, https://nextjs.org/docs/app/guides/environment-variables, https://docs.astro.build/en/guides/environment-variables/, https://vite.dev/guide/env-and-mode.

## A tracked env file or an exposed key

- Find tracked env files with `git ls-files`, which lists names without opening anything.
- A key that was ever committed counts as compromised. GitHub's guidance: "Once a secret has been committed to a repository, you should consider the secret compromised" (https://docs.github.com/en/code-security/secret-scanning/managing-alerts-from-secret-scanning/resolving-alerts). Tell the developer to revoke or rotate it first.
- Leave history untouched. Rewriting it does not reach existing clones, forks or pull requests, and it is the developer's decision (https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).
- Adding the file to the ignore list and removing it from tracking is a proposal for the developer to approve.

## Audit commands

| Package manager | Command |
|---|---|
| npm | `npm audit` (`--omit=dev` for production dependencies only) |
| pnpm | `pnpm audit` (`--prod`) |
| Yarn 1 | `yarn audit` |
| Yarn 2 and later | `yarn npm audit` (`-A` for all workspaces, `-R` for transitive dependencies) |
| Bun | `bun audit` |

Run the audit as a read-only step. The `fix` variants change the lockfile, so they are proposals.

## Further reading for one item

OWASP cheat sheets, at `https://cheatsheetseries.owasp.org/cheatsheets/<name>.html`: `File_Upload_Cheat_Sheet`, `Unvalidated_Redirects_and_Forwards_Cheat_Sheet`, `Server_Side_Request_Forgery_Prevention_Cheat_Sheet`, `Authentication_Cheat_Sheet`, `CORS_Security_Cheat_Sheet`, `HTTP_Headers_Cheat_Sheet`, `Secrets_Management_Cheat_Sheet` and `Logging_Cheat_Sheet`.
