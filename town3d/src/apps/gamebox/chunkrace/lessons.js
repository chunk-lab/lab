import {phrases} from './language.js';
import {randomSource} from './tracks.js';

// Each row groups words of the same category, with one unambiguous reading per choice.
const raw=`wheel 車輪|engine エンジン|fuel 燃料|road 道路|bridge 橋|corner 角|light 光|mirror 鏡|driver 運転手|passenger 乗客|seat 座席|brake ブレーキ
sky 空|star 星|cloud 雲|wind 風|rain 雨|snow 雪|ice 氷|sun 太陽|moon 月|fire 火|storm 嵐|shadow 影
beach 砂浜|river 川|forest 森|hill 丘|island 島|mountain 山|lake 湖|tree 木|grass 草|flower 花|sea 海|rock 岩
window 窓|garden 庭|kitchen 台所|desk 机|chair いす|clock 時計|pencil 鉛筆|key 鍵|letter 手紙|floor 床|door ドア|book 本
school 学校|station 駅|store 店|library 図書館|park 公園|hospital 病院|city 都市|village 村|airport 空港|town 町|hotel ホテル|pool プール
fast 速い|slow 遅い|heavy 重い|easy 簡単な|safe 安全な|strong 強い|warm 暖かい|cold 冷たい|bright 明るい|dark 暗い|wide 広い|narrow 狭い
high 高い|low 低い|long 長い|short 短い|new 新しい|old 古い|small 小さい|big 大きい|hard 硬い|soft 柔らかい|deep 深い|shallow 浅い
run 走る|jump 跳ぶ|fly 飛ぶ|swim 泳ぐ|drive 運転する|walk 歩く|stop 止まる|wait 待つ|hide 隠れる|throw 投げる|win 勝つ|fall 落ちる
eat 食べる|drink 飲む|sleep 眠る|sing 歌う|read 読む|write 書く|buy 買う|sell 売る|open 開ける|close 閉める|help 助ける|build 建てる
first 最初の|last 最後の|next 次の|right 右|left 左|front 前|back 後ろ|today 今日|tomorrow 明日|yesterday 昨日|always いつも|sometimes ときどき`;
export const words=raw.split(/\n|\|/).map((s,i)=>{const [phrase,ja]=s.split(' ');return {id:1000+i,phrase,ja,word:true};});
const road=`He _ to school.|goes go going|彼は学校へ行く
She _ a red car.|has have having|彼女は赤い車を持っている
We _ ready.|are am is|僕たちは準備ができた
I _ a driver.|am is are|私はドライバーだ
I can _ fast.|run ran runs|私は速く走れる
She can _ high.|jump jumps jumped|彼女は高く跳べる
Look _ the sky.|at on of|空を見て
Let's _ together.|go goes went|一緒に行こう
He is _ now.|driving drive drives|彼は今運転中だ
They _ a car.|have has having|彼らは車を持っている
We _ here yesterday.|were am is|僕たちは昨日ここにいた
I want _ win.|to in for|勝ちたい
They can _ now.|stop stops stopping|彼らはもう止まれる
She _ the race yesterday.|won wins win|彼女は昨日レースに勝った
This _ my car.|is am are|これは私の車だ
I _ two brothers.|have has having|私には兄弟が二人いる
He _ very fast.|runs run running|彼はとても速く走る
It _ raining now.|is am are|今、雨が降っている
We can _ here.|swim swims swam|ここで泳げるよ
They are _ fast.|going goes go|彼らは速く進んでいる
You _ my friend.|are is am|君は僕の友達だ
I _ my bike yesterday.|rode ride rides|昨日自転車に乗った
She _ blue eyes.|has have having|彼女の目は青い
I like _ swim.|to on by|泳ぐのが好きだ
He _ not drive.|does do are|彼は運転しない
_ you ready?|Are Is Am|準備はいい？
We _ to the park yesterday.|went go goes|昨日公園に行った
I am _ home.|going goes go|家に帰るところだ
The dogs _ hungry.|are is am|犬たちはおなかがすいている
She _ at school today.|is are am|彼女は今日学校にいる
I _ hungry now.|am is are|今おなかがすいている
Let's _ a bridge.|build builds built|橋を造ろう
He can _ a bike.|ride rode rides|彼は自転車に乗れる
We _ a team.|are is am|僕たちは仲間だ
Can you _ me?|help helps helped|手伝ってくれる？
I saw _ apple.|an a to|リンゴを一つ見た
I _ a book last night.|read reads reading|昨夜、本を読んだ
She _ a song every day.|sings sing singing|彼女は毎日歌う
He _ a dog.|has have having|彼は犬を飼っている
I _ from Japan.|am are is|日本から来ました
She _ faster than me.|is am are|彼女は私より速い
I can _ the sea.|see sees saw|海が見える
Let's _ the door.|open opens opened|ドアを開けよう
I will _ tomorrow.|come comes came|明日来るよ
They _ the bus every day.|take takes taking|彼らは毎日バスに乗る
He _ a letter yesterday.|wrote writes write|彼は昨日手紙を書いた
I can _ you.|hear hears heard|君の声が聞こえる
We _ a boat yesterday.|saw see sees|昨日船を見た`;
export const blanks=road.split('\n').map((line,i)=>{
 const [prompt,opts,ja]=line.split('|'),choices=opts.split(' ');
 return {id:2000+i,prompt,choices,ja,phrase:prompt.replace('_',choices[0])};
});
export const starts=['I can jump','I can fly','I can drive','I can hide','I can speed up','I can disappear','I can jump high','I can jump twice','I can grow bigger',"I'm hungry","I'm ready","I'm flying","I'm late","I'm in a hurry","I'm a ghost","I'm catching up","I'll freeze the river","I'll use a shield","I'll use a rocket","I'll throw a snowball","I'll make a wave","I'll drop a trap","I'll summon a storm","I'll eat everything"].map(q=>phrases.find(p=>p.phrase===q));
export const tasks=phrases.filter(n=>n.parts.length>=3||!starts.includes(n));
export const catalogue=[...phrases,...blanks,...words];
export const byId=Object.fromEntries(catalogue.map(n=>[n.id,n]));
export function shuffle(list,rand){
 const out=list.slice();
 for(let j=out.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[out[j],out[k]]=[out[k],out[j]];}
 return out;
}
export function curriculum(seed,laps,level){
 const rand=randomSource(seed^871024), start=shuffle(starts,rand).slice(0,3),answer=Math.floor(rand()*3);
 const pitList=shuffle(tasks.filter(n=>level===0?n.parts.length<=3:n.parts.length>=3),rand);
 const fuelList=shuffle(words,rand);
 const gates=shuffle(blanks,rand).slice(0,laps*5).map(n=>({id:n.id,options:shuffle(n.choices,rand)}));
 const service=Array.from({length:laps},(_,j)=>{
  const task=pitList[j%pitList.length],keys=task.parts.map((_,i)=>i);
  const chunks=shuffle(keys,rand);if(chunks.every((k,i)=>k===i))chunks.push(chunks.shift());
  const fuel=Array.from({length:10},(_,i)=>{
   const n=fuelList[j*10+i],k=Math.floor((n.id-1000)/12)*12;
   const wrong=shuffle(words.slice(k,k+12).filter(v=>v.id!==n.id),rand).slice(0,3);
   return {id:n.id,options:shuffle([n,...wrong],rand).map(q=>q.id)};
  });
  return {id:task.id,chunks,fuel};
 });
 return {start:{options:start.map(q=>q.id),answer,clip:starts.indexOf(start[answer])},gates,service};
}
