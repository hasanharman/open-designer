"use client"

import { create } from "zustand"
import { produce } from "immer"
import {
  type Breakpoint,
  type DesignerProject,
  type DesignerSpec,
  type ElementStyle,
  duplicateElement,
  insertElement,
  mergeSpecFragment,
  projectSchema,
  removeElement,
  starterProject,
  updateElementProps,
  updateElementStyle,
} from "@open-designer/catalog"

type EditorMode = "design" | "preview"

// `project` is the document: what gets persisted, exported, and undone.
// Everything else (selection, breakpoint, mode, panels) is session state.
type EditorState = {
  project: DesignerProject
  selectedElementId?: string
  breakpoint: Breakpoint
  mode: EditorMode
  leftPanelOpen: boolean
  rightPanelOpen: boolean
  past: DesignerProject[]
  future: DesignerProject[]
  lastCommitKey?: string
  hydrateFromStorage: () => void
  selectElement: (elementId?: string) => void
  setBreakpoint: (breakpoint: Breakpoint) => void
  setMode: (mode: EditorMode) => void
  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  insertComponent: (type: string) => void
  deleteSelected: () => void
  duplicateSelected: () => void
  updateSelectedProps: (props: Record<string, unknown>) => void
  updateSelectedStyle: (style: ElementStyle) => void
  replaceProject: (project: DesignerProject) => void
  insertGeneratedSpec: (fragment: DesignerSpec) => void
  undo: () => void
  redo: () => void
}

const HISTORY_LIMIT = 60

export const useEditorStore = create<EditorState>((set, get) => {
  // Applies a document mutation. Consecutive commits with the same coalesceKey
  // (e.g. keystrokes in one inspector field) collapse into one history entry.
  // The recipe may return an element id to select after the change.
  function commit(
    recipe: (project: DesignerProject) => string | undefined | void,
    coalesceKey?: string,
  ) {
    set((state) => {
      let nextSelection: string | undefined | void
      const next = produce(state.project, (draft) => {
        nextSelection = recipe(draft)
      })
      if (next === state.project) return {}

      const coalesce = coalesceKey !== undefined && coalesceKey === state.lastCommitKey
      return {
        project: next,
        past: coalesce ? state.past : [...state.past, state.project].slice(-HISTORY_LIMIT),
        future: [],
        lastCommitKey: coalesceKey,
        ...(typeof nextSelection === "string" ? { selectedElementId: nextSelection } : {}),
      }
    })
  }

  return {
    project: starterProject,
    selectedElementId: undefined,
    breakpoint: "desktop",
    mode: "design",
    leftPanelOpen: true,
    rightPanelOpen: true,
    past: [],
    future: [],
    lastCommitKey: undefined,
    hydrateFromStorage: () => {
      set({ project: loadProject(), past: [], future: [], lastCommitKey: undefined })
    },
    selectElement: (elementId) => set({ selectedElementId: elementId, lastCommitKey: undefined }),
    setBreakpoint: (breakpoint) => set({ breakpoint }),
    setMode: (mode) => set({ mode }),
    toggleLeftPanel: () => set((state) => ({ leftPanelOpen: !state.leftPanelOpen })),
    toggleRightPanel: () => set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
    insertComponent: (type) => {
      const parentId = get().selectedElementId ?? get().project.spec.root
      commit((project) => insertElement(project, type, parentId))
    },
    deleteSelected: () => {
      const elementId = get().selectedElementId
      if (!elementId) return
      commit((project) => removeElement(project, elementId))
    },
    duplicateSelected: () => {
      const elementId = get().selectedElementId
      if (!elementId) return
      commit((project) => duplicateElement(project, elementId))
    },
    updateSelectedProps: (props) => {
      const elementId = get().selectedElementId
      if (!elementId) return
      commit(
        (project) => updateElementProps(project, elementId, props),
        `props:${elementId}:${Object.keys(props).join(",")}`,
      )
    },
    updateSelectedStyle: (style) => {
      const { selectedElementId, breakpoint } = get()
      if (!selectedElementId) return
      commit(
        (project) => updateElementStyle(project, selectedElementId, breakpoint, style),
        `style:${selectedElementId}:${breakpoint}:${Object.keys(style).join(",")}`,
      )
    },
    replaceProject: (project) =>
      set((state) => ({
        project,
        past: [...state.past, state.project].slice(-HISTORY_LIMIT),
        future: [],
        selectedElementId: undefined,
        lastCommitKey: undefined,
      })),
    insertGeneratedSpec: (fragment) => {
      commit((project) => {
        const activePage = project.pages.find((page) => page.id === project.activePageId)
        return mergeSpecFragment(project, fragment, activePage?.rootId ?? project.spec.root)
      })
    },
    undo: () =>
      set((state) => {
        const previous = state.past.at(-1)
        if (!previous) return {}
        return {
          project: previous,
          past: state.past.slice(0, -1),
          future: [state.project, ...state.future],
          lastCommitKey: undefined,
        }
      }),
    redo: () =>
      set((state) => {
        const next = state.future[0]
        if (!next) return {}
        return {
          project: next,
          past: [...state.past, state.project],
          future: state.future.slice(1),
          lastCommitKey: undefined,
        }
      }),
  }
})

const STORAGE_KEY = "open-designer-project"

function loadProject() {
  if (typeof window === "undefined") return starterProject

  const saved = window.localStorage.getItem(STORAGE_KEY)
  if (!saved) return starterProject

  try {
    const parsed = projectSchema.safeParse(JSON.parse(saved))
    return parsed.success ? parsed.data : starterProject
  } catch {
    return starterProject
  }
}

// Persist the document (debounced) whenever it changes, outside the undo path.
let persistTimer: ReturnType<typeof setTimeout> | undefined
useEditorStore.subscribe((state, previousState) => {
  if (state.project === previousState.project || typeof window === "undefined") return
  clearTimeout(persistTimer)
  persistTimer = setTimeout(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project))
  }, 250)
})
