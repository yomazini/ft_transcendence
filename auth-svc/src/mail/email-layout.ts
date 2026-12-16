const BRAND = '#AB4410';
const INK = '#18181B';
const MUTED = '#5F5F6B';
const LINE = '#E4E4E7';
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Inter, Roboto, Helvetica, Arial, sans-serif";

export function escapeHtml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

type Row = { label: string; value: string };

export type EmailParts = {
	preheader: string;
	title: string;
	intro: string;
	rows?: Row[];
	button?: { label: string; url: string };
	note?: string;
	footer?: string;
};

export function renderEmail(p: EmailParts): string {
	const rows = (p.rows ?? [])
		.map(
			(r) => `<tr>
<td style="padding:10px 0;border-bottom:1px solid ${LINE};font:13px ${FONT};color:${MUTED};width:38%;">${escapeHtml(r.label)}</td>
<td style="padding:10px 0;border-bottom:1px solid ${LINE};font:600 13px ${FONT};color:${INK};">${escapeHtml(r.value)}</td>
</tr>`,
		)
		.join('');
	const button = p.button
		? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px;">
<tr><td style="border-radius:10px;background:${BRAND};">
<a href="${escapeHtml(p.button.url)}" target="_blank" style="display:inline-block;padding:13px 26px;font:600 15px ${FONT};color:#FFFFFF;text-decoration:none;border-radius:10px;">${escapeHtml(p.button.label)} &rarr;</a>
</td></tr></table>
<p style="margin:16px 0 0;font:12px/1.6 ${FONT};color:${MUTED};">Button not working? Copy this link into your browser:<br><a href="${escapeHtml(p.button.url)}" style="color:${BRAND};word-break:break-all;">${escapeHtml(p.button.url)}</a></p>`
		: '';
	return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(p.title)}</title>
</head>
<body style="margin:0;padding:0;background:#F4F4F5;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(p.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F4F5;">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">
<tr><td style="padding:0 4px 18px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="width:32px;height:32px;background:${BRAND};border-radius:8px;text-align:center;vertical-align:middle;font:700 16px ${FONT};color:#FFFFFF;">R</td>
<td style="padding-left:10px;font:700 18px ${FONT};color:${INK};">Reddit<span style="color:${BRAND};">Lens</span></td>
</tr></table>
</td></tr>
<tr><td style="background:#FFFFFF;border:1px solid ${LINE};border-radius:16px;padding:32px 32px 28px;">
<h1 style="margin:0 0 12px;font:700 22px/1.3 ${FONT};color:${INK};">${escapeHtml(p.title)}</h1>
<p style="margin:0;font:15px/1.6 ${FONT};color:${MUTED};">${p.intro}</p>
${rows ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;border-top:1px solid ${LINE};">${rows}</table>` : ''}
${button}
${p.note ? `<p style="margin:24px 0 0;padding:12px 14px;background:#FFF4EE;border-radius:10px;font:13px/1.5 ${FONT};color:${INK};">${p.note}</p>` : ''}
</td></tr>
<tr><td style="padding:20px 8px 0;font:12px/1.6 ${FONT};color:#8B8B96;text-align:center;">
${p.footer ?? "You get this email because someone used your address on RedditLens. If that wasn't expected, you can ignore it."}<br>
RedditLens &middot; Made at 42
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
