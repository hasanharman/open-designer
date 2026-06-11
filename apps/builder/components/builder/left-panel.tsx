"use client"

import * as React from "react"
import {
  ChartNoAxesColumn,
  ChevronRight,
  Heading1,
  Image as ImageIcon,
  LayoutGrid,
  MousePointerClick,
  PanelTop,
  PanelTopOpen,
  Pilcrow,
  Plus,
  Rows3,
  Square,
  Table,
  TextCursorInput,
  type LucideIcon,
} from "lucide-react"
import {
  componentCatalog,
  flattenTree,
  type DesignerElement,
} from "@open-designer/catalog"
import { DesignerPane, DesignerPanel } from "@open-designer/designer"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useEditorStore } from "@/lib/editor-store"
import { cn } from "@/lib/utils"

const catalogIcons: Record<string, LucideIcon> = {
  PanelTop,
  Rows3,
  LayoutGrid,
  Heading1,
  Pilcrow,
  MousePointerClick,
  Image: ImageIcon,
  Square,
  TextCursorInput,
  ChartNoAxesColumn,
  Table,
  PanelTopOpen,
}

export function LeftPanel() {
  return (
    <DesignerPanel side="left">
      <Tabs defaultValue="layers" className="od-panel-tabs">
        <div className="od-panel-tabs-header">
          <TabsList className="w-full">
            <TabsTrigger value="layers">Layers</TabsTrigger>
            <TabsTrigger value="insert">Insert</TabsTrigger>
            <TabsTrigger value="pages">Pages</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="layers">
          <DesignerPane title="Layer tree" className="flex h-full min-h-0 flex-col border-b-0">
            <LayerTree />
          </DesignerPane>
        </TabsContent>

        <TabsContent value="insert">
          <DesignerPane
            title="Component catalog"
            className="flex h-full min-h-0 flex-col border-b-0"
          >
            <InsertList />
          </DesignerPane>
        </TabsContent>

        <TabsContent value="pages">
          <PagesList />
        </TabsContent>
      </Tabs>
    </DesignerPanel>
  )
}

function LayerTree() {
  const spec = useEditorStore((state) => state.project.spec)
  const selectedElementId = useEditorStore((state) => state.selectedElementId)
  const selectElement = useEditorStore((state) => state.selectElement)
  const [collapsedIds, setCollapsedIds] = React.useState<ReadonlySet<string>>(() => new Set())
  const visibleLayers = React.useMemo(
    () => flattenTree(spec, spec.root, 0, collapsedIds),
    [spec, collapsedIds],
  )

  const toggleLayer = React.useCallback((elementId: string) => {
    setCollapsedIds((current) => {
      const next = new Set(current)
      if (next.has(elementId)) {
        next.delete(elementId)
      } else {
        next.add(elementId)
      }
      return next
    })
  }, [])

  return (
    <ScrollArea className="od-scroll-fill">
      <div className="od-stack">
        {visibleLayers.map(({ element, depth }) => (
          <LayerRow
            key={element.id}
            element={element}
            depth={depth}
            selected={selectedElementId === element.id}
            collapsed={collapsedIds.has(element.id)}
            onSelect={selectElement}
            onToggle={toggleLayer}
          />
        ))}
      </div>
    </ScrollArea>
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
    <div
      className={cn("od-layer-row", selected && "od-layer-row-selected")}
      style={{ paddingLeft: 8 + depth * 14 }}
    >
      <button
        type="button"
        className={cn("od-layer-disclosure", hasChildren && !collapsed && "od-layer-disclosure-open")}
        aria-label={collapsed ? `Expand ${element.name}` : `Collapse ${element.name}`}
        disabled={!hasChildren}
        tabIndex={hasChildren ? 0 : -1}
        onClick={() => onToggle(element.id)}
      >
        {hasChildren ? <ChevronRight data-icon="inline-start" /> : null}
      </button>
      <button type="button" className="od-layer-select" onClick={() => onSelect(element.id)}>
        <span className="od-layer-name">{element.name}</span>
        <span className="od-layer-type">{element.type}</span>
      </button>
    </div>
  )
}

function InsertList() {
  const insertComponent = useEditorStore((state) => state.insertComponent)

  return (
    <ScrollArea className="od-scroll-fill">
      <div className="od-stack">
        {componentCatalog.map((component) => {
          const Icon = catalogIcons[component.icon] ?? Plus

          return (
            <button
              key={component.type}
              type="button"
              className="od-insert-card"
              onClick={() => insertComponent(component.type)}
            >
              <div className="od-insert-title">
                <span className="od-insert-label">
                  <Icon data-icon="inline-start" />
                  {component.label}
                </span>
                <Badge variant="secondary">{component.category}</Badge>
              </div>
              <p className="od-insert-description">{component.description}</p>
            </button>
          )
        })}
      </div>
    </ScrollArea>
  )
}

function PagesList() {
  const pages = useEditorStore((state) => state.project.pages)

  return (
    <DesignerPane title="Routes">
      <div className="od-stack">
        {pages.map((page) => (
          <Card key={page.id} className="border-sidebar-border bg-sidebar-accent/55 py-3">
            <CardHeader className="px-3">
              <CardTitle className="text-sm">{page.name}</CardTitle>
              <CardDescription>{page.path}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </DesignerPane>
  )
}
