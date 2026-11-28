import { expect, it } from "vitest";
import { containsSensitiveOutput, minimizeSubmittedMessage, minimizeSubmittedUrl } from "../src/utils/redaction.utils.js";

it("redacts codes, numbers, contact data and assigned secrets while retaining warning context", () => {
  const result = minimizeSubmittedMessage([
    "Send your OTP 123456 immediately.",
    "PIN is 1122.",
    "Email test.person@example.invalid or call +94 77 555 0102.",
    "Example card 4111 1111 1111 1111. Account 4455990022. ID 901234567V.",
    'Password: fictional secret with spaces and punctuation.',
    "Authorization: Bearer fictional-auth-token-012345",
  ].join("\n"));
  expect(result.text).toContain("Send your OTP [REDACTED_CODE] immediately.");
  expect(result.text).toContain("[REDACTED_EMAIL]");
  for (const secret of ["123456", "1122", "test.person", "555 0102", "4111", "4455990022",
    "901234567V", "fictional secret", "fictional-auth-token"]) {
    expect(result.text).not.toContain(secret);
  }
});

it("keeps URL features without fragments, credentials, identifiers or query data", () => {
  const url = "http://example:fake-password@example.invalid:8080/verify/personal-name?fake-token=person-id#private-fragment";
  const result = minimizeSubmittedUrl(url);
  expect(result).toEqual({
    protocol: "http:", hostname: "example.invalid", nonDefaultPort: true,
    path: "/verify/[REDACTED_PATH]", hadQuery: true, hadUserInfo: true, hadEncodedComponents: false,
  });
  expect(minimizeSubmittedUrl("https://192.0.2.44/account").hostname).toBe("[IP_ADDRESS]");
  expect(minimizeSubmittedUrl("file:///secret")).toBeNull();
});

it("minimizes full and bare links embedded in multilingual messages", () => {
  const result = minimizeSubmittedMessage(
    "ක්‍රියා කරන්න. வணக்கம். Open https://example.invalid/account?pin=1234 or example.org/verify?session=fake-value."
  );
  expect(result.text).toBe("ක්‍රියා කරන්න. வணக்கம். Open [LINK] or [LINK]");
  expect(result.embeddedUrls.map(({ hostname, hadQuery }) => [hostname, hadQuery]))
    .toEqual([["example.invalid", true], ["example.org", true]]);
  expect(JSON.stringify(result)).not.toContain("fake-value");
});

it.each([
  "-----BEGIN PRIVATE KEY-----\nfictional-private-key",
  "Recovery phrase: fictional seed words",
  "Check this: https://[not-an-address]/?secret=fake",
  "123456",
])("skips input it cannot safely minimize", (input) => {
  expect(minimizeSubmittedMessage(input)).toBeNull();
});

it("detects sensitive output and leaves defensive prose alone", () => {
  expect(containsSensitiveOutput("Your password is required for the request.")).toBe(false);
  expect(containsSensitiveOutput("The OTP is 123456.")).toBe(true);
  expect(containsSensitiveOutput("See example.invalid/claim?key=value.")).toBe(true);
});
