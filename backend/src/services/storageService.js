const fs = require("fs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const outputDir = path.join(__dirname, "..", "..", "storage", "output");
const tempDir = path.join(__dirname, "..", "..", "storage", "temp");

for (const dir of [outputDir, tempDir]) {
  fs.mkdirSync(dir, { recursive: true });
}

async function saveOutputBuffer(buffer, extension = ".png") {
  const filename = `${uuidv4()}${extension}`;
  const filePath = path.join(outputDir, filename);
  await fs.promises.writeFile(filePath, buffer);
  return { filename, resultUrl: `/output/${filename}` };
}

async function saveModelPlaceholder() {
  const fileName = `${uuidv4()}.glb`;
  const filePath = path.join(outputDir, fileName);
  const placeholder = Buffer.from("GLB_PLACEHOLDER_MODEL");
  await fs.promises.writeFile(filePath, placeholder);
  return { resultUrl: `/output/${fileName}` };
}

module.exports = {
  outputDir,
  tempDir,
  saveOutputBuffer,
  saveModelPlaceholder
};
