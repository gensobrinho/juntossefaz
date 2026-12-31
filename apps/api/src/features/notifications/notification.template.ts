import TEXTS from "../../i18n/index.js";

const { emails: texts } = TEXTS;

const HTML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char]);

type EmailContent = {
  title: string;
  description: string;
  details: Array<[label: string, value: string]>;
  url: string;
};

export function renderHtml({
  title,
  description,
  details,
  url,
}: EmailContent): string {
  const rows = details
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 0;color:#5b6178">${escapeHtml(label)}</td>` +
        `<td style="padding:6px 0;text-align:right">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#f4f6fa;color:#10143a;font-family:Arial,sans-serif;font-size:16px;line-height:1.5">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px">
<tr><td style="padding:32px">
<p style="margin:0 0 24px;color:#1f35c7;font-size:20px;font-weight:bold">${escapeHtml(texts.brand)}</p>
<h1 style="margin:0 0 8px;font-size:26px;line-height:1.2">${escapeHtml(title)}</h1>
<p style="margin:0 0 20px">${escapeHtml(description)}</p>
<table width="100%" style="margin:0 0 24px;border-collapse:collapse;font-size:15px">${rows}</table>
<a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 20px;border-radius:8px;background:#1f35c7;color:#ffffff;font-weight:bold;text-decoration:none">${escapeHtml(texts.action)}</a>
<p style="margin:24px 0 0;color:#5b6178;font-size:13px">${escapeHtml(texts.footer)}</p>
</td></tr>
</table>
</body>
</html>`;
}

export function renderText({
  title,
  description,
  details,
  url,
}: EmailContent): string {
  return [
    title,
    description,
    details.map(([label, value]) => `${label}: ${value}`).join("\n"),
    `${texts.action}: ${url}`,
    texts.footer,
  ].join("\n\n");
}
