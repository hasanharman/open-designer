"use client"

import * as React from "react"
import { Copy, Trash2 } from "lucide-react"
import {
  getCatalogComponent,
  type CatalogProp,
  type DesignerElement,
  type ElementStyle,
} from "@open-designer/catalog"
import { DesignerPane } from "@open-designer/designer"
import { getResolvedStyle } from "@open-designer/renderer"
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
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Textarea } from "@/components/ui/textarea"
import { useEditorStore } from "@/lib/editor-store"

// Keys listed here are the subset of ElementStyle exposed in the inspector.
// Fields with options render as selects backed by the schema enums.
type StyleFieldKey = Exclude<keyof ElementStyle, "columns">

const styleFields: Array<{ key: StyleFieldKey; label: string; options?: readonly string[] }> = [
  { key: "display", label: "Display", options: ["flex", "grid", "block", "inline-block", "none"] },
  { key: "flexDirection", label: "Direction", options: ["row", "column", "row-reverse", "column-reverse"] },
  { key: "align", label: "Align", options: ["flex-start", "center", "flex-end", "stretch", "baseline"] },
  {
    key: "justify",
    label: "Justify",
    options: ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"],
  },
  { key: "gap", label: "Gap" },
  { key: "padding", label: "Padding" },
  { key: "width", label: "Width" },
  { key: "minHeight", label: "Min height" },
  { key: "background", label: "Background" },
  { key: "color", label: "Color" },
  { key: "radius", label: "Radius" },
  { key: "fontSize", label: "Font size" },
  { key: "textAlign", label: "Text align", options: ["left", "center", "right"] },
]

export function Inspector() {
  const selected = useEditorStore((state) =>
    state.selectedElementId ? state.project.spec.elements[state.selectedElementId] : undefined,
  )

  if (!selected) {
    return (
      <DesignerPane title="Inspector">
        <div className="od-muted">
          Select a layer to edit its catalog props and responsive style.
        </div>
      </DesignerPane>
    )
  }

  return (
    <>
      <SelectionPane selected={selected} />
      <PropsPane selected={selected} />
      <StylePane selected={selected} />
    </>
  )
}

function SelectionPane({ selected }: { selected: DesignerElement }) {
  const deleteSelected = useEditorStore((state) => state.deleteSelected)
  const duplicateSelected = useEditorStore((state) => state.duplicateSelected)

  return (
    <DesignerPane title="Selection">
      <Card className="mb-3 border-sidebar-border bg-sidebar-accent/65 py-0">
        <CardHeader className="p-3">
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
  )
}

function PropsPane({ selected }: { selected: DesignerElement }) {
  const updateSelectedProps = useEditorStore((state) => state.updateSelectedProps)
  const component = getCatalogComponent(selected.type)
  const propEntries = component ? Object.entries(component.props) : []

  return (
    <DesignerPane title="Props">
      <FieldGroup>
        {propEntries.length ? (
          propEntries.map(([key, prop]) => (
            <PropControl
              key={key}
              propKey={key}
              prop={prop}
              value={selected.props[key]}
              onChange={(value) => updateSelectedProps({ [key]: value })}
            />
          ))
        ) : (
          <div className="od-muted">No public props for this component.</div>
        )}
      </FieldGroup>
    </DesignerPane>
  )
}

function StylePane({ selected }: { selected: DesignerElement }) {
  const breakpoint = useEditorStore((state) => state.breakpoint)
  const updateSelectedStyle = useEditorStore((state) => state.updateSelectedStyle)
  const style = getResolvedStyle(selected, breakpoint)

  return (
    <DesignerPane title={`Style: ${breakpoint}`}>
      <FieldGroup className="gap-3">
        <div className="od-field-grid">
          {styleFields.map(({ key, label, options }) => (
            <Field key={key} className="gap-1.5">
              <FieldLabel className="text-xs text-sidebar-foreground/55">{label}</FieldLabel>
              {options ? (
                <NativeSelect
                  className="w-full"
                  size="sm"
                  value={style[key] ?? ""}
                  onChange={(event) =>
                    updateSelectedStyle({ [key]: event.target.value || undefined } as ElementStyle)
                  }
                >
                  <NativeSelectOption value="">auto</NativeSelectOption>
                  {options.map((option) => (
                    <NativeSelectOption key={option} value={option}>
                      {option}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              ) : (
                <Input
                  value={style[key] ?? ""}
                  onChange={(event) =>
                    updateSelectedStyle({ [key]: event.target.value || undefined } as ElementStyle)
                  }
                />
              )}
            </Field>
          ))}
        </div>
      </FieldGroup>
    </DesignerPane>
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

  if (prop.type === "string" && prop.options) {
    return (
      <Field>
        <FieldLabel>{prop.label}</FieldLabel>
        <NativeSelect
          className="w-full"
          size="sm"
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        >
          {prop.options.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </Field>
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
