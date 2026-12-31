/* ────────────────────────────────────────────────────────────────
   🗓️  รายการ Event ทั้งหมดของเว็บ
   ────────────────────────────────────────────────────────────────
   เว็บจะเปิด Event ที่ "มาถึงล่าสุด" ให้เอง และค้างไว้จนถึง Event ถัดไป
   เช่น 1 Jan → 13 Sep = New Year,  14 Sep → 24 Dec = Birthday,
   25 Dec → 31 Dec = Christmas

   เพิ่ม Event ใหม่:
     1) เพิ่ม 1 รายการใน events ด้านล่าง
     2) สร้างหน้าใน src/events/ แล้วผูก id ไว้ใน src/App.tsx
   ลิงก์ตรงไปที่ Event:  ?event=newyear  ?event=christmas  ?event=birthday
   ──────────────────────────────────────────────────────────────── */

export type EventId = 'birthday' | 'christmas' | 'newyear'

export type SiteEvent = {
  id: EventId
  /** 1–12 */
  month: number
  day: number
  emoji: string
  name: string
  dateLabel: string
  /** ชื่อบน browser tab */
  pageTitle: string
  themeColor: string
}

export const events: SiteEvent[] = [
  {
    id: 'newyear',
    month: 1,
    day: 1,
    emoji: '🎆',
    name: 'Happy New Year 2027',
    dateLabel: '1 January',
    pageTitle: 'Happy New Year 2027 น้องบีมคนสวย 🤍',
    themeColor: '#070B26',
  },
  {
    id: 'birthday',
    month: 9,
    day: 14,
    emoji: '🎂',
    name: 'Happy Birthday',
    dateLabel: '14 September',
    pageTitle: 'A Little Birthday Journey 💗',
    themeColor: '#FFF8FC',
  },
  {
    id: 'christmas',
    month: 12,
    day: 25,
    emoji: '🎄',
    name: 'Merry Christmas',
    dateLabel: '25 December',
    pageTitle: 'Merry Christmas น้องบีมคนสวย 🤍',
    themeColor: '#071F24',
  },
]

/** The event whose date arrived most recently, wrapping over New Year. */
export function currentEvent(now = new Date()): SiteEvent {
  const today = (now.getMonth() + 1) * 100 + now.getDate()
  const sorted = [...events].sort((a, b) => a.month * 100 + a.day - (b.month * 100 + b.day))
  const arrived = sorted.filter((e) => e.month * 100 + e.day <= today)
  return arrived.at(-1) ?? sorted[sorted.length - 1]
}

export function eventFromUrl(): SiteEvent | undefined {
  const id = new URLSearchParams(window.location.search).get('event')
  return events.find((e) => e.id === id)
}
