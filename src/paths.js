import path from "node:path";

const formatName = (address) => address.replace(/[^a-zA-Z0-9]/g, "-");

export const getFileName = (url) => {
  const { hostname, pathname } = new URL(url);
  const routePath = pathname.replace(/\/$/, "");
  const { dir, name, ext } = path.parse(routePath);

  const route = formatName(path.join(hostname, dir, name));
  const extension = ext || ".html";

  return `${route}${extension}`;
};

export const getDirName = (url) => {
  const fileName = getFileName(url);
  return fileName.replace(/\.html$/, "_files");
};
