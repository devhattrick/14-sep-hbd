/* 🎄 แก้ข้อความ รูป และเพลงของ Christmas ได้ที่ไฟล์นี้ */

export type GiftItem = {
  type: 'photo' | 'clip'
  src: string
  /** ภาพนิ่งที่โชว์ก่อนคลิปเล่น */
  poster?: string
  caption: string
  alt: string
  /** จุดโฟกัสของรูปเวลาถูกครอป */
  focus?: string
}

export const christmas = {
  name: 'น้องบีมคนสวย 🤍',

  gift: {
    lead: 'A little Christmas gift for',
    cta: 'Open your gift',
    hint: 'Turn your sound on',
  },

  reveal: {
    skip: 'Show all',
    next: 'One more surprise',
  },

  /** ของในกล่อง เรียงตามลำดับที่ลอยออกมา */
  items: [
    {
      type: 'photo',
      src: '/images/xmas/xmas-01.jpg',
      caption: 'My favorite view',
      alt: 'Close-up selfie of the two of us, heads together',
      focus: '50% 22%',
    },
    {
      type: 'photo',
      src: '/images/xmas/xmas-02.jpg',
      caption: 'Sunshine crew',
      alt: 'Sunny selfie on a boat with a friend',
    },
    {
      type: 'photo',
      src: '/images/xmas/xmas-03.jpg',
      caption: 'Mirror, mirror',
      alt: 'Mirror selfie in white T-shirts',
    },
    {
      type: 'photo',
      src: '/images/xmas/xmas-04.jpg',
      caption: 'You, me & a bunny',
      alt: 'Sitting together with a big yellow bunny cushion',
      focus: '50% 62%',
    },
    {
      type: 'photo',
      src: '/images/xmas/xmas-05.jpg',
      caption: 'We feel good',
      alt: 'Mirror selfie in front of a bakery',
    },
    {
      type: 'clip',
      src: '/images/xmas/xmas-clip.mp4',
      poster: '/images/xmas/xmas-clip-poster.jpg',
      caption: 'Caught on camera',
      alt: 'Photo booth clip of the two of us',
      focus: '34% 50%',
    },
  ] as GiftItem[],

  finale: {
    title: 'Merry Christmas',
    lines: [
      'May your Christmas be warm and bright, and every bit as beautiful as your smile.',
      'Of everything this year gave me, the moments with you are the ones I would wrap up and keep.',
      'I hope the new year brings you every good thing you have been wishing for.',
    ],
    signature: 'With all my love',
    hint: 'Tap a photo to see it up close',
    replay: 'Open it again',
  },

  /* ─── เพลง ──────────────────────────────────────────────────
     ปล่อยว่าง = ใช้เสียงกล่องดนตรี Jingle Bells / We Wish You a
     Merry Christmas ที่เว็บเล่นเอง (เพลงเก่า ไม่ติดลิขสิทธิ์)
     อยากใช้ไฟล์ตัวเอง: วางที่ app/public/music/xmas.mp3
     แล้วใส่  file: '/music/xmas.mp3'
     ──────────────────────────────────────────────────────────── */
  music: {
    file: '',
    /** 0–1 */
    volume: 0.5,
  },
}
