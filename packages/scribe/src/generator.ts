import path from "path"
import fs from "fs-extra"
import { glob } from "glob"
import chalk from "chalk"
import { openai } from "./llm"
import { BuildCache } from "./cache"

export async function generateDocs(inputDir: string, outputDir: string, useCloud: boolean = false) {
	const configPath = path.join(outputDir, ".vitepress/config.mts")

	if (useCloud) {
		console.log(chalk.cyan("☁️  Offloading analysis to Kilo Cloud Agent..."))
	}
	// Step 0: Initialize Cache
	const cache = new BuildCache(outputDir)
	await cache.load()

	// Step 1: Initialize VitePress if not configured
	if (!fs.existsSync(configPath)) {
		console.log(chalk.blue("No VitePress config found. Creating defaults..."))
		await setupVitePress(outputDir)
	}

	// Step 2: Scan source files
	const sourceFiles = await glob("**/*.{ts,js,py}", {
		cwd: inputDir,
		ignore: ["node_modules/**", "dist/**", "docs/**"],
		nodir: true,
	})

	console.log(chalk.green(`Found ${sourceFiles.length} files to document.`))

	// Step 3: Process each file
	for (const file of sourceFiles) {
		const fullSourcePath = path.join(inputDir, file)
		const docFileName = file.replace(/\.(ts|js|py)$/, ".md")
		const docFilePath = path.join(outputDir, docFileName)

		// Ensure output dir exists
		await fs.ensureDir(path.dirname(docFilePath))

		const fileContent = await fs.readFile(fullSourcePath, "utf-8")

		// Check Cache
		if (!cache.shouldUpdate(file, fileContent)) {
			console.log(chalk.gray(`Skipping (cached): ${file}`))
			continue
		}

		console.log(chalk.yellow(`Processing: ${file}`))

		// Use AI to generate docs
		let docContent = await openai.generateDocumentation(file, fileContent)

		await fs.writeFile(docFilePath, docContent)
	}

	// Save cache state for incremental builds
	await cache.save()

	// Perform final configuration and sidebar generation
	await updateSidebar(sourceFiles, outputDir)
}

export async function analyzeDebt(inputDir: string) {
	const sourceFiles = await glob("**/*.{ts,js,py}", {
		cwd: inputDir,
		ignore: ["node_modules/**", "dist/**", "docs/**"],
		nodir: true,
	})

	let totalScore = 0
	const issues: any[] = []

	for (const file of sourceFiles) {
		const fullSourcePath = path.join(inputDir, file)
		const fileContent = await fs.readFile(fullSourcePath, "utf-8")

		// Simulating Kilo's deep logic analysis
		const functions = (fileContent.match(/function\s+(\w+)/g) || []).length
		const classes = (fileContent.match(/class\s+(\w+)/g) || []).length

		// Rules: If file has many symbols but is small, or no JSDoc?
		if (functions + classes > 10 && fileContent.length < 1000) {
			issues.push({ file, message: "High complexity found with minimal implementation details." })
		}

		const fileScore = Math.max(0, 100 - issues.filter((i) => i.file === file).length * 20)
		totalScore += fileScore
	}

	return {
		fileCount: sourceFiles.length,
		healthScore: Math.round(totalScore / (sourceFiles.length || 1)),
		issues: issues.slice(0, 5), // Show top 5
	}
}

async function setupVitePress(outputDir: string) {
	const vpDir = path.join(outputDir, ".vitepress")
	await fs.ensureDir(vpDir)

	// Create sidebar.mts placeholder
	const sidebarPath = path.join(vpDir, "sidebar.mts")
	if (!fs.existsSync(sidebarPath)) {
		await fs.writeFile(sidebarPath, `export default []`)
	}

	// Create config.mts importing sidebar
	const configPath = path.join(vpDir, "config.mts")
	// Only create if not exists
	if (!fs.existsSync(configPath)) {
		const configContent = `import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'
import sidebar from './sidebar.mts'

export default withMermaid(defineConfig({
  title: "Kilo Scribe Project",
  description: "Auto-generated documentation",
  mermaid: {
    // mermaidConfig
  },
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Codebase', link: '/guide' },
    ],
    sidebar: sidebar
  }
}))`
		await fs.writeFile(configPath, configContent)
	}

	// Create Index
	const indexPath = path.join(outputDir, "index.md")
	if (!fs.existsSync(indexPath)) {
		await fs.writeFile(indexPath, `# Kilo Scribe Documentation\n\nWelcome to your auto-generated docs.\n`)
	}
}

async function updateSidebar(files: string[], outputDir: string) {
	// Generate sidebar structure
	const items = files.map((file) => {
		// remove extension for link and normalize path
		let link = file.replace(/\.(ts|js|py)$/, "").replace(/\\/g, "/")
		if (!link.startsWith("/")) link = "/" + link
		return { text: file.replace(/\\/g, "/"), link: link }
	})

	const sidebarContent = `export default ${JSON.stringify(items, null, 2)}`

	const sidebarPath = path.join(outputDir, ".vitepress/sidebar.mts")
	await fs.writeFile(sidebarPath, sidebarContent)
}
