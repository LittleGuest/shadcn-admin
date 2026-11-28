import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Circle,
  CheckCircle,
  AlertCircle,
  Timer,
  HelpCircle,
  CircleOff,
} from 'lucide-react'

export const labels = [
  {
    value: 'bug',
    label: 'Bug',
    labelKey: 'tasks.labels.bug',
  },
  {
    value: 'feature',
    label: 'Feature',
    labelKey: 'tasks.labels.feature',
  },
  {
    value: 'documentation',
    label: 'Documentation',
    labelKey: 'tasks.labels.documentation',
  },
]

export const statuses = [
  {
    label: 'Backlog',
    labelKey: 'tasks.statuses.backlog',
    value: 'backlog' as const,
    icon: HelpCircle,
  },
  {
    label: 'Todo',
    labelKey: 'tasks.statuses.todo',
    value: 'todo' as const,
    icon: Circle,
  },
  {
    label: 'In Progress',
    labelKey: 'tasks.statuses.inProgress',
    value: 'in progress' as const,
    icon: Timer,
  },
  {
    label: 'Done',
    labelKey: 'tasks.statuses.done',
    value: 'done' as const,
    icon: CheckCircle,
  },
  {
    label: 'Canceled',
    labelKey: 'tasks.statuses.canceled',
    value: 'canceled' as const,
    icon: CircleOff,
  },
]

export const priorities = [
  {
    label: 'Low',
    labelKey: 'tasks.priorities.low',
    value: 'low' as const,
    icon: ArrowDown,
  },
  {
    label: 'Medium',
    labelKey: 'tasks.priorities.medium',
    value: 'medium' as const,
    icon: ArrowRight,
  },
  {
    label: 'High',
    labelKey: 'tasks.priorities.high',
    value: 'high' as const,
    icon: ArrowUp,
  },
  {
    label: 'Critical',
    labelKey: 'tasks.priorities.critical',
    value: 'critical' as const,
    icon: AlertCircle,
  },
]
