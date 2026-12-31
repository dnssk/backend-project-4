import path from "node:path";
import fsp from "node:fs/promises";
import debug from "debug";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const axios = require("axios");

const log = debug("page-loader:download");

export const downloadAsset = (asset, targetDir) => {
  log("↓ %s", asset.url);

  const assetPath = path.join(targetDir, asset.fileName);

  return axios
    .get(asset.url, { responseType: "arraybuffer" })
    .then((response) => {
      if (response.status !== 200) {
        throw new Error(`HTTP ${response.status} ${response.statusText}`);
      }
      return response;
    })
    .then((response) => {
      log("✓ %s", asset.fileName);
      return fsp.writeFile(assetPath, response.data);
    })
    .catch((error) => {
      throw new Error(`Failed to load ${asset.url}: ${error.message}`);
    });
};
