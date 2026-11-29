import { useMemo } from 'react'
import { useWatermarkStore } from '@/stores/watermark-store'
import { useTheme } from '@/context/theme-provider'
import { sidebarData } from '@/components/layout/data/sidebar-data'

const TILE_WIDTH = 160
const TILE_HEIGHT = 200
const ROTATE_DEGREE = -30
const FONT_SIZE = 16

function createTile(text: string, color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = TILE_WIDTH
  canvas.height = TILE_HEIGHT

  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  ctx.translate(TILE_WIDTH / 2, TILE_HEIGHT / 2)
  ctx.rotate((ROTATE_DEGREE * Math.PI) / 180)
  ctx.font = `${FONT_SIZE}px sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 0, 0)

  return canvas.toDataURL('image/png')
}

/**
 * Repeating watermark overlay, mirroring the vben `useWatermark` behaviour:
 * the content defaults to the signed-in user and the colour adapts to the theme.
 */
export function Watermark() {
  const enabled = useWatermarkStore((state) => state.enabled)
  const content = useWatermarkStore((state) => state.content)
  const { resolvedTheme } = useTheme()

  const { user } = sidebarData
  const text = content.trim() || `${user.name} - ${user.email}`
  const color =
    resolvedTheme === 'dark'
      ? 'rgba(255, 255, 255, 0.12)'
      : 'rgba(0, 0, 0, 0.12)'

  const backgroundImage = useMemo(
    () => (enabled ? createTile(text, color) : ''),
    [enabled, text, color]
  )

  if (!enabled) return null

  return (
    <div
      data-testid='watermark'
      aria-hidden='true'
      className='pointer-events-none fixed inset-0 z-[1000]'
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundRepeat: 'repeat',
        backgroundSize: `${TILE_WIDTH}px ${TILE_HEIGHT}px`,
      }}
    />
  )
}
