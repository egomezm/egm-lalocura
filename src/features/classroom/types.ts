export interface Student {
  id: string
  name: string
  emoji: string
  score: number
}

export interface Behavior {
  label: string
  delta: number
  emoji: string
}

export const behaviors: Behavior[] = [
  { label: 'Quiet', delta: 1, emoji: '🤫' },
  { label: 'Attentive', delta: 1, emoji: '👀' },
  { label: 'Interrupting', delta: -1, emoji: '🗣️' },
  { label: 'Off-task', delta: -1, emoji: '🙈' },
]
