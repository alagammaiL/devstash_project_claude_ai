import type { TokenSet } from "@auth/core/types";
import GitHub from "next-auth/providers/github";

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGitHubEmail(value: unknown): value is GitHubEmail {
  return (
    isRecord(value) &&
    typeof value.email === "string" &&
    value.email.length > 0 &&
    typeof value.primary === "boolean" &&
    typeof value.verified === "boolean"
  );
}

export function createGitHubProvider() {
  return GitHub({
    // The userinfo request below ensures auto-linking uses only verified GitHub email addresses.
    allowDangerousEmailAccountLinking: true,
    userinfo: {
      url: "https://api.github.com/user",
      async request({ tokens }: { tokens: TokenSet }) {
        const accessToken = tokens.access_token;
        if (!accessToken) {
          throw new Error("GitHub did not return an access token.");
        }

        const headers = {
          Accept: "application/vnd.github+json",
          Authorization: `Bearer ${accessToken}`,
          "User-Agent": "DevStash",
        };
        const [profileResponse, emailsResponse] = await Promise.all([
          fetch("https://api.github.com/user", { headers }),
          fetch("https://api.github.com/user/emails", { headers }),
        ]);

        if (!profileResponse.ok || !emailsResponse.ok) {
          throw new Error("Unable to retrieve a verified GitHub email address.");
        }

        const profile: unknown = await profileResponse.json();
        const emailRecords: unknown = await emailsResponse.json();
        if (!isRecord(profile) || !Array.isArray(emailRecords)) {
          throw new Error("GitHub returned an invalid user profile.");
        }

        const verifiedEmails = emailRecords
          .filter(isGitHubEmail)
          .filter((email) => email.verified);
        const email =
          verifiedEmails.find((candidate) => candidate.primary) ??
          verifiedEmails[0];

        if (!email) {
          throw new Error("GitHub account does not have a verified email address.");
        }

        return {
          ...profile,
          email: email.email.trim().toLowerCase(),
        };
      },
    },
  });
}
