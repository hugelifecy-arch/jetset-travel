import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { resolve, join } from "node:path";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { setTimeout as delay } from "node:timers/promises";
import { visitorAutoReply } from "../src/lib/email/templates.ts";

// Runs only against a loopback server with synthetic credentials and mocked providers.
const root = resolve(import.meta.dirname, "..");
const recordFile = join(mkdtempSync(join(tmpdir(), "jetset-smoke-")), "emails.jsonl");
writeFileSync(recordFile, "");
const attempted = () => readFileSync(recordFile, "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line));
const recorded = () => attempted().filter((mail) => mail.accepted);
const officeMails = () => recorded().filter((mail) => mail.to === "office@example.invalid");
/** The visitor's acknowledgement leaves after the answer, so wait for it. */
async function acknowledgement(address) {
  for (let i = 0; i < 100; i++) {
    const mail = recorded().find((candidate) => candidate.to === address);
    if (mail) return mail;
    await delay(50);
  }
  return undefined;
}
/** Route, action name for Google's check, extra fields, kind of the automatic reply. */
const routes = [
  ["contact", "contact", {}, "contact"],
  ["quote", "quote", { route: "Paphos to Athens" }, "quote"],
  ["cruise-enquiry", "cruise_enquiry", {}, "cruise"],
  ["private-enquiry", "private_enquiry", { contactMethod: "email" }, "private"],
];

async function start(emailKey = "smoke-key-not-real") {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise(resolve => socket.close(resolve));
  let logs = "";
  const child = spawn(process.execPath, [
    "--import", resolve(root, "tests/support/mock-services.mjs"),
    resolve(root, "node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port),
  ], {
    cwd: root,
    env: {
      ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1", JETSET_HTTP_SMOKE: "1", JETSET_SMOKE_RECORD: recordFile,
      RESEND_API_KEY: emailKey, RECAPTCHA_SECRET_KEY: "smoke-secret-not-real",
      RECAPTCHA_ALLOWED_HOSTNAMES: "localhost", UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: "",
      CONTACT_EMAIL: "office@example.invalid", RESEND_FROM_EMAIL: "JetSet <sender@example.invalid>",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout.on("data", chunk => { logs += chunk; });
  child.stderr.on("data", chunk => { logs += chunk; });
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error(`Startup timeout: ${logs}`)), 20_000);
      child.stdout.on("data", chunk => {
        if (String(chunk).includes("Ready")) { clearTimeout(timeout); resolve(); }
      });
      child.once("error", error => { clearTimeout(timeout); reject(error); });
      child.once("exit", code => { clearTimeout(timeout); reject(new Error(`Server exited ${code}: ${logs}`)); });
    });
  } catch (error) {
    child.kill();
    throw error;
  }
  return {
    origin: `http://127.0.0.1:${port}`,
    async stop() {
      if (child.exitCode !== null) return;
      const exited = once(child, "exit");
      child.kill("SIGTERM");
      await Promise.race([exited, delay(5_000)]);
      if (child.exitCode === null) child.kill("SIGKILL");
    },
  };
}

let checks = 0;
async function check(server, route, body, expectedStatus, headers = {}) {
  const response = await fetch(`${server.origin}/api/${route}`, {
    method: "POST", headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body), signal: AbortSignal.timeout(10_000),
  });
  assert.equal(response.status, expectedStatus, `${route}: expected ${expectedStatus}, received ${response.status}`);
  const result = await response.json();
  assert.equal(result.success, expectedStatus === 200);
  checks++;
}

// A new address for every enquiry: one address gets three automatic replies a day at most.
let visitors = 0;
const payload = (action, extras) => ({
  name: "Smoke Example", email: `visitor${++visitors}@example.invalid`, phone: "+35799000000",
  _formLoadedAt: Date.now() - 10_000, _formSentAt: Date.now(), _recaptchaToken: `smoke-${action}`, ...extras,
});

