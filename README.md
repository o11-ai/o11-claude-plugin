# o11 Wallet for Claude

[o11 Wallet](o11/README.md) connects Claude to your o11 workspace. The `agent-wallet-for-o11` plugin includes ten skills and one remote MCP server. All plugin files are in `o11/`. No build or package install is required.

**Version 0.3.3 is for review only.** Wait for the server to support restricted access before connecting. If sign-in requests `wallet:tools`, stop. This plugin requires `wallet:claude-directory offline_access` at `https://go.o11.ai/mcp/claude-directory`.

## Directory listing

Use the restricted MCP URL and the [plugin guide](o11/README.md) for the listing. Suggested description below.

> Review o11 costs, compare prices, track orders and manage workspace access. Claude cannot publish listings or reviews, sign documents, accept terms, choose payees or move money. The connector does not load remote skills or require chat history. Cold outreach is unavailable. There are no campaign opt-out or unsubscribe tools. Respect opt-outs and use invitations and invoice resends only for requested account tasks.

## Offline checks

Use Bun and Claude Code 2.1.281 or later. Earlier versions warn on the [directory listing fields](https://code.claude.com/docs/en/plugins/manifest-reference#directory-listing-fields) and fail strict validation. From this repository’s root, run

```sh
bun --no-install test ./test/bundle.test.mjs
claude plugin validate --strict ./o11
claude plugin validate --strict ./o11/skills
```

The tests inspect files and a synthetic inventory of 103 tools. They make no network calls.

## Release checks

Once the server supports restricted access, use an approved test account in each supported Claude client. Verify chat, Cowork and Claude Code separately.

1. Keep the normal o11 connection at `https://go.o11.ai/mcp` enabled. Start a fresh plugin connection to `https://go.o11.ai/mcp/claude-directory`. Confirm both servers appear separately.
2. Verify that the HTTP 401 challenge requests exactly `wallet:claude-directory offline_access` and that the client requests and receives only those scopes. Check the consent screen and sanitized client or server diagnostics. Keep tokens out of logs and chat.
3. Compare the complete paginated tool list with the [reviewed inventory](o11/README.md#tools). A workspace may expose fewer tools. Stop before any tool call if any check fails or cannot be verified. Never reuse a general o11 token.
4. Verify that each server rejects the other server’s token and that each skill uses only the plugin connection. Repeat after a token refresh. Check all ten skills only after the connection passes these checks.

The [directory checklist](https://claude.com/docs/plugins/pre-submission-checklist) and [submission guide](https://claude.com/docs/plugins/submit) describe the separate repository and policy checks.

The [MIT license](o11/LICENSE) covers the plugin and validation source code. The listing uses the [o11 logo](https://o11.ai/logo.png) unchanged. The source code license grants no trademark rights.
