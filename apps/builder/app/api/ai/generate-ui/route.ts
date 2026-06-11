import { generateText } from "ai"
import { NextResponse } from "next/server"
import { z } from "zod"
import { projectSchema, starterProject } from "@open-designer/catalog"

const requestSchema = z.object({
  prompt: z.string().min(1),
})

export async function POST(request: Request) {
  const { prompt } = requestSchema.parse(await request.json())

  if (!process.env.AI_GATEWAY_API_KEY) {
    return NextResponse.json(createFallbackProject(prompt))
  }

  const result = await generateText({
    model: process.env.AI_GATEWAY_MODEL ?? "openai/gpt-5.2",
    system:
      "Return only JSON matching the provided project schema. Use only Section, Stack, Grid, Heading, Text, Button, Image, Card, Input, Metric, Table, Dialog element types. Do not include markdown.",
    prompt: `Create one editable website section for this request: ${prompt}

Return a complete project JSON object with root page-root and elements keyed by id. Include parentId on child elements.`,
  })

  const json = JSON.parse(result.text)
  const parsed = projectSchema.safeParse(json)

  if (!parsed.success) {
    return NextResponse.json(createFallbackProject(prompt))
  }

  return NextResponse.json(parsed.data)
}

function createFallbackProject(prompt: string) {
  const project = structuredClone(starterProject)
  project.id = "ai-generated-section"
  project.name = "Generated Section"
  project.activePageId = "page-generated"
  project.pages = [{ id: "page-generated", name: "Generated", path: "/generated", rootId: "ai-root" }]
  project.selectedElementId = "ai-section"
  project.spec = {
    root: "ai-root",
    elements: {
      "ai-root": {
        id: "ai-root",
        type: "Section",
        name: "Generated Root",
        props: {},
        styles: {
          desktop: {
            display: "flex",
            direction: "column",
            gap: "0",
            padding: "0",
            background: "#fffaf0",
          },
        },
        children: ["ai-section"],
        locked: false,
        interactions: [],
      },
      "ai-section": {
        id: "ai-section",
        type: "Section",
        name: "AI Section",
        parentId: "ai-root",
        props: {},
        styles: {
          desktop: {
            display: "grid",
            columns: 2,
            gap: "20px",
            padding: "56px",
            background: "#17130d",
            color: "#fffaf0",
          },
          mobile: {
            display: "flex",
            direction: "column",
            padding: "28px",
          },
        },
        children: ["ai-copy", "ai-card"],
        locked: false,
        interactions: [],
      },
      "ai-copy": {
        id: "ai-copy",
        type: "Stack",
        name: "AI Copy",
        parentId: "ai-section",
        props: {},
        styles: {
          desktop: {
            display: "flex",
            direction: "column",
            justify: "center",
            gap: "14px",
          },
        },
        children: ["ai-heading", "ai-text", "ai-button"],
        locked: false,
        interactions: [],
      },
      "ai-heading": {
        id: "ai-heading",
        type: "Heading",
        name: "Generated Heading",
        parentId: "ai-copy",
        props: { level: "h2", text: prompt },
        styles: {
          desktop: {
            fontSize: "40px",
            fontWeight: "760",
            color: "#fffaf0",
          },
        },
        children: [],
        locked: false,
        interactions: [],
      },
      "ai-text": {
        id: "ai-text",
        type: "Text",
        name: "Generated Text",
        parentId: "ai-copy",
        props: {
          text: "This section was produced through the same catalog JSON contract the visual editor uses.",
        },
        styles: {
          desktop: {
            fontSize: "17px",
            color: "#d8cebf",
          },
        },
        children: [],
        locked: false,
        interactions: [],
      },
      "ai-button": {
        id: "ai-button",
        type: "Button",
        name: "Generated Button",
        parentId: "ai-copy",
        props: { label: "Edit this section", href: "#" },
        styles: {
          desktop: {
            width: "fit-content",
            padding: "12px 16px",
            radius: "8px",
            background: "#a4f06a",
            color: "#15220c",
          },
        },
        children: [],
        locked: false,
        interactions: [],
      },
      "ai-card": {
        id: "ai-card",
        type: "Card",
        name: "Generated Card",
        parentId: "ai-section",
        props: { title: "AI-ready primitives" },
        styles: {
          desktop: {
            display: "flex",
            direction: "column",
            gap: "12px",
            padding: "22px",
            radius: "14px",
            background: "#fffaf0",
            color: "#17130d",
          },
        },
        children: ["ai-metric"],
        locked: false,
        interactions: [],
      },
      "ai-metric": {
        id: "ai-metric",
        type: "Metric",
        name: "Generated Metric",
        parentId: "ai-card",
        props: { label: "Schema", value: "Valid", change: "editable after insert" },
        styles: {
          desktop: {
            padding: "18px",
            radius: "12px",
            background: "#efe6d8",
            color: "#17130d",
          },
        },
        children: [],
        locked: false,
        interactions: [],
      },
    },
  }

  return project
}
