
import { createReadStream } from "fs";
import { pipeline } from "stream/promises";
import csv from "csv-parser";

export const parseCSV = async (filePath) => {
  const results = [];

  const parser = csv({
    strict: true,

    mapHeaders: ({ header }) =>
      header.replace(/^\uFEFF/, "").trim(),
  });

  parser.on("data", (row) => {
    results.push(row);
  });

  await pipeline(
    createReadStream(filePath),
    parser
  );

  return results;
};

