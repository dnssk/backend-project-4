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

  nock("https://ru.hexlet.io").get("/courses").reply(200, sourceHtml);

  nock("https://ru.hexlet.io").get("/assets/professions/nodejs.png").reply(200, sourceImage);

  const htmlPath = await pageLoader("https://ru.hexlet.io/courses", tempDir);

  const expectedHtmlPath = path.join(tempDir, "ru-hexlet-io-courses.html");

  const imagePath = path.join(
    tempDir,
    "ru-hexlet-io-courses_files",
    "ru-hexlet-io-assets-professions-nodejs.png",
  );

  const actualHtml = await fsp.readFile(htmlPath, "utf-8");
  const actualImage = await fsp.readFile(imagePath);

  const normalizedActual = cheerio.load(actualHtml).html();
  const normalizedExpected = cheerio.load(expectedHtml).html();

  expect(htmlPath).toBe(expectedHtmlPath);
  expect(normalizedActual).toBe(normalizedExpected);
  expect(actualImage).toEqual(sourceImage);
});
