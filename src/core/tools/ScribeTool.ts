import * as path from "path"
import { type ClineSayTool } from "@roo-code/types"
import { Task } from "../task/Task"
import { generateDocs, analyzeDebt } from "@roo-code/scribe/generator"
import { BaseTool, ToolCallbacks } from "./BaseTool"

export class ScribeTool extends BaseTool<"scribe"> {
	readonly name = "scribe" as const

	parseLegacy(params: Partial<Record<string, string>>): { action: "generate" | "review"; path?: string } {
		return {
			action: (params.action as "generate" | "review") || "review",
			path: params.path,
		}
	}

	async execute(
		params: { action: "generate" | "review"; path?: string },
		task: Task,
		callbacks: ToolCallbacks,
	): Promise<void> {
		const { action, path: relPath } = params
		const { askApproval, handleError, pushToolResult } = callbacks

		try {
			const absolutePath = relPath ? path.resolve(task.cwd, relPath) : task.cwd

			const msg = JSON.stringify({
				tool: "scribe",
				action,
				path: relPath || "./",
			} satisfies ClineSayTool)

			const didApprove = await askApproval("tool", msg)
			if (!didApprove) return

			if (action === "review") {
				const report = await analyzeDebt(absolutePath)
				const result = `📋 Kilo Scribe Review Report:\n- Files: ${report.fileCount}\n- Health: ${report.healthScore}%\n\n${report.issues
					.map((i: any) => `⚠️ ${i.file}: ${i.message}`)
					.join("\n")}`
				pushToolResult(result)
			} else {
				await generateDocs(absolutePath, path.join(task.cwd, "docs"))
				pushToolResult("✅ Documentation successfully synchronized to /docs")
			}
		} catch (error) {
			await handleError("running scribe", error)
		}
	}
}

export const scribeTool = new ScribeTool()
