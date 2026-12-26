import assert from "node:assert/strict";
import test from "node:test";

import {
  describeBlobAuthorizationFailure,
  explainDirectUploadFailure,
} from "./direct-upload-failure.ts";

const answer = (body: unknown, status: number) =>
  (async () => Response.json(body, { status })) as typeof fetch;

test("shows the reason the app gives for refusing the upload", async () => {
  assert.equal(
    await explainDirectUploadFailure(
      new Error("Failed to retrieve the presigned URL"),
      "a.pdf",
      answer({ error: "Motivo" }, 503),
    ),
    "Motivo",
  );
});

test("names the Blob store when the app had authorized the upload", async () => {
  const message = await explainDirectUploadFailure(
    new Error("Vercel Blob: Access denied"),
    "a.pdf",
    answer({}, 200),
  );

  assert.match(message, /não aceitou o arquivo.*Access denied/);
});

test("still answers when the app cannot be reached", async () => {
  const message = await explainDirectUploadFailure("x", "a.pdf", (async () => {
    throw new TypeError("offline");
  }) as typeof fetch);

  assert.match(message, /Vercel Blob/);
});

test("passes on Blob's own words and no others", () => {
  assert.match(
    describeBlobAuthorizationFailure(new Error("Vercel Blob: No store")),
    /No store/,
  );
  assert.doesNotMatch(
    describeBlobAuthorizationFailure(new Error("secret host")),
    /secret/,
  );
});
