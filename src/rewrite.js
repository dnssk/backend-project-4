import path from "node:path";
import * as cheerio from "cheerio";
import { getFileName } from "./paths.js";

const getAttrName = (tagName) => (tagName === "link" ? "href" : "src");

export const rewriteHtml = (html, pageUrl, dirname) => {
  const $ = cheerio.load(html);
  const baseUrl = new URL(pageUrl);
  const assets = [];

  $("img, link, script").each((_, element) => {
    const attr = getAttrName(element.tagName);
    const src = $(element).attr(attr);

    if (!src) {
      return;
    }

    const assetURL = new URL(src, baseUrl);

    if (assetURL.origin !== baseUrl.origin) {
      return;
    }

    const fileName = getFileName(assetURL.toString());
    const localSrc = path.join(dirname, fileName);

    $(element).attr(attr, localSrc);
    assets.push({ url: assetURL.toString(), fileName });
  });

  return { html: $.html(), assets };
};
