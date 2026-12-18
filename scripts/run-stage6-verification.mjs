#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { SMTPServer } from "smtp-server";

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const capturedEmails = [];

function runAsync(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", cwd: process.cwd() });
    child.on("error", reject);
    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} ${args.join(" ")} exited with code ${code}`));
    });
  });
}

const smtpServer = new SMTPServer({
  authOptional: true,
  disabledCommands: ["STARTTLS"],
  onData(stream, session, callback) {
    const chunks = [];
    stream.on("data", (c) => chunks.push(c));
    stream.on("end", () => {
      capturedEmails.push({
        from: session.envelope.mailFrom ? session.envelope.mailFrom.address : "",
        to: session.envelope.rcptTo.map((r) => r.address),
        rawPreview: Buffer.concat(chunks).toString("utf-8").slice(0, 700),
      });
      callback();
    });
  },
});

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

smtpServer.listen(0, "127.0.0.1", async () => {
  const smtpAddr = smtpServer.server.address();
  const smtpPort = typeof smtpAddr === "object" && smtpAddr ? smtpAddr.port : 0;
  console.log(`[stage6] Local SMTP interceptor listening on 127.0.0.1:${smtpPort}`);

  const nextProc = spawn(
    "npx",
    ["next", "start", "-H", "127.0.0.1", "-p", String(PORT)],
    {
      cwd: process.cwd(),
      stdio: "pipe",
      env: {
        ...process.env,
        SMTP_HOST: "127.0.0.1",
        SMTP_PORT: String(smtpPort),
        SMTP_SECURE: "false",
        MAIL_FROM: "forma <no-reply@forma-store.example>",
        MAIL_STORE_INBOX: "hello@forma-store.example",
        FORMA_ORDER_MODE: "demo",
        FORMA_PAYMENT_MODE: "demo",
      },
    }
  );

  nextProc.stderr.on("data", (d) => process.stderr.write(d));

  let exitCode = 0;
  try {
    await waitForServer(`${BASE_URL}/api/store-config`);
    console.log(`[stage6] Production server ready at ${BASE_URL}`);

    // Run Playwright E2E + multi-viewport + motion video verification (non-blocking so SMTPServer stays live!)
    await runAsync("python3", ["scripts/verify-e2e.py", BASE_URL]);

    // Test live Contact Note-to-Store POST against real local SMTP interceptor
    const noteRes = await fetch(`${BASE_URL}/api/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "visitor-stage6@forma-store.example",
        message: "Проверяю наличие iPhone 18 Pro Burgundy 512 ГБ для самовывоза.",
        productSlug: "iphone-18-pro",
        variantId: "iphone-18-pro-burgundy-512gb",
      }),
    });
    const noteJson = await noteRes.json();
    if (!noteRes.ok || noteJson.mailStatus !== "accepted_by_provider") {
      throw new Error(`Contact SMTP test failed: ${JSON.stringify(noteJson)}`);
    }
    console.log(`[stage6] Live /api/contacts SMTP accepted: ${noteJson.messageId}`);

    // Generate reference comparison overlays & ASSET-VERIFICATION.md
    await runAsync("python3", ["scripts/verify-assets-journal.py"]);

    fs.writeFileSync(
      path.join("verification", "smtp-captured.json"),
      JSON.stringify(
        {
          capturedCount: capturedEmails.length,
          emails: capturedEmails,
        },
        null,
        2
      ),
      "utf-8"
    );
    console.log(`[stage6] Captured ${capturedEmails.length} real SMTP messages via local interceptor.`);
  } catch (err) {
    console.error("[stage6] Verification failed:", err);
    exitCode = 1;
  } finally {
    nextProc.kill("SIGTERM");
    smtpServer.close();
    process.exit(exitCode);
  }
});
