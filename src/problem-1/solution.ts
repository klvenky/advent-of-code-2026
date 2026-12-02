import fs from "fs";
import path from "path";

interface IdEntry {
	id: string;
	count: number;
}

const MAX = 3;

interface ShouldReplaceResult {
	action: "add" | "replace" | "skip";
	location: number;
}

export function getIdLocation(maxIds: IdEntry[], newEntry: IdEntry): number {
	const lastIndex = maxIds.length - 1;
	if (lastIndex === -1) {
		console.log(`returning 0`);
		return 0;
	}
	for (let i = lastIndex; i >= 0; i -= 1) {
		const current = maxIds[i];

		let previousItem;
		if (i - 1 >= 0) previousItem = maxIds[i + 1];
		else previousItem = null;

		if (current.count <= newEntry.count) return i;
		else if (current.count > newEntry.count && previousItem && previousItem.count <= newEntry.count) return i - 1;
	}
	return maxIds.length;
}

function replaceIfRequired(maxIds: IdEntry[], currentEntry: IdEntry): IdEntry[] {
	const location = getIdLocation(maxIds, currentEntry);
	console.log(`  --> ${JSON.stringify({ ...currentEntry, location })}`);
	if (maxIds[location]) {
		const prev = maxIds.slice(0, location);
		const next = maxIds.slice(location);
		return [...prev, currentEntry, ...next];
	} else {
		maxIds[location] = currentEntry;
		return maxIds;
	}
}

function traverse() {
	const file = fs.readFileSync(path.resolve(__dirname, "crates.txt"), "utf-8");
	const supplyIds = file.split("\n");
	const idMap = new Map<string, number>();

	let maxIds: IdEntry[] = [];
	for (let index = 0; index < supplyIds.length; index += 1) {
		const id = supplyIds[index];
		if (!id) continue;
		const updatedCount = (idMap.get(id) ?? 0) + 1;
		idMap.set(id, updatedCount);
		if (index < 10) {
			console.log(`--> index: ${index} -> id: "${id}", count: "${updatedCount}"`);
		}
		maxIds = replaceIfRequired(maxIds, { id, count: updatedCount });
		console.log(maxIds);
	}

	return maxIds;
}

const maxIds = traverse();
console.log(maxIds);
