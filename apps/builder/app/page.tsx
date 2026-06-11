"use client"

import * as React from "react"
import {
  Bot,
  Braces,
  ChevronRight,
  Copy,
  Download,
  Eye,
  FileJson,
  Layers,
  Monitor,
  Moon,
  MousePointer2,
  PanelLeft,
  PanelRight,
  Plus,
  Redo2,
  Smartphone,
  Sun,
  Tablet,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react"
import { useTheme } from "next-themes"
import {
  componentCatalog,
  getCatalogComponent,
  projectSchema,
  type Breakpoint,
  type CatalogProp,
  type DesignerElement,
} from "@open-designer/catalog"
import { exportProjectJson, exportReactStub } from "@open-designer/codegen"
import {
  Designer,
  DesignerCanvas,
  DesignerContent,
  DesignerFrame,
  DesignerHeader,
  DesignerPane,
  DesignerPanel,
  DesignerToolbar,
} from "@open-designer/designer"
import { Renderer, getResolvedStyle } from "@open-designer/renderer"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useEditorStore } from "@/lib/editor-store"
import { cn } from "@/lib/utils"

const frameWidths: Record<Breakpoint, number> = {
  desktop: 1120,
  tablet: 768,
  mobile: 390,
}

const breakpointIcons = {
  desktop: Monitor,
  tablet: Tablet,
  mobile: Smartphone,
}

export default function BuilderPage() {
  const project = useEditorStore((state) => state.project)
  const mode = useEditorStore((state) => state.mode)
  const setMode = useEditorStore((state) => state.setMode)
  const hydrateFromStorage = useEditorStore((state) => state.hydrateFromStorage)
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)
  const past = useEditorStore((state) => state.past)
  const future = useEditorStore((state) => state.future)

  React.useEffect(() => {
    hydrateFromStorage()
  }, [hydrateFromStorage])

  return (
    <Designer>
      <DesignerHeader>
        <div className="od-header-group">
          <div className="od-brand-mark">
            <Braces data-icon="inline-start" />
          </div>
          <div>
            <div className="text-sm font-semibold">{project.name}</div>
            <div className="text-[11px] text-sidebar-foreground/55">Open designer kit</div>
          </div>
        </div>

        <div className="od-button-group">
          <Button variant="ghost" size="icon" onClick={undo} disabled={!past.length} title="Undo">
            <Undo2 data-icon="inline-start" />
          </Button>
          <Button variant="ghost" size="icon" onClick={redo} disabled={!future.length} title="Redo">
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

      <DesignerContent>
        <LeftPanel />
        <Canvas />
        <RightPanel />
      </DesignerContent>

      <DesignerToolbar>
        <Button variant="ghost" size="icon" title="Left panel">
          <PanelLeft data-icon="inline-start" />
        </Button>
        <Button variant="ghost" size="icon" title="Layers">
          <Layers data-icon="inline-start" />
        </Button>
        <Button variant="ghost" size="icon" title="Right panel">
          <PanelRight data-icon="inline-start" />
        </Button>
      </DesignerToolbar>
    </Designer>
  )
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      title={isDark ? "Light theme" : "Dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun data-icon="inline-start" /> : <Moon data-icon="inline-start" />}
    </Button>
  )
}

function BreakpointSwitch() {
  const breakpoint = useEditorStore((state) => state.project.breakpoint)
  const setBreakpoint = useEditorStore((state) => state.setBreakpoint)

  return (
    <div className="od-breakpoint-switch">
      {(["desktop", "tablet", "mobile"] as const).map((item) => {
        const Icon = breakpointIcons[item]

        return (
          <Button
            key={item}
            variant={breakpoint === item ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setBreakpoint(item)}
            title={item}
          >
            <Icon data-icon="inline-start" />
          </Button>
        )
      })}
    </div>
  )
}

