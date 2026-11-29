import { createFileRoute } from '@tanstack/react-router'
import { AntDesignDemo } from '@/features/demos/antd'

export const Route = createFileRoute('/_authenticated/demos/ant-design')({
  component: AntDesignDemo,
})
