import path from "node:path";
import fsp from "node:fs/promises";
import debug from "debug";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
require("axios-debug-log");
const axios = require("axios");

import { getFileName, getDirName } from "./paths.js";
import { rewriteHtml } from "./rewrite.js";

const log = debug("page-loader");

export const pageLoader = (pageUrl, outputDir = process.cwd()) => {
  return Promise.resolve().then(() => {
    log("loading %s → %s", pageUrl, outputDir);

    const dirname = getDirName(pageUrl);
    const filepath = path.join(outputDir, getFileName(pageUrl));
    const filepathDir = path.join(outputDir, dirname);

    const parseHtml = (response) => {
      log("response %d", response.status);

      const { html, assets } = rewriteHtml(response.data, pageUrl, dirname);
      log("found %d assets", assets.length);

      return fsp
        .writeFile(filepath, html)
        .catch((error) => {
          throw new Error(`Failed to write ${filepath}: ${error.message}`);
        })
        .then(() => fsp.mkdir(filepathDir, { recursive: true }))
        .then(() => {
          log("saved %s", getFileName(pageUrl));
          return { filepath, assets, filepathDir };
        });
    };

    return axios
      .get(pageUrl)
      .then((response) => {
        if (response.status !== 200) {
          throw new Error(`HTTP ${response.status} ${response.statusText}`);
        }
        return response;
      })
      .catch((error) => {
        throw new Error(`Failed to load ${pageUrl}: ${error.message}`);
      })
      .then(parseHtml);
  });
};

export default pageLoader;
