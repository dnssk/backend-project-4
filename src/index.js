import path from "node:path";
import axios from "axios";
import fsp from "node:fs/promises";

export const pageLoader = (pageUrl, outputDir = process.cwd()) => {
  const { hostname, pathname } = new URL(pageUrl);

  const routePath = pathname.replace(/\/$/, "");

  const address = `${hostname}${routePath}`;
  const filename = address.replace(/[^a-zA-Z0-9]/g, "-");

  const filepath = path.join(outputDir, `${filename}.html`);

  return axios
    .get(pageUrl)
    .then((responce) => fsp.writeFile(filepath, responce.data))
    .then(() => filepath);
};
