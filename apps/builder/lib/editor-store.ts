"use client"

import { create } from "zustand"
import { produce } from "immer"
import {
  type Breakpoint,
  type DesignerProject,
  type ElementStyle,
  duplicateElement,
  insertElement,
  projectSchema,
  removeElement,
  starterProject,
  updateElementProps,
  updateElementStyle,
} from "@open-designer/catalog"

type EditorMode = "design" | "preview"

type EditorState = {
  project: DesignerProject
  mode: EditorMode
  past: DesignerProject[]
  future: DesignerProject[]
  hydrateFromStorage: () => void
  selectElement: (elementId?: string) => void
  setBreakpoint: (breakpoint: Breakpoint) => void
  setMode: (mode: EditorMode) => void
  insertComponent: (type: string) => void
  deleteSelected: () => void
  duplicateSelected: () => void
  updateSelectedProps: (props: Record<string, unknown>) => void
  updateSelectedStyle: (style: ElementStyle) => void
  replaceProject: (project: DesignerProject) => void
  insertGeneratedSpec: (project: DesignerProject) => void
  undo: () => void
  redo: () => void
}

function commit(
  set: (partial: Partial<EditorState> | ((state: EditorState) => Partial<EditorState>)) => void,
  recipe: (project: DesignerProject) => void,
) {
  set((state) => {
    const next = produce(state.project, recipe)
    persistProject(next)

    return {
      project: next,
      past: [...state.past, state.project].slice(-60),
      future: [],
    }
  })
}

export const useEditorStore = create<EditorState>((set) => ({
  project: starterProject,
  mode: "design",
  past: [],
  future: [],
  hydrateFromStorage: () => {
    const project = loadProject()
    set({ project, past: [], future: [] })
  },
  selectElement: (elementId) =>
    set((state) => ({
      project: {
        ...state.project,
        selectedElementId: elementId,
      },
    })),
  setBreakpoint: (breakpoint) =>
    set((state) => ({
      project: {
        ...state.project,
        breakpoint,
      },
    })),
  setMode: (mode) => set({ mode }),
  insertComponent: (type) => commit(set, (project) => insertElement(project, type)),
  deleteSelected: () =>
    commit(set, (project) => {
      if (project.selectedElementId) removeElement(project, project.selectedElementId)
    }),
  duplicateSelected: () =>
    commit(set, (project) => {
      if (project.selectedElementId) duplicateElement(project, project.selectedElementId)
    }),
  updateSelectedProps: (props) =>
    commit(set, (project) => {
      if (project.selectedElementId) updateElementProps(project, project.selectedElementId, props)
    }),
  updateSelectedStyle: (style) =>
    commit(set, (project) => {
      if (project.selectedElementId) {
        updateElementStyle(project, project.selectedElementId, project.breakpoint, style)
      }
    }),
  replaceProject: (project) => {
    persistProject(project)
    set((state) => ({ project, past: [...state.past, state.project], future: [] }))
  },
  insertGeneratedSpec: (generatedProject) =>
    commit(set, (project) => {
      const activePage = project.pages.find((page) => page.id === project.activePageId)
      const rootId = activePage?.rootId ?? project.spec.root

      for (const [id, element] of Object.entries(generatedProject.spec.elements)) {
        if (id === generatedProject.spec.root) continue
        project.spec.elements[id] = {
          ...element,
          parentId: element.parentId === generatedProject.spec.root ? rootId : element.parentId,
        }
      }

      const generatedRoot = generatedProject.spec.elements[generatedProject.spec.root]
      project.spec.elements[rootId].children.push(...generatedRoot.children)
      project.selectedElementId = generatedRoot.children[0] ?? rootId
    }),
  undo: () =>
    set((state) => {
      const previous = state.past.at(-1)
      if (!previous) return {}
      persistProject(previous)
      return {
        project: previous,
        past: state.past.slice(0, -1),
        future: [state.project, ...state.future],
      }
    }),
  redo: () =>
    set((state) => {
      const next = state.future[0]
      if (!next) return {}
      persistProject(next)
      return {
        project: next,
        past: [...state.past, state.project],
        future: state.future.slice(1),
      }
    }),
}))

function loadProject() {
  if (typeof window === "undefined") return starterProject

  const saved = window.localStorage.getItem("open-designer-project")
  if (!saved) return starterProject

  const parsed = projectSchema.safeParse(JSON.parse(saved))
  return parsed.success ? parsed.data : starterProject
}

function persistProject(project: DesignerProject) {
  if (typeof window === "undefined") return
  window.localStorage.setItem("open-designer-project", JSON.stringify(project))
}
