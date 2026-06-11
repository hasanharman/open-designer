"use client"

import * as React from "react"
import { PanelLeft, PanelRight } from "lucide-react"
import { Designer, DesignerContent, DesignerToolbar } from "@open-designer/designer"
import { Button } from "@/components/ui/button"
import { BuilderHeader } from "@/components/builder/header"
import { Canvas } from "@/components/builder/canvas"
import { LeftPanel } from "@/components/builder/left-panel"
import { RightPanel } from "@/components/builder/right-panel"
import { useEditorShortcuts } from "@/hooks/use-editor-shortcuts"
import { useEditorStore } from "@/lib/editor-store"

export default function BuilderPage() {
  const hydrateFromStorage = useEditorStore((state) => state.hydrateFromStorage)
  const leftPanelOpen = useEditorStore((state) => state.leftPanelOpen)
  const rightPanelOpen = useEditorStore((state) => state.rightPanelOpen)
  const toggleLeftPanel = useEditorStore((state) => state.toggleLeftPanel)
  const toggleRightPanel = useEditorStore((state) => state.toggleRightPanel)

  useEditorShortcuts()

  React.useEffect(() => {
    hydrateFromStorage()
  }, [hydrateFromStorage])

  return (
    <Designer>
      <BuilderHeader />

      <DesignerContent>
        {leftPanelOpen && <LeftPanel />}
        <Canvas />
        {rightPanelOpen && <RightPanel />}
      </DesignerContent>

      <DesignerToolbar>
        <Button
          variant={leftPanelOpen ? "secondary" : "ghost"}
          size="icon"
          aria-label="Toggle left panel"
          aria-pressed={leftPanelOpen}
          onClick={toggleLeftPanel}
        >
          <PanelLeft data-icon="inline-start" />
        </Button>
        <Button
          variant={rightPanelOpen ? "secondary" : "ghost"}
          size="icon"
          aria-label="Toggle right panel"
          aria-pressed={rightPanelOpen}
          onClick={toggleRightPanel}
        >
          <PanelRight data-icon="inline-start" />
        </Button>
      </DesignerToolbar>
    </Designer>
  )
}
