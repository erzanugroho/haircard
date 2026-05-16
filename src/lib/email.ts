import type { ReportData } from "@/lib/report-data";

const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const FROM_EMAIL = process.env.EMAIL_FROM || "FaceCard <noreply@facecard.click>";

interface SendReportEmailParams {
  to: string;
  userName: string;
  reportUrl: string;
  reportData: ReportData;
}

interface SendReportEmailWithPDFParams extends SendReportEmailParams {
  pdfBuffer: Buffer;
}

interface SendPaymentReceivedEmailParams {
  to: string;
  userName: string;
  orderId: string;
  trackingUrl: string;
  amount: number;
  currency: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char] || char);
}

function buildEmailHtml({ userName, reportUrl, reportData }: Omit<SendReportEmailParams, "to">): string {
  const safeUserName = escapeHtml(userName);
  const safeReportUrl = escapeHtml(reportUrl);
  const productHtml = reportData.product_recommendations.slice(0, 4)
    .map((p) => `
      <tr>
        <td style="padding:12px 16px;border-bottom:1px solid #f0ebe0;">
          <strong>${escapeHtml(p.product_name)}</strong><br>
          <span style="color:#666;font-size:13px;">${escapeHtml(p.reason_fit)}</span><br>
          <a href="${escapeHtml(p.purchase_url)}" style="color:#c06080;font-size:13px;">Lihat produk -></a>
        </td>
      </tr>
    `).join("");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#faf7f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:32px 20px;">
    <div style="text-align:center;margin-bottom:24px;">
      <h1 style="font-size:24px;color:#2d2a33;margin:0;">facecard.click</h1>
    </div>
    <div style="background:white;border-radius:16px;padding:32px;border:1px solid #e8e0d4;">
      <h2 style="color:#2d2a33;margin:0 0 8px;">Hai ${safeUserName}!</h2>
      <p style="color:#555;line-height:1.6;margin:0 0 20px;">
        Laporan personal style kamu sudah siap. Kamu termasuk archetype <strong>${escapeHtml(reportData.archetype)}</strong> dengan skor <strong>${escapeHtml(String(reportData.current_score))}/100</strong> (potensi: ${escapeHtml(String(reportData.potential_score))}/100).
      </p>
      <a href="${safeReportUrl}" style="display:inline-block;background:#2d2a33;color:white;padding:14px 28px;border-radius:50px;text-decoration:none;font-weight:bold;font-size:15px;">
        Lihat Report Lengkap
      </a>
      ${productHtml ? `
      <div style="margin-top:28px;border-top:1px solid #f0ebe0;padding-top:20px;">
        <h3 style="color:#2d2a33;font-size:15px;margin:0 0 12px;">Rekomendasi Produk</h3>
        <table style="width:100%;border-collapse:collapse;">${productHtml}</table>
      </div>` : ""}
    </div>
    <p style="text-align:center;color:#999;font-size:12px;margin-top:24px;">
      &copy; facecard.click &mdash; AI Personal Style Report
    </p>
  </div>
</body>
</html>`;
}

function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("id-ID")}`;
  }
}

function buildPaymentReceivedEmailHtml({
  userName,
  orderId,
  trackingUrl,
  amount,
  currency,
}: Omit<SendPaymentReceivedEmailParams, "to">): string {
  const safeUserName = escapeHtml(userName);
  const safeOrderId = escapeHtml(orderId);
  const safeTrackingUrl = escapeHtml(trackingUrl);
  const safeAmount = escapeHtml(formatCurrency(amount, currency));

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#faf7f2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:32px 20px;">
    <div style="text-align:center;margin-bottom:24px;">
      <h1 style="font-size:24px;color:#2d2a33;margin:0;">facecard.click</h1>
    </div>
    <div style="background:white;border-radius:16px;padding:32px;border:1px solid #e8e0d4;">
      <p style="display:inline-block;background:#d4deb8;color:#2d2a33;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:700;margin:0 0 18px;">
        Pembayaran diterima
      </p>
      <h2 style="color:#2d2a33;margin:0 0 8px;">Hai ${safeUserName}, pembayaran kamu sudah kami terima.</h2>
      <p style="color:#555;line-height:1.6;margin:0 0 18px;">
        Order <strong>${safeOrderId}</strong> senilai <strong>${safeAmount}</strong> sudah masuk. AI kami sedang menyiapkan personal style report kamu.
      </p>
      <p style="color:#555;line-height:1.6;margin:0 0 24px;">
        Kamu bisa memantau status pesanan dari link di bawah. Link ini bersifat personal, jadi simpan baik-baik ya.
      </p>
      <a href="${safeTrackingUrl}" style="display:inline-block;background:#2d2a33;color:white;padding:14px 28px;border-radius:50px;text-decoration:none;font-weight:bold;font-size:15px;">
        Pantau Pesanan
      </a>
      <p style="color:#888;font-size:13px;line-height:1.5;margin:24px 0 0;">
        Estimasi report selesai dalam 5-15 menit. Kalau proses sedang ramai, halaman status akan tetap update otomatis.
      </p>
    </div>
    <p style="text-align:center;color:#999;font-size:12px;margin-top:24px;">
      &copy; facecard.click &mdash; AI Personal Style Report
    </p>
  </div>
</body>
</html>`;
}

async function sendViaResend(params: { to: string; subject: string; html: string; attachments?: { filename: string; content: string }[] }) {
  if (!RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: FROM_EMAIL,
      to: [params.to],
      subject: params.subject,
      html: params.html,
      attachments: params.attachments,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Resend API error (${res.status}): ${err}`);
  }

  return res.json();
}

export async function sendReportEmail({ to, userName, reportUrl, reportData }: SendReportEmailParams) {
  const html = buildEmailHtml({ userName, reportUrl, reportData });
  return sendViaResend({
    to,
    subject: `${userName}, laporan style kamu siap!`,
    html,
  });
}

export async function sendPaymentReceivedEmail(params: SendPaymentReceivedEmailParams) {
  const html = buildPaymentReceivedEmailHtml(params);
  return sendViaResend({
    to: params.to,
    subject: `${params.userName}, pembayaran FaceCard kamu diterima`,
    html,
  });
}

export async function sendReportEmailWithPDF({ to, userName, reportUrl, reportData, pdfBuffer }: SendReportEmailWithPDFParams) {
  const html = buildEmailHtml({ userName, reportUrl, reportData });
  return sendViaResend({
    to,
    subject: `${userName}, laporan style kamu siap!`,
    html,
    attachments: [{
      filename: `FaceCard-Report-${userName.replace(/\s+/g, "-")}.pdf`,
      content: pdfBuffer.toString("base64"),
    }],
  });
}