const server = await start();
try {
  for (const [route, action, extras] of routes) {
    const body = payload(action, extras);
    await check(server, route, body, 200);
    await check(server, route, { ...body, name: "Delivery Failure" }, 503);
    await check(server, route, { ...body, _recaptchaToken: undefined }, 400);
    await check(server, route, { ...body, _recaptchaToken: "smoke-wrong_action" }, 400);
    await check(server, route, { ...body, website: "bot.example", _recaptchaToken: undefined }, 400);
    for (const invalid of [null, [], "text", 42]) await check(server, route, invalid, 400);
    await check(server, route, { ...body, message: "x".repeat(40_000) }, 413);
    await check(server, route, body, 415, { "content-type": "text/plain" });
  }
  await check(server, "private-enquiry", payload("private_enquiry", { contactMethod: "whatsapp", phone: "" }), 400);
  await check(server, "contact", payload("contact", { email: "reply-fails@example.invalid" }), 200);
  // Doubtful enquiries from our own pages reach the office with a mark, and
  // the visitor gets no automatic email.
  for (const [route, action, extras] of routes) {
    const ownPage = { origin: server.origin.replace("127.0.0.1", "localhost") };
    for (const [doubt, reason] of [
      [{ _recaptchaToken: undefined }, /Google/],
      [{ _recaptchaToken: "smoke-wrong_action" }, /Google/],
      [{ website: "https://my-company.example" }, /hidden box/],
    ]) {
      writeFileSync(recordFile, "");
      const body = payload(action, { ...extras, ...doubt });
      await check(server, route, body, 200, ownPage);
      const [staff] = officeMails();
      assert.match(staff?.subject ?? "", /^\[Check: possible spam\] ./, `${route}: subject without the mark`);
      assert.match(staff.html, reason, `${route}: reason missing`);
      if (route !== "quote") assert.equal(staff.reply_to, body.email);
      await delay(100);
      assert.equal(recorded().length, 1, `${route}: automatic reply to an unconfirmed address`);
      checks++;
    }
    await check(server, route, payload(action, { ...extras, website: "x", _recaptchaToken: undefined }), 400, ownPage);
    const random = { name: "JbpIUbHwXqmrjhvjtzjbHsz", message: "BOhSKMQsNZhNfnXQOrXIBcQ", route: "eRalsJQDSzZuINHRdK" };
    await check(server, route, payload(action, { ...extras, ...random }), 400, ownPage);
  }
  // Random letters in two boxes that only the cruise or the private form has.
  const twoRandom = (field) => ({ name: "JbpIUbHwXqmrjhvjtzjbHsz", [field]: "BOhSKMQsNZhNfnXQOrXIBcQ" });
  await check(server, "cruise-enquiry", payload("cruise_enquiry", twoRandom("requirements")), 400);
  await check(server, "private-enquiry", payload("private_enquiry", { contactMethod: "email", ...twoRandom("organisation") }), 400);
  // Company names and routes made of short codes are ordinary enquiries.
  writeFileSync(recordFile, "");
  await check(server, "contact", payload("contact", { companyName: "PwC Cyprus" }), 200);
  await check(server, "quote", payload("quote", { route: "LCA-DXB-BKK-SGN-HKG" }), 200);
  assert.deepEqual(officeMails().map((mail) => /possible spam|Spam check/.test(mail.subject + mail.html)), [false, false]);
  checks++;
  // A long trip arrives whole, line by line, with the contact person and no mark.
  writeFileSync(recordFile, "");
  const itinerary = Array.from({ length: 24 }, (_, i) => `${i + 1}. LCA–LHR ${i + 1} Mar, A3 612 14:30, ночёвка в Лондоне`).join("\n");
  const passports = "Two EU passports, one US passport. Business class. Budget €20,000 for all.\n".repeat(60).trim();
  await check(server, "quote", payload("quote", {
    type: "corporate", companyName: "Example Shipping Ltd", travellers: "3", travelDates: "1–24 March 2027",
    destinations: itinerary, invoiceRequired: true, notes: passports,
  }), 200);
  const [trip] = officeMails();
  assert.ok(trip?.html.includes(`>${itinerary}</td>`) && trip.html.includes(`>${passports}</td>`), "part of a long trip is missing");
  assert.match(trip.html, /Contact Person<\/td><td [^>]*>Smoke Example</);
  assert.doesNotMatch(trip.subject + trip.html, /possible spam|Spam check/);
  checks++;
  // The office reads whether a budget is for one person or for everybody.
  for (const [route, action, extras, row] of [
    ["quote", "quote", { type: "luxury", tripTypes: ["villa"], destinations: "Santorini", dates: "June 2027", groupSize: "8 adults", budget: "5k-10k" }, "Budget (whole group)"],
    ["cruise-enquiry", "cruise_enquiry", { adults: "2-3", budget: "5k-10k" }, "Budget (per person)"],
    ["contact", "contact", { budget: "5k-10k" }, "Budget (per traveller)"],
  ]) {
    writeFileSync(recordFile, "");
    await check(server, route, payload(action, extras), 200);
    assert.ok(officeMails()[0]?.html.includes(row), `${route}: ${row} missing`);
    if (extras.adults) assert.match(officeMails()[0].html, /Adults<\/td><td [^>]*>2-3</);
    checks++;
  }
  // A form that was sent before the page was ready.
  for (const [lang, title] of [["en", "Your enquiry has not been sent"], ["ru", "Ваш запрос не отправлен"]]) {
    const early = await fetch(`${server.origin}/api/form-not-sent?lang=${lang}`, {
      method: "POST", body: new URLSearchParams({ name: "Smoke Example", message: "Paphos to Boston" }),
    });
    assert.equal(early.status, 503);
    const page = await early.text();
    assert.ok(page.includes(title) && !page.includes("Smoke Example"));
    checks++;
  }
  // A passing fault of the email service: three tries, one office email.
  writeFileSync(recordFile, "");
  await check(server, "contact", payload("contact", { name: "Passing Fault" }), 200);
  assert.deepEqual(attempted().filter((mail) => mail.to === "office@example.invalid").map((mail) => mail.accepted), [false, false, true]);
  checks++;
  // The visitor gets the answer when the office email is accepted, not later.
  writeFileSync(recordFile, "");
  const slow = payload("contact", { email: "slow-reply@example.invalid" });
  const asked = performance.now();
  await check(server, "contact", slow, 200);
  assert.ok(performance.now() - asked < 2_000, "the visitor waited for the automatic reply");
  assert.ok(await acknowledgement(slow.email), "automatic reply missing");
  checks++;
  // The automatic reply repeats a name, never a link or a company name.
  const companyTrip = { type: "corporate", companyName: "Example Shipping Ltd", travellers: "4", travelDates: "March", destinations: "London", invoiceRequired: false };
  for (const [body, greeting] of [
    [payload("contact", { name: "Anna Example" }), ">Thank you, Anna Example!<"],
    [payload("contact", { name: "refund.example/claim" }), ">Thank you!<"],
    [payload("quote", { ...companyTrip, name: "Anna Example" }), ">Thank you, Anna Example!<"],
    [payload("quote", { ...companyTrip, name: "" }), ">Thank you!<"],
  ]) {
    await check(server, body.type ? "quote" : "contact", body, 200);
    const mail = await acknowledgement(body.email);
    assert.ok(mail?.html.includes(greeting), `greeting differs from ${greeting}`);
    checks++;
  }
  // One address gets three automatic replies a day; the office gets every enquiry.
  writeFileSync(recordFile, "");
  for (let i = 0; i < 5; i++) await check(server, "contact", payload("contact", { email: "often@example.invalid" }), 200);
  await delay(500);
  assert.equal(recorded().filter((mail) => mail.to === "often@example.invalid").length, 3);
  assert.equal(officeMails().length, 5);
  checks++;
  // The contact page with only the required fields filled in: a radio group
  // nobody touched arrives as null, and must not block the enquiry.
  writeFileSync(recordFile, "");
  const requiredOnly = payload("contact", {
    companyName: "", travelType: "", contactMethod: null, message: "", website: "", locale: "en",
  });
  await check(server, "contact", requiredOnly, 200);
  await check(server, "contact", { ...requiredOnly, contactMethod: "whatsapp" }, 200);
  const [noMethod, withMethod] = officeMails();
  assert.ok(noMethod && !noMethod.html.includes("Preferred Contact"), "contact method row shown without a choice");
  assert.ok(withMethod?.html.includes("Preferred Contact"), "staff email missing the chosen contact method");
  checks++;
  // Every route has its own automatic reply, in the language of the page.
  // The quote route needs a form type: a plain route request carries no email address.
  const luxuryTrip = { type: "luxury", destinations: "Santorini", dates: "June 2027", groupSize: "2 adults", budget: "5k-10k" };
  for (const [route, action, extras, kind] of routes) {
    for (const locale of ["en", "ru"]) {
      const body = payload(action, { ...(route === "quote" ? luxuryTrip : extras), locale });
      await check(server, route, body, 200);
      const { subject, html } = await acknowledgement(body.email) ?? {};
      assert.deepEqual({ subject, html }, visitorAutoReply(kind, locale, body.name), `${route} (${locale}): automatic reply differs`);
      checks++;
    }
  }
  // Audit F-11: RU submissions get a Russian acknowledgement whose replies go to the office.
  writeFileSync(recordFile, "");
  const russian = payload("contact", { locale: "ru" });
  await check(server, "contact", russian, 200);
  const ack = await acknowledgement(russian.email);
  assert.equal(ack?.reply_to, "office@example.invalid");
  assert.match(ack.subject, /получили/);
  checks++;
  // Enquiry attribution: shown to staff only, cleaned server-side (no query
  // strings, no unknown keys, ad click id reduced to yes/no).
  writeFileSync(recordFile, "");
  const attributed = payload("contact", { _attribution: {
    page: "/en/contact?email=leak@example.invalid", landing: "/en/blog/visa-guide",
    referrer: "www.google.com", utm_source: "google", utm_campaign: "spring-offer",
    adClick: true, gclid: "Cj0leak", email: "leak@example.invalid",
  } });
  await check(server, "contact", attributed, 200);
  const visitorMail = await acknowledgement(attributed.email);
  const [staffMail] = officeMails();
  assert.match(staffMail?.html ?? "", /How they found us/);
  for (const expected of [">/en/contact<", ">/en/blog/visa-guide<", ">www.google.com<", ">google<", ">spring-offer<", "Google Ads click"]) {
    assert.ok(staffMail.html.includes(expected), `staff email missing ${expected}`);
  }
  assert.ok(!staffMail.html.includes("leak"), "attribution leaked a query string or unknown key");
  assert.ok(visitorMail && !visitorMail.html.includes("How they found us"), "attribution must not reach the visitor");
  checks++;
  // VIP airport quick request (type "vip") on /api/quote: staff notification
  // lists every field, the visitor gets the localized quote acknowledgement.
  writeFileSync(recordFile, "");
  const vip = payload("quote", {
    type: "vip", airport: "PFO", service: "both", date: "14 June 2027",
    flightNumber: "A3 612", passengers: "2 adults", notes: "Wheelchair assistance", locale: "ru",
  });
  await check(server, "quote", vip, 200);
  const vipAck = await acknowledgement(vip.email);
  const [vipStaff] = officeMails();
  assert.equal(vipStaff?.to, "office@example.invalid");
  assert.equal(vipStaff.subject, "New VIP Quote Request — Smoke Example");
  for (const expected of ["New VIP Airport Service Request", "Paphos (PFO)", "Arrival and departure",
    "14 June 2027", "A3 612", "2 adults", "Wheelchair assistance", vip.email, "+35799000000"]) {
    assert.ok(vipStaff.html.includes(expected), `VIP staff email missing ${expected}`);
  }
  assert.equal(vipAck?.reply_to, "office@example.invalid");
  assert.match(vipAck.subject, /получили/);
  checks++;
  for (const invalid of [{ airport: "ATH" }, { service: "lounge" }, { flightNumber: "A3_612" }, { passengers: "" }]) {
    await check(server, "quote", { ...vip, ...invalid }, 400);
  }
  await check(server, "quote", { ...vip, name: "Delivery Failure" }, 503);
  await check(server, "quote", { ...vip, _recaptchaToken: "smoke-private_enquiry" }, 400);
  // Luxury wizard: trip types are optional (older payloads still accepted) and
  // listed in the staff email when present.
  writeFileSync(recordFile, "");
  const luxury = payload("quote", luxuryTrip);
  await check(server, "quote", luxury, 200);
  await check(server, "quote", { ...luxury, tripTypes: ["yacht", "villa"] }, 200);
  const [plainLuxury, typedLuxury] = officeMails();
  assert.ok(!plainLuxury?.html.includes("Trip Types"), "trip types row shown without a selection");
  assert.ok(typedLuxury?.html.includes("Villa, Yacht charter"), "luxury staff email missing trip types");
  checks++;
  await check(server, "quote", { ...luxury, tripTypes: ["spaceflight"] }, 400);
  // Audit F-01/F-06: unknown paths return 404 (previously 500 for /ads.txt etc.)
  // with an HTML document. Localized rendering is checked in a browser (report §9).
  for (const path of ["/ads.txt", "/xmlrpc.php", "/apple-touch-icon-precomposed.png", "/en/no-such-page", "/ru/no-such-page"]) {
    const res = await fetch(`${server.origin}${path}`, { redirect: "manual" });
    assert.equal(res.status, 404, `${path}: expected 404, received ${res.status}`);
    assert.match(await res.text(), /<html/, `${path}: not an HTML document`);
    checks++;
  }
  for (const policy of ["privacy", "terms"]) {
    const html = await (await fetch(`${server.origin}/ru/${policy}`)).text();
    assert.match(html, new RegExp(`href="/en/${policy}"`));
    checks++;
  }
} finally {
  await server.stop();
}

