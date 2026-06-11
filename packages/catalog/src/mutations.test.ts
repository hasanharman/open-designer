import { describe, expect, it } from "vitest"
import { produce } from "immer"
import {
  duplicateElement,
  flattenTree,
  insertElement,
  removeElement,
  starterProject,
  updateElementProps,
  updateElementStyle,
} from "./index"

describe("designer spec mutations", () => {
  it("inserts a catalog component under the selected parent", () => {
    const project = produce(starterProject, (draft) => {
      draft.selectedElementId = "hero-copy"
      insertElement(draft, "Text")
    })

    const insertedId = project.selectedElementId
    expect(insertedId).toBeDefined()
    expect(project.spec.elements["hero-copy"].children).toContain(insertedId)
    expect(project.spec.elements[insertedId!].type).toBe("Text")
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
    const duplicated = produce(starterProject, (draft) => {
      duplicateElement(draft, "hero-copy")
    })
    const heroChildren = duplicated.spec.elements["hero-section"].children
    expect(heroChildren).toHaveLength(3)

    const cloneId = heroChildren[1]
    const removed = produce(duplicated, (draft) => {
      removeElement(draft, cloneId)
      removeElement(draft, draft.spec.root)
    })

    expect(removed.spec.elements[cloneId]).toBeUndefined()
    expect(removed.spec.elements[removed.spec.root]).toBeDefined()
  })

  it("flattens the element tree with depth information", () => {
    const tree = flattenTree(starterProject.spec)

    expect(tree[0]).toMatchObject({
      depth: 0,
      element: expect.objectContaining({ id: starterProject.spec.root }),
    })
    expect(tree.some((entry) => entry.depth > 1)).toBe(true)
  })
})
