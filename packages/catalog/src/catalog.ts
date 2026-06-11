import { defineCatalog } from "@json-render/core"
import { schema as reactSchema } from "@json-render/react/schema"
import { z } from "zod"
import type { CatalogAction, CatalogComponent } from "./model"

export const componentCatalog = [
  {
    type: "Section",
    label: "Section",
    description: "Full-width page band for major content areas.",
    category: "layout",
    icon: "PanelTop",
    acceptsChildren: true,
    defaultProps: {},
    defaultStyles: {
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      padding: "72px 56px",
      minHeight: "420px",
      background: "#fffaf0",
      color: "#17130d",
    },
    props: {},
  },
  {
    type: "Stack",
    label: "Stack",
    description: "Flexible row or column layout.",
    category: "layout",
    icon: "Rows3",
    acceptsChildren: true,
    defaultProps: {},
    defaultStyles: {
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      padding: "0",
      align: "stretch",
      justify: "flex-start",
    },
    props: {},
  },
  {
    type: "Grid",
    label: "Grid",
    description: "Responsive grid for cards and repeated content.",
    category: "layout",
    icon: "LayoutGrid",
    acceptsChildren: true,
    defaultProps: {},
    defaultStyles: {
      display: "grid",
      columns: 3,
      gap: "16px",
    },
    props: {},
  },
  {
    type: "Heading",
    label: "Heading",
    description: "Page and section heading text.",
    category: "content",
    icon: "Heading1",
    acceptsChildren: false,
    defaultProps: { text: "Build visually. Ship as JSON.", level: "h1" },
    defaultStyles: {
      fontSize: "56px",
      fontWeight: "760",
      color: "#17130d",
      textAlign: "left",
    },
    props: {
      text: { type: "textarea", label: "Text", defaultValue: "Build visually. Ship as JSON." },
      level: { type: "string", label: "Level", defaultValue: "h1", options: ["h1", "h2", "h3", "h4"] },
    },
  },
  {
    type: "Text",
    label: "Text",
    description: "Body copy and descriptive text.",
    category: "content",
    icon: "Pilcrow",
    acceptsChildren: false,
    defaultProps: {
      text: "A catalog-first builder where visual edits and AI output change the same typed spec.",
    },
    defaultStyles: {
      fontSize: "18px",
      color: "#4d4437",
    },
    props: {
      text: {
        type: "textarea",
        label: "Text",
        defaultValue: "A catalog-first builder where visual edits and AI output change the same typed spec.",
      },
    },
  },
  {
    type: "Button",
    label: "Button",
    description: "Primary or secondary call to action.",
    category: "content",
    icon: "MousePointerClick",
    acceptsChildren: false,
    defaultProps: { label: "Start building", href: "#" },
    defaultStyles: {
      width: "fit-content",
      padding: "12px 18px",
      radius: "8px",
      background: "#17130d",
      color: "#fffaf0",
    },
    props: {
      label: { type: "string", label: "Label", defaultValue: "Start building" },
      href: { type: "string", label: "Href", defaultValue: "#" },
    },
  },
  {
    type: "Image",
    label: "Image",
    description: "Image placeholder with aspect and alt text.",
    category: "content",
    icon: "Image",
    acceptsChildren: false,
    defaultProps: { alt: "Generated website preview" },
    defaultStyles: {
      minHeight: "260px",
      radius: "14px",
      background: "#e8dfcf",
      color: "#6a5f50",
    },
    props: {
      alt: { type: "string", label: "Alt text", defaultValue: "Generated website preview" },
      src: { type: "string", label: "Image URL" },
    },
  },
  {
    type: "Card",
    label: "Card",
    description: "Contained content block.",
    category: "content",
    icon: "Square",
    acceptsChildren: true,
    defaultProps: { title: "Composable primitives" },
    defaultStyles: {
      display: "flex",
      flexDirection: "column",
      gap: "10px",
      padding: "20px",
      radius: "12px",
      background: "#ffffff",
      border: "1px solid #e2d8c8",
      color: "#17130d",
    },
    props: {
      title: { type: "string", label: "Title", defaultValue: "Composable primitives" },
    },
  },
  {
    type: "Input",
    label: "Input",
    description: "Text input field.",
    category: "input",
    icon: "TextCursorInput",
    acceptsChildren: false,
    defaultProps: { label: "Email", placeholder: "you@example.com", name: "email" },
    defaultStyles: {},
    props: {
      label: { type: "string", label: "Label", defaultValue: "Email" },
      placeholder: { type: "string", label: "Placeholder", defaultValue: "you@example.com" },
      name: { type: "string", label: "Name", defaultValue: "email" },
    },
  },
  {
    type: "Metric",
    label: "Metric",
    description: "Dashboard stat block.",
    category: "data",
    icon: "ChartNoAxesColumn",
    acceptsChildren: false,
    defaultProps: { label: "Conversion", value: "18.4%", change: "+4.2%" },
    defaultStyles: {
      padding: "18px",
      radius: "12px",
      background: "#f1eadf",
      color: "#17130d",
    },
    props: {
      label: { type: "string", label: "Label", defaultValue: "Conversion" },
      value: { type: "string", label: "Value", defaultValue: "18.4%" },
      change: { type: "string", label: "Change", defaultValue: "+4.2%" },
    },
  },
  {
    type: "Table",
    label: "Table",
    description: "Simple tabular data.",
    category: "data",
    icon: "Table",
    acceptsChildren: false,
    defaultProps: {
      columns: ["Plan", "Users"],
      rows: [
        ["Starter", "1k"],
        ["Business", "8k"],
      ],
    },
    defaultStyles: {},
    props: {
      caption: { type: "string", label: "Caption" },
    },
  },
  {
    type: "Dialog",
    label: "Dialog",
    description: "Modal content placeholder.",
    category: "overlay",
    icon: "PanelTopOpen",
    acceptsChildren: true,
    defaultProps: { title: "Dialog" },
    defaultStyles: {
      padding: "18px",
      radius: "12px",
      background: "#ffffff",
      border: "1px solid #e2d8c8",
    },
    props: {
      title: { type: "string", label: "Title", defaultValue: "Dialog" },
    },
  },
] satisfies CatalogComponent[]

export const actionCatalog = [
  {
    type: "navigate",
    label: "Navigate",
    params: {
      href: { type: "string", label: "Href", defaultValue: "/" },
    },
  },
  {
    type: "setState",
    label: "Set state",
    params: {
      path: { type: "string", label: "Path", defaultValue: "modal.open" },
      value: { type: "string", label: "Value", defaultValue: "true" },
    },
  },
] satisfies CatalogAction[]

export const jsonRenderCatalog = defineCatalog(reactSchema, {
  components: Object.fromEntries(
    componentCatalog.map((component) => [
      component.type,
      {
        props: z.record(z.string(), z.unknown()),
        slots: component.acceptsChildren ? ["default"] : [],
        description: component.description,
        example: component.defaultProps,
      },
    ]),
  ),
  actions: Object.fromEntries(
    actionCatalog.map((action) => [
      action.type,
      {
        params: z.record(z.string(), z.unknown()),
        description: action.label,
      },
    ]),
  ),
})

export function getCatalogComponent(type: string) {
  return componentCatalog.find((component) => component.type === type)
}
