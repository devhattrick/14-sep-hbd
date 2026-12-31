/* 🎆 แก้ข้อความ รูป และเพลงของ Happy New Year ได้ที่ไฟล์นี้ */
import type { GiftItem } from './christmas'

export type Moment = GiftItem & {
  /** รูปแนวตั้งแบบ 9:16 (ค่าปกติคือ 3:4) */
  tall?: boolean
}

const photo = (n: string, caption: string, alt: string, extra: Partial<Moment> = {}): Moment => ({
  type: 'photo',
  src: `/images/newyear/ny-${n}.jpg`,
  caption,
  alt,
  ...extra,
})
const clip = (n: number, caption: string, alt: string): Moment => ({
  type: 'clip',
  src: `/images/newyear/ny-clip-${n}.mp4`,
  poster: `/images/newyear/ny-clip-${n}.jpg`,
  caption,
  alt,
  tall: true,
})

export const newyear = {
  name: 'น้องบีมคนสวย 🤍',
  year: '2027',

  /** เวลาที่พลุแตก: เที่ยงคืนตามเวลาไทย นับถอยหลังเองตามเวลาจริง */
  midnight: '2027-01-01T00:00:00+07:00',
  /** หน้าจอระหว่างรอเที่ยงคืน */
  waiting: {
    until: 'until 2027',
    units: ['hours', 'minutes', 'seconds'],
    soundOff: 'Turn the sound on',
    soundOffHint: 'So you can hear midnight arrive',
    soundOn: 'Stay right here. The fireworks start by themselves.',
  },

  /** หน้าจอเมื่อเปิดหลังเที่ยงคืนไปแล้ว */
  start: {
    lead: 'The first wish of the year is for',
    cta: 'Start the countdown',
    hint: 'Turn your sound on',
  },
  /** รูปและข้อความขอบคุณบนหน้านับถอยหลัง */
  thanks: {
    src: '/images/newyear/ny-thanks.jpg',
    alt: 'Our hands making a heart under a firework',
    names: 'Hattrick 🤍 Beam',
    message: 'Thank you for every moment we have spent together',
  },
  /** ตัวเลขใหญ่เต็มจอเริ่มจากเลขนี้ */
  countFrom: 5,

  show: { skip: 'Skip to the sunrise' },

  /** เรียงตามลำดับที่ออกมาจากพลุ */
  items: [
    clip(1, 'Where our year ended', 'A kite above a wide, sunny beach'),
    photo('01', 'Two shadows, one heart', 'Our shadows on the sand under a palm tree'),
    clip(4, 'Prettier than the sea', 'Beam standing in the waves in a pink checked outfit'),
    photo('04', 'I would follow you anywhere', 'Beam walking into the sea, seen from behind'),
    photo('09', 'My favorite place is beside you', 'Selfie of the two of us on the beach'),
    clip(3, 'Main character', 'Beam posing as the waves roll in'),
    photo('02', 'Okay, no more serious poses', 'Our shadows on the sand, one with a leg up'),
    clip(2, 'Your cameraman', 'A selfie clip in sunglasses by the sea'),
    photo('06', 'Head pats included', 'Beach selfie with a hand resting on her head'),
    photo('07', 'She did not ask for them', 'Beach selfie with a big grin and a head pat'),
    clip(5, 'Take your time, I am looking', 'Beam fixing her hair in the sea breeze'),
    photo('03', 'Walk with me', 'Beam walking along the edge of the water'),
    photo('05', 'Golden hour, golden girl', 'Beam in the shallow waves in warm light'),
    photo('08', 'Too cool for the sun', 'Beach selfie, both squinting in the sun'),
    clip(6, 'Every step with you', 'Beam walking on the beach in the evening'),
    photo('10', 'And one very fluffy friend', 'Beam holding a fluffy cream dog', { tall: true }),
  ] as Moment[],

  finale: {
    title: 'Happy New Year',
    scroll: 'Your wishes are down here',
    lines: [
      'May 2027 be gentle with you, and may it bring you every good thing you have been hoping for.',
      'I hope you laugh often, sleep well, and always know how loved you are.',
      'Thank you for every little moment last year. I cannot wait to make new ones with you.',
    ],
    signature: 'With all my love',
    galleryTitle: 'The days we carry with us',
    galleryHint: 'Tap a photo to see it up close',
    replay: 'Count down again',
  },

  /* ─── เพลง ──────────────────────────────────────────────────
     ปล่อยว่าง = ใช้เสียงกล่องดนตรี Auld Lang Syne ที่เว็บเล่นเอง
     (เพลงเก่า ไม่ติดลิขสิทธิ์)
     อยากใช้ไฟล์ตัวเอง: วางที่ app/public/music/newyear.mp3
     แล้วใส่  file: '/music/newyear.mp3'
     ──────────────────────────────────────────────────────────── */
  music: {
    file: '',
    /** 0–1 */
    volume: 0.5,
  },
}
