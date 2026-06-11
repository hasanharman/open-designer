"use client"

import * as React from "react"
import type { Breakpoint } from "@open-designer/catalog"
import { DesignerCanvas, DesignerFrame } from "@open-designer/designer"
import { Renderer } from "@open-designer/renderer"
import { useEditorStore } from "@/lib/editor-store"

const frameWidths: Record<Breakpoint, number> = {
  desktop: 1120,
  tablet: 768,
  mobile: 390,
}

export function Canvas() {
  const spec = useEditorStore((state) => state.project.spec)
  const breakpoint = useEditorStore((state) => state.breakpoint)
  const selectedElementId = useEditorStore((state) => state.selectedElementId)
  const mode = useEditorStore((state) => state.mode)
  const selectElement = useEditorStore((state) => state.selectElement)

  return (
    <DesignerCanvas>
      <DesignerFrame width={frameWidths[breakpoint]}>
        <Renderer
          spec={spec}
          breakpoint={breakpoint}
          selectedElementId={selectedElementId}
          editable={mode === "design"}
          onSelect={selectElement}
        />
      </DesignerFrame>
    </DesignerCanvas>
  )
}
