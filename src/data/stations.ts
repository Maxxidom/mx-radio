export interface Station {
  id: number;
  title: string;
  artist: string | null;
  cover: string;
  views: number;
  src: string;
  city: {
    id: number;
    name: string;
  };
}

export const defaultStations: Station[] = [
  {
    id: 7,
    title: "Зайцев FM: RUS",
    artist: "",
    cover: "https://www.radiobells.com/stations/zaycevrus.jpg",
    views: 0,
    src: "http://zaycevfm.cdnvideo.ru/ZaycevFM_rus_256.mp3",
    city: { id: 2, name: "Москва" },
  },
  {
    id: 8,
    title: "Зайцев FM: Поп",
    artist: "",
    cover: "https://www.radiobells.com/stations/zaycevpop.jpg",
    views: 0,
    src: "https://zaycevfm.cdnvideo.ru/ZaycevFM_pop_256.mp3",
    city: { id: 2, name: "Москва" },
  },
  {
    id: 19,
    title: "Зайцев FM: Club",
    artist: null,
    cover: "https://radiobells.com/stations/zaycevclub_70.jpg",
    views: 0,
    src: "https://zaycevfm.cdnvideo.ru/ZaycevFM_club_256.mp3",
    city: { id: 2, name: "Москва" },
  },
  {
    id: 20,
    title: "Зайцев FM: Love",
    artist: null,
    cover: "https://radiobells.com/stations/zaycevlove_70.jpg",
    views: 0,
    src: "https://zaycevfm.cdnvideo.ru/ZaycevFM_holiday_256.mp3",
    city: { id: 2, name: "Москва" },
  },
  {
    id: 21,
    title: "Зайцев FM: Шансон",
    artist: null,
    cover: "https://radiobells.com/stations/zaycevfmshanson_70.jpg",
    views: 0,
    src: "https://zaycevfm.cdnvideo.ru/ZaycevFM_shanson_256.mp3",
    city: { id: 2, name: "Москва" },
  },
  {
    id: 22,
    title: "Зайцев FM: Classic",
    artist: null,
    cover: "https://radiobells.com/stations/zaycevfmclassic_70.jpg",
    views: 0,
    src: "https://zaycevfm.cdnvideo.ru/ZaycevFM_classic_256.mp3",
    city: { id: 2, name: "Москва" },
  },
  {
    id: 34,
    title: "Русская Волна",
    artist: null,
    cover: "https://radiopotok.ru/f/station/512/1543.png",
    views: 0,
    src: "https://rp.amgradio.ru/RuWave48",
    city: { id: 2, name: "Москва" },
  },
  {
    id: 37,
    title: "Балтик Плюс",
    artist: null,
    cover: "https://radiobells.com/stations/balticplus_70.jpg",
    views: 0,
    src: "https://bp.koenig.ru:8443/Baltic_Plus_mp3_128.mp3",
    city: { id: 1, name: "Калининград" },
  },
  {
    id: 38,
    title: "Радио Шансон",
    artist: null,
    cover: "https://top-radio.ru/assets/image/radio/180/shanson.png",
    views: 0,
    src: "https://bp.koenig.ru:8443/Shanson_KLD.mp3",
    city: { id: 1, name: "Калининград" },
  },
  {
    id: 39,
    title: "На семи холмах",
    artist: null,
    cover: "https://top-radio.ru/assets/image/radio/180/7-Na-semi-xolmax.png",
    views: 0,
    src: "https://bp.koenig.ru:8443/Radio_7_KLD.mp3",
    city: { id: 1, name: "Калининград" },
  },
  {
    id: 40,
    title: "Вести FM",
    artist: null,
    cover: "https://top-radio.ru/assets/image/radio/180/vestifm.png",
    views: 0,
    src: "https://icecast-vgtrk.cdnvideo.ru//vestifm_mp3_192kbps",
    city: { id: 1, name: "Калининград" },
  },
  {
    id: 41,
    title: "Ретро FM",
    artist: null,
    cover: "https://top-radio.ru/assets/image/radio/180/retro_fm.png",
    views: 0,
    src: "https://bp.koenig.ru:8443/Retro_FM_KLD.mp3",
    city: { id: 1, name: "Калининград" },
  },
];

export const defaultCities = Array.from(
  new Map(defaultStations.map((s) => [s.city.id, s.city])).values()
);
