<p align="center">
  <a href="https://feelcurve.com/">
    <img src="docs/readme/banner.svg" width="100%" alt="FeelCurve. Tune an effect and copy it to your AI.">
  </a>
</p>

<p align="center">
  <strong>FeelCurve · A motion library you can tune in the browser</strong><br>
  Drag a slider. The preview and the AI prompt update together.
</p>

<p align="center">
  <a href="https://feelcurve.com/effects"><strong>Browse effects</strong></a> ·
  <a href="https://feelcurve.com/effects/magnetic-button"><strong>Try Magnetic Button</strong></a> ·
  <a href="https://feelcurve.com/mcp/setup"><strong>Connect MCP</strong></a> ·
  <a href="#local-development">Local development</a> ·
  <a href="docs/index.md">Docs index</a> ·
  <a href="docs/effects/adding-an-effect.md">Add an effect</a> ·
  <a href="README.md">中文</a>
</p>

<a href="https://feelcurve.com/effects/magnetic-button">
  <picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="packages/web/public/demos/hero-demo-dark-zh-poster.webp">
    <source media="(prefers-reduced-motion: reduce)" srcset="packages/web/public/demos/hero-demo-light-zh-poster.webp">
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/dark.webp">
    <img src="docs/readme/light.webp" width="100%" alt="Open the Magnetic Button workbench. The demo drags the pull distance and spring stiffness sliders while the prompt on the right updates.">
  </picture>
</a>

Most detailed guides are written in Chinese. This page covers the main workflows in English and links to the source documents.

## Try Magnetic Button

