import { z } from "zod"

export const breakpointSchema = z.enum(["desktop", "tablet", "mobile"])
export type Breakpoint = z.infer<typeof breakpointSchema>

export const responsiveValueSchema = z.partialRecord(breakpointSchema, z.unknown())
export type ResponsiveValue<T = unknown> = Partial<Record<Breakpoint, T>>

export const elementStyleSchema = z.object({
  display: z.enum(["flex", "grid", "block", "inline-block", "none"]).optional(),
  flexDirection: z.enum(["row", "column", "row-reverse", "column-reverse"]).optional(),
  align: z.enum(["flex-start", "center", "flex-end", "stretch", "baseline"]).optional(),
  justify: z
    .enum(["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"])
    .optional(),
  gap: z.string().optional(),
  padding: z.string().optional(),
  margin: z.string().optional(),
  width: z.string().optional(),
  minHeight: z.string().optional(),
  columns: z.number().optional(),
  background: z.string().optional(),
  color: z.string().optional(),
  radius: z.string().optional(),
  border: z.string().optional(),
  shadow: z.string().optional(),
  fontSize: z.string().optional(),
  fontWeight: z.string().optional(),
  textAlign: z.enum(["left", "center", "right"]).optional(),
})
export type ElementStyle = z.infer<typeof elementStyleSchema>

export const interactionSchema = z.object({
  type: z.enum(["link", "toggleVisibility"]),
  target: z.string(),
})
export type Interaction = z.infer<typeof interactionSchema>

export const elementSchema = z.object({
  id: z.string(),
  type: z.string(),
  name: z.string(),
  props: z.record(z.string(), z.unknown()).default({}),
  styles: z.partialRecord(breakpointSchema, elementStyleSchema).default({}),
  children: z.array(z.string()).default([]),
  parentId: z.string().optional(),
  locked: z.boolean().default(false),
  interactions: z.array(interactionSchema).default([]),
})
export type DesignerElement = z.infer<typeof elementSchema>

export const specSchema = z.object({
  root: z.string(),
  elements: z.record(z.string(), elementSchema),
})
export type DesignerSpec = z.infer<typeof specSchema>

export const pageSchema = z.object({
  id: z.string(),
  name: z.string(),
  path: z.string(),
  rootId: z.string(),
})
export type DesignerPage = z.infer<typeof pageSchema>

export const themeSchema = z.object({
  name: z.string(),
  tokens: z.record(z.string(), z.string()),
})
export type DesignerTheme = z.infer<typeof themeSchema>

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  activePageId: z.string(),
  pages: z.array(pageSchema),
  spec: specSchema,
  theme: themeSchema,
  assets: z.array(z.object({ id: z.string(), name: z.string(), url: z.string() })).default([]),
  dataSources: z.record(z.string(), z.unknown()).default({}),
})
export type DesignerProject = z.infer<typeof projectSchema>

export type CatalogProp =
  | { type: "string"; label: string; defaultValue?: string; options?: string[] }
  | { type: "number"; label: string; defaultValue?: number }
  | { type: "boolean"; label: string; defaultValue?: boolean }
  | { type: "textarea"; label: string; defaultValue?: string }

export type CatalogComponent = {
  type: string
  label: string
  description: string
  category: "layout" | "content" | "input" | "data" | "overlay"
  icon: string
  acceptsChildren: boolean
  defaultProps: Record<string, unknown>
  defaultStyles: ElementStyle
  props: Record<string, CatalogProp>
}

export type CatalogAction = {
  type: string
  label: string
  params: Record<string, CatalogProp>
}
