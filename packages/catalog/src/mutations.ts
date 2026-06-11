import { nanoid } from "nanoid"
import type {
  Breakpoint,
  DesignerElement,
  DesignerProject,
  DesignerSpec,
  ElementStyle,
} from "./model"
import { getCatalogComponent } from "./catalog"

function newElementId(type: string) {
  return `${type.toLowerCase()}-${nanoid(8)}`
}

export function createElement(type: string, parentId?: string): DesignerElement {
  const component = getCatalogComponent(type)

  if (!component) {
    throw new Error(`Unknown catalog component: ${type}`)
  }

  return {
    id: newElementId(type),
    type,
    name: component.label,
    props: structuredClone(component.defaultProps),
    styles: {
      desktop: structuredClone(component.defaultStyles),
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
  parentId = project.spec.root,
): string {
  const parent = project.spec.elements[parentId] ?? project.spec.elements[project.spec.root]
  const component = getCatalogComponent(parent.type)
  const targetParentId = component?.acceptsChildren ? parent.id : parent.parentId ?? project.spec.root
  const element = createElement(type, targetParentId)

  project.spec.elements[element.id] = element
  project.spec.elements[targetParentId].children.push(element.id)
  return element.id
}

export function removeElement(project: DesignerProject, elementId: string): string | undefined {
  if (elementId === project.spec.root) return undefined

  const element = project.spec.elements[elementId]
  if (!element) return undefined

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
  return element.parentId ?? project.spec.root
}

export function duplicateElement(project: DesignerProject, elementId: string): string | undefined {
  const element = project.spec.elements[elementId]
  if (!element || elementId === project.spec.root) return undefined

  const cloneTree = (sourceId: string, parentId?: string): string => {
    const source = project.spec.elements[sourceId]
    const id = newElementId(source.type)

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
  return newId
}

/**
 * Merge a generated spec fragment into the project under `targetParentId`.
 * Every element gets a fresh id so the same fragment can be inserted repeatedly
 * (AI responses reuse ids across calls). Returns the first inserted child id.
 */
export function mergeSpecFragment(
  project: DesignerProject,
  fragment: DesignerSpec,
  targetParentId = project.spec.root,
): string | undefined {
  const target = project.spec.elements[targetParentId]
  const fragmentRoot = fragment.elements[fragment.root]
  if (!target || !fragmentRoot) return undefined

  const idMap = new Map<string, string>()
  for (const [id, element] of Object.entries(fragment.elements)) {
    if (id === fragment.root) continue
    idMap.set(id, newElementId(element.type))
  }

  for (const [id, element] of Object.entries(fragment.elements)) {
    if (id === fragment.root) continue
    const newId = idMap.get(id)!
    const parentId =
      element.parentId && element.parentId !== fragment.root
        ? idMap.get(element.parentId) ?? targetParentId
        : targetParentId

    project.spec.elements[newId] = {
      ...cloneSerializable(element),
      id: newId,
      parentId,
      children: element.children
        .map((childId) => idMap.get(childId))
        .filter((childId): childId is string => Boolean(childId)),
    }
  }

  const insertedChildren = fragmentRoot.children
    .map((childId) => idMap.get(childId))
    .filter((childId): childId is string => Boolean(childId))
  target.children.push(...insertedChildren)
  return insertedChildren[0]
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
  collapsedIds?: ReadonlySet<string>,
): FlattenedElement[] {
  const element = spec.elements[startId]
  if (!element) return []

  if (collapsedIds?.has(startId)) {
    return [{ element, depth }]
  }

  return [
    { element, depth },
    ...element.children.flatMap((childId) => flattenTree(spec, childId, depth + 1, collapsedIds)),
  ]
}
