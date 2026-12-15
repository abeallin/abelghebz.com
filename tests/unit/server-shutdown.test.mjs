import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Railway puts the idle site to sleep by sending SIGTERM. The server had no handler, so it died by the signal,
// npm reported "command failed, signal SIGTERM" and Railway emailed "Deployment crashed" for every sleep
// (15 Dec 2026). A stop it asked for must end with exit code 0.
// Windows cannot deliver SIGTERM to a handler (kill() terminates the process outright), so this runs on Linux,
// which is what CI and Railway both use.
test(
  "a SIGTERM closes the server and exits 0, so a sleep is not reported as a crash",
  { skip: process.platform === "win32" && "SIGTERM cannot be handled on Windows; CI runs this on Linux", timeout: 15000 },
  async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "static-root-"));
    // Through `npm start`, as Railway runs it. npm runs the script with `sh -c` and passes the SIGTERM to that
    // shell: started directly, node exited 0 while the shell above it still died by the signal (15 Dec 2026).
    const child = spawn("npm", ["start", "--silent"], {
      cwd: path.resolve(import.meta.dirname, "../.."),
      env: { ...process.env, PORT: "0", STATIC_ROOT: root },
      stdio: ["ignore", "pipe", "inherit"],
    });
    await new Promise((resolve, reject) => {
      child.stdout.on("data", (d) => String(d).includes("static site on") && resolve());
      child.on("exit", (code) => reject(new Error(`server exited early with ${code}`)));
    });
    // Let go of the pipe: if the shell dies and leaves node running, an open pipe would hang the test run.
    child.stdout.destroy();
    const exited = new Promise((resolve) => child.on("exit", (code, signal) => resolve({ code, signal })));
    child.kill("SIGTERM");
    assert.deepEqual(await exited, { code: 0, signal: null });
  },
);
