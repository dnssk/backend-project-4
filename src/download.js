import path from "node:path";
import fsp from "node:fs/promises";
import debug from "debug";
import Listr from "listr";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const axios = require("axios");

const log = debug("page-loader:download");

const downloadAsset = (asset, targetDir) => {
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

export const downloadAssets = (assets, targetDir) => {
  if (assets.length === 0) {
    log("nothing to downloading");
    return Promise.resolve();
  }

  log("start %d assets → %s", assets.length, targetDir);

  const tasks = new Listr(
    assets.map((asset) => {
      return {
        title: asset.url,
        task: () => downloadAsset(asset, targetDir),
      };
    }),
    { concurrent: true },
  );

  return fsp
    .mkdir(targetDir, { recursive: true })
    .catch((error) => {
      throw new Error(`Failed to create directory ${targetDir}: ${error.message}`);
    })
    .then(() => tasks.run());
};
