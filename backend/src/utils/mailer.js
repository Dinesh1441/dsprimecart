// src/utils/mailer.js
// Replaced Nodemailer SMTP with Brevo HTTPS API

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

async function sendViaBrevo({ to, subject, html, text }) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "DSPrimeCart";

  if (!apiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY or BREVO_SENDER_EMAIL is not set");
  }

  const resp = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      ...(text ? { textContent: text } : {}),
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Brevo send failed: ${resp.status} ${errText}`);
  }

  return resp.json();
}

/* ───────── OTP email ───────── */
export async function sendOtpEmail({ to, code, name }) {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #eee;border-radius:8px">
      <h2 style="color:#e4362f;margin:0 0 8px">Verify your email</h2>
      <p style="color:#333">Hi ${name || "there"},</p>
      <p style="color:#333">Use the code below to continue with your checkout. It expires in 10 minutes.</p>
      <div style="margin:24px 0;padding:16px;background:#fafafa;border-radius:6px;text-align:center">
        <span style="font-size:28px;font-weight:bold;letter-spacing:8px;color:#111">${code}</span>
      </div>
      <p style="color:#666;font-size:12px">If you didn't request this, you can safely ignore this email.</p>
    </div>
  `;

  return sendViaBrevo({
    to,
    subject: "Your DSPrimeCart verification code",
    html,
    text: `Your verification code is ${code}. It expires in 10 minutes.`,
  });
}

/* ───────── Order confirmation email ───────── */
export async function sendOrderConfirmationEmail(order, customer) {
  const to = customer?.email || order?.address?.email;
  if (!to) return null;

  const itemsHtml = (order.items || [])
    .map(
      (it) => `
      <tr>
        <td style="padding:8px 0;border-bottom:1px solid #f0f0f0">
          <span style="color:#111;font-weight:600">${it.name}</span>
          <div style="color:#888;font-size:12px">Qty: ${it.quantity} × ₹${it.price}</div>
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #f0f0f0;text-align:right;color:#111;font-weight:600">
          ₹${it.price * it.quantity}
        </td>
      </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;border:1px solid #eee;border-radius:8px">
      <h2 style="color:#e4362f;margin:0 0 8px">Order Confirmed</h2>
      <p style="color:#333">Hi ${customer?.name || order.address?.fullName || "there"},</p>
      <p style="color:#333">Thank you for your order! We've received it and will process it shortly.</p>

      <div style="margin:16px 0;padding:12px;background:#fafafa;border-radius:6px">
        <div style="font-size:12px;color:#888">Order Number</div>
        <div style="font-size:18px;font-weight:700;color:#111">${order.orderNumber}</div>
      </div>

      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <thead>
          <tr>
            <th style="text-align:left;font-size:12px;color:#888;padding-bottom:8px">Item</th>
            <th style="text-align:right;font-size:12px;color:#888;padding-bottom:8px">Amount</th>
          </tr>
        </thead>
        <tbody>${itemsHtml}</tbody>
      </table>

      <div style="border-top:1px solid #eee;padding-top:8px">
        <div style="display:flex;justify-content:space-between;color:#333;font-size:14px">
          <span>Subtotal</span><span>₹${order.subtotal}</span>
        </div>
        ${
          order.discount
            ? `<div style="color:#16a34a;font-size:14px;margin-top:4px">Discount: -₹${order.discount}</div>`
            : ""
        }
        <div style="display:flex;justify-content:space-between;color:#111;font-size:16px;font-weight:700;margin-top:8px">
          <span>Total</span><span>₹${order.total}</span>
        </div>
      </div>

      <div style="margin-top:20px;padding:12px;background:#fafafa;border-radius:6px">
        <div style="font-size:12px;color:#888;margin-bottom:4px">Shipping Address</div>
        <div style="color:#333;font-size:13px;line-height:1.6">
          ${order.address?.fullName || ""}<br/>
          ${order.address?.line1 || ""}${order.address?.line2 ? ", " + order.address.line2 : ""}<br/>
          ${order.address?.city || ""}, ${order.address?.state || ""} ${order.address?.pincode || ""}<br/>
          ${order.address?.country || "India"}<br/>
          📞 ${order.address?.phone || ""}
        </div>
      </div>

      <div style="margin-top:16px;font-size:13px;color:#333">
        <strong>Payment:</strong> ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online"} 
        (${order.paymentStatus})
      </div>

      <p style="color:#666;font-size:12px;margin-top:24px">
        We'll email you again when your order ships. For any queries, reply to this email.
      </p>
    </div>
  `;

  return sendViaBrevo({
    to,
    subject: `Order Confirmed — #${order.orderNumber}`,
    html,
    text: `Order ${order.orderNumber} confirmed. Total ₹${order.total}.`,
  });
}