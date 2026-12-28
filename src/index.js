import path from "node:path";
import fsp from "node:fs/promises";
import axios from "axios";
import * as cheerio from "cheerio";

const formatName = (address) => address.replace(/[^a-zA-Z0-9]/g, "-");

const getFileName = (url) => {
  const { hostname, pathname } = new URL(url);
  const routePath = pathname.replace(/\/$/, "");
  const { dir, name, ext } = path.parse(routePath);

  const route = formatName(path.join(hostname, dir, name));
  const extension = ext || ".html";

  return `${route}${extension}`;
};

const getDirName = (url) => {
  const fileName = getFileName(url);
  return fileName.replace(/\.html$/, "_files");
};

const rewriteHtml = (html, pageUrl, dirname) => {
  const $ = cheerio.load(html);
  const baseUrl = new URL(pageUrl);
  const images = [];

  $("img").each((_, element) => {
    const src = $(element).attr("src");

    if (!src) {
      return;
    }

    const imgURL = new URL(src, baseUrl);

    if (imgURL.origin !== baseUrl.origin) {
      return;
    }

    const fileName = getFileName(imgURL.toString());
    const localSrc = path.join(dirname, fileName);

    $(element).attr("src", localSrc);
    images.push({ url: imgURL.toString(), fileName });
  });

  return { html: $.html(), images };
};

const downloadImg = (img, targetDir) => {
  const imgPath = path.join(targetDir, img.fileName);

  return axios
    .get(img.url, { responseType: "arraybuffer" })
    .then((response) => fsp.writeFile(imgPath, response.data));
};

const downloadImages = (images, targetDir) => {
  if (images.length === 0) {
    return Promise.resolve();
  }

  return fsp
    .mkdir(targetDir, { recursive: true })
    .then(() => Promise.all(images.map((img) => downloadImg(img, targetDir))));
};

export const pageLoader = (pageUrl, outputDir = process.cwd()) => {
  const dirname = getDirName(pageUrl);
  const filepath = path.join(outputDir, getFileName(pageUrl));
  const filepathDir = path.join(outputDir, dirname);

  const parseHtml = (response) => {
    const { html, images } = rewriteHtml(response.data, pageUrl, dirname);

    return fsp.writeFile(filepath, html).then(() => images);
  };

  return axios
    .get(pageUrl)
    .then(parseHtml)
    .then((images) => downloadImages(images, filepathDir))
    .then(() => filepath);
};
