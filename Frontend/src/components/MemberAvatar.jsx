import { memo } from 'react'

const AVATAR_PALETTES = [
  { bg: 'bg-indigo-100', text: 'text-indigo-700' },
  { bg: 'bg-rose-100', text: 'text-rose-700' },
  { bg: 'bg-emerald-100', text: 'text-emerald-700' },
  { bg: 'bg-amber-100', text: 'text-amber-700' },
  { bg: 'bg-sky-100', text: 'text-sky-700' },
]

export const MemberAvatar = memo(function MemberAvatar({ member, size = 'sm' }) {
  const sizeClass =
    size === 'lg' ? 'h-10 w-10 text-xs' : 'h-6 w-6 text-[10px]'

  const idx = Number(member?.id || 0) % AVATAR_PALETTES.length
  const palette = AVATAR_PALETTES[idx] || AVATAR_PALETTES[0]
  const bg = member?.avatarBg || palette.bg
  const text = member?.avatarText || palette.text

  return (
    <span
      className={`${sizeClass} ${bg} ${text} inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-slate-200/80`}
      title={member?.name || 'Assignee'}
    >
      {member?.initials || 'U'}
    </span>
  )
})
