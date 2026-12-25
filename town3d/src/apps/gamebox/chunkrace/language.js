// A legal path in this trie is an English utterance. Only a terminal node
// can grant an action. Translation is authored per utterance (no MT at runtime).
export const actions={
 boost:['加速','#ffbd20'],jet:['超加速','#ff9738'],jump:['ジャンプ','#45eebd'],fly:['飛行','#65ddff'],
 guard:['バリア','#549afa'],ghost:['すり抜け','#bb9dff'],giant:['巨大化','#ff7b41'],ice:['氷の道','#74efff'],
 shot:['雪玉','#72eaff'],triple:['３連射','#94f3ff'],chase:['追尾弾','#ff7078'],bomb:['スモーク','#cda0ff'],
 trap:['足止め','#ff8ead'],storm:['雨雲','#58b6ff'],fire:['炎ダッシュ','#ff7550'],eat:['吸いこみ','#86e879'],
 shock:['衝撃波','#f190ff'],magnet:['単語磁石','#ff78b0'],shield:['反射','#79ffdf'],draft:['追い風','#66e0ff'],
 dash:['追い上げ','#ffeb60'],clear:['霧ばらい','#f5fcff']
};
export const root={token:'',edges:[],id:0,phrase:''};
export const nodes=[root];
export const phrases=[];
function add(parts,ja,power,rank=1){
 let p=root;
 for(const token of parts){
  let next=p.edges.find(e=>e.token===token);
  if(!next){
   next={id:nodes.length,token,edges:[],phrase:(p.phrase+' '+token).trim()};
   p.edges.push(next);nodes.push(next);
  }
  p=next;
 }
 if(p.power)throw new Error('Duplicate: '+p.phrase);
 Object.assign(p,{ja,power,rank,parts:[...parts]});phrases.push(p);
}
const can='I can',will="I'll",am="I'm";
for(const [verb,ja,power,extras] of [
 ['jump','ジャンプできる','jump',[['high','高く跳べる'],['twice','２回跳べる'],['over obstacles','障害物を飛び越えられる']]],
 ['fly','飛べる','fly',[['higher','もっと高く飛べる'],['over the water','水の上を飛べる'],['like a bird','鳥のように飛べる']]],
 ['speed up','加速できる','boost',[['right now','今すぐ加速できる'],['even more','もっと加速できる']]],
 ['disappear','姿を消せる','ghost',[['for a moment','少しの間、姿を消せる'],['in a flash','一瞬で姿を消せる']]],
 ['grow','大きくなれる','giant',[['bigger','もっと大きくなれる'],['in an instant','一瞬で大きくなれる']]],
 ['drive','運転できる','boost',[['faster','もっと速く走れる'],['like a pro','プロのように運転できる']]],
 ['catch up','追いつける','dash',[['with you','君に追いつける'],['with the leader','先頭に追いつける']]],
 ['hide','隠れられる','ghost',[['in the fog','霧に身を隠せる'],['from you','君から隠れられる']]],
 ['race','レースができる','draft',[['against you','君と競える'],['like the wind','風のように駆けられる']]]
]){
 add([can,verb],ja,power);
 for(const [end,meaning] of extras)add([can,verb,end],meaning,power,2);
}
add([can,'jump','high','and fly'],'高く跳んで飛べる','fly',3);
add([can,'fly','higher','than you'],'君よりも高く飛べる','fly',3);
add([can,'drive','faster','than you'],'君より速く走れる','jet',3);
for(const [verb,objects] of [
 ['throw',[['a snowball','雪玉を投げるよ','shot'],['three snowballs','雪玉を３つ投げるよ','triple'],['a smoke bomb','煙幕弾を投げるよ','bomb']]],
 ['drop',[['a snowball','雪玉を落とすよ','trap'],['a smoke bomb','煙幕弾を落とすよ','bomb'],['a trap','わなを置くよ','trap']]],
 ['freeze',[['the water','水を凍らせるよ','ice'],['the road','道路を凍らせるよ','ice'],['the river','川を凍らせるよ','ice']]],
 ['use',[['a shield','盾を使うよ','guard'],['a magnet','磁石を使うよ','magnet'],['a rocket','ロケットを使うよ','jet']]],
 ['summon',[['a storm','嵐を呼ぶよ','storm'],['a cloud','雲を呼ぶよ','fly'],['a strong wind','強い風を呼ぶよ','draft']]],
 ['make',[['a shield','盾を作るよ','guard'],['a wave','波を起こすよ','shock'],['an ice bridge','氷の橋を作るよ','ice']]],
 ['block',[['your attack','君の攻撃を防ぐよ','guard'],['the snowballs','雪玉を防ぐよ','shield']]],
 ['clear',[['the way','道をあけるよ','clear'],['the fog','霧を晴らすよ','clear']]],
 ['collect',[['the words','単語を集めるよ','magnet'],['every word','単語を全部集めるよ','magnet']]],
 ['eat',[['everything','何でも食べるよ','eat'],['all the snowballs','雪玉を全部食べるよ','eat']]]
]){
 for(const [obj,meaning,power] of objects){
  add([will,verb,obj],meaning,power);
  if(verb!=='throw') add([will,verb,obj,'right now'],'今すぐ'+meaning,power,2);
 }
}
for(const obj of ['a snowball','three snowballs','a smoke bomb']){
 const label={'a snowball':'雪玉を','three snowballs':'雪玉を３つ','a smoke bomb':'煙幕弾を'}[obj];
 for(const [who,j] of [['at the leader','先頭を狙って'],['at you','君を狙って']])
  add([will,'throw',obj,who],j+label+'投げるよ',obj==='a smoke bomb'?'bomb':'chase',2);
}
for(const [adj,meaning,power] of [
 ['hungry','おなかがすいた','eat'],['late','遅れちゃった','dash'],['on fire','絶好調だ','fire'],['a ghost','おばけだよ','ghost'],
 ['ready','準備はできた','boost'],['a giant','巨人だよ','giant'],['in a hurry','急いでるんだ','jet'],
 ['invincible','無敵だ','guard'],['flying','飛んでるよ','fly'],['getting bigger','大きくなってきた','giant'],
 ['catching up','追いついてきたよ','dash'],['going fast','速く走っているよ','boost']
]){
 add([am,adj],meaning,power);
}
for(const [adj,end,ja] of [
 ['hungry','for more','まだまだ物足りない'],['late','for school','学校に遅れちゃった'],['late','for the race','レースに遅れちゃった'],
 ['ready','to go','出発の準備はできた'],['ready','to race','レースの準備はできた'],['flying','over the water','水の上を飛んでるよ'],
 ['flying','through the air','空を飛んでるよ'],['catching up','with you','君に追いついてきたよ'],['catching up','with the leader','先頭に追いついてきたよ'],
 ['getting bigger','and bigger','どんどん大きくなってきた'],['a giant','now','今の僕は巨人だ'],['invincible','for a while','しばらくは無敵だ']
])add([am,adj,end],ja,root.edges[2].edges.find(x=>x.token===adj).power,2);
add(['Let’s','go'],'行こう','boost');
add(['Let’s','go','faster'],'もっと速く行こう','jet',2);
add(['Let’s','fly'],'飛ぼう','fly');
add(['Let’s','fly','together'],'一緒に飛ぼう','fly',2);
add(['Let’s','race'],'競争しよう','draft');
add(['Let’s','race','to the finish'],'ゴールまで競争しよう','draft',2);
export const gloss={'I can':'〜できる',"I'll":'〜するよ',"I'm":'私は〜','Let’s':'〜しよう',throw:'投げる',drop:'落とす',use:'使う',freeze:'凍らせる',make:'作る',summon:'呼び出す',clear:'取り除く',block:'防ぐ',collect:'集める',eat:'食べる'};
export const distractors={'I can':['flying','jumps','to drive','goes'],"I'll":['a trap','throwing','to block','uses'],"I'm":['goes','a hungry','can fly','are ready'],'Let’s':['to go','flying','goes']};
export const explain=n=>n.ja||gloss[n.token]||'';

