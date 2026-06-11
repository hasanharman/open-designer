"use client"

import * as React from "react"
import { Bot } from "lucide-react"
import { toast } from "sonner"
import { specSchema } from "@open-designer/catalog"
import { DesignerPane } from "@open-designer/designer"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useEditorStore } from "@/lib/editor-store"

export function AIPane() {
  const [prompt, setPrompt] = React.useState("Create a pricing section for a SaaS builder")
  const [isPending, startTransition] = React.useTransition()
  const insertGeneratedSpec = useEditorStore((state) => state.insertGeneratedSpec)

  function generate() {
    startTransition(async () => {
      try {
        const response = await fetch("/api/ai/generate-ui", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        })
        const json = await response.json().catch(() => null)
        if (!response.ok) {
          throw new Error(
            (json as { error?: string } | null)?.error ?? `Request failed (${response.status})`,
          )
        }
        insertGeneratedSpec(specSchema.parse(json))
        toast.success("Generated section inserted")
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Generation failed")
      }
    })
  }

  return (
    <DesignerPane title="AI">
      <div id="ai" className="od-stack">
        <Textarea
          value={prompt}
          className="min-h-24 resize-none bg-sidebar-accent/55"
          onChange={(event) => setPrompt(event.target.value)}
        />
        <Button onClick={generate} disabled={isPending || !prompt.trim()}>
          <Bot data-icon="inline-start" />
          {isPending ? "Generating" : "Generate section"}
        </Button>
      </div>
    </DesignerPane>
  )
}
