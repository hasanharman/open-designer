import type { DesignerProject } from "@open-designer/catalog"

export function exportProjectJson(project: DesignerProject) {
  return JSON.stringify(project, null, 2)
}

export function exportReactStub(project: DesignerProject) {
  return `"use client";

import { Renderer } from "@open-designer/renderer";

const project = ${JSON.stringify(project, null, 2)};

export default function GeneratedPage() {
  return <Renderer spec={project.spec} breakpoint="desktop" />;
}
`
}
