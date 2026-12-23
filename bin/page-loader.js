#!/usr/bin/env node

import { parseArgs } from "node:util";
import { pageLoader } from "../src/index.js";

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
  console.log(`page-loader --help
Usage: page-loader [options] <url>

Page loader utility

Options:
  -V, --version      output the version number
  -o, --output <dir>   output directory (default: "/home/user/current-dir")
  -h, --help         display help for command`);
  process.exit(0);
}

const [dir] = positionals;
const outputDir = values.output || process.cwd();
pageLoader(dir, outputDir).then((filepath) => console.log(filepath));
