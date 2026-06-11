import { nanoid } from "nanoid"
import type {
  Breakpoint,
  DesignerElement,
  DesignerProject,
  DesignerSpec,
  ElementStyle,
} from "./model"
import { getCatalogComponent } from "./catalog"

export function createElement(type: string, parentId?: string): DesignerElement {
  const component = getCatalogComponent(type)

  if (!component) {
    throw new Error(`Unknown catalog component: ${type}`)
  }

  const id = `${type.toLowerCase()}-${nanoid(8)}`

  return {
    id,
    type,
    name: component.label,
    props: component.defaultProps,
    styles: {
      desktop: component.defaultStyles,
    },
    children: [],
    parentId,
    locked: false,
    interactions: [],
  }
}

export function insertElement(
  project: DesignerProject,
  type: string,
  parentId = project.selectedElementId ?? project.spec.root,
) {
  const parent = project.spec.elements[parentId]
  const component = getCatalogComponent(parent.type)
  const targetParentId = component?.acceptsChildren ? parentId : parent.parentId ?? project.spec.root
  const element = createElement(type, targetParentId)

  project.spec.elements[element.id] = element
  project.spec.elements[targetParentId].children.push(element.id)
  project.selectedElementId = element.id
}

export function removeElement(project: DesignerProject, elementId: string) {
  if (elementId === project.spec.root) return

  const element = project.spec.elements[elementId]
  if (!element) return

  for (const childId of [...element.children]) {
    removeElement(project, childId)
  }

  if (element.parentId) {
    const parent = project.spec.elements[element.parentId]
    if (parent) {
      parent.children = parent.children.filter((id) => id !== elementId)
    }
  }

  delete project.spec.elements[elementId]
  project.selectedElementId = element.parentId ?? project.spec.root
}

export function duplicateElement(project: DesignerProject, elementId: string) {
  const element = project.spec.elements[elementId]
  if (!element || elementId === project.spec.root) return

  const cloneTree = (sourceId: string, parentId?: string): string => {
    const source = project.spec.elements[sourceId]
    const id = `${source.type.toLowerCase()}-${nanoid(8)}`

    project.spec.elements[id] = {
      ...source,
      id,
      name: `${source.name} copy`,
      parentId,
      children: [],
      props: { ...source.props },
      styles: cloneSerializable(source.styles),
      interactions: cloneSerializable(source.interactions),
    }

    project.spec.elements[id].children = source.children.map((childId) => cloneTree(childId, id))
    return id
  }

  const newId = cloneTree(elementId, element.parentId)
  if (element.parentId) {
    const siblings = project.spec.elements[element.parentId].children
    const index = siblings.indexOf(elementId)
    siblings.splice(index + 1, 0, newId)
  }
  project.selectedElementId = newId
}

function cloneSerializable<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function updateElementProps(
  project: DesignerProject,
  elementId: string,
  props: Record<string, unknown>,
) {
  const element = project.spec.elements[elementId]
  if (!element) return

  element.props = {
    ...element.props,
    ...props,
  }
}

export function updateElementStyle(
  project: DesignerProject,
  elementId: string,
  breakpoint: Breakpoint,
  style: ElementStyle,
) {
  const element = project.spec.elements[elementId]
  if (!element) return

  element.styles[breakpoint] = {
    ...element.styles[breakpoint],
    ...style,
  }
}

export type FlattenedElement = {
  element: DesignerElement
  depth: number
}

export function flattenTree(
  spec: DesignerSpec,
  startId = spec.root,
  depth = 0,
): FlattenedElement[] {
  const element = spec.elements[startId]
  if (!element) return []

  return [
    { element, depth },
    ...element.children.flatMap((childId) => flattenTree(spec, childId, depth + 1)),
  ]
}
