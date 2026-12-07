import fs from "fs";
import path from "node:path";

export function readInputFile(filePath: string) {
	const file = fs.readFileSync(path.resolve(__dirname, `../inputs/${filePath}`), "utf-8");

	return file;
}
