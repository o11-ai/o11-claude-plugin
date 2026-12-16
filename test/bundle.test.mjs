import { expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, lstatSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "../o11");
const read = file => readFileSync(join(root, file), "utf8");
const skills = {
  access: ["cards","connection_permissions","create_card","update_card","card_usage","api_keys","revoke_api_key","connections","connect_account","account_request","account_status","reconnect_account","update_account","remove_account","check_account"],
  team: ["list_members","list_join_requests","get_workspace","list_agent_connections","request_permissions","invite_member","cancel_invitation","rename_workspace","decide_join_request","set_member_role","remove_member","revoke_agent_connection","lower_agent_permissions"],
  billing: ["balance","list_wallets","wallet_members","billing_activity","payment_methods","auto_reload","allowances","create_wallet","update_wallet","set_wallet_access","set_auto_reload","issue_card","resend_card_invitation","decide_allowance_request","request_allowance_increase","billing_details","set_billing_details","invoices","invoice_link","resend_invoice","topup_limits","topup_status"],
  settings: ["get_settings","security_links","oauth_apps","update_profile","update_notifications","update_tool_settings","save_delivery_profile","appeal_restriction"],
  catalog: ["search_catalog","providers","inspect","catalog_price","get_configuration","quote","search_listings","list_reviews"],
  orders: ["search_products","get_purchase_price","get_purchase","list_purchases","update_purchase","list_items","get_item","list_item_events","add_note"],
  activity: ["get_invocation","list_invocations","get_run","rate_result","rate_results"],
  support: ["list_reports","get_report","create_report","add_report_info"],
  selling: ["seller_listings","seller_listing","seller_orders","seller_buyers","seller_payouts","seller_activity","seller_changes","seller_link","create_listing","update_listing","verify_listing","submit_listing","sync_payouts","pause_listing","delete_listing","block_buyer"],
  operations: ["sandbox_list","sandbox_providers","sandbox_pricing","sandbox_sizes","kit_read","kit_pause_schedule","kit_run","kit_inventory","kit_publisher","kit_remove","kit_profile","kit_create","kit_withdraw"],
};
const files = [".claude-plugin/plugin.json", ".mcp.json", "README.md", "LICENSE", ".claude-plugin/icon.png",
  ...Object.keys(skills).map(name => "skills/" + name + "/SKILL.md")];

