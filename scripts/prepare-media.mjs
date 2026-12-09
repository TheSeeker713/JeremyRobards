import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";

const media = fileURLToPath(new URL("../public/media/", import.meta.url));
for (const name of ["mycelia", "liminal", "seeker", "swashpaws"]) {
  await sharp(path.join(media, name + ".webp")).resize({ width: 640 }).webp({ quality: 83 }).toFile(path.join(media, name + "-640.webp"));
}
const overlay = Buffer.from('<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg"><rect width="1200" height="630" fill="#141f28" fill-opacity=".63"/><path d="M82 140h84" stroke="#a9cbd1" stroke-width="4"/><text x="82" y="328" fill="#f4f5f5" font-family="Arial,sans-serif" font-weight="bold" font-size="106">Jeremy Robards</text><text x="89" y="408" fill="#d5e1e4" font-family="Arial,sans-serif" font-size="34">Creative technologist · New Mexico</text></svg>');
await sharp(path.join(media, "mycelia.webp")).resize(1200, 630, { fit: "cover" }).composite([{ input: overlay }]).webp({ quality: 85 }).toFile(path.join(media, "social-card.webp"));
