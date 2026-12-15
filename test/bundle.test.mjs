import { expect, test } from "bun:test";
import { readdirSync, readFileSync, lstatSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "../o11");
const read = file => readFileSync(join(root, file), "utf8");
const skills = {
  access: ["cards","connection_permissions","create_card","update_card","card_usage","api_keys","revoke_api_key","connections","connect_account","account_request","account_status","reconnect_account","update_account","remove_account","check_account"],
  team: ["list_members","list_join_requests","get_workspace","list_agent_connections","request_permissions","invite_member","cancel_invitation","rename_workspace","decide_join_request","set_member_role","remove_member","revoke_agent_connection","lower_agent_permissions"],
  billing: ["balance","list_wallets","wallet_members","billing_activity","payment_methods","auto_reload","allowances","create_wallet","update_wallet","set_wallet_access","set_auto_reload","close_card","issue_card","resend_card_invitation","decide_allowance_request","add_payment_method","request_allowance_increase","billing_details","set_billing_details","invoices","invoice_link","resend_invoice","topup_limits","topup_status"],
  settings: ["get_settings","security_links","oauth_apps","update_profile","update_notifications","update_tool_settings","save_delivery_profile","appeal_restriction"],
  catalog: ["search_catalog","providers","inspect","catalog_price","get_configuration","quote","search_listings","list_reviews"],
  orders: ["search_products","get_purchase_price","get_purchase","list_purchases","update_purchase","cancel_purchase","list_items","get_item","list_item_events","end_item","configure_item","add_note"],
  activity: ["get_invocation","list_invocations","get_run","cancel","rate_result","rate_results"],
  support: ["list_reports","get_report","create_report","add_report_info"],
  selling: ["seller_listings","seller_listing","seller_orders","seller_buyers","seller_payouts","seller_activity","seller_changes","seller_link","create_listing","update_listing","verify_listing","submit_listing","sync_payouts","pause_listing","delete_listing","block_buyer"],
  operations: ["sandbox_list","sandbox_providers","sandbox_pricing","sandbox_sizes","kit_read","kit_pause_schedule","kit_run","kit_inventory","kit_publisher","kit_remove","kit_profile","kit_create","kit_withdraw"],
};
const files = [".claude-plugin/plugin.json", ".mcp.json", "README.md", "LICENSE",
  ...Object.keys(skills).map(name => "skills/" + name + "/SKILL.md")];

test("the runtime contains only the reviewed text files", () => {
  const found = [];
  for (const name of readdirSync(root, { recursive: true })) {
    const stat = lstatSync(join(root, name));
    if (stat.isDirectory()) continue;
    expect(stat.isFile()).toBe(true);
    expect(stat.size).toBeLessThan(256 * 1024);
    found.push(name);
    expect(read(name)).not.toMatch(/\0|\uFFFD|\$\{|^allowed-tools:|!\x60|^hooks:/m);
  }
  expect(found.sort()).toEqual([...files].sort());
  const manifest = JSON.parse(read(files.find(file => file.endsWith("plugin.json"))));
  expect(manifest.name).toBe("o11");
  expect(manifest.version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(manifest.license).toBe("MIT");
  expect(read("README.md").replace(/```[^]*?```/g, "").trim().split(/\s+/).length).toBeGreaterThanOrEqual(40);
});

test("one fixed directory audience with no local launcher or custom headers", () => {
  expect(JSON.parse(read(".mcp.json"))).toEqual({ mcpServers: {
    o11: { type: "http", url: "https://go.o11.ai/mcp/directory" },
  } });
});

test("skill dependencies match the synthetic directory inventory", () => {
  const inventory = new Set(Object.values(skills).flat());
  expect(inventory.size).toBe(119);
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
  expect(read("skills/support/SKILL.md")).toContain("Only use `create_report` if the user explicitly asks");
});

test("no payment execution, generic runner, login bridge or automatic reporting instructions", () => {
  const listed = new Set(Object.values(skills).flat());
  for (const name of ["purchase", "move_funds", "pay_with_saved_card", "topup", "create_api_key", "connect_cli",
    "call", "invoke", "call_first", "call_many", "sandbox", "kit_manage", "kit_write"])
    expect(listed.has(name)).toBe(false);
  const text = read("README.md");
  for (const name of ["Exa", "Tavily", "SerpApi", "Serper", "Firecrawl", "Ahrefs", "DataForSEO", "CompanyEnrich", "Channel3"])
    expect(text).toContain(name);
  expect(text).toContain("o11 processes financial transactions");
  expect(text).toContain("cannot create a checkout");
  expect(text).toContain("Existing image search");
  expect(text).toContain("Shopping results");
});
