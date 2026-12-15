// 絵のURLだけ用意し、実際に釣りを開いたときに画像を読む。
const base = new URL('album/', document.currentScript?.src || document.baseURI);
export const pondArt = name => new URL('pond/' + name + '.webp?v=1', base).href;
const ids = 'motsugo funa oikawa bluegill haze zarigani medaka kingyo koi herabuna bass aji nijimasu saba namazu unagi raigyo hirame fugu tako kumanomi kurage tai tatsu sake kingoi nushi maguro ryugu'.split(' ');
export const FIMG = Object.fromEntries(ids.map(id => [id,
  [0, 1, 2].map(i => new URL('fish/' + id + '_' + i + '.webp?v=1', base).href)
]));
