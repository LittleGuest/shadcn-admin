import type { ElementType, ReactNode } from 'react'

export type WorkbenchProjectItem = {
  color?: string
  content: string
  date: string
  group: string
  icon: ElementType
  title: string
  url?: string
}

export type WorkbenchQuickNavItem = {
  color?: string
  icon: ElementType
  title: string
  url: string
}

export type WorkbenchTodoItem = {
  completed: boolean
  content: string
  date: string
  title: string
}

export type WorkbenchTrendItem = {
  avatar: string
  content: ReactNode
  date: string
  title: string
}
