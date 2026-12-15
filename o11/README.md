# o11 Wallet for Claude

Ask Claude to match yesterday’s charges to jobs, separate pending holds from settled costs and compare prices for the next run. o11 Wallet connects to your [o11 workspace](https://o11.ai) through the `agent-wallet-for-o11` plugin.

**This build is for review only.** Wait for the server update before connecting. If sign-in requests `wallet:tools`, stop. That scope allows general wallet access. This plugin requires a restricted connection.

## Connect after the server update

Start a fresh connection for this plugin. Never reuse a general o11 token or switch to another o11 connection to get a missing tool. In Claude chat or Cowork, open the plugin's Connectors section. In Claude Code, use `/mcp`.

In Claude Code, check which server is active in `/mcp`. An existing server at `https://go.o11.ai/mcp` can [take precedence over the plugin](https://code.claude.com/docs/en/mcp#scope-hierarchy-and-precedence) and omit its profile header. If that happens, stop before signing in. Try a separate session with only the plugin’s o11 server enabled. If your organization manages the other server, ask your admin to check the configuration.

The client must send `x-o11-profile: claude-directory` on every MCP request. This public header requests a restricted sign-in. The server stores the restriction on the grant. Removing the header cannot expand it. The HTTP 401 challenge must request exactly `wallet:claude-directory offline_access`. The first scope restricts access to this profile. The second allows the client to refresh access.

Sign in on o11, choose the workspace and existing cards or wallets, then review each permission. Choose only the tasks you want to delegate. Management permissions can authorize changes across the workspace, including removing people, closing cards, sending email and changing public seller prices. Access can renew until it expires or you revoke it.

Before any tool call, check that the connection lists only tools in [Tools](#tools). Run the read-only `connection_permissions` tool first. Its `profile` must be `claude-directory`. Stop if the profile cannot be verified. Your workspace role, permissions, feature availability and organization settings may limit the list. Never paste keys or login codes into chat. For an uncertain result, check existing records before retrying.

## Try it

- “Which job cost the most yesterday? Show pending holds separately.”
- “Compare the published rates for shopping searches and image searches on o11.”
- “My twelve mugs need a friend. Find mugs under $25 and show me prices only.”
- “Who still has access to this workspace, and what can their agents do?”
- “Which support tickets are still open? Don’t send a reply.”

## Providers and shopping

The catalog covers 102 reviewed IDs. It provides metadata, price estimates, listing search and reviews. Card access and availability vary. It cannot execute provider jobs or generate images, video or audio.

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

o11 processes financial transactions. This connection reads funding limits and existing payment status. It cannot create a checkout, charge a saved method, change the default payment method or transfer funds. You can save a card through a Stripe setup link. An existing billing arrangement may use a newly saved card. Disabling auto-reload also saves the supplied amounts and clears its pause marker.

You must approve the exact item and price yourself outside Claude for every purchase or renewal. The plugin can request cancellation, stop renewals or disable auto-reload. Existing services, outstanding charges and work already done can still settle. Card limits and quoted estimates never constitute approval. A USD micro is one millionth of a dollar.

## Tools

Up to 119 tools are available across ten skills. Each skill separates lookups from changes. Confirm targets, recipients, prices and effects before a change. Public reviews and price changes can take effect immediately. Only file a report or reply on the person's explicit request.

- **Access** includes `cards`, `connection_permissions`, `create_card`, `update_card`, `card_usage`, `api_keys`, `revoke_api_key`, `connections`, `connect_account`, `account_request`, `account_status`, `reconnect_account`, `update_account`, `remove_account`, `check_account`.
- **Team** includes `list_members`, `list_join_requests`, `get_workspace`, `list_agent_connections`, `request_permissions`, `invite_member`, `cancel_invitation`, `rename_workspace`, `decide_join_request`, `set_member_role`, `remove_member`, `revoke_agent_connection`, `lower_agent_permissions`.
- **Billing** includes `balance`, `list_wallets`, `wallet_members`, `billing_activity`, `payment_methods`, `auto_reload`, `allowances`, `create_wallet`, `update_wallet`, `set_wallet_access`, `set_auto_reload`, `close_card`, `issue_card`, `resend_card_invitation`, `decide_allowance_request`, `add_payment_method`, `request_allowance_increase`, `billing_details`, `set_billing_details`, `invoices`, `invoice_link`, `resend_invoice`, `topup_limits`, `topup_status`.
- **Settings** includes `get_settings`, `security_links`, `oauth_apps`, `update_profile`, `update_notifications`, `update_tool_settings`, `save_delivery_profile`, `appeal_restriction`.
- **Catalog** includes `search_catalog`, `providers`, `inspect`, `catalog_price`, `get_configuration`, `quote`, `search_listings`, `list_reviews`.
- **Orders** includes `search_products`, `get_purchase_price`, `get_purchase`, `list_purchases`, `update_purchase`, `cancel_purchase`, `list_items`, `get_item`, `list_item_events`, `end_item`, `configure_item`, `add_note`.
- **Activity** includes `get_invocation`, `list_invocations`, `get_run`, `cancel`, `rate_result`, `rate_results`.
- **Support** includes `list_reports`, `get_report`, `create_report`, `add_report_info`.
- **Selling** includes `seller_listings`, `seller_listing`, `seller_orders`, `seller_buyers`, `seller_payouts`, `seller_activity`, `seller_changes`, `seller_link`, `create_listing`, `update_listing`, `verify_listing`, `submit_listing`, `sync_payouts`, `pause_listing`, `delete_listing`, `block_buyer`.
- **Operations** includes `sandbox_list`, `sandbox_providers`, `sandbox_pricing`, `sandbox_sizes`, `kit_read`, `kit_pause_schedule`, `kit_run`, `kit_inventory`, `kit_publisher`, `kit_remove`, `kit_profile`, `kit_create`, `kit_withdraw`.

## What gets sent and stored

Claude sends the profile header, OAuth access token, client metadata and selected tool arguments to `https://go.o11.ai/mcp` over HTTPS. Results return to Claude. The plugin runs no local server, script or hook. It has no local database. Claude manages the connection and its own conversation history.

o11 reads and stores account, grant, audit, financial, support and workspace records. Depending on your requests, these can include names, email, roles, identifiers, masked payment details, balances, tax and billing details, delivery addresses, phone numbers, orders, searches, job status, workflow logs and customer records. Public reviews and seller profiles can be visible to others. Send only requested data. Support tickets include a reason, client information and up to the previous 30 minutes of calls and refusals on this connection and card. Only request a ticket or reply when you want it sent. To file a ticket the client must declare that you asked. The service cannot independently verify your conversation.

The skills communicate only through the declared o11 connector. They do not run scripts or contact other services directly. Depending on the tool, o11 can share data with Stripe for payments and statements, EU VIES for VAT validation, Channel3 for product searches, Google Gemini for listing matching, account providers for setup or health checks, pricing services for rate information, seller websites for verification and automatic price list updates every 15 minutes and email services for invitations and invoices.

Hosting and analytics services can process identifiers, client details, operation names, timing, errors and usage. When enabled, o11 can also send PostHog filtered listing search text, error messages and rating reasons (up to 200 characters per field). Filtering can miss sensitive details. Keep credentials, private links and conversation transcripts out of tool inputs.

The plugin is for adults managing their own or their organization’s workspace. o11 can keep records for longer than 30 days. Access can renew for another 90 days at a time. The support evidence window does not set a deletion deadline. o11 retains records as needed to operate the service, meet legal obligations and resolve disputes. Disconnect in Claude and revoke the agent in o11 to end access. This leaves existing records and subscriptions in place. See [o11 Support](https://o11.ai/support) or contact [support@o11.ai](mailto:support@o11.ai) for help or deletion requests. See the [privacy policy](https://o11.ai/privacy-policy) and [terms](https://o11.ai/terms-of-service).
