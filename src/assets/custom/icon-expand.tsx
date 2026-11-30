import { type SVGProps } from 'react'

/**
 * Exact copy of vben's header sidebar toggle icon (`ep:expand`): a hamburger
 * with a right-pointing triangle, shown while the sidebar is collapsed.
 */
export function IconExpand(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      data-name='icon-expand'
      xmlns='http://www.w3.org/2000/svg'
      viewBox='0 0 1024 1024'
      fill='currentColor'
      {...props}
    >
      <path d='M128 192h768v128H128zm0 256h512v128H128zm0 256h768v128H128zm576-352l192 160l-192 128z' />
    </svg>
  )
}
