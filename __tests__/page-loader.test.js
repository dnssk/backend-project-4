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
