import path from "node:path";
import fsp from "node:fs/promises";
import axios from "axios";
import { getFileName, getDirName } from "./paths.js";
import { rewriteHtml } from "./rewrite.js";
import { downloadAssets } from "./download.js";

export const pageLoader = (pageUrl, outputDir = process.cwd()) => {
  const dirname = getDirName(pageUrl);
  const filepath = path.join(outputDir, getFileName(pageUrl));
  const filepathDir = path.join(outputDir, dirname);

  const parseHtml = (response) => {
    const { html, assets } = rewriteHtml(response.data, pageUrl, dirname);

    return fsp.writeFile(filepath, html).then(() => assets);
  };

  return axios
    .get(pageUrl)
    .then(parseHtml)
    .then((assets) => downloadAssets(assets, filepathDir))
    .then(() => filepath);
};
