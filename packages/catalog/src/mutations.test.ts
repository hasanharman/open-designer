import { describe, expect, it } from "vitest"
import { produce } from "immer"
import {
  duplicateElement,
  flattenTree,
  getCatalogComponent,
  insertElement,
  mergeSpecFragment,
  removeElement,
  starterProject,
  updateElementProps,
  updateElementStyle,
  type DesignerSpec,
} from "./index"

describe("designer spec mutations", () => {
  it("inserts a catalog component under the given parent", () => {
    let insertedId: string | undefined
    const project = produce(starterProject, (draft) => {
      insertedId = insertElement(draft, "Text", "hero-copy")
    })

    expect(insertedId).toBeDefined()
    expect(project.spec.elements["hero-copy"].children).toContain(insertedId)
    expect(project.spec.elements[insertedId!].type).toBe("Text")
  })

  it("redirects insertion to the parent when the target accepts no children", () => {
    let insertedId: string | undefined
    const project = produce(starterProject, (draft) => {
      insertedId = insertElement(draft, "Text", "hero-heading")
    })

    expect(project.spec.elements["hero-copy"].children).toContain(insertedId)
  })

  it("does not freeze or mutate catalog defaults when inserting", () => {
    let firstId: string | undefined
    const project = produce(starterProject, (draft) => {
      firstId = insertElement(draft, "Text", "hero-copy")
      insertElement(draft, "Text", "hero-copy")
    })

    const next = produce(project, (draft) => {
      updateElementProps(draft, firstId!, { text: "changed" })
    })

    expect(next.spec.elements[firstId!].props.text).toBe("changed")
    expect(getCatalogComponent("Text")!.defaultProps.text).not.toBe("changed")
    expect(Object.isFrozen(getCatalogComponent("Text")!.defaultProps)).toBe(false)
  })

  it("updates props and responsive style for the selected breakpoint", () => {
    const project = produce(starterProject, (draft) => {
      updateElementProps(draft, "hero-heading", { text: "Updated heading" })
      updateElementStyle(draft, "hero-heading", "mobile", { fontSize: "32px" })
    })

    expect(project.spec.elements["hero-heading"].props.text).toBe("Updated heading")
    expect(project.spec.elements["hero-heading"].styles.mobile?.fontSize).toBe("32px")
  })

  it("duplicates and removes element subtrees without deleting the root", () => {
    let cloneId: string | undefined
    const duplicated = produce(starterProject, (draft) => {
      cloneId = duplicateElement(draft, "hero-copy")
    })
    expect(duplicated.spec.elements["hero-section"].children).toHaveLength(3)
    expect(duplicated.spec.elements["hero-section"].children[1]).toBe(cloneId)

    const removed = produce(duplicated, (draft) => {
      expect(removeElement(draft, cloneId!)).toBe("hero-section")
      expect(removeElement(draft, draft.spec.root)).toBeUndefined()
    })

    expect(removed.spec.elements[cloneId!]).toBeUndefined()
    expect(removed.spec.elements[removed.spec.root]).toBeDefined()
  })

  it("remaps ids when merging a generated spec fragment, so repeat inserts never collide", () => {
    const fragment: DesignerSpec = {
      root: "ai-root",
      elements: {
        "ai-root": {
          id: "ai-root",
          type: "Section",
          name: "Root",
          props: {},
          styles: {},
          children: ["ai-section"],
          locked: false,
          interactions: [],
        },
        "ai-section": {
          id: "ai-section",
          type: "Section",
          name: "Section",
          parentId: "ai-root",
          props: {},
          styles: {},
          children: ["ai-text"],
          locked: false,
          interactions: [],
        },
        "ai-text": {
          id: "ai-text",
          type: "Text",
          name: "Text",
          parentId: "ai-section",
          props: { text: "hello" },
          styles: {},
          children: [],
          locked: false,
          interactions: [],
        },
      },
    }

    let firstId: string | undefined
    let secondId: string | undefined
    const project = produce(starterProject, (draft) => {
      firstId = mergeSpecFragment(draft, fragment)
      secondId = mergeSpecFragment(draft, fragment)
    })

    expect(firstId).toBeDefined()
    expect(secondId).toBeDefined()
    expect(firstId).not.toBe(secondId)
    expect(project.spec.elements["ai-section"]).toBeUndefined()

    const rootChildren = project.spec.elements[project.spec.root].children
    expect(rootChildren).toContain(firstId)
    expect(rootChildren).toContain(secondId)

    const elementCount = Object.keys(project.spec.elements).length
    expect(elementCount).toBe(Object.keys(starterProject.spec.elements).length + 4)

    const firstSection = project.spec.elements[firstId!]
    expect(firstSection.parentId).toBe(project.spec.root)
    expect(firstSection.children).toHaveLength(1)
    expect(project.spec.elements[firstSection.children[0]].props.text).toBe("hello")
  })

  it("flattens the element tree with depth information and collapse support", () => {
    const tree = flattenTree(starterProject.spec)

    expect(tree[0]).toMatchObject({
      depth: 0,
      element: expect.objectContaining({ id: starterProject.spec.root }),
    })
    expect(tree.some((entry) => entry.depth > 1)).toBe(true)

    const collapsed = flattenTree(starterProject.spec, undefined, 0, new Set(["hero-section"]))
    expect(collapsed.some((entry) => entry.element.id === "hero-copy")).toBe(false)
    expect(collapsed.some((entry) => entry.element.id === "hero-section")).toBe(true)
  })
})