function LeftPanel() {
  const project = useEditorStore((state) => state.project)
  const insertComponent = useEditorStore((state) => state.insertComponent)
  const selectElement = useEditorStore((state) => state.selectElement)
  const [collapsedIds, setCollapsedIds] = React.useState<Set<string>>(() => new Set())
  const visibleLayers = React.useMemo(
    () => getVisibleLayers(project.spec.root, project.spec.elements, collapsedIds),
    [project.spec.elements, project.spec.root, collapsedIds],
  )

  function toggleLayer(elementId: string) {
    setCollapsedIds((current) => {
      const next = new Set(current)
      if (next.has(elementId)) {
        next.delete(elementId)
      } else {
        next.add(elementId)
      }
      return next
    })
  }

  return (
    <DesignerPanel side="left">
      <Tabs defaultValue="layers" className="od-panel-tabs">
        <div className="od-panel-tabs-header">
          <TabsList>
            <TabsTrigger value="layers">Layers</TabsTrigger>
            <TabsTrigger value="insert">Insert</TabsTrigger>
            <TabsTrigger value="pages">Pages</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="layers">
          <DesignerPane title="Layer tree" className="h-full border-b-0">
            <ScrollArea className="od-scroll-fill">
              <div className="od-stack">
                {visibleLayers.map(({ element, depth }) => (
                  <LayerRow
                    key={element.id}
                    element={element}
                    depth={depth}
                    selected={project.selectedElementId === element.id}
                    collapsed={collapsedIds.has(element.id)}
                    onSelect={selectElement}
                    onToggle={toggleLayer}
                  />
                ))}
              </div>
            </ScrollArea>
          </DesignerPane>
        </TabsContent>

        <TabsContent value="insert">
          <DesignerPane title="Component catalog" className="h-full border-b-0">
            <ScrollArea className="od-scroll-fill">
              <div className="od-stack">
                {componentCatalog.map((component) => (
                  <button
                    key={component.type}
                    className="od-insert-card"
                    onClick={() => insertComponent(component.type)}
                  >
                    <div className="od-insert-title">
                      <span className="od-insert-label">
                        <Plus data-icon="inline-start" />
                        {component.label}
                      </span>
                      <Badge variant="secondary">{component.category}</Badge>
                    </div>
                    <p className="od-insert-description">{component.description}</p>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </DesignerPane>
        </TabsContent>

        <TabsContent value="pages">
          <DesignerPane title="Routes">
            <div className="od-stack">
              {project.pages.map((page) => (
                <Card key={page.id} className="border-sidebar-border bg-sidebar-accent/55 py-3">
                  <CardHeader className="px-3">
                    <CardTitle className="text-sm">{page.name}</CardTitle>
                    <CardDescription>{page.path}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </DesignerPane>
        </TabsContent>
      </Tabs>
    </DesignerPanel>
  )
}

function LayerRow({
  element,
  depth,
  selected,
  collapsed,
  onSelect,
  onToggle,
}: {
  element: DesignerElement
  depth: number
  selected: boolean
  collapsed: boolean
  onSelect: (elementId: string) => void
  onToggle: (elementId: string) => void
}) {
  const hasChildren = element.children.length > 0

  return (
    <button
      className={cn(
        "od-layer-row",
        selected && "od-layer-row-selected",
      )}
      style={{ paddingLeft: 8 + depth * 14 }}
      onClick={() => onSelect(element.id)}
    >
      <span
        className={cn("od-layer-disclosure", hasChildren && !collapsed && "od-layer-disclosure-open")}
        onClick={(event) => {
          event.stopPropagation()
          if (hasChildren) onToggle(element.id)
        }}
      >
        {hasChildren ? <ChevronRight data-icon="inline-start" /> : null}
      </span>
      <span className="od-layer-name">{element.name}</span>
      <span className="od-layer-type">{element.type}</span>
    </button>
  )
}

function getVisibleLayers(
  rootId: string,
  elements: Record<string, DesignerElement>,
  collapsedIds: Set<string>,
  depth = 0,
): Array<{ element: DesignerElement; depth: number }> {
  const element = elements[rootId]
  if (!element) return []

  if (collapsedIds.has(rootId)) {
    return [{ element, depth }]
  }

  return [
    { element, depth },
    ...element.children.flatMap((childId) =>
      getVisibleLayers(childId, elements, collapsedIds, depth + 1),
    ),
  ]
}

function Canvas() {
  const project = useEditorStore((state) => state.project)
  const mode = useEditorStore((state) => state.mode)
  const selectElement = useEditorStore((state) => state.selectElement)

  return (
    <DesignerCanvas>
      <DesignerFrame width={frameWidths[project.breakpoint]}>
        <Renderer
          spec={project.spec}
          breakpoint={project.breakpoint}
          selectedElementId={project.selectedElementId}
          editable={mode === "design"}
          onSelect={selectElement}
        />
      </DesignerFrame>
    </DesignerCanvas>
  )
}

function RightPanel() {
  const project = useEditorStore((state) => state.project)
  const selected = project.selectedElementId
    ? project.spec.elements[project.selectedElementId]
    : undefined

  return (
    <DesignerPanel side="right">
      <AIPane />
      <Inspector selected={selected} />
      <ExportPane />
    </DesignerPanel>
  )
}

function AIPane() {
  const [prompt, setPrompt] = React.useState("Create a pricing section for a SaaS builder")
  const [isPending, startTransition] = React.useTransition()
  const insertGeneratedSpec = useEditorStore((state) => state.insertGeneratedSpec)

  function generate() {
    startTransition(async () => {
      const response = await fetch("/api/ai/generate-ui", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      })
      const project = projectSchema.parse(await response.json())
      insertGeneratedSpec(project)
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
        <Button onClick={generate} disabled={isPending}>
          <Bot data-icon="inline-start" />
          {isPending ? "Generating" : "Generate section"}
        </Button>
      </div>
    </DesignerPane>
  )
}

function Inspector({ selected }: { selected?: DesignerElement }) {
  const updateSelectedProps = useEditorStore((state) => state.updateSelectedProps)
  const updateSelectedStyle = useEditorStore((state) => state.updateSelectedStyle)
  const deleteSelected = useEditorStore((state) => state.deleteSelected)
  const duplicateSelected = useEditorStore((state) => state.duplicateSelected)
  const breakpoint = useEditorStore((state) => state.project.breakpoint)

  if (!selected) {
    return (
      <DesignerPane title="Inspector">
        <div className="od-muted">
          Select a layer to edit its catalog props and responsive style.
        </div>
      </DesignerPane>
    )
  }

  const component = getCatalogComponent(selected.type)
  const style = getResolvedStyle(selected, breakpoint)

  return (
    <>
      <DesignerPane title="Selection">
        <Card className="od-selection-card">
          <CardHeader className="od-selection-card-header">
            <div className="od-selection-head">
              <div>
                <CardTitle className="text-sm">{selected.name}</CardTitle>
                <CardDescription className="mt-1 truncate">{selected.id}</CardDescription>
              </div>
              <Badge variant="secondary">{selected.type}</Badge>
            </div>
          </CardHeader>
        </Card>
        <div className="od-button-group">
          <Button variant="outline" size="sm" onClick={duplicateSelected}>
            <Copy data-icon="inline-start" />
            Duplicate
          </Button>
          <Button variant="outline" size="sm" onClick={deleteSelected}>
            <Trash2 data-icon="inline-start" />
            Delete
          </Button>
        </div>
      </DesignerPane>

      <DesignerPane title="Props">
        <FieldGroup>
          {component && Object.entries(component.props).length ? (
            Object.entries(component.props).map(([key, prop]) => (
              <PropControl
                key={key}
                propKey={key}
                prop={prop}
                value={selected.props[key]}
                onChange={(value) => updateSelectedProps({ [key]: value })}
              />
            ))
          ) : (
            <div className="od-muted">
              No public props for this component.
            </div>
          )}
        </FieldGroup>
      </DesignerPane>

      <DesignerPane title={`Style: ${breakpoint}`}>
        <FieldGroup className="gap-3">
          <div className="od-field-grid">
            <StyleField label="Display">
              <Input
                value={style.display ?? ""}
                onChange={(event) => updateSelectedStyle({ display: event.target.value })}
              />
            </StyleField>
            <StyleField label="Direction">
              <Input
                value={style.direction ?? ""}
                onChange={(event) => updateSelectedStyle({ direction: event.target.value })}
              />
            </StyleField>
            <StyleField label="Gap">
              <Input
                value={style.gap ?? ""}
                onChange={(event) => updateSelectedStyle({ gap: event.target.value })}
              />
            </StyleField>
            <StyleField label="Padding">
              <Input
                value={style.padding ?? ""}
                onChange={(event) => updateSelectedStyle({ padding: event.target.value })}
              />
            </StyleField>
            <StyleField label="Width">
              <Input
                value={style.width ?? ""}
                onChange={(event) => updateSelectedStyle({ width: event.target.value })}
              />
            </StyleField>
            <StyleField label="Min H">
              <Input
                value={style.minHeight ?? ""}
                onChange={(event) => updateSelectedStyle({ minHeight: event.target.value })}
              />
            </StyleField>
            <StyleField label="Background">
              <Input
                value={style.background ?? ""}
                onChange={(event) => updateSelectedStyle({ background: event.target.value })}
              />
            </StyleField>
            <StyleField label="Color">
              <Input
                value={style.color ?? ""}
                onChange={(event) => updateSelectedStyle({ color: event.target.value })}
              />
            </StyleField>
            <StyleField label="Radius">
              <Input
                value={style.radius ?? ""}
                onChange={(event) => updateSelectedStyle({ radius: event.target.value })}
              />
            </StyleField>
            <StyleField label="Font">
              <Input
                value={style.fontSize ?? ""}
                onChange={(event) => updateSelectedStyle({ fontSize: event.target.value })}
              />
            </StyleField>
          </div>
        </FieldGroup>
      </DesignerPane>
    </>
  )
}

function PropControl({
  propKey,
  prop,
  value,
  onChange,
}: {
  propKey: string
  prop: CatalogProp
  value: unknown
  onChange: (value: unknown) => void
}) {
  if (prop.type === "textarea") {
    return (
      <Field>
        <FieldLabel>{prop.label}</FieldLabel>
        <Textarea value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} />
      </Field>
    )
  }

  if (prop.type === "boolean") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
        />
        {prop.label}
      </label>
    )
  }

  return (
    <Field>
      <FieldLabel>{prop.label}</FieldLabel>
      <Input
        name={propKey}
        type={prop.type === "number" ? "number" : "text"}
        value={value == null ? "" : String(value)}
        onChange={(event) =>
          onChange(prop.type === "number" ? Number(event.target.value) : event.target.value)
        }
      />
    </Field>
  )
}

function StyleField({
  label,
  children,
}: React.PropsWithChildren<{ label: string }>) {
  return (
    <Field className="gap-1.5">
      <FieldLabel className="text-xs text-sidebar-foreground/55">{label}</FieldLabel>
      {children}
    </Field>
  )
}

function ExportPane() {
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
    const text = await file.text()
    replaceProject(projectSchema.parse(JSON.parse(text)))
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
          className="od-file-input"
          type="file"
          accept="application/json"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) void importJson(file)
          }}
        />
      </div>
    </DesignerPane>
  )
}
