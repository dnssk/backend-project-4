#!/usr/bin/env node

import path from "node:path";
import { parseArgs } from "node:util";
import Listr from "listr";
import { pageLoader } from "../src/index.js";
import { downloadAsset } from "../src/download.js";

const options = {
  help: {
    type: "boolean",
    short: "h",
  },
  version: {
    type: "boolean",
    short: "V",
  },
  output: {
    type: "string",
    short: "o",
  },
};

const { values, positionals } = parseArgs({ options, allowPositionals: true });

if (values.version) {
  console.log("1.0.0");
  process.exit(0);
}

if (values.help) {
  console.log(`Usage: page-loader [options] <url>

Page loader utility

Options:
  -V, --version      output the version number
  -o, --output <dir>   output directory (default: "${process.cwd()}")
  -h, --help         display help for command`);
  process.exit(0);
}

const [url] = positionals;
const outputDir = values.output || process.cwd();

pageLoader(url, outputDir)
  .then(({ filepath, assets, filepathDir }) => {
    const tasks = new Listr(
      assets.map((asset) => {
        return {
          title: asset.url,
          task: () => downloadAsset(asset, filepathDir),
        };
      }),
      { concurrent: true },
    );
    return tasks.run().then(() => filepath);
  })
  .then((filepath) => {
    const fileName = path.basename(filepath);
    console.log(`Page was downloaded as '${fileName}'`);
  })
  .catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
