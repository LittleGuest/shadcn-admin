import { type SVGProps } from 'react'

/**
 * Preview icon for the `header-nav` preset: a full-width header carrying the
 * menu items over a horizontal content area, mirroring vben's preferences icon.
 */
export function IconLayoutHeaderNav(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      data-name='icon-layout-header-nav'
      xmlns='http://www.w3.org/2000/svg'
      viewBox='0 0 104 66'
      fill='none'
      {...props}
    >
      <rect
        x={0.14}
        y={0.14}
        width={103.72}
        height={65.72}
        rx={4}
        fill='currentColor'
        opacity={0.02}
      />
      {/* Full-width header */}
      <rect
        x={0}
        y={0}
        width={104}
        height={9}
        fill='currentColor'
        opacity={0.08}
      />
      {/* Logo */}
      <rect
        x={4}
        y={2.5}
        width={5}
        height={4}
        rx={1}
        fill='currentColor'
        opacity={0.8}
      />
      {/* Horizontal menu */}
      <rect
        x={16}
        y={3.4}
        width={7.5}
        height={2.2}
        rx={1.1}
        fill='currentColor'
        opacity={0.45}
      />
      <rect
        x={28}
        y={3.4}
        width={7.5}
        height={2.2}
        rx={1.1}
        fill='currentColor'
        opacity={0.45}
      />
      <rect
        x={41}
        y={3.4}
        width={7.5}
        height={2.2}
        rx={1.1}
        fill='currentColor'
        opacity={0.45}
      />
      <rect
        x={54}
        y={3.4}
        width={7.5}
        height={2.2}
        rx={1.1}
        fill='currentColor'
        opacity={0.45}
      />
      {/* Header widgets */}
      <rect
        x={93}
        y={3}
        width={4}
        height={3}
        rx={1}
        fill='currentColor'
        opacity={0.45}
      />
      {/* Content */}
      <rect
        x={3.3}
        y={13.7}
        width={53.6}
        height={21.5}
        rx={2}
        fill='currentColor'
        opacity={0.08}
      />
      <rect
        x={60.5}
        y={13.7}
        width={37.9}
        height={21.5}
        rx={2}
        fill='currentColor'
        opacity={0.08}
      />
      <rect
        x={3.3}
        y={39.3}
        width={95}
        height={21.7}
        rx={2}
        fill='currentColor'
        opacity={0.08}
      />
    </svg>
  )
}
