"use client"

import * as React from "react"
import { clsx } from "clsx"

export function Designer({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={clsx(
        "od-shell",
        className,
      )}
    >
      {children}
    </div>
  )
}

export function DesignerHeader({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <header
      className={clsx(
        "od-header",
        className,
      )}
    >
      {children}
    </header>
  )
}

export function DesignerContent({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <main
      className={clsx(
        "od-content",
        className,
      )}
    >
      {children}
    </main>
  )
}

export function DesignerPanel({
  side,
  children,
  className,
}: React.PropsWithChildren<{ side: "left" | "right"; className?: string }>) {
  return (
    <aside
      className={clsx(
        "od-panel od-scrollbar",
        side === "left" ? "od-panel-left" : "od-panel-right",
        className,
      )}
    >
      {children}
    </aside>
  )
}

export function DesignerPane({
  title,
  children,
  className,
}: React.PropsWithChildren<{ title: string; className?: string }>) {
  return (
    <section className={clsx("od-pane", className)}>
      <h2 className="od-pane-title">{title}</h2>
      {children}
    </section>
  )
}

export function DesignerCanvas({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <section className={clsx("od-canvas builder-grid", className)}>
      {children}
    </section>
  )
}

export function DesignerFrame({
  children,
  width,
  className,
}: React.PropsWithChildren<{ width: number; className?: string }>) {
  return (
    <div className="od-frame-outer" style={{ width }}>
      <div
        className={clsx(
          "od-frame canvas-shadow",
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}

export function DesignerToolbar({
  children,
  className,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={clsx(
        "od-floating-toolbar",
        className,
      )}
    >
      {children}
    </div>
  )
}
