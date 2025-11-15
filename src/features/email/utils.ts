import { createClient } from "@/utils/supabase/supabase.client";
import { EmailDraft } from "./types";

// export function createRawEmail({ to, subject, body }: EmailDraft) {
//   const emailLines = [
//     `To: ${to}`,
//     'Content-Type: text/html; charset=utf-8',
//     'MIME-Version: 1.0',
//     `Subject: ${subject}`,
//     '',
//     body,
//   ];

//   const email = emailLines.join('\n');
//   const encodedEmail = Buffer.from(email)
//     .toString('base64')
//     .replace(/\+/g, '-')
//     .replace(/\//g, '_')
//     .replace(/=+$/, '');

//   return encodedEmail;
// }

export async function createRawEmail({
  to,
  subject,
  body,
  attachments = [],
}: EmailDraft & { attachments?: string[] }) {
  let attachmentParts: string[] = [];

  for (const url of attachments) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        console.error("Error fetching attachment:", url);
        continue;
      }

      const arrayBuffer = await res.arrayBuffer();
      const base64File = Buffer.from(arrayBuffer).toString("base64");

      const filename = url.split("/").pop();

      attachmentParts.push(
        [
          `Content-Type: application/octet-stream; name="${filename}"`,
          `Content-Disposition: attachment; filename="${filename}"`,
          "Content-Transfer-Encoding: base64",
          "",
          base64File,
        ].join("\n"),
      );
    } catch (err) {
      console.error("Attachment fetch error:", err);
    }
  }

  const boundary = "foo_bar_baz";

  const emailLines = [
    `To: ${to}`,
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "MIME-Version: 1.0",
    `Subject: ${subject}`,
    "",
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: 7bit",
    "",
    body,
    "",
    ...attachmentParts.map((part) => `--${boundary}\n${part}`),
    `--${boundary}--`,
  ];

  const email = emailLines.join("\n");

  return Buffer.from(email)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
