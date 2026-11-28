import { describe, expect, it } from "vitest";
import { analyzeUrlRules } from "../src/engines/url.engine.js";

describe("URL rules", () => {
  it.each([
    ["http://example.org/about", "insecure_protocol", "unknown"],
    ["https://192.0.2.44/about", "ip_address_url", "unknown"],
    ["https://[2001:db8::7]/about", "ip_address_url", "unknown"],
    ["https://login.bank.com.example.invalid/verify", "misleading_subdomain", "malicious_link"],
    ["https://login-verify.example.invalid/account/verify", "suspicious_domain", "malicious_link"],
    ["https://example.org/a%2540b", "encoded_url", "unknown"],
    ["https://%65xample.org/", "encoded_url", "unknown"],
    ["https://0xc000022C/", "encoded_url", "malicious_link"],
    ["https://bаnk.example.invalid/verify", "suspicious_domain", "malicious_link"],
  ])("detects %s", (url, code, category) => {
    const result = analyzeUrlRules(url);
    expect(result.findings.map((finding) => finding.code)).toContain(code);
    expect(result).toMatchObject({ suggestedCategory: category, hasSufficientEvidence: true });
  });

  it.each([
    "https://example.org/about",
    "https://accounts.example.org/login",
    "https://example.org/menus/lunch%20hour?lang=si",
    "https://example.org/%E0%AE%B5%E0%AE%A3%E0%AE%95%E0%AF%8D%E0%AE%95%E0%AE%AE%E0%AF%8D",
    "https://வணக்கம்.example/verify",
    "https://example.org/?secret=synthetic-private-marker",
    "https://example.org/visit/short.example.invalid",
  ])("treats a valid ordinary address as sufficient for a low-risk syntax result: %s", (url) => {
    expect(analyzeUrlRules(url)).toEqual({
      findings: [], suggestedCategory: "unknown", hasSufficientEvidence: true,
    });
  });

  it.each([
    "https://[broken]",
    "ftp://example.invalid/",
    "https://user:placeholder@example.org",
  ])("leaves an invalid or unsupported address unclassified: %s", (url) => {
    expect(analyzeUrlRules(url)).toEqual({
      findings: [], suggestedCategory: "unknown", hasSufficientEvidence: false,
    });
  });

  it("matches configured shorteners by entire hostname, without expanding them", () => {
    const options = { shortenerHosts: new Set(["short.example.invalid"]) };
    expect(analyzeUrlRules("https://short.example.invalid./notice", options).findings)
      .toMatchObject([{ code: "shortened_url", severity: "medium" }]);
    expect(analyzeUrlRules("https://short.example.invalid.example.org/", options).findings).toEqual([]);
  });

  it("does not expose a query value even when it affects a finding", () => {
    expect(JSON.stringify(analyzeUrlRules("https://example.org/?secret=synthetic-private-marker%2500%2540")))
      .not.toContain("synthetic-private-marker");
  });
});