test("the runtime contains only the reviewed text files and icon", () => {
  const found = [];
  for (const name of readdirSync(root, { recursive: true })) {
    const stat = lstatSync(join(root, name));
    if (stat.isDirectory()) continue;
    expect(stat.isFile()).toBe(true);
    found.push(name);
    if (name === ".claude-plugin/icon.png") continue;
    expect(stat.size).toBeLessThan(256 * 1024);
    expect(read(name)).not.toMatch(/\0|\uFFFD|\$\{|^allowed-tools:|!\x60|^hooks:/m);
  }
  expect(found.sort()).toEqual([...files].sort());
  expect(read("README.md").replace(/```[^]*?```/g, "").trim().split(/\s+/).length).toBeGreaterThanOrEqual(40);
});

test("the directory listing identifies o11 and links to the right public pages", () => {
  const manifest = JSON.parse(read(".claude-plugin/plugin.json"));
  expect(manifest.name).toBe("agent-wallet-for-o11");
  expect(manifest.displayName).toBe("o11 Wallet");
  expect(manifest.author).toEqual({ name: "o11 Wallet Team", url: "https://o11.ai" });
  expect(manifest.version).toBe("0.3.2");
  expect(read("../README.md")).toContain("Version " + manifest.version + " is for review only.");
  expect(manifest.license).toBe("MIT");
  expect(manifest.repository).toBe("https://github.com/o11-ai/o11-claude-plugin");
  expect(manifest.documentationUrl).toBe(manifest.repository + "/blob/main/o11/README.md");
  expect(manifest.supportUrl).toBe("https://o11.ai/support");
  expect(manifest.privacyPolicyUrl).toBe("https://o11.ai/privacy-policy");
  expect(manifest.termsOfServiceUrl).toBe("https://o11.ai/terms-of-service");
});

test("the listing icon matches the reviewed square PNG from https://o11.ai/logo.png", () => {
  const { icon } = JSON.parse(read(".claude-plugin/plugin.json"));
  expect(icon).toBe("./.claude-plugin/icon.png");
  const png = readFileSync(join(root, icon));
  expect(png.length).toBeLessThan(2_000_000);
  expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  expect(png.readUInt32BE(16)).toBe(512);
  expect(png.readUInt32BE(20)).toBe(512);
  expect(createHash("sha256").update(png).digest("hex"))
    .toBe("3d281f9e0ecd2cee58ebbfd4c901c13073609348f3a843446d7c32c4f4af61ee");
});

test("the plugin has a distinct HTTPS audience and needs no custom headers", () => {
  expect(JSON.parse(read(".mcp.json"))).toEqual({ mcpServers: {
    o11: {
      type: "http",
      url: "https://go.o11.ai/mcp/claude-directory",
    },
  } });
});

test("setup and every skill require a fresh, verified directory grant before tool calls", () => {
  for (const file of ["README.md", ...files.filter(file => file.endsWith("/SKILL.md"))]) {
    const instructions = read(file);
    expect(instructions).toContain("fresh");
    expect(instructions).toContain("https://go.o11.ai/mcp/claude-directory");
    expect(instructions).toContain("HTTP 401 challenge");
    expect(instructions).toContain("wallet:claude-directory offline_access");
    expect(instructions).toContain("general o11 token");
    expect(instructions).toMatch(/Before any tool call,[^\n]+lists only tools/);
    expect(instructions).toContain("cannot be verified");
    expect(instructions).toContain("connection_permissions");
  }
});

test("skill dependencies match the synthetic directory inventory", () => {
  const inventory = new Set(Object.values(skills).flat());
  expect(inventory.size).toBe(113);
  expect(read("../README.md")).toContain(inventory.size + " tools");
  expect(read("README.md")).toContain("Up to " + inventory.size + " tools");
  const listing = read("README.md").split("## Tools")[1].split("## ")[0];
  expect([...listing.matchAll(/`([a-z_]+)`/g)].map(m => m[1]).sort()).toEqual([...inventory].sort());
  for (const [name, tools] of Object.entries(skills)) {
    const skill = read("skills/" + name + "/SKILL.md");
    expect(skill.startsWith("---\nname: " + name + "\ndescription: ")).toBe(true);
    const references = [...skill.matchAll(/`([a-z][a-z_]*)`/g)].map(match => match[1]);
    expect([...new Set(references.filter(tool => inventory.has(tool)))].sort()).toEqual([...tools].sort());
    for (const ref of references) expect(inventory.has(ref) || ["id", "query", "reason"].includes(ref)).toBe(true);
  }
});

test("repository has only public source and validation files", () => {
  const repo = join(root, "..");
  const expected = ["README.md", "test/bundle.test.mjs", ...files.map(name => "o11/" + name)];
  const actual = [];
  function visit(prefix) {
    for (const entry of readdirSync(join(repo, prefix), { withFileTypes: true })) {
      if (!prefix && entry.name === ".git") continue;
      const path = join(prefix, entry.name);
      expect(entry.isSymbolicLink()).toBe(false);
      if (entry.isDirectory()) visit(path);
      else {
        expect(entry.isFile()).toBe(true);
        actual.push(path);
      }
    }
  }
  visit("");
  expect(actual.sort()).toEqual(expected.sort());
  expect(read("LICENSE")).toContain("MIT License");
});

test("support and feedback require explicit consent for every write", () => {
  for (const [name, writes] of Object.entries({
    support: ["create_report", "add_report_info"],
    activity: ["rate_result", "rate_results"],
  })) {
    const skill = read("skills/" + name + "/SKILL.md");
    const consent = skill.split("\n").find(line => line.includes("`userRequested: true`"));
    expect(consent).toContain("only after confirmation");
    for (const tool of writes) expect(consent).toContain("`" + tool + "`");
  }
  expect(read("skills/support/SKILL.md")).toContain("Only use `create_report` if the user explicitly asks");
  const activity = read("skills/activity/SKILL.md");
  expect(activity).toContain("only when the user explicitly asks");
  expect(activity).toContain("Omit the `reason` field from ratings and issue flags");
  expect(activity).toContain("Issue flags are private");
  expect(activity).toContain("review text can be public");
});

test("no payment execution, generic runner, login bridge or automatic reporting instructions", () => {
  const listed = new Set(Object.values(skills).flat());
  for (const name of ["purchase", "move_funds", "pay_with_saved_card", "topup", "create_api_key", "connect_cli",
    "cancel", "cancel_purchase", "end_item", "configure_item", "close_card", "add_payment_method",
    "call", "invoke", "call_first", "call_many", "sandbox", "kit_manage", "kit_write"])
    expect(listed.has(name)).toBe(false);
  const text = read("README.md");
  for (const name of ["Exa", "Tavily", "SerpApi", "Serper", "Firecrawl", "Ahrefs", "DataForSEO", "CompanyEnrich", "Channel3"])
    expect(text).toContain(name);
  expect(text).toContain("o11 processes financial transactions");
  expect(text).toContain("cannot create a checkout");
  expect(text).toContain("cannot execute provider jobs or generate images, video or audio");
  expect(text).toContain("for every purchase or renewal");
  expect(read("skills/orders/SKILL.md")).toContain("`autoRenew: false`");
  expect(text).toContain("Existing image search");
  expect(text).toContain("Shopping results");
});

test("distinguishes the skill destination from service-side processing and retention", () => {
  const disclosure = read("README.md").split("## What gets sent and stored")[1];
  for (const phrase of ["only through the declared o11 connector", "PostHog", "excludes search text, rating text and error messages",
    "Channel3 for product searches", "longer than 30 days", "previous 30 minutes", "for adults"])
    expect(disclosure).toContain(phrase);
  expect(read("README.md")).toContain("does not save the query or send it to an AI model");
  expect(disclosure).not.toMatch(/Gemini|filtered listing search text|200 characters per field/);
});
