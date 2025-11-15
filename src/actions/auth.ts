"use server";

import { signOut } from "../../auth";
import { OAuth2Client } from "google-auth-library";

export const handleLogout = async () => {
  await signOut({
    redirectTo: "/auth",
  });
};

export async function getFreshAccessToken(refreshToken: string) {
  const oAuth2Client = new OAuth2Client(
    process.env.AUTH_GOOGLE_ID,
    process.env.AUTH_GOOGLE_SECRET,
  );

  oAuth2Client.setCredentials({ refresh_token: refreshToken });

  const tokens = await oAuth2Client.getAccessToken();
  if (!tokens.token) throw new Error("Failed to refresh access token");

  return tokens.token;
}
