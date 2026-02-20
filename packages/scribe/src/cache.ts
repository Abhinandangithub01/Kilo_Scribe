import fs from "fs-extra"
import path from "path"
import crypto from "crypto"

interface CacheEntry {
	hash: string
	timestamp: number
}

export class BuildCache {
	private cachePath: string
	private cache: Record<string, CacheEntry> = {}

	constructor(outputDir: string) {
		this.cachePath = path.join(outputDir, ".kilo-scribe-cache.json")
	}

	async load() {
		if (fs.existsSync(this.cachePath)) {
			try {
				this.cache = await fs.readJson(this.cachePath)
			} catch (e) {
				console.warn("Failed to load cache, starting fresh.")
			}
		}
	}

	async save() {
		await fs.writeJson(this.cachePath, this.cache, { spaces: 2 })
	}

	calculateHash(content: string): string {
		return crypto.createHash("md5").update(content).digest("hex")
	}

	shouldUpdate(filePath: string, content: string): boolean {
		const hash = this.calculateHash(content)
		const entry = this.cache[filePath]

		if (!entry || entry.hash !== hash) {
			this.cache[filePath] = { hash, timestamp: Date.now() }
			return true
		}
		return false
	}
}
