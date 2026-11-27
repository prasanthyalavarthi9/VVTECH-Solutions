import nodemailer from "nodemailer";

const SENDER = "info@vvtechsys.com";
const origins = (process.env.SITE_ORIGINS || "https://vvtechsys.com,https://www.vvtechsys.com")
  .split(",").map(value => value.trim()).filter(Boolean);
const smtpHost = process.env.SMTP_HOST || "smtpout.secureserver.net";
const smtpPort = Number(process.env.SMTP_PORT || 465);
const smtpUser = (process.env.SMTP_USER || "").trim().toLowerCase();
const smtpPass = process.env.SMTP_PASS || "";
const smtpSecure = String(process.env.SMTP_SECURE || "true").toLowerCase() === "true";
const smtp = smtpHost && smtpUser && smtpPass
  ? nodemailer.createTransport({host:smtpHost, port:smtpPort, secure:smtpSecure, auth:{user:smtpUser, pass:smtpPass}, connectionTimeout:10000, greetingTimeout:10000, socketTimeout:15000})
  : null;
const requests = new Map();
const maxBody = 16 * 1024;

function reply(status, data, origin, allowed) {
  const headers = {"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store", "Vary":"Origin"};
  if (allowed && origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, Accept";
  }
  return new Response(status === 204 ? null : JSON.stringify(data), {status, headers});
}

function clean(value, max) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }

function rateLimited(ip) {
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter(time => now - time < 10 * 60 * 1000);
  if (recent.length >= 5) return true;
  recent.push(now); requests.set(ip, recent);
  if (requests.size > 2000) {
    for (const [key, times] of requests) if (!times.some(time => now - time < 10 * 60 * 1000)) requests.delete(key);
  }
  return false;
}

async function handle(request) {
  const origin = request.headers.get("origin") || "";
  const originAllowed = origins.includes(origin);
  if (request.method === "OPTIONS") return originAllowed ? reply(204, {}, origin, true) : reply(403, {error:"This site is not allowed to submit enquiries."}, origin, false);
  if (!originAllowed) return reply(403, {error:"This site is not allowed to submit enquiries."}, origin, false);
  if (request.method !== "POST") return reply(405, {error:"Method not allowed."}, origin, true);
  if (!String(request.headers.get("content-type") || "").includes("application/json")) return reply(415, {error:"Unsupported request format."}, origin, true);
  if (!smtp || smtpUser !== SENDER) return reply(503, {error:"The enquiry mail service is not configured yet."}, origin, true);
  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > maxBody) return reply(413, {error:"Enquiry is too large."}, origin, true);
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  if (rateLimited(ip)) return reply(429, {error:"Too many enquiries were submitted. Please try again later."}, origin, true);

  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > maxBody) return reply(413, {error:"Enquiry is too large."}, origin, true);
    const data = JSON.parse(raw || "{}");
    if (clean(data.website, 200)) return reply(200, {ok:true}, origin, true);
    const name = clean(data.name, 120);
    const email = clean(data.email, 254);
    const phone = clean(data.phone, 32);
    const company = clean(data.company, 160);
    const service = clean(data.service, 120) || "Not specified";
    const message = clean(data.message, 5000);
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
      return reply(400, {error:"Please provide your name, a valid email address, and more detail about your enquiry."}, origin, true);
    }
    if (phone && !/^[+()\d\s.-]{7,32}$/.test(phone)) return reply(400, {error:"Please enter a valid contact number."}, origin, true);
    const safeName = name.replace(/[\r\n]+/g, " ");
    const safeService = service.replace(/[\r\n]+/g, " ");
    const text = [
      "A new project enquiry was submitted through vvtechsys.com.", "",
      `Name: ${name}`, `Customer email: ${email}`, `Contact number: ${phone || "Not provided"}`,
      `Company: ${company || "Not provided"}`, `Area of interest: ${service}`, "", "Enquiry:", message
    ].join("\n");
    await smtp.sendMail({
      from: {name:"VVTech Solutions", address:SENDER},
      to: SENDER,
      cc: {name:safeName, address:email},
      replyTo: {name:safeName, address:email},
      subject: `Project enquiry: ${safeService} — ${safeName}`,
      text
    });
    return reply(200, {ok:true}, origin, true);
  } catch (error) {
    console.error("Project enquiry delivery failed:", error.message);
    return reply(502, {error:"We could not deliver your enquiry. Please email info@vvtechsys.com or call +91 76608 45999."}, origin, true);
  }
}

export default { fetch: handle };

