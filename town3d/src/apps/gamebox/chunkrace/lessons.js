import {bank,fuelQuestions} from './vocabulary.js';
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
// Short lines from the town and Chunk Chunk lessons, in the same catalogue for review.
const listening=[["This chocolate cake is very sweet.","このチョコレートケーキはとても甘い"],["Ken studies English at home every night.","ケンは毎晩家で英語を勉強する"],["I know the girl with long hair.","私は長い髪の女の子を知っている"],["I usually go to school by bus.","私はふだんバスで学校へ行く"],["My mother was cooking curry at six.","母は6時にカレーを作っていた"],["My best friend can swim very fast.","親友はとても速く泳げる"],["You must finish your homework before dinner.","夕食の前に宿題を終えなければならない"],["Ken gets along with his classmates.","ケンはクラスメートと仲がいい"],["My father gave up smoking last year.","父は去年たばこをやめた"],["My sister is good at drawing pictures.","姉は絵を描くのが得意だ"],["I am interested in Japanese history.","私は日本の歴史に興味がある"],["At first, my brother didn't like natto.","最初は、兄は納豆が好きではなかった"],["The book on the desk is mine.","机の上の本は私のものだ"],["Playing soccer is a lot of fun.","サッカーをするのはとても楽しい"],["I like cats.","私は猫が好きだ"],["She plays tennis on Sundays.","彼女は日曜日にテニスをする"],["We walk to school every day.","私たちは毎日歩いて学校へ行く"],["My dog sleeps on the sofa.","私の犬はソファーの上で眠る"],["He drinks milk in the morning.","彼は朝に牛乳を飲む"],["They live in a small town.","彼らは小さな町に住んでいる"],["The cat is under the table.","その猫はテーブルの下にいる"],["My mother cooks dinner every evening.","母は毎晩夕食を作る"],["You can swim very fast.","あなたはとても速く泳げる"],["The sun rises in the east.","太陽は東からのぼる"],["I watched a movie last night.","私は昨夜映画を見た"],["Ken ate three apples.","ケンはりんごを3つ食べた"],["My friend gave me a nice present.","友だちは私にすてきなプレゼントをくれた"],["I want to visit Kyoto next spring.","私は来年の春に京都を訪れたい"],["She is looking for her glasses.","彼女は眼鏡を探している"],["My father goes to work by bike.","父は自転車で仕事に行く"],["This book is very interesting.","この本はとてもおもしろい"],["I have never seen snow.","私は雪を見たことがない"],["He called me late at night.","彼は夜おそくに私に電話した"],["Please open the window.","どうか窓を開けて"],["My sister made a cake for me.","姉は私のためにケーキを作った"],["I usually get up at seven.","私はたいてい7時に起きる"],["The shop opens at ten on weekdays.","その店は平日は10時に開く"],["Tom can speak three languages.","トムは3つの言語を話せる"],["I will tell you the answer tomorrow.","明日あなたに答えを伝えるつもりだ"],["If it rains we will stay inside.","もし雨が降ったら私たちは室内にいるだろう"],["Everyone was surprised at the news.","みんながその知らせにおどろいた"],["I forgot to bring my umbrella today.","私は今日傘を持ってくるのを忘れた"]].map(([phrase,ja],i)=>({id:4000+i,phrase,ja}));
const stunts=`I can _ high.|jump jumps jumped|高く跳べる|jump
I can _ like a bird.|fly flies flew|鳥のように飛べる|fly
Let's _ together!|fly flying flew|一緒に飛ぼう|fly
I'll _ the river.|freeze froze freezes|川を凍らせるよ|ice
I can _ on ice.|drive drove driving|氷の上を走れる|ice
I'll _ a shield.|use used uses|シールドを使うよ|guard
_ me safe!|Keep Kept Keeps|僕を守って|guard
I'm _ giant!|a an to|僕は巨人だ|giant
I can _ bigger.|grow grew grows|大きくなれる|giant
I'll _ a snowball.|throw threw throws|雪玉を投げるよ|chase
_ the target!|Hit Hits Hitting|的に当てて|chase
Let's _ a rocket!|ride rides rode|ロケットに乗ろう|jet
Time to _ up!|speed sped speeds|加速する時間だ|jet
The wings _ mine.|are is am|この翼は僕のだ|fly
I _ on fire!|am is are|燃えてるぞ|fire
I can _ fast.|go went goes|速く進める|fire
Let's _ higher!|jump jumped jumps|もっと高く跳ぼう|jump
I'm _ ghost!|a an at|僕はおばけだ|ghost
I can _ through.|pass passes passed|すり抜けられる|ghost
_ them away!|Blow Blew Blows|みんなを吹き飛ばせ|shock
I'll _ a wave.|make made makes|波を起こすよ|shock`;
export const tricks=stunts.split('\n').map((line,i)=>{
 const [prompt,opts,ja,power]=line.split('|'),choices=opts.split(' ');
 return {id:3000+i,prompt,choices,ja,power,phrase:prompt.replace('_',choices[0])};
});
export const tasks=phrases.filter(n=>n.parts.length===3&&new Set(n.parts).size===3);
const voiced=[...phrases,...blanks,...words,...tricks,...listening];
const keys=new Set();
export const starts=voiced.filter(n=>{
 const k=n.phrase.toLowerCase().replace(/[^a-z]/g,'');
 if(keys.has(k))return false;
 keys.add(k);return true;
});
// Audio cue indices remain tied to the original recorded list. Notebook
// totals count a spelling once even if it occurs in several parts of speech.
const collected=new Map(voiced.map(n=>[n.phrase,n]));
for(const n of bank)if(!collected.has(n.phrase))collected.set(n.phrase,n);
export const catalogue=[...collected.values()];
export const byId=Object.fromEntries([...voiced,...bank].map(n=>[n.id,n]));
export function shuffle(list,rand){
 const out=list.slice();
 for(let j=out.length-1;j>0;j--){const k=Math.floor(rand()*(j+1));[out[j],out[k]]=[out[k],out[j]];}
 return out;
}
export function curriculum(seed,laps,level,plan){
 const rand=randomSource(seed^871024), pick=arr=>arr[Math.floor(rand()*arr.length)];
 const bag=rand()<.23?words:starts.filter(n=>!n.word);
 const first=pick(bag), group=bag.filter(n=>n!==first&&n.ja!==first.ja);
 const wrong=shuffle(group,rand),other=wrong.find(n=>n!==wrong[0]&&n.ja!==wrong[0].ja);
 const start=shuffle([first,wrong[0],other],rand),answer=start.indexOf(first);
 const pitList=shuffle(tasks.filter(n=>n.phrase.length<=(level?34:26)),rand);
 const fuelByLap=fuelQuestions(seed,laps,plan),normal=shuffle(blanks,rand),magic=shuffle(tricks,rand);
 const gates=[];
 for(let i=0;i<laps;i++){
  const draw=names=>{
   const k=magic.findIndex(n=>names.includes(n.power));
   return k<0?pick(tricks.filter(n=>names.includes(n.power))):magic.splice(k,1)[0];
  };
  const seq=[draw(['jump','jet','giant','fire']),normal.pop(),draw(['fly','ice']),draw(['chase','shock','giant','ghost']),normal.pop(),draw(['fire','jet','fly','jump'])];
  for(const n of seq)gates.push({id:n.id,options:shuffle(n.choices,rand),power:n.power||pick(['guard','boost','jet'])});
 }
 const service=Array.from({length:laps},(_,j)=>{
  const task=pitList[j%pitList.length],keys=task.parts.map((_,i)=>i);
  const chunks=shuffle(keys,rand);if(chunks.every((k,i)=>k===i))chunks.push(chunks.shift());
  const fuel=fuelByLap[j];
  return {id:task.id,chunks,fuel};
 });
 return {start:{options:start.map(q=>q.id),answer,clip:starts.indexOf(start[answer])},gates,service};
}
