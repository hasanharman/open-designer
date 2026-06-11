import { generateText } from "ai"
import { NextResponse } from "next/server"
import { z } from "zod"
import { componentCatalog, specSchema, type DesignerSpec } from "@open-designer/catalog"

const requestSchema = z.object({
  prompt: z.string().min(1),
})

const specJsonSchema = JSON.stringify(z.toJSONSchema(specSchema))
const allowedTypes = componentCatalog.map((component) => component.type).join(", ")

export async function POST(request: Request) {
  const body = requestSchema.safeParse(await request.json().catch(() => null))
  if (!body.success) {
    return NextResponse.json({ error: "Expected a JSON body: { prompt: string }" }, { status: 400 })
  }

  if (!process.env.AI_GATEWAY_API_KEY) {
    return NextResponse.json(createFallbackSpec(body.data.prompt))
  }

  let text: string
  try {
    const result = await generateText({
      model: process.env.AI_GATEWAY_MODEL ?? "openai/gpt-5.2",
      system: `You generate one editable website section as a spec fragment.
Return only JSON (no markdown fences) matching this JSON schema:
${specJsonSchema}

Rules:
- "root" is the id of a container element whose children are the section content.
- Every element appears in "elements" keyed by its id, with parentId set on children.
- Use only these element types: ${allowedTypes}.`,
      prompt: `Create one editable website section for this request: ${body.data.prompt}`,
    })
    text = result.text
  } catch {
    return NextResponse.json({ error: "AI generation failed" }, { status: 502 })
  }

  const parsed = specSchema.safeParse(parseJsonBlock(text))
  if (!parsed.success) {
    return NextResponse.json(
      { error: "The model returned a spec that does not match the catalog schema" },
      { status: 502 },
    )
  }

  return NextResponse.json(parsed.data)
}

function parseJsonBlock(text: string): unknown {
  const stripped = text.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, "")
  try {
    return JSON.parse(stripped)
  } catch {
    return null
  }
}

function createFallbackSpec(prompt: string): DesignerSpec {
  return {
    root: "ai-root",
    elements: {
      "ai-root": {
        id: "ai-root",
        type: "Section",
        name: "Generated Root",
        props: {},
        styles: {},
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
            flexDirection: "column",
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
            flexDirection: "column",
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
            flexDirection: "column",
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
}
