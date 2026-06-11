"use client"

import * as React from "react"
import {
  Braces,
  Eye,
  Monitor,
  Moon,
  MousePointer2,
  Redo2,
  Smartphone,
  Sun,
  Tablet,
  Undo2,
} from "lucide-react"
import { useTheme } from "next-themes"
import type { Breakpoint } from "@open-designer/catalog"
import { DesignerHeader } from "@open-designer/designer"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useEditorStore } from "@/lib/editor-store"

const breakpoints = [
  { value: "desktop", label: "Desktop", icon: Monitor },
  { value: "tablet", label: "Tablet", icon: Tablet },
  { value: "mobile", label: "Mobile", icon: Smartphone },
] as const

export function BuilderHeader() {
  const projectName = useEditorStore((state) => state.project.name)
  const mode = useEditorStore((state) => state.mode)
  const setMode = useEditorStore((state) => state.setMode)
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)
  const canUndo = useEditorStore((state) => state.past.length > 0)
  const canRedo = useEditorStore((state) => state.future.length > 0)

  return (
    <DesignerHeader>
      <div className="od-header-group">
        <div className="od-brand-mark">
          <Braces data-icon="inline-start" />
        </div>
        <div>
          <div className="text-sm font-semibold">{projectName}</div>
          <div className="text-[11px] text-sidebar-foreground/55">Open designer kit</div>
        </div>
      </div>

      <div className="od-button-group">
        <Button
          variant="ghost"
          size="icon"
          onClick={undo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo (⌘Z)"
        >
          <Undo2 data-icon="inline-start" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={redo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo (⇧⌘Z)"
        >
          <Redo2 data-icon="inline-start" />
        </Button>
        <BreakpointSwitch />
      </div>

      <div className="od-button-group">
        <ThemeToggle />
        <Button
          variant={mode === "design" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setMode("design")}
        >
          <MousePointer2 data-icon="inline-start" />
          Design
        </Button>
        <Button
          variant={mode === "preview" ? "secondary" : "ghost"}
          size="sm"
          onClick={() => setMode("preview")}
        >
          <Eye data-icon="inline-start" />
          Preview
        </Button>
      </div>
    </DesignerHeader>
  )
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun data-icon="inline-start" /> : <Moon data-icon="inline-start" />}
    </Button>
  )
}

function BreakpointSwitch() {
  const breakpoint = useEditorStore((state) => state.breakpoint)
  const setBreakpoint = useEditorStore((state) => state.setBreakpoint)

  return (
    <ToggleGroup
      type="single"
      size="sm"
      className="ml-2 rounded-lg border border-sidebar-border bg-sidebar-accent/55 p-0.5"
      value={breakpoint}
      onValueChange={(value) => {
        if (value) setBreakpoint(value as Breakpoint)
      }}
      aria-label="Canvas breakpoint"
    >
      {breakpoints.map(({ value, label, icon: Icon }) => (
        <ToggleGroupItem key={value} value={value} aria-label={label} title={label}>
          <Icon data-icon="inline-start" />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
