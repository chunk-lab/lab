// タウンチェイスの場所・人・英語の文。遊びの決まり(match.js)と、声を作る道具(tools/gen_chase_voice.py)と、表を作る道具(tools/gen_chase.mjs)が、ここだけを見る。
// 放送で言う「だいたいの場所」。en は near のあとに続く形
export const AREAS_EN = [
  { id: 'school', x: 0, z: -57, r: 6, ja: '学校', en: 'the school' },
  { id: 'library', x: 10, z: -25, r: 6, ja: '図書館', en: 'the library' },
  { id: 'fountain', x: 0, z: 0, r: 10, ja: '噴水', en: 'the fountain' },
  { id: 'shrine', x: -45, z: -19, r: 12, ja: '神社', en: 'the shrine' },
  { id: 'park', x: 41, z: 19, r: 16, ja: '公園', en: 'the park' },
  { id: 'game', x: -11, z: 25, r: 6, ja: 'ゲームセンター', en: 'the game center' },
  { id: 'home', x: 11, z: 25, r: 6, ja: 'ホームセンター', en: 'the home center' },
  { id: 'cafe', x: -11, z: 48, r: 6, ja: 'カフェ', en: 'the café' },
  { id: 'cinema', x: 11, z: 48, r: 6, ja: '映画館', en: 'the movie theater' },
  { id: 'bus', x: -58, z: 5, r: 8, ja: 'バス停', en: 'the bus stop' },
  { id: 'house', x: 30, z: -8, r: 7, ja: 'あなたの家', en: 'your house' },
  { id: 'ne', x: 46, z: -45, r: 14, ja: '北東の家のあたり', en: 'the houses in the northeast' },
  { id: 'nw', x: -46, z: -52, r: 14, ja: '北西の家のあたり', en: 'the houses in the northwest' },
  { id: 'se', x: 46, z: 52, r: 14, ja: '南東の家のあたり', en: 'the houses in the southeast' },
  { id: 'sw', x: -44, z: 45, r: 14, ja: '南西の家のあたり', en: 'the houses in the southwest' },
];
export const JAIL = { x: 7.6, z: 6.6, half: 1.9 };
// 決まった場所(前・裏・となり・あいだ)。[x, z]
export const POINTS = {
  jail: [7.6, 10.2], schoolFront: [0, -55], schoolBack: [15, -72], libFront: [2.5, -25], libBack: [20.5, -25], cinFront: [3, 48], cinBack: [19, 48], cafeFront: [-3, 45], cafeBack: [-19, 48],
  gameBack: [-20, 25], homeBack: [19.5, 25], between1: [11, 36], between2: [-11, 36], pond: [42.6, 23.4], shrineFront: [-45, -8], bus: [-56, 5], house: [30, -3.5], fountain: [-6, -2],
};
// 鍵がある場所
export const KEYS = [
  { at: 'libBack', en: 'The key is behind the library!', ja: '鍵は図書館の裏' },
  { at: 'cinBack', en: 'The key is behind the movie theater!', ja: '鍵は映画館の裏' },
  { at: 'cafeBack', en: 'The key is behind the café!', ja: '鍵はカフェの裏' },
  { at: 'pond', en: 'The key is by the pond in the park!', ja: '鍵は公園の池のそば' },
  { at: 'between1', en: 'The key is between the home center and the movie theater!', ja: '鍵はホームセンターと映画館の間' },
  { at: 'between2', en: 'The key is between the game center and the café!', ja: '鍵はゲームセンターとカフェの間' },
  { at: 'shrineFront', en: 'The key is in front of the shrine!', ja: '鍵は神社の前' },
  { at: 'schoolFront', en: 'The key is in front of the school!', ja: '鍵は学校の前' },
];
// 秘密の扉。町に最初から全部立っていて、鍵が合うのは1つだけ(どれかは、鍵を取った時に英語で言われる)
export const DOORS = [
  { at: 'libBack', en: 'The secret door is behind the library!', ja: '秘密の扉は図書館の裏' },
  { at: 'libFront', en: 'The secret door is in front of the library!', ja: '秘密の扉は図書館の前' },
  { at: 'cinBack', en: 'The secret door is behind the movie theater!', ja: '秘密の扉は映画館の裏' },
  { at: 'cinFront', en: 'The secret door is in front of the movie theater!', ja: '秘密の扉は映画館の前' },
  { at: 'cafeBack', en: 'The secret door is behind the café!', ja: '秘密の扉はカフェの裏' },
  { at: 'cafeFront', en: 'The secret door is in front of the café!', ja: '秘密の扉はカフェの前' },
  { at: 'homeBack', en: 'The secret door is behind the home center!', ja: '秘密の扉はホームセンターの裏' },
  { at: 'between1', en: 'The secret door is between the home center and the movie theater!', ja: '秘密の扉はホームセンターと映画館の間' },
  { at: 'gameBack', en: 'The secret door is behind the game center!', ja: '秘密の扉はゲームセンターの裏' },
  { at: 'between2', en: 'The secret door is between the game center and the café!', ja: '秘密の扉はゲームセンターとカフェの間' },
  { at: 'pond', en: 'The secret door is by the pond in the park!', ja: '秘密の扉は公園の池のそば' },
  { at: 'shrineFront', en: 'The secret door is in front of the shrine!', ja: '秘密の扉は神社の前' },
];
// ミッション。alarm=正しいほうの警報を止める(wrong は、もう1つの警報) / bag=運ぶ / avoid=近づかない
export const MISSIONS = [
  { id: 'a0', kind: 'alarm', at: 'libBack', wrong: 'libFront', en: 'Turn off the alarm behind the library!', ja: '図書館の裏の警報を止めろ' },
  { id: 'a1', kind: 'alarm', at: 'cinFront', wrong: 'cinBack', en: 'Turn off the alarm in front of the movie theater!', ja: '映画館の前の警報を止めろ' },
  { id: 'a2', kind: 'alarm', at: 'cafeBack', wrong: 'cafeFront', en: 'Turn off the alarm behind the café!', ja: 'カフェの裏の警報を止めろ' },
  { id: 'b0', kind: 'bag', at: 'schoolFront', to: 'fountain', en: 'Pick up the red bag at the school and take it to the fountain!', ja: '学校の赤いかばんを噴水へ運べ' },
  { id: 'b1', kind: 'bag', at: 'pond', to: 'house', en: 'Pick up the red bag by the pond and take it to your house!', ja: '池のそばの赤いかばんを、あなたの家へ運べ' },
  { id: 'b2', kind: 'bag', at: 'bus', to: 'shrineFront', en: 'Pick up the red bag at the bus stop and take it to the shrine!', ja: 'バス停の赤いかばんを神社へ運べ' },
  { id: 'v0', kind: 'avoid', area: 4, en: 'All hunters are heading for the park. Stay away from there!', ja: 'ハンター全員が公園へ向かう。近づくな' },
  { id: 'v1', kind: 'avoid', area: 2, en: 'All hunters are heading for the fountain. Stay away from there!', ja: 'ハンター全員が噴水へ向かう。近づくな' },
  { id: 'v2', kind: 'avoid', area: 0, en: 'All hunters are heading for the school. Stay away from there!', ja: 'ハンター全員が学校へ向かう。近づくな' },
];
// 人の見た目(1つの見た目に、逃走者1人と町人1人)。the one with … で言い分ける
export const LOOKS = [
  { key: 'sora', name: 'そら', en: 'blue hair', ja: '青い髪の人' },
  { key: 'hana', name: 'はな', en: 'pink hair', ja: 'ピンクの髪の人' },
  { key: 'baron', name: '男爵', en: 'a tall purple hat', ja: '高い紫の帽子の人' },
  { key: 'maru', name: 'マル', en: 'a blue bandana', ja: '青いバンダナの人' },
  { key: 'mii', name: 'ミイ', en: 'an orange ponytail', ja: 'オレンジのポニーテールの人' },
  { key: 'yuzu', name: 'ゆず', en: 'long black hair', ja: '長い黒髪の人' },
  { key: 'suna', name: '潮見', en: 'a green hat', ja: '緑の帽子の人' },
  { key: 'koharu', name: 'こはる', en: 'glasses', ja: 'めがねの人' },
];
// 声の文: [id, 文, だれ]。w=仲間のひそひそ無線(逃走者だけ) h=本部の指令(ハンターだけ) p=町の放送(全員)
export const LINES = [
  ...LOOKS.map((l, i) => ['chg' + i, `The one with ${l.en} is changing!`, 'w']),
  ...AREAS_EN.map((a, i) => ['near' + i, `Look near ${a.en}.`, 'w']),
  ...KEYS.map((k, i) => ['key' + i, k.en, 'w']), ...DOORS.map((d, i) => ['door' + i, d.en, 'w']),
  ...LOOKS.map((l, i) => ['has' + i, `The one with ${l.en} has the key!`, 'h']),
  ...MISSIONS.map(m => ['mis' + m.id, m.en, 'w']),
  ['saved', 'They are back to normal. Nice work!', 'w'], ['gotkey', 'You have the key!', 'w'], ['drop', 'The key is on the ground!', 'w'], ['locked', 'Wrong door! Try another one!', 'w'], ['revr', 'Now it is your turn! Go and get the hunters!', 'w'], ['revh', 'They are coming for you! Run!', 'h'], ['done', 'Mission complete!', 'w'], ['wrong', 'Wrong one! They heard you. Run!', 'w'], ['stay', 'You are staying too long. Move!', 'w'], ['warned', 'Thanks for the warning! I will get out of here.', 'w'],
  ...AREAS_EN.map((a, i) => ['rpt' + i, `A runner is near ${a.en}!`, 'h']),
  ...AREAS_EN.map((a, i) => ['go' + i, `Go to ${a.en}! A runner is there!`, 'h']),
  ['some', 'The runners are up to something. Stay alert.', 'h'],
  ['start', 'Three. Two. One. Run!', 'p'], ['newh', 'A new hunter is on the street!', 'p'], ['retire', 'One hunter is out of the game!', 'p'], ['caught', 'A runner has been caught!', 'p'], ['open', 'Someone has escaped from the jail!', 'p'], ['last', 'One minute left!', 'p'], ['count', 'Ten. Nine. Eight. Seven. Six. Five. Four. Three. Two. One.', 'p'], ['end', 'Time is up!', 'p'],
];
