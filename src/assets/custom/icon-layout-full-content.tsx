import { type SVGProps } from 'react'

/**
 * Preview icon for the `full-content` preset: content blocks only, with no
 * sidebar, header or footer. Mirrors vben's preferences icon.
 */
export function IconLayoutFullContent(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      data-name='icon-layout-full-content'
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
        opacity={0.02}
      />
      <rect
        x={45.8}
        y={3.77}
        width={53.18}
        height={26.57}
        rx={2}
        opacity={0.08}
      />
      <rect
        x={4.28}
        y={5.96}
        width={35.91}
        height={26.93}
        rx={2}
        opacity={0.08}
      />
      <rect
        x={4.57}
        y={34.93}
        width={94.39}
        height={25.02}
        rx={2}
        opacity={0.08}
      />
    </svg>
  )
}
