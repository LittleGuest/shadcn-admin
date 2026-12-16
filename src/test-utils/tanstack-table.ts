import { type Table } from '@tanstack/react-table'
import { vi } from 'vitest'

export function createTableMock(rowCount = 2) {
  const rows = Array.from({ length: rowCount }, () => ({}))
  const resetRowSelection = vi.fn()
  const table = {
    getFilteredSelectedRowModel: () => ({ rows }),
    resetRowSelection,
  } as unknown as Table<Record<string, unknown>>
  return { table, resetRowSelection }
}
