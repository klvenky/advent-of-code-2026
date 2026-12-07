import fs from "fs";
import path from "path";

interface IdEntry {
	id: number;
	frequency: number;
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

		if (current.frequency <= newEntry.frequency) return i;
		else if (current.frequency > newEntry.frequency && previousItem && previousItem.frequency <= newEntry.frequency)
			return i - 1;
	}
	return maxIds.length;
}

function replaceIfRequired(maxIds: IdEntry[], currentEntry: IdEntry): IdEntry[] {
	// for an empty maxIds, just go insert the record
	const location = getIdLocation(maxIds, currentEntry);
	// console.log(`  --> ${JSON.stringify({ ...currentEntry, location })}`);
	if (maxIds[location]) {
		const prev = maxIds.slice(0, location);
		const next = maxIds.slice(location);
		return [...prev, currentEntry, ...next];
	} else {
		maxIds[location] = currentEntry;
		return maxIds;
	}
}

function loadCrates(fileContent: string): string[] {
	const supplyIds = fileContent.split("\n");
	if (!supplyIds[supplyIds.length - 1]) {
		supplyIds.pop();
	}
	return supplyIds;
}

function traverse(supplyIds: string[]) {
	const idFrequencyMap = new Map<number, number>();

	let frequentIds: IdEntry[] = [];
	for (let index = 0; index < supplyIds.length; index += 1) {
		if (!supplyIds[index]) continue;
		const id = parseInt(supplyIds[index], 10);

		const frequency = (idFrequencyMap.get(id) ?? 0) + 1;
		idFrequencyMap.set(id, frequency);

		frequentIds = replaceIfRequired(frequentIds, { id, frequency: frequency });
	}

	const uniqued: IdEntry[] = [];
	frequentIds.forEach((fid) => {
		const { id, frequency } = fid;
		if (idFrequencyMap.get(id) === frequency) uniqued.push(fid);
	});

	const sorted = uniqued.sort((a, b) => b.frequency - a.frequency);
	return sorted;
}

function multiply(frequencyIds: IdEntry[]): number {
	let product = 1;
	for (const fid of frequencyIds) {
		product *= fid.id;
	}
	return product;
}

(() => {
	const file = fs.readFileSync(path.resolve(__dirname, "../inputs/p1", "og.txt"), "utf-8");

	const supplyIds = loadCrates(file);
	const descSortedFrequentIds = traverse(supplyIds);
	const mostFrequent = descSortedFrequentIds.slice(0, 3);
	console.table(mostFrequent);
	console.log(`most frequent product: ${multiply(mostFrequent)}`);

	const leastFrequent = descSortedFrequentIds.slice(descSortedFrequentIds.length - 3);
	console.log(leastFrequent);
	console.log(`least frequent product: ${multiply(leastFrequent)}`);
})();
