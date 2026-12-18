![Readme Image](./public/og.png)

## Getting Started

```bash
pnpm install
```

Use Node.js 24.22.1 or newer in the Node.js 24 release line and the pnpm version
specified in `package.json`. Configure the public chain, contract and wallet
project variables and `BACKEND_URL` in `.env.local` (see `.env_testnet` for the
Hoodi configuration). The SIWE API also requires `IRON_SESSION_PASSWORD`, a
private, randomly generated password of at least 32 characters.

```bash
pnpm dev
```

Before pushing and deploying run:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm run build
pnpm build-storybook
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deploy on Cloudflare Workers

The app runs on [Cloudflare Workers](https://developers.cloudflare.com/workers/)
through the [OpenNext adapter](https://opennext.js.org/cloudflare). Mainnet and
Hoodi are two Workers built from this repository, defined in `wrangler.jsonc`:

| Chain   | Worker            | Deploy command          |
| ------- | ----------------- | ----------------------- |
| Mainnet | `mev-sp-fe`       | `pnpm run deploy`       |
| Hoodi   | `mev-sp-fe-hoodi` | `pnpm run deploy:hoodi` |

`pnpm preview` builds the Worker and serves it locally on the Workers runtime.

Configuration is split in two:

- **Build time**: `BACKEND_URL` and every `NEXT_PUBLIC_*` variable are baked
  into the build, so they must be set where the build runs (`.env.local`
  locally, "Build variables and secrets" in Workers Builds, or the CI
  environment). Build each chain with its own values before deploying it.
- **Run time**: `IRON_SESSION_PASSWORD` is a Worker secret. Set it once per
  Worker with `pnpm exec wrangler secret put IRON_SESSION_PASSWORD` (add
  `--env hoodi` for the Hoodi Worker).

`BACKEND_URL` must be a hostname: Workers cannot send requests to a bare IP
address.

## Legal Disclaimer

[Terms Of Service](https://github.com/dappnode/mev-sp-fe/blob/main/TERMS_OF_SERVICE.md)
