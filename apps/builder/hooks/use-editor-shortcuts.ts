"use client"

import * as React from "react"
import { useEditorStore } from "@/lib/editor-store"

function isEditingText(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  )
}

export function useEditorShortcuts() {
  const undo = useEditorStore((state) => state.undo)
  const redo = useEditorStore((state) => state.redo)
  const deleteSelected = useEditorStore((state) => state.deleteSelected)

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Leave native text-editing shortcuts alone while typing in a field.
      if (isEditingText(event.target)) return

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault()
        if (event.shiftKey) {
          redo()
        } else {
          undo()
        }
        return
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault()
        deleteSelected()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [undo, redo, deleteSelected])
}
