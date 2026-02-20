import type OpenAI from "openai"

const scribe: OpenAI.Chat.ChatCompletionTool = {
	type: "function",
	function: {
		name: "scribe",
		description:
			"Analyze documentation debt or generate a documentation site for a codebase. Use this to audit project health or sync architectural changes.",
		parameters: {
			type: "object",
			properties: {
				action: {
					type: "string",
					enum: ["generate", "review"],
					description:
						"The action to perform: 'review' for a health audit, 'generate' to build the docs site.",
				},
				path: {
					type: "string",
					description: "The path to the source code to analyze (defaults to current directory if omitted).",
				},
			},
			required: ["action"],
		},
	},
}

export default scribe
