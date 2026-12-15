# o11 Claude plugin

The [plugin](o11/README.md) bundles ten skills with one remote MCP connection. The source folder is `o11`. It contains the entire runtime. No build or package install is required.

This is a candidate for review. It depends on a separate o11 endpoint that has not been verified live. A successful manifest check does not establish that sign-in works.

## Offline checks

From this repository’s root with Bun and Claude Code already available, run

```sh
bun --no-install test ./test/bundle.test.mjs
claude plugin validate --strict ./o11
claude plugin validate --strict ./o11/skills
```

The tests inspect files and synthetic tool listings. They make no network calls. Before release, verify the connector and all skills in chat, Cowork and Claude Code with an approved test account. The [directory checklist](https://claude.com/docs/plugins/pre-submission-checklist) and [submission guide](https://claude.com/docs/plugins/submit) describe the separate repository and policy checks.

The [MIT license](o11/LICENSE) covers this repository’s plugin and validation source.
