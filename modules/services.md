# Third-party services

Checked: 2026-12-19, against the Supabase, Firebase and Stripe pages linked below. These APIs change often, so treat this file as a map and the service's own documentation for the installed SDK version as the source.

Third-party services are a target the user can choose, handled in Review or Refactor mode. They include backend and database platforms (Supabase or Firebase, for example), payments, authentication, email, analytics, storage and AI APIs.

When this target is chosen, ask one extra question: organize only, or organize and also update outdated usage to the service's current documentation.

## Inventory first

List each service the project uses, found from the manifest and from environment variable names. For each one record:

- the SDK package and its installed version;
- where the client is created;
- every file that calls it;
- where its keys and config are read;
- where its webhooks or callbacks are handled.

Read environment variable names only, from the example env file or from the code. Never print a secret's value.

## Organize

- One module creates each kind of client the service's documentation calls for, and everything else imports it. Some services need several kinds, such as a browser client, a server client and an admin client; keep those separate. The same kind of client created in several places is a finding. When merging them, compare their options (API version, timeout, retries) and keep every setting that a caller depends on.
- The service's own code (client, config, webhook logic, types) sits together in one folder, named and placed by the project's existing convention. Calls that belong to a feature stay with that feature and import the client.
- Keys and config are read in one place. A hard-coded key, or a server-only key imported into client-side code, is reported first as a security finding.
- Webhook and callback routes stay where the framework expects routes, and their logic lives in the service's folder.
- Call the SDK directly by default. Add an adapter around it only when the Level 3 signals in `modules/structure/levels.md` apply, such as two providers for the same job or a provider that is likely to be replaced.

## Backend platforms

A platform such as Supabase or Firebase reaches into many parts of a project, so four more rules apply:

- Queries and data calls scattered through UI components are a finding. Gather them per feature into that feature's data-access file (Level 2). Add a project-wide data layer only when the Level 3 signals apply.
- Folders and files that the platform's own tooling owns (its CLI project folder, config files, migrations, security rules) stay where the tooling expects them.
- Generated files, such as database types, keep one location and are regenerated, never edited by hand.
- Security rules, access policies and database schema are behavior. Organize the code around them, report problems found in them, and change them only when asked.

## Keep the implementation current

- Take the SDK's installed version from the manifest. Before writing or changing integration code, read the service's official documentation for that version, because memory is not a reliable source for APIs that change this often.
- Usage that the documentation marks as deprecated or no longer recommended is a finding, with a link to the page. Rewrite it when the developer chose "organize and update"; otherwise leave it and list it.
- Updates stay inside the installed major version. When the current recommended approach needs a newer major version, report what would change and link the migration guide, and upgrade only after the developer approves, because an upgrade can change payment, sign-in or data behavior.
- Name the documentation pages used in the report. When documentation cannot be reached, label the work as unverified.

## Verify without side effects

Use the service's test mode or sandbox when the project has one configured. Never trigger real charges, emails or writes to production data in order to test. When the integration could not be exercised, say so in the report.

## Notes per service

Confirm each note against the linked page for the installed version before relying on it.

**Supabase**

- Kinds of client: a browser client and a server client for apps that render on the server (`createBrowserClient` and `createServerClient` from `@supabase/ssr`), and a separate admin client that holds the secret key and stays on the server (https://supabase.com/docs/guides/auth/server-side/creating-a-client).
- Keys: the publishable key (or the older `anon` key) may reach the browser. The secret key (or the older `service_role` key) bypasses row-level security, so it must never reach a browser, a shipped app or the repository (https://supabase.com/docs/guides/api/api-keys).
- Owned by the CLI: the `supabase/` folder with its config file, `migrations/`, `seed.sql` and `functions/` (https://supabase.com/docs/guides/local-development/overview).
- Generated types come from `supabase gen types typescript`, written to one file such as `database.types.ts` (https://supabase.com/docs/guides/api/rest/generating-types).
- Row-level security: the docs say to enable it on every table in an exposed schema. A user-data table without it is a security finding (https://supabase.com/docs/guides/database/postgres/row-level-security).

**Firebase**

- Kinds of client: the web SDK for browsers, governed by security rules, and the Admin SDK for servers, which has full privileges and bypasses the rules (https://firebase.google.com/docs/admin/setup).
- Owned by the CLI: `firebase.json`, `.firebaserc`, and the rules, indexes and functions files that `firebase.json` points to (https://firebase.google.com/docs/cli). A CLI deploy overwrites rules edited in the console.
- The web API key identifies the project and is not a secret, so it is not a finding by itself. Admin credentials and service-account files are secrets (https://firebase.google.com/docs/projects/api-keys).

**Stripe**

- Keys: publishable keys (`pk_`) may reach the browser. Secret keys (`sk_`) and restricted keys (`rk_`) stay on the server, and a restricted key is the lowest-privilege choice. Test keys carry `_test_` in the prefix (https://docs.stripe.com/keys).
- Webhooks: verify the signature with the endpoint's signing secret through the official library, and make the handler safe to receive the same event twice (https://docs.stripe.com/webhooks).
- Versions: each SDK major version pins an API version, and major versions carry breaking changes. The migration guides are in the SDK's repository wiki and changelog (https://docs.stripe.com/sdks/versioning, https://github.com/stripe/stripe-node/wiki).
- The Charges API for card payments is deprecated in favour of Payment Intents and Checkout (https://docs.stripe.com/payments/payment-intents/migration/charges).
- Test without side effects in a sandbox or with test keys (https://docs.stripe.com/sandboxes).
