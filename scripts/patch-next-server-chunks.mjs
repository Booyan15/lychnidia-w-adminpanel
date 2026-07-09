import fs from "node:fs/promises";
import path from "node:path";

const serverDir = path.join(process.cwd(), ".next", "server");
const chunksDir = path.join(serverDir, "chunks");

async function main() {
  const entries = await fs.readdir(chunksDir).catch(() => []);
  const chunkFiles = entries.filter((entry) => entry.endsWith(".js"));

  await Promise.all(
    chunkFiles.map((file) => fs.copyFile(path.join(chunksDir, file), path.join(serverDir, file))),
  );

  if (chunkFiles.length) {
    console.log(`Mirrored ${chunkFiles.length} server chunks for next start.`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
