# o11 Wallet for Claude

[o11 Wallet](o11/README.md) connects Claude to your o11 workspace. The `agent-wallet-for-o11` plugin includes ten skills and one remote MCP server. All plugin files are in `o11/`. No build or package install is required.

**Version 0.3.0 is for review only.** Wait for the server to support restricted access before connecting. If sign-in requests `wallet:tools`, stop. This plugin requires `wallet:claude-directory offline_access` on the shared o11 MCP endpoint.

## Offline checks

Use Bun and Claude Code 2.1.281 or later. Earlier versions warn on the [directory listing fields](https://code.claude.com/docs/en/plugins/manifest-reference#directory-listing-fields) and fail strict validation. From this repository’s root, run

```sh
bun --no-install test ./test/bundle.test.mjs
claude plugin validate --strict ./o11
claude plugin validate --strict ./o11/skills
```

The tests inspect files and a synthetic inventory of 119 tools. They make no network calls.

## Release checks

Once the server supports restricted access, use an approved test account in each supported Claude client. Verify chat, Cowork and Claude Code separately.

1. Start a fresh connection to `https://go.o11.ai/mcp`. Confirm that the client sends `x-o11-profile: claude-directory` on every MCP request, including the first unauthenticated request.
2. Verify that the HTTP 401 challenge requests exactly `wallet:claude-directory offline_access` and that the client requests and receives only those scopes. Check the consent screen and sanitized client or server diagnostics. Keep tokens out of logs and chat.
3. Compare the complete paginated tool list with the [reviewed inventory](o11/README.md#tools). A workspace may expose fewer tools. Stop before any tool call if any check fails or cannot be verified. Never reuse a general o11 token.
4. Verify that the server rejects a general grant with this profile and keeps a directory grant restricted even if the profile header is dropped. Repeat after a token refresh. Check all ten skills only after the connection passes these checks.

The [directory checklist](https://claude.com/docs/plugins/pre-submission-checklist) and [submission guide](https://claude.com/docs/plugins/submit) describe the separate repository and policy checks.

The [MIT license](o11/LICENSE) covers the plugin and validation source code. The listing uses the [o11 logo](https://o11.ai/logo.png) unchanged. The source code license grants no trademark rights.
