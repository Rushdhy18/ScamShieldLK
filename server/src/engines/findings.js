const definitions = {
  urgency: ["low", "Pressure to act quickly", "The message uses a deadline or threat to pressure the recipient."],
  otp_request: ["high", "Request for a one-time code", "The message asks the recipient to share or submit a one-time code."],
  password_request: ["high", "Request for account credentials", "The message asks the recipient to disclose a password, PIN or other login credential."],
  sensitive_information_request: ["medium", "Request for sensitive information", "The message asks for financial, payment card or personal identification details."],
  unrealistic_reward: ["medium", "Reward with an unusual condition", "A prize or unusually generous offer is paired with pressure, a request or a link."],
  advance_payment: ["high", "Advance payment request", "An unusually risky offer pairs a promised benefit with an upfront payment."],
  impersonation: ["medium", "Possible impersonation", "The message invokes a trusted organisation alongside a suspicious request or threat."],
  suspicious_domain: ["medium", "Unusual domain and page pattern", "The hostname has several unusual elements alongside language about accounts, payments or rewards."],
  shortened_url: ["medium", "Shortened web address", "The address uses a known shortening service. Its text does not show where the link leads."],
  ip_address_url: ["medium", "IP address in place of a hostname", "The link uses an IP address. It can be harder to tell which organisation operates it."],
  misleading_subdomain: ["medium", "Potentially misleading hostname", "An interior part of the hostname resembles a separate web address. This can make its identity unclear."],
  encoded_url: ["medium", "Unusual URL encoding", "The address uses an alternate hostname form or obscures characters that can affect how the address is interpreted."],
  insecure_protocol: ["low", "Unencrypted connection", "The address uses HTTP. A browser connection to an HTTP site lacks HTTPS encryption."],
  suspicious_link: ["medium", "Potentially suspicious link", "The link has characteristics that warrant independent verification."],
  social_engineering: ["medium", "Pressure to bypass safeguards", "The message asks the recipient to bypass normal checks or keep an unusual request secret."],
};

export function makeFinding(code, severity) {
  const [defaultSeverity, title, description] = definitions[code];
  return { code, severity: severity ?? defaultSeverity, title, description };
}