// All forms together deliver 30 marked enquiries a day, so nobody can use up
// the email quota with them. Ordinary enquiries are not counted.
const limited = await start();
try {
  writeFileSync(recordFile, "");
  const ownPage = { origin: "http://localhost" };
  for (let i = 0; i < 30; i++) {
    const [route, action, extras] = routes[i % routes.length];
    await check(limited, route, payload(action, { ...extras, _recaptchaToken: undefined }), 200, ownPage);
  }
  for (const [route, action, extras] of routes) {
    await check(limited, route, payload(action, { ...extras, _recaptchaToken: undefined }), 400, ownPage);
    await check(limited, route, payload(action, extras), 200, ownPage);
  }
  assert.equal(officeMails().filter((mail) => mail.subject.startsWith("[Check: possible spam]")).length, 30);
  checks++;
} finally {
  await limited.stop();
}

const unconfigured = await start("");
try {
  for (const [route, action, extras] of routes) {
    await check(unconfigured, route, payload(action, extras), 503);
  }
  await check(unconfigured, "quote", payload("quote", {
    type: "vip", airport: "LCA", service: "arrival", date: "14 June 2027", passengers: "1",
  }), 503);
} finally {
  await unconfigured.stop();
}
console.log(`PASS: ${checks} production-build HTTP checks; no external emails or CAPTCHA requests sent.`);