1. **Compare the feel.** On a computer, open [pull 16px](https://feelcurve.com/effects/magnetic-button?pull=16) and [pull 32px](https://feelcurve.com/effects/magnetic-button?pull=32). Move the pointer to the button edge and away again, then compare how far the button follows and springs back.
2. **Copy the prompt.** Pick Full for a new component, Retrofit for an existing one, or Compact when you only need the key requirements. Paste the prompt into Cursor or Claude Code.
3. **Share the settings.** Click Copy parameters link. Your teammate opens the same parameters, stack, prompt variant, and language.

Prompts target React with Tailwind and Motion, Vue 3 with Tailwind, plain HTML, CSS, and JavaScript, or React with GSAP 3. Choose Auto to let the AI follow the dependencies already in your project.

## Effect catalog

Open an effect to tune parameters, inspect the source, and copy prompts in Chinese or English without signing in. The library includes 201 effects across buttons and toggles, text and numbers, content and feedback, cards and layout, and scroll effects. Search for `Effect Atlas` to try [Tear-Off Ticket](https://feelcurve.com/effects/tear-off-ticket), [Crosshair Reveal](https://feelcurve.com/effects/crosshair-reveal), [Scroll Minimap](https://feelcurve.com/effects/scroll-minimap), [Prismatic Headline](https://feelcurve.com/effects/prismatic-headline), [Hanging Gallery](https://feelcurve.com/effects/hanging-gallery), [Noise Dissolve](https://feelcurve.com/effects/noise-dissolve), [Disc Carousel](https://feelcurve.com/effects/disc-carousel), [Voxel Burst](https://feelcurve.com/effects/voxel-burst), [Fractured Type](https://feelcurve.com/effects/fractured-type), [Curtain Menu](https://feelcurve.com/effects/curtain-menu), [Scissor Reveal](https://feelcurve.com/effects/scissor-reveal), and [Scroll Refraction](https://feelcurve.com/effects/scroll-refraction). Use `Xiaxia 4` for the fourth Xiaxia collection. Browse the full list at [feelcurve.com/effects](https://feelcurve.com/effects).

### Control design and visual review

The [design notes in Chinese](docs/design/control-surfaces.md) cover 93 updates across two rounds. The latest review covered 77 effects. We updated 73 and kept the stage boundaries on four. Download the [offline review](docs/design/control-audit.html) to compare light and dark previews, inspect interaction frames, and check narrow layouts.

### Try the 32 updated effects

Start with [Tear-Off Ticket](https://feelcurve.com/effects/tear-off-ticket). Pull the stub a little and let go, then pull it past the threshold to see the stamp land. Explore [Tactile Controls](https://feelcurve.com/effects?q=Tactile%20controls), [Image-Editing Tools](https://feelcurve.com/effects?q=Image-editing%20tools), and [Time and Telemetry](https://feelcurve.com/effects?q=Time%20and%20telemetry). The [visual review in Chinese](docs/design/motion-quality.md#四批动效试玩) links to all 32 demos and their before-and-after screenshots.

## Read effects with coding assistants

Published catalogs are available with a plain GET request:

- `https://feelcurve.com/catalog.json`
- Locally: `curl http://127.0.0.1:3000/catalog.json`

No sign-in or page script is needed. Search by purpose, open `links.preview` to try an effect, and read `links.spec` for the resolved parameters, file scope, dependencies, seven-item acceptance checklist, and prompt. Use `links.prompt` when you only need the prompt text.

`catalog.schemaVersion` is 1. Readers should ignore new fields and expect a major version bump when fields are removed, change type, or change meaning. Defaults are `stack=react`, `variant=full`, and `lang=zh`; pass `lang=en` for English. Validate values against each parameter's kind, default, range, unit, and step. Booleans use `1` or `0`, omitted parameters use their defaults, and unknown effects return 404.

The catalog exposes `presets` with three full parameter sets and `relatedSlugs` in the same order as the detail page. `verification.status` records real-project verification. Links use resolved values, so a single override keeps the default values of the remaining parameters.

Public links and downloads never include retrofit input. Do not put private code in a query string. Prompt text and documentation use [CC BY 4.0](LICENSE-CONTENT-CC-BY-4.0); attribution, a license link, and a note of changes are required when you republish or adapt them. Code licensing is covered below.

## Read effects through MCP

FeelCurve exposes a read-only Streamable HTTP MCP endpoint. It needs no sign-in or API key:

`https://feelcurve.com/mcp`

The [setup page](https://feelcurve.com/mcp/setup) can copy a configuration or tell an assistant how to connect. Plain instructions are also available at `/mcp.md` and `/mcp.md?lang=en`. Opening the instructions does not change any configuration.

Choose the client you use and add one `feelcurve` server. Check the existing configuration first, keep other servers, and confirm the URL when an entry with the same name already exists.

### Codex

```sh
codex mcp add feelcurve --url https://feelcurve.com/mcp
```

### Claude Code

```sh
claude mcp add --transport http --scope local feelcurve https://feelcurve.com/mcp
```

### Cursor

Merge this `feelcurve` entry into `mcpServers` in the project's `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "feelcurve": {
      "url": "https://feelcurve.com/mcp"
    }
  }
}
```

### Local server (optional)

To run the endpoint locally, use `http://127.0.0.1:3158/mcp`. With Node.js 22 or later, run the following from the repository root. Make sure the port is free and no other Next process is writing to the build directory.

```sh
npm ci
npm run build:web
npm run start --workspace @feelcurve/web -- -H 127.0.0.1 -p 3158
```

### Try it and troubleshoot

Reconnect and ask “Use search_effects to find a heart animation, then use get_effect to check the settings for like-burst and give me a preview link.” For comparisons, suggestions and links are enough. Call `get_effect_prompt` only after the user agrees to an implementation. Send short public search terms, effect settings, and clean parameter links. Keep source code, file contents, and private repository details local. Prompts are references; the assistant still has to follow user authorization and the target repository's rules.

If the connection fails, check the port and the `/mcp` path. A plain browser GET may return 405; use a client to list the tools and call one. A 403 usually points to the Origin header. Remove the server with `codex mcp remove feelcurve` or `claude mcp remove --scope local feelcurve`. In Cursor, remove only the matching entry, then reconnect.

Before a public deployment, check the reverse proxy's 64 KiB request body limit, rate limits, and SSE streaming. Avoid logging bodies, queries, and prompts. Without MCP, read `/catalog.json` and follow each entry's links to `spec.json` or `prompt.md`.

`search_effects` accepts a concrete use case or a motion intent such as “magnetic pull” or “scroll parallax.” Results include description, tags, and all scenarios, with matches on tags or descriptions ranked above scenario-only matches. Treat scenarios as inspiration examples and choose by motion mechanics and parameters as well.

The [full MCP guide](docs/mcp.md) adds parameter examples, licensing notes, and local verification commands. The [protocol reference](docs/mcp/mcp-protocol.md) documents tools, schemas, errors, and request handling.

## Local development

You need **Node.js 22+** and **npm**. From the repository root:

```bash
npm install
npm run dev:web
```

Open [localhost:3000](http://localhost:3000) to preview, tune, and copy prompts. The API and a database are not required for this workflow.

To enable sign-in, favorites, analytics, and the admin dashboard, follow these steps:

1. Copy `packages/api/.env.example` to `packages/api/.env`. Keep the local defaults and set `JWT_SECRET` (for example, generate one with `openssl rand -hex 32`). Fill in the GitHub OAuth App Client ID and Secret only if you need GitHub sign-in.
2. Generate the Prisma Client and create or update the SQLite schema:

   ```bash
   npm run prisma:generate --workspace @feelcurve/api
   npm run db:push
   ```

3. Start the API on `http://localhost:3001`:

   ```bash
   npm run dev:api
   ```

The web app calls `http://localhost:3001` by default, so `packages/web/.env.local` is usually unnecessary locally. Production builds need `NEXT_PUBLIC_API_URL`.

Set `FEELCURVE_USAGE_PORT=3001` in `packages/web/.env.local` to send local prompt copies and MCP usage to the local API. Without it, admin reports have no new local data. See [API local setup](packages/api/README.md) for backend details and the [admin guide](docs/admin/admin.md) for creating an administrator and reading statistics.

### Environment variables

`packages/api/.env`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Prisma connection string. The local default is `file:./dev.db`. |
| `PORT` | No | API listening port. Defaults to `3001`. |
| `JWT_SECRET` | Yes | Session JWT signing key. Production refuses to start without it. |
| `WEB_APP_URL` | Yes | Web origin used for redirects after OAuth sign-in. |
| `CORS_ORIGIN` | Yes | Web origin allowed to make credentialed cross-origin requests. |
| `API_PUBLIC_URL` | Yes | Public API origin used to build the GitHub OAuth callback. |
| `GITHUB_CLIENT_ID` | No | GitHub OAuth App Client ID. Leave empty to keep email sign-in only. |
| `GITHUB_CLIENT_SECRET` | No | GitHub OAuth App Client Secret. |
| `GITHUB_CALLBACK_URL` | No | Custom callback URL. Defaults to `${API_PUBLIC_URL}/api/auth/github/callback`. |
| `ANALYTICS_SALT` | No | HMAC key for anonymous visitor markers. Falls back to `JWT_SECRET`; changing it stops older markers from matching. |
| `MAIL_PROVIDER` | No | `log` prints verification codes to the API log for local development. `aliyun` sends mail through Alibaba Cloud DirectMail and is the default. |
| `MAIL_FROM_EMAIL` | Yes in production | Sender address, which must match the Alibaba Cloud DirectMail console configuration. |
| `MAIL_FROM_NAME` | No | Sender display name. Defaults to `FeelCurve`. |
| `ALIYUN_DM_ACCESS_KEY_ID` | Yes in production | RAM user AccessKey ID. Grant only `dm:SingleSendMail` when possible. |
| `ALIYUN_DM_ACCESS_KEY_SECRET` | Yes in production | AccessKey Secret for that RAM user. |
| `ALIYUN_DM_ENDPOINT` | No | Defaults to `https://dm.aliyuncs.com/`. |
| `EMAIL_CODE_SECRET` | No | HMAC key for verification codes. Falls back to `JWT_SECRET`; set a separate value in production when possible. |

`packages/web/.env.local`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No | API origin called by the web app, injected at build time. Defaults to `http://localhost:3001`. |
| `FEELCURVE_USAGE_PORT` | No | When set, the web app reports prompt copies and MCP usage to the local API on this port. Production uses `3001`. Without it, copy counters do not update. |
| `GOOGLE_SITE_VERIFICATION` | No | Google Search Console verification meta tag, injected at build time. Leave empty to use DNS verification. |
| `BING_SITE_VERIFICATION` | No | Bing Search Console verification meta tag, injected at build time. |
| `BAIDU_SITE_VERIFICATION` | No | Baidu Search Console verification meta tag, injected at build time. |
| `FEELCURVE_MCP_LOCAL_ORIGIN` | No | Origin accepted for local browser MCP testing. It must match the local Host. Do not set it in production. |
| `PROMPT_EXPORT_DIR` | No | Subdirectory under `packages/web/exports/` used by `export:prompts`. |

### Authentication and security boundaries

- Auth endpoints: `POST /api/auth/register/code`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/logout-others`, `POST /api/auth/password/forgot`, `POST /api/auth/password/reset`, `POST /api/auth/password`, `PATCH /api/auth/profile`, `POST /api/auth/avatar`, `DELETE /api/auth/avatar`, `POST /api/auth/email/code`, `POST /api/auth/email`, `POST /api/auth/delete/code`, `POST /api/auth/delete`, `GET /api/auth/me`, `GET /api/auth/github`, `GET /api/auth/github/callback`, and `GET /api/auth/github/link`. See the [HTTP API reference](docs/backend/api.md) for inputs, status codes, and responses.
- Sessions use an `httpOnly` cookie (`fc_session`, `SameSite=Lax`, 7 days). Passwords are hashed with `bcryptjs`. In production, serve the API and site on the same origin or the same registrable domain when possible.
- Login failures are limited per IP, IP and account pair, and email address in each API process: 30, 5, and 20 failures in 15 minutes return 429 with `Retry-After`. Restarting clears in-memory counters. Sending and checking verification codes has separate limits.
- Changing a password, signing out other devices, changing the email address, and deleting the account increment `sessionVersion`, so older sessions in other browsers stop working immediately. Email verification, password recovery, email change, and self-service account deletion are supported.
- Logout only clears the browser cookie. An issued JWT remains valid until it expires after 7 days, so do not treat logout alone as revoking a leaked token.
- Registration and password recovery send email verification codes. Production must configure mail delivery; otherwise those endpoints return `CODE_SEND_FAILED`. Consider shorter sessions and sending-volume monitoring before opening registration to the public.

## Testing and contributing

The repository uses npm workspaces. The web app is built with Next.js 16, React 19, Tailwind CSS v4, and Motion. The API lives in [packages/api](packages/api) and uses NestJS 11, Prisma 6, and SQLite.

Start with the [docs index](docs/index.md). Contribution steps are in [CONTRIBUTING.md](CONTRIBUTING.md), vulnerability reporting in [SECURITY.md](SECURITY.md), and user-visible changes in [CHANGELOG.md](CHANGELOG.md). File bugs or suggest effects through [GitHub Issues](https://github.com/ZongAn-W/FeelCurve/issues). A parameter link is the most useful attachment when a problem only happens with specific settings.

To add an effect, study Magnetic Button's [component](packages/web/components/effects/MagneticButton.tsx), [parameters and checklist](packages/web/content/effects/magnetic-button/spec.ts), and [prompt template](packages/web/content/effects/magnetic-button/prompt.ts), then follow the [add an effect guide](docs/effects/adding-an-effect.md).

Before submitting a change, run the type check and web tests. For backend changes, generate the Prisma Client first and run the API tests.

```bash
npm run prisma:generate --workspace @feelcurve/api
npm run typecheck --workspace @feelcurve/web
npm test --workspace @feelcurve/web
npm test --workspace @feelcurve/api
```

Changes to Chinese copy also require regenerating the self-hosted font subsets. Changes to the home workbench or Magnetic Button demo may require recording four demo videos. Both rules and the copy regression test are described in [docs/operations/verification.md](docs/operations/verification.md) and [AGENTS.md](AGENTS.md).

Browser checks such as `node packages/web/scripts/verify-interactive.mjs`, `verify-scroll.mjs`, and `verify-copies.mjs` run against a local build. See [verification.md](docs/operations/verification.md) for their ports, environment variables, and prerequisites.

## Documentation

- [Docs index](docs/index.md)
- [Ratings and use cases for all 201 listed effects](docs/effects/effect-product-review.md) (Chinese) · [Offline visual guide](docs/effects/effect-product-review.html)
- [Architecture](docs/architecture/architecture.md)
- [Data flow and diagrams](docs/architecture/data-flow.md) (Chinese)
- [Add an effect](docs/effects/adding-an-effect.md)
- [Import an external effect](docs/effects/importing-an-effect.md)
- [HTTP API reference](docs/backend/api.md)
- [Admin guide and metrics](docs/admin/admin.md)
- [Database maintenance](docs/backend/database.md)
- [MCP user guide](docs/mcp.md)
- [MCP protocol reference](docs/mcp/mcp-protocol.md)
- [Verification](docs/operations/verification.md)
- [Release process](docs/operations/release.md)
- [Deployment and operations](deploy/README.md)
- [Copywriting rules](docs/design/copywriting.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Changelog](CHANGELOG.md)

## License

Code uses the [FeelCurve License 1.0](LICENSE). Personal projects and client projects can use it for free, including commercial use, and modified copies may ship with a project. You may not sell the effects on their own, remove copyright notices, or mirror the site or repository. Keep the copyright notice and license reference when copying source code. Prompts, documentation, and other written content use [CC BY 4.0](LICENSE-CONTENT-CC-BY-4.0).
