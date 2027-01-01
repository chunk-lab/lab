// Stable indices match the actor sprite sheets. Wardrobe changes share one ability.
export const cast=[
 ['sora','そら','雷光ブレイク','THUNDER BOLT','手球が雷をまとい、最初の２球を貫通！','#43efff','#1354ff','雷'],
 ['hana','はな','桜花連弾','PETAL STORM','最初に当てた球から花吹雪！ まわりの３球も弾く。','#ff88c4','#ed206c','桜'],
 ['luna','ルナ','月蝕グラビティ','LUNAR ECLIPSE','動いている的球を近くの穴が引き寄せる。王冠も対象！','#d69bff','#7325dd','月'],
 ['hikari_idol','ヒカリ','スターアンコール','STAR ENCORE','相手の穴を奪えば、もう一度自分の番！','#ffdd45','#f7591a','星'],
 ['koharu','こはる先生','花丸レッスン','PERFECT LINE','最初の的球が、進む方向に近い穴へ軌道修正！','#ffa4dc','#a92d99','満'],
 ['shiori','しおりさん','時のしおり','BOOKMARK','穴を増やせない時や自滅した時は、巻き戻して再挑戦。','#ffc480','#aa512e','時'],
 ['mii','ミイ','ラテアートカーブ','LATTE SWIRL','手球が弧を描く！ スピンを左右にずらして向きを選べる。','#ffac62','#d24425','渦'],
 ['baron','ハッタリ男爵','ミラージャック','MIRROR JACK','最初に色球を入れた穴と、真向かいの穴を同時に奪う！','#d89bff','#6420bc','幻'],
 ['gon','ひろい屋ゴン','お宝回収','TREASURE HUNT','的球に当てると、穴の近くの色球を最大２球吸い込む！','#ffbd4d','#c34f15','宝'],
 ['maru','マルさん','鉄壁リフォーム','IRON FORT','自分の穴をすべて守る！ 次の相手の一打では奪われない。','#83e1ff','#275ad2','守'],
 ['yuzu','ゆず','厄祓いの鈴','SACRED BELL','王冠に手球を当てると、最寄りの相手の穴を白に戻す。','#ff8690','#e21c58','祓'],
 ['chunkkun','チャンクくん','もちもち分身','TRIPLE CLOUD','手球が３つに分かれて同時に飛び出す！','#8ffbff','#009ccc','雲'],
 ['choco','大喜利チョコ','まさかの二段オチ','DOUBLE TAKE','１球目に当てた直後、手球が元の方向にもう一度発射！','#ff9bb6','#ce1a53','笑'],
 ['philosopher','哲学者レオ','王冠のパラドックス','PARADOX','最初に当てた色球と王冠が入れ替わる。色球の位置から決めろ！','#bbcbff','#5b45d2','転'],
 ['shiomi','潮見さん','大潮ストライク','TIDAL WAVE','的球に当たると大波発生！ 全ての的球を打った方向へ流す。','#46ffdb','#0473ba','潮'],
 ['self_mio','ミオ','水鏡ファントム','PHANTOM VEIL','色球をすり抜けて王冠を直接狙える！','#90eeff','#436ae9','透'],
 ['self_ren','レン','疾風リバウンド','GALE DRIVE','手球が最初のクッションで急旋回し、王冠に向かって加速！','#aaff72','#129961','風']
].map(([id,name,skill,move,desc,color,shade,mark],i)=>({id,name,skill,move,desc,color,shade,mark,i}));
