import fsp from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import nock from "nock";
import * as cheerio from "cheerio";
import { beforeAll, beforeEach, expect, test } from "vitest";
import { pageLoader } from "../src/index.js";

const getFixturePath = (filename) => path.join(import.meta.dirname, "..", "__fixtures__", filename);
const readFixture = async (filename) => fsp.readFile(getFixturePath(filename), "utf-8");

let tempDir;

beforeAll(() => {
  nock.disableNetConnect();
});

beforeEach(async () => {
  tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "page-loader-"));
});

test("pageLoader downloads page", async () => {
  const sourceHtml = await readFixture("before.html");
  const expectedHtml = await readFixture("after.html");
  const sourceImage = await fsp.readFile(getFixturePath("nodejs.png"));

  const sourceCss = await readFixture("application.css");
  const sourceJs = await readFixture("runtime.js");

  nock("https://ru.hexlet.io").get("/courses").times(2).reply(200, sourceHtml);

  nock("https://ru.hexlet.io").get("/assets/application.css").reply(200, sourceCss);

  nock("https://ru.hexlet.io").get("/assets/professions/nodejs.png").reply(200, sourceImage);

  nock("https://ru.hexlet.io").get("/packs/js/runtime.js").reply(200, sourceJs);

  const htmlPath = await pageLoader("https://ru.hexlet.io/courses", tempDir);

  const filesDir = path.join(tempDir, "ru-hexlet-io-courses_files");
  const expectedHtmlPath = path.join(tempDir, "ru-hexlet-io-courses.html");

  const actualHtml = await fsp.readFile(htmlPath, "utf-8");
  const actualCss = await fsp.readFile(
    path.join(filesDir, "ru-hexlet-io-assets-application.css"),
    "utf-8",
  );
  const actualJs = await fsp.readFile(
    path.join(filesDir, "ru-hexlet-io-packs-js-runtime.js"),
    "utf-8",
  );
  const actualImage = await fsp.readFile(
    path.join(filesDir, "ru-hexlet-io-assets-professions-nodejs.png"),
  );

  expect(htmlPath).toBe(expectedHtmlPath);
  expect(cheerio.load(actualHtml).html()).toBe(cheerio.load(expectedHtml).html());
  expect(actualCss).toBe(sourceCss);
  expect(actualJs).toBe(sourceJs);
  expect(actualImage).toEqual(sourceImage);
});

test("reject on network when loading page", async () => {
  nock("https://ru.hexlet.io").get("/courses").replyWithError("connect ECONNREFUSED");

  await expect(pageLoader("https://ru.hexlet.io/courses", tempDir)).rejects.toThrow(
    /Failed to load https:\/\/ru\.hexlet\.io\/courses/,
  );
});

test("reject on 404 when loading page", async () => {
  nock("https://ru.hexlet.io").get("/courses").reply(404);

  await expect(pageLoader("https://ru.hexlet.io/courses", tempDir)).rejects.toThrow(
    /Failed to load https:\/\/ru\.hexlet\.io\/courses/,
  );
});

test("reject on network when loading resource", async () => {
  const sourceHtml = await readFixture("before.html");

  nock("https://ru.hexlet.io").get("/courses").times(2).reply(200, sourceHtml);

  nock("https://ru.hexlet.io").get("/assets/application.css").replyWithError("ECONNREFUSED");

  nock("https://ru.hexlet.io").get("/assets/professions/nodejs.png").reply(200, Buffer.from([]));

  nock("https://ru.hexlet.io").get("/packs/js/runtime.js").reply(200, "");

  await expect(pageLoader("https://ru.hexlet.io/courses", tempDir)).rejects.toThrow(
    /Failed to load https:\/\/ru\.hexlet\.io\/assets\/application\.css/,
  );
});

test("reject on 500 when loading resource", async () => {
  const sourceHtml = await readFixture("before.html");

  nock("https://ru.hexlet.io").get("/courses").times(2).reply(200, sourceHtml);

  nock("https://ru.hexlet.io").get("/assets/application.css").reply(500);

  nock("https://ru.hexlet.io").get("/assets/professions/nodejs.png").reply(200, Buffer.from([]));

  nock("https://ru.hexlet.io").get("/packs/js/runtime.js").reply(200, "");

  await expect(pageLoader("https://ru.hexlet.io/courses", tempDir)).rejects.toThrow(
    /Failed to load https:\/\/ru\.hexlet\.io\/assets\/application\.css/,
  );
});

test("rejects on missing output directory", async () => {
  const sourceHtml = await readFixture("before.html");

  nock("https://ru.hexlet.io").get("/courses").reply(200, sourceHtml);

  const missingDir = path.join(tempDir, "missing-dir");

  await expect(pageLoader("https://ru.hexlet.io/courses", missingDir)).rejects.toThrow(
    /Failed to write/,
  );
});
