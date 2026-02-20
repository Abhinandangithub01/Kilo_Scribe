#!/usr/bin/env node

import { Command } from "commander"
import chalk from "chalk"
import path from "path"
import { generateDocs } from "./generator"

const program = new Command()

program.name("kilo-scribe").description("AI-powered documentation engine for modern codebases.").version("1.0.0")

program
	.command("generate")
	.description("Synchronize codebase logic with a documentation site")
	.option("-d, --dir <directory>", "Source directory to analyze", process.cwd())
	.option("-o, --out <output>", "Destination directory for documentation", "./docs")
	.option("--cloud", "Offload analysis to Kilo Cloud Agent", false)
	.action(async (options) => {
		console.log(chalk.bold.cyan("\n🚀 Kilo Scribe | Logic Synchronization Started"))
		try {
			await generateDocs(options.dir, options.out, options.cloud)
			console.log(chalk.bold.green("\n✅ Documentation synchronized successfully!"))
			console.log(chalk.white(`   View your docs with: `) + chalk.bold.yellow("npm run docs:dev\n"))
		} catch (error: any) {
			console.error(chalk.red("\n❌ Error:"), error.message)
		}
	})

program
	.command("sync")
	.description("The Ultimate Developer Workflow: Analyze Health + Update Docs")
	.option("-d, --dir <directory>", "Source directory", process.cwd())
	.option("-o, --out <output>", "Docs destination", "./docs")
	.action(async (options) => {
		console.log(chalk.bold.white("\n🌟 Kilo Scribe | Full Maintenance Suite Started"))

		try {
			// 1. Review
			const { analyzeDebt } = require("./generator")
			const report = await analyzeDebt(options.dir)

			console.log(chalk.magenta("\n🔍 Step 1: Health Analysis"))
			console.log(chalk.gray(`   Health Score: ${report.healthScore}%`))

			if (report.issues.length > 0) {
				console.log(
					chalk.yellow(`   ⚠️  Found ${report.issues.length} debt items. Fixing during generation...`),
				)
			} else {
				console.log(chalk.green("   ✨ Perfect logic synchronization!"))
			}

			// 2. Generate
			console.log(chalk.cyan("\n🚀 Step 2: Documentation Generation"))
			await generateDocs(options.dir, options.out, false)

			console.log(chalk.bold.green("\n✅ Workspace is now perfectly documented and synchronized."))
			console.log(chalk.white(`   View: `) + chalk.bold.yellow("npm run docs:dev\n"))
		} catch (error: any) {
			console.error(chalk.red("\n❌ Error during sync:"), error.message)
		}
	})

program
	.command("review")
	.description("Analyze codebase for Documentation Debt (Perfect for Code Reviews)")
	.option("-d, --dir <directory>", "Source directory to analyze", process.cwd())
	.action(async (options) => {
		console.log(chalk.bold.magenta("\n🔍 Kilo Scribe | Documentation Debt Analysis"))
		try {
			// We'll add a specific method for this in generator
			const { analyzeDebt } = require("./generator")
			const report = await analyzeDebt(options.dir)

			console.log(chalk.bold.white("\n📋 Debt Report Summary:"))
			console.log(chalk.gray("-----------------------"))
			console.log(`Files Analyzed: ${report.fileCount}`)
			console.log(`Global Health Score: ${report.healthScore}%`)

			if (report.issues.length > 0) {
				console.log(chalk.yellow("\n⚠️  Critical Issues Found:"))
				report.issues.forEach((issue: any) => {
					console.log(chalk.red(`  • [${issue.file}]`) + ` - ${issue.message}`)
				})
			} else {
				console.log(chalk.green("\n✨ Your documentation is perfectly synchronized!"))
			}
			console.log("\n")
		} catch (error: any) {
			console.error(chalk.red("\n❌ Error during review:"), error.message)
		}
	})

program.parse(process.argv)
