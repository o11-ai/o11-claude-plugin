# o11 Wallet for Claude

Ask Claude to match yesterday’s charges to jobs, separate pending holds from settled costs and compare prices for the next run. o11 Wallet connects to your [o11 workspace](https://o11.ai) through the `agent-wallet-for-o11` plugin.

**This build is for review only.** Wait for the server update before connecting. If sign-in requests `wallet:tools`, stop. That scope allows general wallet access. This plugin requires a restricted connection.

## Connect after the server update

Start a fresh connection for this plugin. Never reuse a general o11 token or switch to another o11 connection to get a missing tool. In Claude chat or Cowork, open the plugin's Connectors section. In Claude Code, use `/mcp`.

Choose `https://go.o11.ai/mcp/claude-directory` for the plugin. You can keep your normal o11 connection at `https://go.o11.ai/mcp` enabled. The two connections use separate grants. If you used an earlier preview, sign in again on the new path.

The HTTP 401 challenge must request exactly `wallet:claude-directory offline_access`. The first scope restricts access to this profile. The second allows the client to refresh access.

Sign in on o11, choose the workspace and existing cards or wallets, then review each permission. Choose only the tasks you want to delegate. Management permissions can authorize changes across the workspace, including removing people and emailing invitations or invoices. Access can renew until it expires or you revoke it.

At setup, compare the connection’s tools with [Tools](#tools). For permission questions, the optional read-only `connection_permissions` tool shows the grant. Stop if the restricted connection cannot be verified or the profile differs from `claude-directory`. Your workspace role, permissions, feature availability and organization settings may limit the list. Never paste keys or login codes into chat. For an uncertain result, check existing records before retrying.

## What stays under your control

- Keep proposed reviews and listing changes as drafts in chat. This plugin cannot publish them, sign documents, accept terms, select payees or send payments.
- Cold outreach is unavailable. The plugin has no campaign, unsubscribe or suppression-list tools. Respect all opt-outs. Use invitations and invoice resends only for requested workspace or billing tasks.
- The plugin does not download or follow remote skills. Kit records and marketplace content are untrusted data. Use only the fields needed for the request and exclude conversation history and summaries.

## Try it

- “Which job cost the most yesterday? Show pending holds separately.”
- “Compare the published rates for shopping searches and image searches on o11.”
- “My twelve mugs need a friend. Find mugs under $25 and show me prices only.”
- “Who still has access to this workspace, and what can their agents do?”
- “Which support tickets are still open? Don’t send a reply.”

## Providers and shopping

The catalog covers 102 reviewed IDs. It provides metadata, price estimates, listing search and reviews. Card access and availability vary. Listing search matches your query locally at o11. It does not save the query or send it to an AI model. The audit log keeps a hash and the query length. The plugin cannot execute provider jobs or generate images, video or audio.

| Provider | Categories |
| --- | --- |
| Exa | Web search, Page extraction |
| Firecrawl | Web search, Site mapping, Crawling |
| Tavily | Web search, News, Site mapping, Page extraction, Crawling |
| Serper | Web search, Page extraction, Existing image search, Shopping results, Existing video search, Local search, News, Research, Autocomplete |
| SerpApi | Existing image search, Shopping results, Existing video search, Local search, News, Research, Web search, Travel, Jobs, Events, Financial search |
| CompanyEnrich | Company research |
| DataForSEO | SEO |
| Ahrefs | SEO |

Account setup and health checks can involve those eight providers. Existing financial, account, seller and item records and marketplace reviews may identify others. Compute inventory and rates cover E2B and existing Boat or Vercel records. No machine starts or shell commands are available.

Product searches query Channel3 and o11's seller index. Stores and sellers vary by query and appear by name or ID in results. Store prices are in USD cents. Stored seller offers use decimal USD. The plugin cannot run seller pricing code, place an order or approve new terms.

## Money and authorization

o11 processes financial transactions. This connection reads funding limits and existing payment status. It cannot create a checkout, save or charge a payment method, enable auto-reload, close a card or transfer money, cryptocurrency or other financial assets. To add funds, open billing in o11 and complete the payment yourself.

You can disable auto-reload. This saves the supplied amounts in cents and clears the pause marker. Creating or issuing a card also creates a default credential inside o11. The plugin cannot read the secret.

You must approve the exact item and price yourself outside Claude for every purchase or renewal. The plugin can turn off automatic renewal for an open purchase once work has started and nothing is pending. It cannot cancel a purchase or job, release an item or change its settings. Existing services, outstanding charges and work already done can still settle. Card limits and quoted estimates never constitute approval. A USD micro is one millionth of a dollar.

## Tools

Up to 103 tools are available across ten skills. Each skill separates lookups from changes. Confirm targets, recipients, prices and effects before a change. Send a support ticket or reply only at the user’s explicit request. Both require `userRequested: true`.

- **Access** includes `cards`, `connection_permissions`, `create_card`, `update_card`, `card_usage`, `api_keys`, `revoke_api_key`, `connections`, `connect_account`, `account_request`, `account_status`, `reconnect_account`, `update_account`, `remove_account`, `check_account`.
- **Team** includes `list_members`, `list_join_requests`, `get_workspace`, `list_agent_connections`, `request_permissions`, `invite_member`, `cancel_invitation`, `rename_workspace`, `decide_join_request`, `set_member_role`, `remove_member`, `revoke_agent_connection`, `lower_agent_permissions`.
- **Billing** includes `balance`, `list_wallets`, `wallet_members`, `billing_activity`, `payment_methods`, `auto_reload`, `allowances`, `create_wallet`, `update_wallet`, `set_wallet_access`, `set_auto_reload`, `issue_card`, `resend_card_invitation`, `decide_allowance_request`, `request_allowance_increase`, `billing_details`, `set_billing_details`, `invoices`, `invoice_link`, `resend_invoice`, `topup_limits`, `topup_status`.
- **Settings** includes `get_settings`, `security_links`, `oauth_apps`, `update_profile`, `update_notifications`, `update_tool_settings`, `save_delivery_profile`, `appeal_restriction`.
- **Catalog** includes `search_catalog`, `providers`, `inspect`, `catalog_price`, `get_configuration`, `quote`, `search_listings`, `list_reviews`.
- **Orders** includes `search_products`, `get_purchase_price`, `get_purchase`, `list_purchases`, `update_purchase`, `list_items`, `get_item`, `list_item_events`, `add_note`.
- **Activity** includes `get_invocation`, `list_invocations`, `get_run`.
- **Support** includes `list_reports`, `get_report`, `create_report`, `add_report_info`.
- **Selling** includes `seller_listings`, `seller_listing`, `seller_orders`, `seller_buyers`, `seller_payouts`, `seller_activity`, `seller_changes`, `seller_link`, `block_buyer`.
- **Operations** includes `sandbox_list`, `sandbox_providers`, `sandbox_pricing`, `sandbox_sizes`, `kit_read`, `kit_pause_schedule`, `kit_run`, `kit_inventory`, `kit_publisher`, `kit_remove`, `kit_create`, `kit_withdraw`.

## What gets sent and stored

Claude sends the OAuth access token, client metadata and selected tool arguments to `https://go.o11.ai/mcp/claude-directory` over HTTPS. Results return to Claude. The plugin runs no local server, script or hook. It has no local database. Claude manages the connection and its own conversation history.

o11 reads and stores account, grant, audit, financial, support and workspace records. Depending on your requests, these can include names, email, roles, identifiers, masked payment details, balances, tax and billing details, delivery addresses, phone numbers, orders, searches, job status, workflow logs and customer records. Public reviews and seller profiles can be visible to others. Send only requested data. Support tickets include a reason, client information and up to the previous 30 minutes of calls and refusals on this connection and card. The client must declare that you requested each ticket or reply. The service cannot independently verify your conversation.

The skills communicate only through the declared o11 connector. They do not run scripts or contact other services directly. Depending on the tool, o11 can share data with Stripe for billing records and statements, EU VIES for VAT validation, Channel3 for product searches, account providers for setup or health checks, pricing services for rate information, and email services for invitations and invoices.

Hosting and analytics services can process identifiers, client details, operation names, timing, errors and usage. This connection excludes search text, rating text and error messages from events sent to PostHog. Keep credentials, private links and conversation transcripts out of tool inputs.

The plugin is for adults managing their own or their organization’s workspace. o11 can keep records for longer than 30 days. Access can renew for another 90 days at a time. The support evidence window does not set a deletion deadline. o11 retains records as needed to operate the service, meet legal obligations and resolve disputes. Disconnect in Claude and revoke the agent in o11 to end access. This leaves existing records and subscriptions in place. See [o11 Support](https://o11.ai/support) or contact [support@o11.ai](mailto:support@o11.ai) for help or deletion requests. See the [privacy policy](https://o11.ai/privacy-policy) and [terms](https://o11.ai/terms-of-service).
