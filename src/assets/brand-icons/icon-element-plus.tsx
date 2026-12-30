import { type SVGProps } from 'react'

export function IconElementPlus(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      role='img'
      viewBox='0 0 24 24'
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      {...props}
    >
      <title>Element Plus</title>
      <rect x='1.5' y='1.5' width='21' height='21' rx='6' fill='#409eff' />
      <text
        x='12'
        y='16.6'
        textAnchor='middle'
        fontSize='12.5'
        fontWeight='700'
        fontFamily='system-ui, sans-serif'
        fill='#ffffff'
      >
        E
      </text>
    </svg>
  )
}
