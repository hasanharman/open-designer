"use client"

import * as React from "react"
import type {
  Breakpoint,
  DesignerElement,
  DesignerSpec,
  ElementStyle,
} from "@open-designer/catalog"

export type RendererProps = {
  spec: DesignerSpec
  breakpoint: Breakpoint
  selectedElementId?: string
  editable?: boolean
  onSelect?: (elementId: string) => void
}

const breakpointFallbacks: Record<Breakpoint, Breakpoint[]> = {
  desktop: ["desktop"],
  tablet: ["desktop", "tablet"],
  mobile: ["desktop", "tablet", "mobile"],
}

export function getResolvedStyle(element: DesignerElement, breakpoint: Breakpoint) {
  return breakpointFallbacks[breakpoint].reduce<ElementStyle>(
    (style, key) => ({ ...style, ...element.styles[key] }),
    {},
  )
}

function toCss(style: ElementStyle): React.CSSProperties {
  const css: React.CSSProperties = {
    display: style.display,
    flexDirection: style.direction as React.CSSProperties["flexDirection"],
    alignItems: style.align,
    justifyContent: style.justify,
    gap: style.gap,
    padding: style.padding,
    margin: style.margin,
    width: style.width,
    minHeight: style.minHeight,
    background: style.background,
    color: style.color,
    borderRadius: style.radius,
    border: style.border,
    boxShadow: style.shadow,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    textAlign: style.textAlign as React.CSSProperties["textAlign"],
  }

  if (style.display === "grid") {
    css.gridTemplateColumns = `repeat(${style.columns ?? 2}, minmax(0, 1fr))`
  }

  return css
}

export function Renderer({
  spec,
  breakpoint,
  selectedElementId,
  editable = false,
  onSelect,
}: RendererProps) {
  return (
    <RenderElement
      id={spec.root}
      spec={spec}
      breakpoint={breakpoint}
      selectedElementId={selectedElementId}
      editable={editable}
      onSelect={onSelect}
    />
  )
}

function RenderElement({
  id,
  spec,
  breakpoint,
  selectedElementId,
  editable,
  onSelect,
}: {
  id: string
  spec: DesignerSpec
  breakpoint: Breakpoint
  selectedElementId?: string
  editable: boolean
  onSelect?: (elementId: string) => void
}) {
  const element = spec.elements[id]
  if (!element) return null

  const children = element.children.map((childId) => (
    <RenderElement
      key={childId}
      id={childId}
      spec={spec}
      breakpoint={breakpoint}
      selectedElementId={selectedElementId}
      editable={editable}
      onSelect={onSelect}
    />
  ))
  const style = toCss(getResolvedStyle(element, breakpoint))
  const selected = editable && selectedElementId === element.id

  const shellProps = {
    "data-element-id": element.id,
    "data-element-type": element.type,
    onClick: editable
      ? (event: React.MouseEvent) => {
          event.stopPropagation()
          onSelect?.(element.id)
        }
      : undefined,
    style: {
      ...style,
      position: "relative",
      outline: selected ? "2px solid #7bb5ff" : undefined,
      outlineOffset: selected ? "2px" : undefined,
      cursor: editable ? "default" : undefined,
    } satisfies React.CSSProperties,
  }

  switch (element.type) {
    case "Heading": {
      const level = String(element.props.level ?? "h2")
      const text = String(element.props.text ?? "")
      if (level === "h1") return <h1 {...shellProps}>{text}</h1>
      if (level === "h3") return <h3 {...shellProps}>{text}</h3>
      if (level === "h4") return <h4 {...shellProps}>{text}</h4>
      return <h2 {...shellProps}>{text}</h2>
    }
    case "Text":
      return <p {...shellProps}>{String(element.props.text ?? "")}</p>
    case "Button":
      return (
        <a {...shellProps} href={editable ? undefined : String(element.props.href ?? "#")}>
          {String(element.props.label ?? "Button")}
        </a>
      )
    case "Image":
      return (
        <div {...shellProps}>
          <div
            style={{
              display: "flex",
              minHeight: "inherit",
              height: "100%",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "inherit",
              background:
                "linear-gradient(135deg, rgba(255,255,255,.28), rgba(0,0,0,.08))",
              fontWeight: 700,
            }}
          >
            {String(element.props.alt ?? "Image")}
          </div>
        </div>
      )
    case "Card":
      return (
        <article {...shellProps}>
          {element.props.title ? (
            <strong style={{ fontSize: 16 }}>{String(element.props.title)}</strong>
          ) : null}
          {children}
        </article>
      )
    case "Input":
      return (
        <label {...shellProps} style={{ ...shellProps.style, display: "grid", gap: 8 }}>
          <span>{String(element.props.label ?? "Input")}</span>
          <input
            name={String(element.props.name ?? "input")}
            placeholder={String(element.props.placeholder ?? "")}
            style={{
              height: 38,
              border: "1px solid #d7cbb9",
              borderRadius: 8,
              padding: "0 12px",
              background: "#fff",
              color: "#17130d",
            }}
          />
        </label>
      )
    case "Metric":
      return (
        <div {...shellProps}>
          <div style={{ color: "inherit", opacity: 0.68, fontSize: 13 }}>
            {String(element.props.label ?? "Metric")}
          </div>
          <div style={{ fontSize: 34, fontWeight: 760 }}>{String(element.props.value ?? "")}</div>
          {element.props.change ? (
            <div style={{ color: "#568b25", fontSize: 13 }}>{String(element.props.change)}</div>
          ) : null}
        </div>
      )
    case "Table":
      return (
        <div {...shellProps} style={{ ...shellProps.style, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <caption style={{ textAlign: "left", paddingBottom: 8 }}>
              {String(element.props.caption ?? "")}
            </caption>
            <thead>
              <tr>
                {asStringArray(element.props.columns).map((column) => (
                  <th key={column} style={cellStyle}>
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {asRows(element.props.rows).map((row, index) => (
                <tr key={index}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} style={cellStyle}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case "Dialog":
      return (
        <section {...shellProps}>
          <strong>{String(element.props.title ?? "Dialog")}</strong>
          {children}
        </section>
      )
    default:
      return <div {...shellProps}>{children}</div>
  }
}

const cellStyle: React.CSSProperties = {
  border: "1px solid #e2d8c8",
  padding: 10,
  textAlign: "left",
}

function asStringArray(value: unknown) {
  return Array.isArray(value) ? value.map(String) : []
}

function asRows(value: unknown) {
  return Array.isArray(value)
    ? value.map((row) => (Array.isArray(row) ? row.map(String) : []))
    : []
}
