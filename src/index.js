import path from "node:path";
import fsp from "node:fs/promises";
import debug from "debug";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
require("axios-debug-log");
const axios = require("axios");

import { getFileName, getDirName } from "./paths.js";
import { rewriteHtml } from "./rewrite.js";
import { downloadAssets } from "./download.js";

const log = debug("page-loader");

export const pageLoader = (pageUrl, outputDir = process.cwd()) => {
  log("loading %s → %s", pageUrl, outputDir);

  const dirname = getDirName(pageUrl);
  const filepath = path.join(outputDir, getFileName(pageUrl));
  const filepathDir = path.join(outputDir, dirname);

  const parseHtml = (response) => {
    log("response %d", response.status);

    const { html, assets } = rewriteHtml(response.data, pageUrl, dirname);
    log("found %d assets", assets.length);

    return fsp.writeFile(filepath, html).then(() => {
      log("saved %s", getFileName(pageUrl));
      return assets;
    });
  };

  return axios
    .get(pageUrl)
    .then(parseHtml)
    .then((assets) => downloadAssets(assets, filepathDir))
    .then(() => filepath);
};
