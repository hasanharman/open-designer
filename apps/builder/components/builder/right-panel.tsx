"use client"

import * as React from "react"
import { DesignerPanel } from "@open-designer/designer"
import { AIPane } from "@/components/builder/ai-pane"
import { ExportPane } from "@/components/builder/export-pane"
import { Inspector } from "@/components/builder/inspector"

export function RightPanel() {
  return (
    <DesignerPanel side="right">
      <AIPane />
      <Inspector />
      <ExportPane />
    </DesignerPanel>
  )
}
