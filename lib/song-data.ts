export interface ChordSegment {
  chord?: string
  lyric: string
}

export interface SongLine {
  segments: ChordSegment[]
}

export interface SongSheetData {
  title: string
  key: string
  lines: SongLine[]
}

export const SONG_SHEETS: Record<string, SongSheetData> = {
  "반짝반짝 작은 별": {
    title: "반짝반짝 작은 별",
    key: "C 장조",
    lines: [
      { segments: [
        { chord: "C", lyric: "반짝반짝 " },
        { chord: "F", lyric: "작은 " },
        { chord: "C", lyric: "별  " },
        { chord: "G", lyric: "아름답게 " },
        { chord: "C", lyric: "비치네" },
      ]},
      { segments: [
        { chord: "F", lyric: "동쪽 하늘 " },
        { chord: "C", lyric: "서쪽 하늘 " },
        { chord: "G", lyric: "어디서든 " },
        { chord: "C", lyric: "빛나네" },
      ]},
      { segments: [
        { chord: "C", lyric: "반짝반짝 " },
        { chord: "F", lyric: "작은 " },
        { chord: "C", lyric: "별  " },
        { chord: "G", lyric: "아름답게 " },
        { chord: "C", lyric: "비치네" },
      ]},
    ],
  },

  "고향의 봄": {
    title: "고향의 봄",
    key: "D 장조",
    lines: [
      { segments: [
        { chord: "D", lyric: "나의 살던 " },
        { chord: "G", lyric: "고향은 " },
        { chord: "D", lyric: "꽃 피는 " },
        { chord: "A", lyric: "산골" },
      ]},
      { segments: [
        { chord: "D", lyric: "복숭아꽃 " },
        { chord: "G", lyric: "살구꽃 " },
        { chord: "A", lyric: "아기 " },
        { chord: "D", lyric: "진달래" },
      ]},
      { segments: [
        { chord: "D", lyric: "울긋불긋 " },
        { chord: "G", lyric: "꽃대궐 " },
        { chord: "D", lyric: "차린 " },
        { chord: "A", lyric: "동네" },
      ]},
      { segments: [
        { chord: "G", lyric: "그 속에서 " },
        { chord: "D", lyric: "놀던 때가 " },
        { chord: "A", lyric: "그립 " },
        { chord: "D", lyric: "습니다" },
      ]},
    ],
  },

  "봄나들이": {
    title: "봄나들이",
    key: "E 장조",
    lines: [
      { segments: [
        { chord: "E", lyric: "봄바람 " },
        { chord: "A", lyric: "살랑살랑 " },
        { chord: "E", lyric: "불어오면" },
      ]},
      { segments: [
        { chord: "E", lyric: "꽃들이 " },
        { chord: "A", lyric: "방긋방긋 " },
        { chord: "B", lyric: "피어나요" },
      ]},
      { segments: [
        { chord: "A", lyric: "새들은 " },
        { chord: "E", lyric: "지저귀며 " },
        { chord: "A", lyric: "날아다니고" },
      ]},
      { segments: [
        { chord: "E", lyric: "우리는 " },
        { chord: "B", lyric: "봄나들이 " },
        { chord: "E", lyric: "떠나요" },
      ]},
    ],
  },

  "과수원 길": {
    title: "과수원 길",
    key: "F 장조",
    lines: [
      { segments: [
        { chord: "F", lyric: "동구 밖 " },
        { chord: "C", lyric: "과수원 길 " },
        { chord: "F", lyric: "아카시아 꽃이 피면" },
      ]},
      { segments: [
        { chord: "F", lyric: "하이얀 " },
        { chord: "Bb", lyric: "꽃 이파리 " },
        { chord: "C", lyric: "눈송이처럼 " },
        { chord: "F", lyric: "날리고" },
      ]},
      { segments: [
        { chord: "Bb", lyric: "향긋한 " },
        { chord: "F", lyric: "꽃 냄새가 " },
        { chord: "C", lyric: "실바람을 타고 " },
        { chord: "F", lyric: "와" },
      ]},
      { segments: [
        { chord: "C", lyric: "둘이서 " },
        { chord: "F", lyric: "거닐던 " },
        { chord: "C", lyric: "그 길을 " },
        { chord: "F", lyric: "난 못 잊어" },
      ]},
    ],
  },

  "학교종": {
    title: "학교종",
    key: "G 장조",
    lines: [
      { segments: [
        { chord: "G", lyric: "학교종이 " },
        { chord: "D", lyric: "땡땡땡 " },
        { chord: "G", lyric: "어서 모이" },
        { chord: "D", lyric: "자" },
      ]},
      { segments: [
        { chord: "G", lyric: "선생님이 " },
        { chord: "D", lyric: "우리를 " },
        { chord: "C", lyric: "기다리 " },
        { chord: "G", lyric: "신다" },
      ]},
      { segments: [
        { chord: "G", lyric: "학교종이 " },
        { chord: "D", lyric: "땡땡땡 " },
        { chord: "G", lyric: "어서 모이" },
        { chord: "D", lyric: "자" },
      ]},
      { segments: [
        { chord: "G", lyric: "사이좋게 " },
        { chord: "C", lyric: "공부하세 " },
        { chord: "D", lyric: "상냥하게 " },
        { chord: "G", lyric: "배우자" },
      ]},
    ],
  },

  "우리의 소원": {
    title: "우리의 소원",
    key: "A 장조",
    lines: [
      { segments: [
        { chord: "A", lyric: "우리의 " },
        { chord: "E", lyric: "소원은 " },
        { chord: "A", lyric: "통일" },
      ]},
      { segments: [
        { chord: "A", lyric: "꿈에도 " },
        { chord: "D", lyric: "소원은 " },
        { chord: "E", lyric: "통일" },
      ]},
      { segments: [
        { chord: "A", lyric: "이 정성 " },
        { chord: "D", lyric: "다해서 " },
        { chord: "A", lyric: "통일" },
      ]},
      { segments: [
        { chord: "D", lyric: "통일이여 " },
        { chord: "A", lyric: "어서 " },
        { chord: "E", lyric: "오라 " },
        { chord: "A", lyric: "통일" },
      ]},
    ],
  },

  "뱃노래": {
    title: "뱃노래",
    key: "C 단조",
    lines: [
      { segments: [
        { chord: "Cm", lyric: "배 떠라 " },
        { chord: "Fm", lyric: "배 떠라 " },
        { chord: "Cm", lyric: "흰 돛대 달고" },
      ]},
      { segments: [
        { chord: "Cm", lyric: "파도를 " },
        { chord: "G", lyric: "헤치며 " },
        { chord: "Cm", lyric: "나아가자" },
      ]},
      { segments: [
        { chord: "Cm", lyric: "어기야 " },
        { chord: "Fm", lyric: "디야 " },
        { chord: "G", lyric: "어기야 " },
        { chord: "Cm", lyric: "디야" },
      ]},
      { segments: [
        { chord: "Fm", lyric: "우리도 " },
        { chord: "Cm", lyric: "힘차게 " },
        { chord: "G", lyric: "살아가 " },
        { chord: "Cm", lyric: "자" },
      ]},
    ],
  },

  "밀양 아리랑": {
    title: "밀양 아리랑",
    key: "D 단조",
    lines: [
      { segments: [
        { chord: "Dm", lyric: "날 좀 보소 " },
        { chord: "Am", lyric: "날 좀 보소 " },
        { chord: "Dm", lyric: "날 좀 보소" },
      ]},
      { segments: [
        { chord: "Dm", lyric: "동지 섣달 " },
        { chord: "Gm", lyric: "꽃 본 듯이 " },
        { chord: "Am", lyric: "날 " },
        { chord: "Dm", lyric: "봐요" },
      ]},
      { segments: [
        { chord: "C", lyric: "아리아리랑 " },
        { chord: "Dm", lyric: "쓰리쓰리랑 " },
        { chord: "Am", lyric: "아라리가 " },
        { chord: "Dm", lyric: "났네" },
      ]},
      { segments: [
        { chord: "C", lyric: "아리랑 고개로 " },
        { chord: "Dm", lyric: "날 " },
        { chord: "Am", lyric: "넘겨 " },
        { chord: "Dm", lyric: "주소" },
      ]},
    ],
  },

  "아리랑": {
    title: "아리랑",
    key: "E 단조",
    lines: [
      { segments: [
        { chord: "Em", lyric: "아리랑 " },
        { chord: "B7", lyric: "아리랑 " },
        { chord: "Em", lyric: "아라리요" },
      ]},
      { segments: [
        { chord: "Em", lyric: "아리랑 " },
        { chord: "Am", lyric: "고개를 " },
        { chord: "B7", lyric: "넘어 " },
        { chord: "Em", lyric: "간다" },
      ]},
      { segments: [
        { chord: "Em", lyric: "나를 버리고 " },
        { chord: "Am", lyric: "가시는 " },
        { chord: "B7", lyric: "님은" },
      ]},
      { segments: [
        { chord: "Em", lyric: "십리도 못 가서 " },
        { chord: "B7", lyric: "발병 " },
        { chord: "Em", lyric: "난다" },
      ]},
    ],
  },

  "자장가": {
    title: "자장가",
    key: "A 단조",
    lines: [
      { segments: [
        { chord: "Am", lyric: "자장 자장 " },
        { chord: "Dm", lyric: "자장 자장 " },
        { chord: "Am", lyric: "우리 애기 " },
        { chord: "E", lyric: "자장" },
      ]},
      { segments: [
        { chord: "Am", lyric: "꿈나라로 " },
        { chord: "Dm", lyric: "가거라 " },
        { chord: "E", lyric: "곱게 " },
        { chord: "Am", lyric: "자장" },
      ]},
      { segments: [
        { chord: "Am", lyric: "자장 자장 " },
        { chord: "Dm", lyric: "자장 자장 " },
        { chord: "Am", lyric: "우리 애기 " },
        { chord: "E", lyric: "자장" },
      ]},
      { segments: [
        { chord: "Am", lyric: "엄마 품에 " },
        { chord: "Dm", lyric: "안겨서 " },
        { chord: "E", lyric: "편히 " },
        { chord: "Am", lyric: "자장" },
      ]},
    ],
  },
}
