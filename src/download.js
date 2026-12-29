import path from "node:path";
import fsp from "node:fs/promises";
import axios from "axios";

const downloadAsset = (asset, targetDir) => {
  const assetPath = path.join(targetDir, asset.fileName);

  return axios
    .get(asset.url, { responseType: "arraybuffer" })
    .then((response) => fsp.writeFile(assetPath, response.data));
};

export const downloadAssets = (assets, targetDir) => {
  if (assets.length === 0) {
    return Promise.resolve();
  }

  return fsp
    .mkdir(targetDir, { recursive: true })
    .then(() => Promise.all(assets.map((asset) => downloadAsset(asset, targetDir))));
};
