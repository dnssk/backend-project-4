import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import nock from "nock";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { pageLoader } from "../src/index.js";

let tempDir;

beforeAll(() => {
  nock.disableNetConnect();
});

beforeEach(async () => {
  tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "page-loader-"));
});

test("pageLoader downloads page", async () => {
  const html = "<h1>Hello, Hexlet!</h1>";

  nock("https://ru.hexlet.io").get("/courses").reply(200, html);

  const filepath = await pageLoader("https://ru.hexlet.io/courses", tempDir);
  const result = await fsp.readFile(filepath, "utf-8");

  expect(filepath).toBe(path.join(tempDir, "ru-hexlet-io-courses.html"));
  expect(result).toBe(html);
});
