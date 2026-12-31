import { HeartPulse, Mountain, Smile, Sunrise } from 'lucide-react'

export const SENDER = 'Sunil Kumar'

export const SECTIONS = [
  { id: 'message', label: 'Message' },
  { id: 'wishes', label: 'Wishes' },
  { id: 'possibilities', label: 'The Year' },
  { id: 'closing', label: 'With Love' },
]

export const SHARE_TEXT =
  'Happy New Year 2027! A new year. A new chapter. Endless possibilities. With love and best wishes, Sunil Kumar'

export const SONG = {
  title: 'Man in the Mirror',
  artist: 'Michael Jackson',
  url: 'https://www.youtube.com/watch?v=PivWY9wn5ps',
}

export const WISHES = [
  {
    title: 'Happiness',
    text: 'May your days be filled with laughter, joy and beautiful memories.',
    icon: Smile,
  },
  {
    title: 'Good Health',
    text: 'May you and your loved ones enjoy good health, strength and peace.',
    icon: HeartPulse,
  },
  {
    title: 'Success',
    text: 'May every effort bring you closer to your dreams and aspirations.',
    icon: Mountain,
  },
  {
    title: 'New Beginnings',
    text: 'May every new chapter bring exciting opportunities and endless possibilities.',
    icon: Sunrise,
  },
]

export const YEAR_FACTS = [
  { value: 12, label: 'months', view: 'months' },
  { value: 365, label: 'opportunities', view: 'days' },
  { value: 52, label: 'weeks of possibilities', view: 'weeks' },
  { value: 1, label: 'beautiful life to make meaningful', view: 'one' },
]
