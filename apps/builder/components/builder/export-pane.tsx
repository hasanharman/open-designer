"use client"

import * as React from "react"
import { Download, FileJson, Upload } from "lucide-react"
import { toast } from "sonner"
import { projectSchema } from "@open-designer/catalog"
import { exportProjectJson, exportReactStub } from "@open-designer/codegen"
import { DesignerPane } from "@open-designer/designer"
import { Button } from "@/components/ui/button"
import { useEditorStore } from "@/lib/editor-store"

export function ExportPane() {
  const project = useEditorStore((state) => state.project)
  const replaceProject = useEditorStore((state) => state.replaceProject)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  function download(name: string, contents: string) {
    const blob = new Blob([contents], { type: "text/plain;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = name
    anchor.click()
    URL.revokeObjectURL(url)
  }

  async function importJson(file: File) {
    try {
      const text = await file.text()
      replaceProject(projectSchema.parse(JSON.parse(text)))
      toast.success(`Imported ${file.name}`)
    } catch {
      toast.error(`${file.name} is not a valid project file`)
    }
  }

  return (
    <DesignerPane title="Export">
      <div className="od-stack">
        <Button
          variant="outline"
          onClick={() => download("open-designer-project.json", exportProjectJson(project))}
        >
          <FileJson data-icon="inline-start" />
          Export JSON
        </Button>
        <Button
          variant="outline"
          onClick={() => download("generated-page.tsx", exportReactStub(project))}
        >
          <Download data-icon="inline-start" />
          Export React stub
        </Button>
        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
          <Upload data-icon="inline-start" />
          Import JSON
        </Button>
        <input
          ref={fileInputRef}
          className="hidden"
          type="file"
          accept="application/json"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void importJson(file)
            event.target.value = ""
          }}
        />
      </div>
    </DesignerPane>
  )
}
