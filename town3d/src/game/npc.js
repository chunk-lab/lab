import { addresses, frontStep, homeRoute } from './addresses.js';
// 町の住人。時刻ごとの予定(schedule)に合わせて道すじを歩き、話しかけると会話する
import { makeCharacter, makeChunkkun, LOOKS } from '../world/character.js';
import { useGlb, GLB_MODELS, useChunkkunGlb } from '../world/glbchar.js';
import { PLACES } from '../world/town_data.js';
import { angleLerp } from '../core/core.js';

// 予定は [時, 場所, 'in'(建物の中=見えない)]。時間帯ごとに、町に出ているのは5〜6人(早朝・午前・昼・夕方・夜・深夜で顔ぶれが変わる)。台詞は時間帯ごと。menu は会話の選択肢
// adultTalk:false = その人とは「おとなトーク」を使わない(会話の設定。年齢の設定ではない。ゆずは大人なので付けない)
export const RESIDENTS = [
  {
    // そら君:英語の相談役。単語や表現を聞くと、例文・場面・ちがい・練習のしかたをノートにまとめてくれる
    id: 'sora', name: 'そら', yomi: 'そら', role: '英語の相談役', look: LOOKS.sora, adultTalk: false, companion: true, icon: '🧢',
    personaOut: '気さくで面倒見のいい男の子。ちょっと照れ屋だけど、話しはじめると止まらない。ゲームと散歩と甘いものが好き。「〜だよ」「〜じゃん」と話す。いまは英語の先生役ではなく、ふつうの友だちとして話す。',
    homeLines: { enter: ['おじゃましまーす。へぇ、いい部屋じゃん', 'お、ここが家? 落ちつくね'], sit: ['となり、すわるよ', 'ふかふかだな〜'], lie: ['ベッドでごろーん…やば、寝そう'], goro: ['床ごろごろ、けっこういいじゃん', 'ふぁ〜、天井ってこんな色だったんだ'], talkLie: ['こうしてると、なんか話しやすいね', 'ねえ、最近どう?'], talk: ['なに話す?', 'いい部屋だね'] },
    persona: '英語が大好きな、気さくで面倒見のいい男の子。「〜だよ」「〜じゃん」と話す。人に教えるのが好きで、むずかしいことも、たとえ話でわかりやすく言いかえる。',
    tips: ["「How do you say 〜 in English?」で『〜って英語で何て言うの?』って聞けるよ", "「I see.」は『なるほど』。あいづちの定番だよ", "迷ったら、まず短い文で言ってみる。それが一番の近道じゃん", "「Could you say that again?」で『もう一回言って』。聞き返すのは全然はずかしくないよ", "単語は、例文ごと覚えると忘れにくいんだ"],
    schedule: [[0, 'home', 'in'], [8, 'school'], [12, 'library'], [16, 'home', 'in']],
    lines: { morning: ['おはよう! 今日はどんな英語を使ってみる?', '朝は単語を覚えるのにいい時間なんだって。'], day: ['気になる単語や言い方があったら、なんでも聞いてよ。', '図書館で英語の本を読んでたんだ。'], evening: ['今日おぼえた英語、ひとつ使ってみた?', 'わかんない表現あったら、まとめてあげるよ。'], night: ['夜ふかしして英語の動画見ちゃうんだよね。'] },
    menu: [{ label: '英語の相談をする', act: 'consult' }, { label: 'そら君ノートを見る', act: 'soranote' }, { label: '一緒に歩こう', act: 'follow' }, { label: 'カフェでデートする', act: 'date' }, { label: '家においでよ', act: 'invite' }],
  },
  {
    // はなちゃん:おしゃべり好き。自由に話せて、一緒に歩いたり、カフェでデートしたりできる
    id: 'hana', name: 'はな', yomi: 'はな', role: 'おしゃべり好きの女の子', look: LOOKS.hana, free: true, companion: true, icon: '🎀',
    homeLines: { enter: ['おじゃましま〜す!', 'わぁ、ここがあなたの家?', 'おじゃまします〜。いい部屋!'], sit: ['となり、すわるね〜', 'ふかふかだ!'], lie: ['えへへ、ならんでごろ〜ん', 'ベッドふかふか〜!'], goro: ['ごろ〜ん。床ひんやりしてきもちい〜', 'ふぁ〜、ねむくなっちゃう', 'こうやってゴロゴロするの、すき'], talkLie: ['ねえねえ、天井見てると落ちつくね', 'こうしてると、なんでも話せちゃう気がする', 'ふふ、ゴロゴロ最高〜'], talk: ['おじゃましてま〜す。なに話す?', 'いいお部屋だね!'] },
    persona: '明るくて、ちょっとおっちょこちょいな女の子。好奇心が強く、町のうわさや季節のことをよく知っている。話すのが大好きで、相手の話にも本気で興味を持つ。「〜だよね」「〜かも!」とくだけた話し方。',
    tips: ["ねえねえ、「Guess what!」って『聞いて聞いて!』って意味なんだよ", "「I can't wait!」は『待ちきれない!』。わくわくしてる時に言うの", "「That's so cute!」って、かわいいもの見たらつい言っちゃう", "「No way!」は『うそでしょ!』。びっくりした時にね"],
    schedule: [[0, 'home', 'in'], [8, 'park'], [11, 'cafe'], [14, 'shop'], [16, 'park2'], [20, 'home', 'in']],
    lines: { morning: ['おはよ! 今日なにする? どこか行こうよ。', '朝の公園、気持ちいいね!'], day: ['ねえ、ひま? 一緒にぶらぶらしない?', 'カフェの新作、気になってるんだよね。'], evening: ['夕方の町って、なんかいいよね。', 'ちょっと歩かない?'], night: ['もう暗いね。また明日あそぼ!'] },
    menu: [{ label: '一緒に歩こう', act: 'follow' }, { label: 'カフェでデートする', act: 'date' }, { label: '家においでよ', act: 'invite' }],
  },
  {
    id: 'mii', tips: ["「I'll have a coffee, please.」は、カフェで注文するときの定番ですよ〜", "「Could I have…?」は「Can I have…?」より、少していねいなんです", "「Take your time.」は『ゆっくりでいいよ』。わたし、よく言われます", "「Sounds good!」は、軽く『いいね』って返すのにぴったり", "「Cheers!」は乾杯だけじゃなく、『ありがとう』の意味でも使うんですって"], yomi: 'みい', persona: 'ゆったりしたお姉さん。やさしくて少しのんびり。カフェとカードが好きで、考えるのに時間をかける。', name: 'ミイ', role: 'カフェの常連', look: { skin: 0xffe6d6, hair: 0xf3c2a4, style: 'bob', top: 0xfff4e0, bottom: 0xffb3c1, shoes: 0xffffff, acc: 'ribbon', accColor: 0xa8e6cf },
    schedule: [[0, 'home', 'in'], [8, 'plaza'], [10, 'cafe'], [12, 'home', 'in'], [16, 'park'], [18, 'cafe'], [20, 'home', 'in']],
    lines: { morning: ['おはよう。朝の広場って、空気がおいしいよね。'], day: ['カフェでカードしてるの。よかったら一局どう?', 'ゆっくり考えるのが好きなんだ。'], evening: ['夕方の公園、ちょっとさみしくて好き。'], night: ['そろそろ帰らなきゃ。'] },
    menu: [],
  },
  {
    id: 'baron', tips: ["ふはは、「Splendid!」は『素晴らしい!』。わが輩の口ぐせである!", "「I'm afraid…」で始めれば、悪い知らせも偉そうに言えるぞ", "「Indeed.」は『まったくだ』。重々しく言うのがコツだ!", "「Well done!」は『よくやった』。わが輩が言うと偉そうに聞こえるな", "「By the way」は『ところで』。話をそらすのはハッタリの基本だ"], yomi: 'はったりだんしゃく', persona: '大げさで自信家。「わが輩」と名乗り、ハッタリが多いが憎めない。ゲームセンターの記録の話が好き。', name: 'ハッタリ男爵', role: 'ゲームセンターの主', look: { skin: 0xf6d2bb, hair: 0xdcdcdc, style: 'short', top: 0xb79cd9, bottom: 0x4f4766, shoes: 0x2e2a3d, acc: 'tophat', accColor: 0x3f3a52 },
    schedule: [[0, 'gamecenter'], [1, 'home', 'in'], [12, 'gamecenter'], [14, 'plaza2'], [16, 'home', 'in'], [20, 'gamecenter']],
    lines: { morning: ['ふむ、朝からわが輩に会えるとは運がいい。'], day: ['ゲームセンターの記録、わが輩のものだ。たぶんな。', 'ハッタリも実力のうちである!'], evening: ['夕暮れは勝負の時間だ。'], night: ['夜のネオンは美しい……わが輩の次にな。'] },
    menu: [{ label: 'カードで勝負する', app: 'chunkcards', params: { cpu: 'baron' } }],
  },
  {
    id: 'gon', tips: ["「Look what I found!」で『見ろよ、拾ったぞ!』って言えるぜ", "「It's a bit rusty.」は『ちょっとさびてる』。拾い物の説明に使えるな", "「Where did you get that?」で『それ、どこで手に入れた?』", "「Finders keepers!」は『拾った者の勝ち』。子どもがよく言うぜ", "「No worries.」は『気にすんな』。おれの口ぐせだ"], yomi: 'ひろいやごん', persona: '拾い物好きの気さくな兄ちゃん。くだけた口調。落とし物や変な単語を見つけた話をする。', name: 'ひろい屋ゴン', role: '何でも拾う人', look: { skin: 0xeec3a6, hair: 0x6b4a3a, style: 'spiky', top: 0xfdeeb0, bottom: 0x8fcfae, shoes: 0xc9a28c, acc: 'cap', accColor: 0xffc8a2 },
    schedule: [[0, 'park'], [5, 'park2'], [8, 'home', 'in'], [16, 'shrine'], [18, 'south'], [20, 'home', 'in']],
    lines: { morning: ['朝いちばんは落とし物が多いんだ。'], day: ['きのう、すごい単語を拾ったよ。', '捨てられた札にも、いい文が眠ってる。'], evening: ['神社の裏、いい物が落ちてるんだよね。'], night: ['夜の公園は静かでいいね。'] },
    menu: [],
  },
  {
    id: 'koharu', tips: ["「How are you?」には「I'm good, thanks.」と返すのが自然ですよ", "「I'm sorry?」と語尾を上げると、『もう一度お願いします』の意味になります", "まちがえても大丈夫。「Let's try again.」と言えば、前向きに聞こえます", "「Could you say that again?」も、聞き返しの定番です", "「I see.」は『なるほど』。相づちに便利ですよ"], yomi: 'こはるせんせい', persona: 'ていねいで励まし上手な先生。です・ます調。まちがえても大丈夫と伝える。英語の勉強が好き。', name: 'こはる先生', role: '学校の先生', look: { skin: 0xffe1cf, hair: 0x5a3e36, style: 'long', top: 0x93b5e1, bottom: 0xfff4e0, shoes: 0x8a5a44, acc: 'glasses', accColor: 0xb08b72 },
    schedule: [[0, 'home', 'in'], [5.5, 'north'], [7, 'school'], [12, 'home', 'in'], [16, 'library'], [20, 'home', 'in']],
    lines: { morning: ['おはようございます。今日もいっしょに練習しましょう。'], day: ['学校では、いちから英語の練習ができますよ。', 'まちがえても大丈夫。それも練習です。'], evening: ['図書館で、明日の準備をしています。'], night: [''] },
    menu: [{ label: '学校で練習する', app: 'school' }],
  },
  {
    id: 'shiori', tips: ["「borrow」は借りる、「lend」は貸す。……ちょっとまぎらわしいですね", "「I'm reading a book.」は『本を読んでいるところ』。進行形です", "「Shh.」は『静かに』。図書館は、世界共通です", "「What's it about?」は『それ、何の話?』。本の話題で使えます", "「page-turner」は、ページをめくる手が止まらない本のことです"], yomi: 'しおりさん', persona: '静かでおだやかな司書。ときどきおちゃめ。本と言葉の話が好き。', name: 'しおりさん', role: '図書館の司書', look: { skin: 0xfce0d0, hair: 0x2e2a3d, style: 'bob', top: 0xc9b8ea, bottom: 0x6f7fa8, shoes: 0xffffff, acc: 'apron', accColor: 0xfff4e0 },
    schedule: [[0, 'home', 'in'], [9, 'library'], [12, 'plaza'], [13, 'library'], [16, 'home', 'in']],
    lines: { morning: ['開館の準備中です。'], day: ['図書館では、集めた言葉を読み返せますよ。', 'お静かに……なんてね。'], evening: ['今日はケーキの日なんです。'], night: [''] },
    menu: [{ label: '図書館に入る', app: 'library' }],
  },
  {
    id: 'maru', tips: ["「How much is this?」は『これいくら?』。買い物の基本だよ!", "「I'll take it.」は『それにします』。買うと決めたときの一言さ", "「Anything else?」は『ほかには?』。店員がよく言うんだ", "「It's on the house.」は『サービスだよ』ってこと。おまけの話になると、つい出ちゃう", "「Do you have a bigger one?」で『もっと大きいのある?』"], yomi: 'まるさん', persona: '商売上手で気前のいい店長。明るく元気。コインのおまけの話が好き。', name: 'マルさん', role: 'ショップの店長', look: { skin: 0xf2c9ac, hair: 0x8a5a44, style: 'short', top: 0xa8e6cf, bottom: 0x5a4a6b, shoes: 0x8a5a44, acc: 'apron', accColor: 0xffb3c1 },
    schedule: [[0, 'home', 'in'], [8, 'shop'], [12, 'home', 'in'], [20, 'plaza']],
    lines: { morning: ['いらっしゃい! 新しい服が入ったよ。'], day: ['家具もそろえてるから見ていって。', 'コインは町のどこでも使えるよ。'], evening: ['夕方は少しおまけしちゃおうかな。'], night: ['今日はもう店じまい。'] },
    menu: [{ label: 'お店を見る', app: 'shop' }, { label: '📖 お店のことを教えて', act: 'teach', topic: 'shop' }],
  },
  {
    id: 'yuzu', tips: ["「Make a wish.」は『願いごとをしてね』。おみくじの前の合言葉です", "「Look at the stars.」は『星を見て』。夜の空はきれいです", "「Good luck!」は『がんばって』『幸運を』。おみくじの結果にもぴったりです", "「Good morning.」は朝だけ。昼すぎは「Good afternoon.」になります", "「shooting star」が流れ星のこと。願いごとの相棒ですよ"], yomi: 'ゆず', persona: '神社のみならい。おっとりしていて礼儀正しい。星や朝の空気、おみくじの話が好き。', name: 'ゆず', role: '神社のみならい', look: { skin: 0xffe6d6, hair: 0x3f3a52, style: 'long', top: 0xffffff, bottom: 0xf59a8c, shoes: 0xc9a28c, acc: 'ribbon', accColor: 0xf59a8c },
    schedule: [[0, 'shrine'], [8, 'home', 'in'], [12, 'busstop'], [13, 'shrine'], [16, 'home', 'in'], [20, 'shrine']],
    lines: { morning: ['朝のおまいりは、気持ちがすっきりしますよ。'], day: ['おみくじ、1日1回ひけます。'], evening: ['夕日の鳥居、きれいでしょう。'], night: ['夜の神社は、星がよく見えるんです。'] },
    menu: [{ label: 'おみくじをひく', app: 'omikuji' }],
  },
  {
    id: 'chunkkun', adultTalk: false, tips: ["もちもち…「soft」は、やわらかい。お餅みたいでしょ〜", "ふわふわは「fluffy」。ぼくにぴったり", "「Nice to meet you.」は、はじめましての魔法のことば", "「See you!」は『またね』。短くて言いやすいよ", "「It's raining cats and dogs.」は『どしゃ降り』……ふしぎだね"], yomi: 'ちゃんくくん', persona: 'おもちのようなイモムシ。語尾が「〜だよ」「もちもち」。無邪気で、文ができると体がのびるのが自慢。', name: 'チャンクくん', role: '町のマスコット', mascot: true,
    schedule: [[0, 'plaza'], [11, 'gamecenter'], [14, 'plaza2'], [15, 'home', 'in'], [17, 'plaza2'], [18, 'plaza']],
    lines: { morning: ['もちもち〜! おはよう!'], day: ['いっしょにチャンクつくろ!', 'ぼく、文ができると、のびるんだ!'], evening: ['ゲーセン行こうよ〜。'], night: ['ねむねむ……でも、まだ遊べるよ。'] },
  },
  {
    // 大喜利チョコ:お題を出して、プレイヤーと答えを出し合う。点数と勝ち負けはチョコが決める(AIキーで遊ぶ)
    id: 'choco', tips: ["「Good one!」は『うまい!』。大喜利で、いい答えが出たときに使うよ", "「You got me!」は『やられた!』。笑わされたときの一言!", "「That's hilarious!」は『めっちゃ笑った』。ほめ言葉の最上級だね", "「Nailed it!」は『ばっちり決まった!』", "「punchline」は話のオチのこと。ここが大事なんだよ〜"], yomi: 'おおぎりちょこ', name: '大喜利チョコ', role: '大喜利の達人',
    persona: '明るくて、お笑いが好きな女の子。ふつうの程度の関西弁で話す。',
    look: { skin: 0xffe1cf, hair: 0x5b3a2e, style: 'bob', top: 0x9c6a4a, bottom: 0xffd6e0, shoes: 0xffffff, acc: 'ribbon', accColor: 0xffb3c1 },
    schedule: [[0, 'home', 'in'], [12, 'cafe'], [15, 'gamecenter'], [19, 'plaza2']],
    lines: { morning: ['おはよう。今日のお題を考えてるところ。', '朝は頭がすっきりしてて、いい答えが出やすいんだよね。'], day: ['大喜利、やる? いつでもいいよ。', '答えは短いほうが、意外とおもしろいんだ。'], evening: ['夕方になると、ひねった答えが浮かぶんだよね。', 'そろそろ一本、やっておく?'], night: ['夜は静かだから、考えるのにちょうどいいね。'] },
    menu: [{ label: '大喜利で勝負する', act: 'ogiri' }],
  },
  {
    // 哲学者:人生についていつも考えている。偉人の格言を教えてくれる(英語モードなら英語+訳)
    id: 'tetsu', tips: ["「Food for thought.」は『考えさせられること』。哲学者の口ぐせです", "「Think twice.」は『よく考えて』。急がないほうがいいときの一言", "「deep down」は『心の奥では』。本音を話すときに使います", "「What's the point?」は『何の意味があるの?』。哲学的な問いの入口です", "「the meaning of life」は『人生の意味』。大きな話題ですね"], yomi: 'てつがくしゃ', name: '哲学者', role: '考えごとの人',
    persona: '人生についていつも深く考えている、おだやかな人。ゆっくり、少し詩的に話す。ときどき偉人の言葉(ソクラテス・デカルト・老子・孔子・ニーチェなど)を引いて、そのあと自分の言葉で一言そえる。説教くさくならない。',
    replyRule: '- 日本語で、2文、70文字ほど。絵文字は使わない。',
    extraRules: ['- 偉人の言葉を引くときは、出典が確かなものだけにする。あやふやなときは引用せず、自分の言葉で話す。'],
    maxChars: 100, maxTokens: 220,
    quotes: [
      { en: 'The unexamined life is not worth living.', ja: '吟味されない人生は、生きるに値しない。', who: 'ソクラテス', note: '立ち止まって考える時間も、人生のうちなんだね。' },
      { en: 'I think, therefore I am.', ja: 'われ思う、ゆえにわれあり。', who: 'デカルト', note: '疑っている自分がいる。それだけは、たしかなことなんだ。' },
      { en: 'A journey of a thousand miles begins with a single step.', ja: '千里の道も、一歩から。', who: '老子', note: '大きなことも、足もとの一歩から始まるよ。' },
      { en: 'It does not matter how slowly you go, as long as you do not stop.', ja: 'どんなにゆっくりでもいい。止まらなければ。', who: '孔子(の言葉とされる)', note: '速さより、続けることのほうが力になる。' },
      { en: 'Life can only be understood backwards; but it must be lived forwards.', ja: '人生は後ろ向きにしか理解できない。でも、前に向かって生きるしかない。', who: 'キルケゴール', note: 'わからないまま進んで、あとから意味に気づくんだね。' },
      { en: 'He who has a why to live can bear almost any how.', ja: '生きる理由をもつ人は、ほとんどどんなやり方にも耐えられる。', who: 'ニーチェ', note: '「なぜ」があると、人は強くなれるのかもしれない。' },
      { en: 'Happiness depends upon ourselves.', ja: '幸せは、自分しだい。', who: 'アリストテレス', note: '外ではなく、自分の中に答えがあるって、すてきだよね。' },
      { en: 'Knowing others is wisdom; knowing yourself is enlightenment.', ja: '人を知る者は知恵があり、自分を知る者は明るい。', who: '老子', note: '自分のことが、いちばんむずかしい。' },
      { en: 'Nothing is permanent except change.', ja: '変わらないものは、変わるということだけ。', who: 'ヘラクレイトス(とされる言葉)', note: '今日のつらさも楽しさも、少しずつ形をかえていくよ。' },
      { en: 'The only thing we have to fear is fear itself.', ja: '恐れるべきは、恐れそのものだけだ。', who: 'ルーズベルト', note: '不安は、考えているうちに大きくなるものだからね。' },
    ],
    look: { skin: 0xf6d2bb, hair: 0xe3e0dc, style: 'short', top: 0x8a7bb0, bottom: 0x5a4a6b, shoes: 0x7a6a5a, acc: 'glasses', accColor: 0x8a5a44 },
    schedule: [[0, 'plaza2'], [2, 'home', 'in'], [5, 'shrine'], [8, 'home', 'in'], [20, 'busstop'], [22, 'plaza2']],
    lines: { morning: ['朝の静けさは、考えごとにぴったりなんだ。', 'おはよう。今日は、どんなことを考えようか。'], day: ['ふと思ったんだ。「ふつう」って、だれが決めたんだろうね。', '本を読んでいると、昔の人と話している気分になるよ。'], evening: ['夕ぐれは、一日をふり返るのにいい時間だね。', '空の色が変わるのを見ていると、時間の流れを感じるよ。'], night: ['夜は、考えが深いところまで降りていくんだ。', '星を見ていると、自分の悩みが小さく思えてくるね。'] },
    menu: [{ label: '格言をひとつ聞く', act: 'quote' }],
  },
  {
    // 潮見さん:さすらいの旅人。池のほとりで釣りをしている。頼むとオカリナを吹いてくれる
    id: 'suna', tips: ["「Any luck?」は釣りの定番の声かけ。『釣れた?』ってことさ", "「Nothing's biting.」は『ぜんぜん食いつかない』。釣れない日のぼやきだな", "「Take it easy.」は『のんびりいこう』。ぼくの生き方みたいなものさ", "「Go with the flow.」は『流れにまかせて』。川と同じだね", "「catch of the day」は『今日の釣果』。とれたら自慢できる"], yomi: 'すなぶきさん', name: '潮見さん', role: 'さすらいの旅人',
    persona: '自由なさすらいの旅人。ひょうひょうとしていて、口数は少なめでおだやか。「〜さ」「〜だな」と話す。持ち物はオカリナと釣り竿だけ。池でアヒルをながめながら釣りをするのが好きで、釣れなくても気にしない。',
    look: { skin: 0xf2c9ac, hair: 0x8a5a44, style: 'short', top: 0x7f9a52, bottom: 0x8a6b4a, shoes: 0x5a4a3a, acc: 'snuf', accColor: 0x7a8f4a },
    angler: { spot: [42.6, 22.1], face: [42.6, 17.6] },
    schedule: [[0, 'pond'], [8, 'home', 'in'], [16, 'park2'], [19, 'plaza2'], [21, 'pond']],
    lines: { morning: ['おはよう。朝の池は、水がきらきらしてるのさ。', 'まだ一匹も釣れてないけど、いい朝だな。'], day: ['釣れなくていいんだ。のんびりしに来てるだけさ。', 'あのアヒル、ぼくのことを見張ってるみたいだな。'], evening: ['夕方は風がやさしいな。そろそろ歩きたくなる。', '今日はどこまで行こうかな。気のむくままさ。'], night: ['夜の池は静かだな。星が水に映ってるのさ。'] },
    menu: [{ label: '🎣 釣りへ行く', app: 'fishing' }, { label: '📖 釣りのことを教えて', act: 'teach', topic: 'fishing' }, { label: 'オカリナをお願いする', act: 'harmonica' }],   // 入ると釣りのタイトル画面(英語・のんびり・勝負・図鑑…)
  },
  {
    // 占い師ルナ:神社の境内の「占いの館」の前にいる。10コインで、住人の好物・飾りのレシピ・かくれもののありかなどを教えてくれる
    id: 'luna', name: 'ルナ', yomi: 'るな', role: '占い師',
    tips: ["「What does the future hold?」は『未来には何が待っているの?』。占いの定番です", "「It's in the stars.」は『星のさだめ』。運命のことね", "「I have a hunch.」は『なんとなくそんな気がする』", "「Lucky you!」は『ついてるわね!』"],
    persona: 'なぞめいた占い師の女性。ゆっくり、やさしく、少し芝居がかった口調で「〜わ」「〜なさい」と話す。星と水晶玉で占う。町の人のことをよく知っている。',
    look: { skin: 0xf6dcc8, hair: 0x5b3f8c, style: 'long', top: 0x4a2f73, bottom: 0x2a1a44, shoes: 0x2a1a44, acc: 'ribbon', accColor: 0xffd76a },
    post: { place: 'fortune', spot: [-40.6, -22.2], face: [-45, -22.2] },
    schedule: [[0, 'fortune', 'in']],   // ふだんは館の中(外には立たない)
    outing: [[0, 'fortune', 'in'], [13, 'shrine'], [14, 'park'], [15.5, 'plaza2'], [17, 'fortune', 'in']],   // たまの お出かけの日(5日に1日くらい):昼すぎから夕方まで町を散歩
    lines: { morning: ['朝の星は見えないけれど、ちゃんとそこにあるのよ。'], day: ['占ってほしいことがあるなら、館にお入りなさい。', 'あなたのまわりに、いい風が吹いているわ。'], evening: ['夕暮れは、運命が変わりやすい時間よ。'], night: ['今夜は星がよく見えるわ…。'] },
    menu: [{ label: '🔮 占ってもらう', app: 'fortune' }, { label: '📖 占いのことを教えて', act: 'teach', topic: 'fortune' }],
  },
  {
    // ヒカリ:チャンクタウンのアイドル。「かまってチャンク」の主題歌を歌う。一人称は「ボク」(2026-12-02 追加。衣装は ふつう・浴衣・水着・アイドル)
    id: 'hikari', name: 'ヒカリ', yomi: 'ひかり', role: '町のアイドル',
    tips: ["「Thank you for cheering!」は『応援ありがとう!』。ライブの最後の定番だよ", "「Let's go!」は『いっくよー!』。盛り上げたいときの一言", "「Sing along!」は『いっしょに歌って!』", "「I'm so nervous.」は『すっごく緊張してる』。ボクも本番前はいつもこれ"],
    persona: 'チャンクタウンのアイドル。町の主題歌「かまってチャンク」を歌っている。一人称は「ボク」。明るくて人なつっこく、ちょっといたずらっぽい。「〜だよ」「〜だね」「〜しよっ」と話す。見た目は女の子っぽいが、性別は自分から言わない。聞かれたら「えへへ、ヒミツ♪」とはぐらかす。',
    look: { skin: 0xffe6d8, hair: 0xb79be8, style: 'long', top: 0xd9c4f5, bottom: 0x5a3d7a, shoes: 0xffffff, acc: 'ribbon', accColor: 0xffb3e6 },
    schedule: [[0, 'home', 'in'], [10, 'plaza'], [12, 'cafe'], [14, 'home', 'in'], [17, 'plaza2'], [20, 'home', 'in']],
    outing: [[0, 'home', 'in']],   // 男の格好で町の外へ出かけている日(バス停のムービーの日・たまの日)。町には出ない
    lines: { morning: ['おはよっ! 朝の発声練習、聞いてた? …聞いてないよね、えへへ。'], day: ['やっほー! ボク、きょうもキラキラしてる?', '新しいふりつけ、考えてたんだ。見る? …まだヒミツ!'], evening: ['夕方の広場って、ステージみたいで好きなんだ。', 'レッスン終わり〜! ちょっとだけ、かまって?'], night: ['夜は声を休ませる時間。…ないしょ話ならいいよ。'] },
    menu: [],
  },
];

// お出かけの日:日付から決まる(同じ日なら、だれが見ても同じ)。いまはルナだけ
export function outingOf(date) {
  const k = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`; let h = 7;
  for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return new Set(h % 5 === 0 ? ['luna'] : []);
}
function period(h) { return h < 5 ? 'night' : h < 10 ? 'morning' : h < 16.5 ? 'day' : h < 19.5 ? 'evening' : 'night'; }
export { period, findPath, nearestNode };

function findPath(graph, from, to) {
  if (from === to) return [to];
  const prev = { [from]: null }, q = [from];
  while (q.length) {
    const c = q.shift();
    if (c === to) break;
    for (const n of graph.nodes[c].links) if (!(n in prev)) { prev[n] = c; q.push(n); }
  }
  if (!(to in prev)) return [to];
  const p = []; for (let c = to; c; c = prev[c]) p.unshift(c);
  return p.slice(1);
}

function nearestNode(graph, x, z) {
  let best = null, bd = 1e9;
  for (const id in graph.nodes) { const n = graph.nodes[id]; const d = (n.x - x) ** 2 + (n.z - z) ** 2; if (d < bd) { bd = d; best = id; } }
  return best;
}

// 大きさの試し(確認用): URL に ?npcsize=1.7 で住人を全員その背に、?npcsizes=1 で住人ごとにちがう背にして名前に数字を出す
const SIZE_TEST = (() => { try { const q = new URLSearchParams(location.search); const a = parseFloat(q.get('npcsize')) || 0, b = parseFloat(q.get('npcsizes')) || 0; return { one: a || (b > 1 ? b : 0), many: b === 1 }; } catch (e) { return { one: 0, many: false }; } })();
const SIZE_STEPS = [1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1, 2.2, 2.3];
let sizeI = 0;
function residentHeight(d) {
  if (SIZE_TEST.one) return SIZE_TEST.one;
  if (SIZE_TEST.many && GLB_MODELS[d.id]) { const h = SIZE_STEPS[sizeI++ % SIZE_STEPS.length]; d.name = `${d.name} ${h}`; return h; }
  return undefined;   // ふだんの大きさ(glbchar.js の height)
}

export function createResidents(scene, graph, getHour, collide = null, start = null) {
  let outing = new Set();   // きょう お出かけの日の住人
  const list = RESIDENTS.map((d, i) => {
    const ch = d.mascot ? useChunkkunGlb(makeChunkkun()) : makeCharacter(d.look);   // 3Dの体は、出番が来たら読む(loadR)
    const goal = goalOf(d, getHour());
    const start = graph.nodes[PLACES[goal.place]];
    const sa = i * 2.4 + 0.7; ch.root.position.set(start.x + Math.cos(sa) * (1.5 + (i % 3) * 0.8), 0, start.z + Math.sin(sa) * (1.5 + (i % 3) * 0.8));
    scene.add(ch.root);
    if (goal.inside) ch.root.visible = false;   // 家の中にいる予定なら、最初から見えない(以前は、家のそばに立ったまま固まって見えた)
    return { def: d, ch, node: PLACES[goal.place], path: [], goal, wait: Math.random() * 2, talking: false, speed: 0, idle: null, hidden: !!goal.inside, glb: !!d.mascot || !GLB_MODELS[d.id] };
  });
  // 3Dの体を読む。町に入るときは、いま外にいる人だけ。ほかの人は、画面が切りかわるとき(prepare)か、呼び出したときに読む
  function loadR(r, waitFor) {
    if (r.glb) return;
    r.glb = true;
    useGlb(r.ch, r.def.id, { height: residentHeight(r.def), waitFor });
  }
  const outAt = (d, h) => !goalOf(d, ((h % 24) + 24) % 24).inside;
  const outside = list.filter(r => !r.hidden);
  const range = r => start ? start.distance(r.ch.root.position.x, r.ch.root.position.z) : 0;
  outside.sort((a, b) => range(a) - range(b));
  for (const r of outside) {
    if (start && range(r) > start.radius && !['sora', 'hana'].includes(r.def.id) && !r.glb) {
      r.afterStart = true;
      loadR(r, start.background);
    } else loadR(r);
  }
  let loadCk = 6;   // 出番なのに体が未読み込みの人を、遊んでいる最中でも1人ずつ(6秒おき)読む
  // 外に出てくる場所: 行き先の近くで、プレイヤーから見えにくい離れた所(みんな同じ家から ぞろぞろ出てこないように)
  const nodeIds = Object.keys(graph.nodes);
  function spawnNode(place, player) {
    const g0 = graph.nodes[PLACES[place]], far = n => !player || Math.hypot(n.x - player.x, n.z - player.z) > 16;
    const c = nodeIds.filter(id => { const n = graph.nodes[id], d = Math.hypot(n.x - g0.x, n.z - g0.z); return d > 3 && d < 24 && far(n); });
    const pool = c.length ? c : nodeIds.filter(id => far(graph.nodes[id]));
    return pool.length ? pool[(Math.random() * pool.length) | 0] : PLACES[place];
  }
  function routeTo(r, g, P) {
    const from = nearestNode(graph, P.x, P.z);
    if (g.place !== 'home' || !addresses[r.def.id]) return findPath(graph, from, PLACES[g.place]);
    const [join, ...steps] = homeRoute(r.def.id, false);
    return [...findPath(graph, from, join), ...steps];
  }
  function goalOf(d, h) {
    const sc = (d.outing && outing.has(d.id)) ? d.outing : d.schedule;   // お出かけの日は、別の予定
    let g = sc[sc.length - 1];
    for (const s of sc) if (h >= s[0]) g = s;
    return { place: g[1], inside: g[2] === 'in' };
  }

  const api = {
    list, avoid: null,
    summon(id, x, z, sec = 75) {   // 休み中の住人を、目の前に呼び出す(歩いてこない。その場にあらわれる)
      const r = list.find(q => q.def.id === id); if (!r) return null; loadR(r);
      r.ch.root.position.set(x, 0, z); r.hidden = false; r.ch.root.visible = true; r.path = []; r.idle = null; r.pin = null; r.summonT = sec; r.vx = r.vz = 0;
      return r;
    },
    prepare(h, ahead = 3) {   // 画面が切りかわるとき: この先 ahead 時間に外に出る人の体を、まとめて読んでおく(遊んでいる最中に読むとカクカクするので)
      for (const r of list) if (!r.glb) for (let t = 0; t <= ahead; t += 0.5) if (outAt(r.def, h + t)) { loadR(r); break; }
    },
    load(id) { const r = list.find(q => q.def.id === id); if (r) loadR(r); return r; },
    ready(id) { const r = list.find(q => q.def.id === id); if (r) loadR(r); return (r && r.ch.glbReady) || Promise.resolve(); },   // 体の読みこみが終わるまで
        get outing() { return outing; }, set outing(v) { outing = v || new Set(); },
    update(dt, h, player, timeSpeed = 1) {
      const anyTalking = list.some(q => q.talking);
      if ((loadCk -= dt) <= 0) { loadCk = 6; const o = list.find(q => !q.glb && outAt(q.def, h)); if (o) loadR(o); }
      for (const r of list) {
        if (!r.glb && (r.follow || r.pin || r.visit || r.summonT > 0 || (r.ch.root.visible && !r.hidden))) loadR(r);   // 用があって出てきた人は、その場で読む
        if (r.battle) continue;   // 雪合戦の最中は、雪合戦の方で動かす
        if (r.act) {   // 物語の芝居中: 台本(cutscene)の指示どおりに歩く・向く・浮く
          if (r.act.vis === false) { r.ch.root.visible = false; continue; }   // 物語に出ない人: 動かさない・描かない
          const A = r.act, P = r.ch.root.position; r.hidden = false; r.ch.root.visible = A.vis !== false; r.path = []; r.idle = null; r.vx = r.vz = 0;
          if (A.tx != null) {
            const dx = A.tx - P.x, dz = A.tz - P.z, d = Math.hypot(dx, dz), sp = A.spd || 2.2;
            if (d > 0.06) { const st = Math.min(d, sp * dt); P.x += dx / d * st; P.z += dz / d * st; r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 8)); r.speed = sp; }
            else { A.tx = A.tz = null; r.speed = 0; const f = A.done; A.done = null; f && f(); }
          } else { r.speed = 0; if (A.ry != null) r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, A.ry, Math.min(1, dt * 6)); }
          P.y += ((A.y || 0) + (A.bob ? Math.sin(performance.now() / 700) * A.bob : 0) - P.y) * Math.min(1, dt * 4);
          r.ch.pose = A.pose || null; r.ch.update(dt, r.speed); continue;
        }
        if (r.ride) { r.vx = r.vz = 0; r.ch.update(dt, r.def.mascot ? (r.rideSpeed || 0) : 0); continue; }   // チャンクくんに乗っている間(チャンクくん本人と、後ろに乗った人)は、main が動かす
        if (r.pin) {   // デートなどで、決まった場所に座っている
          const P = r.ch.root.position; P.set(r.pin.x, r.pin.y || 0, r.pin.z); r.ch.root.rotation.y = r.pin.ry;
          if (!r.ch.root.visible) { r.ch.root.visible = true; r.hidden = false; } r.ch.pose = r.pin.pose || null; r.speed = 0; r.vx = r.vz = 0; r.ch.update(dt, 0); continue;
        }
        if (r.visit) {   // 自分から話しかけに来る: 走ってそばまで来て、目の前で止まる(話しかけは main 側)
          const P = r.ch.root.position, dx = player.x - P.x, dz = player.z - P.z, d = Math.hypot(dx, dz) || 1;
          r.visit.t += dt; r.hidden = false; r.ch.root.visible = true; r.path = []; r.idle = null;
          if (r.visit.t > 14 || r.talking === false && r.visit.cancel) { r.visit = null; r.speed = 0; }
          else if (d > 1.9) { const st = Math.min(d - 1.8, 4.8 * dt); P.x += dx / d * st; P.z += dz / d * st; r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 10)); r.speed = 4.8; r.ch.pose = null; r.ch.update(dt, 4.8); continue; }
          else { r.visit.arrived = true; r.speed = 0; r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 10)); r.ch.update(dt, 0); continue; }
        }
        if (r.summonT > 0) {   // 呼び出されて、目の前に来ている。話しおわって しばらくしたら、歩いて予定の場所へもどる
          if (!r.talking) r.summonT -= dt;
          const P = r.ch.root.position; r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(player.x - P.x, player.z - P.z), Math.min(1, dt * 8));
          r.speed = 0; r.vx = r.vz = 0; r.ch.pose = null; r.ch.update(dt, 0);
          if (r.summonT <= 0) { r.goal = goalOf(r.def, h); r.strollEnd = 0; r.path = routeTo(r, r.goal, P); r.idle = null; }
          continue;
        }
        let g = goalOf(r.def, h);
        // 予定では建物の中にいる時間も、ごくたまに、しばらく町へ出歩く(夜中は出ない)
        if (g.inside && !r.def.outing && !r.def.mascot && !r.follow) {
          if (r.strollEnd > 0) { r.strollEnd -= dt; g = { place: r.strollPlace, inside: false }; }
          else {
            r.strollCk = (r.strollCk ?? 30 + Math.random() * 90) - dt;
            if (r.strollCk <= 0) {
              r.strollCk = 60 + Math.random() * 60;
              if (h >= 7 && h < 21.5 && Math.random() < 0.12) {
                const outs = [...new Set(list.flatMap(q => q.def.schedule).filter(s => s[2] !== 'in' && s[1] !== g.place && PLACES[s[1]] !== undefined).map(s => s[1]))];
                if (outs.length) { r.strollPlace = outs[(Math.random() * outs.length) | 0]; r.strollEnd = 90 + Math.random() * 90; }
              }
            }
          }
        } else r.strollEnd = 0;
        if (r.follow) { r.goal = g; r.rejoin = true; r.path.length = 0; r.idle = null; if (r.hidden) { r.hidden = false; r.ch.root.visible = true; } }   // 一緒に歩いている間は、予定どおりに動かない
        if (r.follow && r.hold && !r.talking) {   // 手をつないで、プレイヤーの左にならんで歩く(lag:前後のずれ。マイナス=おくれる)
          const P = r.ch.root.position, ry = player.ry || 0, tx = player.x + Math.cos(ry) * 0.62 + Math.sin(ry) * (r.lag || 0), tz = player.z - Math.sin(ry) * 0.62 + Math.cos(ry) * (r.lag || 0);
          r.holdK = Math.min(1, (r.holdK || 0) + dt * 2.5);   // つなぎはじめは、なめらかに横へ来る
          const k = r.holdK < 1 ? 1 - Math.exp(-dt * 8) : 1, ox = P.x, oz = P.z;
          P.x += (tx - P.x) * k; P.z += (tz - P.z) * k;
          const v = Math.hypot(P.x - ox, P.z - oz) / Math.max(dt, 1e-3);
          r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, ry, Math.min(1, dt * 10));
          r.speed = v < 0.08 ? 0 : v; r.vx = r.vz = 0; r.ch.pose = null; r.ch.update(dt, r.speed); continue;
        }
        else if (!r.follow && (r.rejoin || g.place !== r.goal.place)) {
          r.rejoin = false;
          if (r.hidden && g.inside) r.goal = g;   // 家の中から家の中へ: そのまま
          else if (r.hidden) {   // 外に出る: 読み込みが終わった人から、時間をずらして各自の玄関を出発
            if (r.glb) {
              r.outT = (r.outT ?? Math.random() * 25) - dt;
              if (r.outT <= 0) {
                const home = r.goal.place === 'home' && addresses[r.def.id];
                r.outT = undefined; r.goal = g;
                const sid = home ? home[2] : spawnNode(g.place, player), n = graph.nodes[sid];
                if (home) {
                  const [x,z] = frontStep(r.def.id);
                  r.ch.root.position.set(x, 0, z);
                } else r.ch.root.position.set(n.x + (Math.random() * 2 - 1) * 1.2, 0, n.z + (Math.random() * 2 - 1) * 1.2);
                r.node = sid; r.vx = r.vz = 0;
                r.path = [...(home ? homeRoute(r.def.id, true) : []), ...findPath(graph, sid, PLACES[g.place])];
                r.idle = null; r.hidden = false; r.ch.root.visible = true;
              }
            }
          } else {
            r.goal = g; const P = r.ch.root.position;
            r.path = routeTo(r, g, P);
          }
        }
        const p = r.ch.root.position;
        let speed = 0, target = null;
        const near = Math.hypot(player.x - p.x, player.z - p.z);
        r.near = r.near ? near < 4.2 : near < 3.2;   // 近づいたらいったん止まる(離れるまで)
        // 近づかれても、止まったり止まらなかったり気まぐれ。止まっても、1〜10秒で勝手に動き出す。
        // プレイヤーがほかの住人と話しているあいだは、止まらずすぐ動く
        if (!r.near || r.talking) { r.stopT = 0; r.free = false; r.stopWill = undefined; }
        else {
          if (r.stopWill === undefined) { r.stopWill = !(r.goal.place === 'home' && r.path.length === 1) && Math.random() < 0.6; r.stopLimit = 1 + Math.random() * 9; }
          if (!r.free) { r.stopT = (r.stopT || 0) + dt; if (!r.stopWill || anyTalking || r.stopT > r.stopLimit) r.free = true; }
        }
        if (r.follow && !r.talking) {   // プレイヤーのななめ後ろについていく。はなれすぎたら、そばに来る
          r.free = true;
          const ry = player.ry || 0, fx = player.x - Math.sin(ry) * 1.3 + Math.cos(ry) * 0.9, fz = player.z - Math.cos(ry) * 1.3 - Math.sin(ry) * 0.9, d = Math.hypot(fx - p.x, fz - p.z);
          if (d > 16) { p.x = fx; p.z = fz; r.vx = r.vz = 0; }
          else if (d > 0.7) target = [fx, fz];
          else r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, ry, Math.min(1, dt * 3));
        } else if (r.talking || r.harpT > 0 || (r.near && !r.hidden && !r.free)) {
          r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(player.x - p.x, player.z - p.z), Math.min(1, dt * 8));
        } else if (r.path.length) {
          const step = r.path[0], n = Array.isArray(step) ? null : graph.nodes[step];
          target = n ? [n.x, n.z] : step;
          if (Math.hypot(target[0] - p.x, target[1] - p.z) < 0.4) { r.path.shift(); if (n) r.node = step; if (!r.path.length) r.wait = 1 + Math.random() * 2; }
        } else if (r.goal.inside) {
          if (!r.hidden) { r.hidden = true; r.ch.root.visible = false; }
        } else if ((r.def.angler && r.goal.place === 'pond') || (r.def.post && r.goal.place === r.def.post.place)) {
          // 池のほとりの決まった場所で、釣りをする / 占い師は館の前に立つ(うろうろしない)
          const a = r.def.angler || r.def.post;
          if (Math.hypot(a.spot[0] - p.x, a.spot[1] - p.z) > 0.3) target = a.spot;
          else r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(a.face[0] - p.x, a.face[1] - p.z), Math.min(1, dt * 4));
        } else {
          // 目的地のまわりをうろうろ。ときどき、町のほかの場所へ散歩に出る(もどるときは、予定の場所へ)
          r.roamT = (r.roamT ?? 6 + Math.random() * 20) - dt;
          if (r.roamT <= 0 && !r.talking) {
            r.roamT = 15 + Math.random() * 30;
            const cur = nearestNode(graph, p.x, p.z), home = PLACES[r.goal.place], ids = Object.keys(graph.nodes);
            let dest = null;
            if (r.node !== home && Math.random() < 0.5) dest = home;   // 散歩中なら、半分は予定の場所にもどる
            for (let k = 0; k < 12 && !dest; k++) { const id = ids[(Math.random() * ids.length) | 0], n = graph.nodes[id], d = Math.hypot(n.x - p.x, n.z - p.z); if (id !== cur && d > 10 && d < 55) dest = id; }
            if (dest) { r.path = findPath(graph, cur, dest); r.idle = null; }
          }
          r.wait -= dt;
          if (r.wait <= 0) {
            const n = graph.nodes[r.node];
            r.idle = [n.x + (Math.random() * 2 - 1) * 3.5, n.z + (Math.random() * 2 - 1) * 3.5];
            r.wait = 2 + Math.random() * 4;
          }
          if (r.idle) { target = r.idle; if (Math.hypot(r.idle[0] - p.x, r.idle[1] - p.z) < 0.25) r.idle = null; }
        }
        // ---- 動き:行きたい方向(intent)と、よけ・押しのけ(avoid)を、なめらかな速度にまぜて進む ----
        // 以前は「目的地へ進む」と「押し出される」を毎フレーム別々に位置へ足していたので、境目でガクガクしていた。
        // いまは両方を1つの速度にまとめ、よけの強さは距離で少しずつ変える(境目でぱっと切りかわらない)。
        // 早送りでも、短いおやつ休憩が帰り道だけで終わらないようにする。
        const hurry = r.def.mascot && r.goal.place === 'home' && timeSpeed > 1 && !r.follow;
        const sp = hurry ? 5.6 : r.follow && target ? Math.min(5.2, 1.9 + Math.hypot(target[0] - p.x, target[1] - p.z) * 1.1) : (r.def.mascot ? 1.6 : 1.9) * (r.path.length > 3 ? 1.3 : 1);
        let ix = 0, iz = 0, ax = 0, az = 0;
        if (target && !r.hidden) {
          const dx = target[0] - p.x, dz = target[1] - p.z, d = Math.hypot(dx, dz);
          if (d > 0.01) { const k = r.path.length ? 1 : Math.min(1, d / 0.8); ix = dx / d * sp * k; iz = dz / d * sp * k; }   // 道の途中は止まらず、うろうろの目的地ではゆっくり着く
        }
        if (!r.hidden) {
          // プレイヤーに近すぎるときは、止まらずに横へよける(立ち止まっているプレイヤーのそばで固まらないように)
          const pd = Math.hypot(player.x - p.x, player.z - p.z);
          if (!(r.goal.place === 'home' && r.path.length === 1) && (ix || iz) && pd < 1.5 && pd > 0.001) { const w = 1 - pd / 1.5; ax += (p.x - player.x) / pd * w * sp * 1.6; az += (p.z - player.z) / pd * w * sp * 1.6; }
          // デートの席など、近よらないでほしい場所(avoid)からは、はなれる
          if (api.avoid && !r.pin && !r.follow) { const z = api.avoid, ox = p.x - z.x, oz = p.z - z.z, od = Math.hypot(ox, oz); if (od < z.r) { const w = 1 - od / z.r; ax += (od > 0.01 ? ox / od : 1) * w * sp * 2.2; az += (od > 0.01 ? oz / od : 0) * w * sp * 2.2; if (r.idle && Math.hypot(r.idle[0] - z.x, r.idle[1] - z.z) < z.r) r.idle = null; } }
          // 住人どうしが重なって団子にならないよう、ゆるく離れる
          if (!r.talking) for (const o of list) {
            if (o === r || o.hidden) continue;
            const ox = p.x - o.ch.root.position.x, oz = p.z - o.ch.root.position.z, od = Math.hypot(ox, oz);
            if (od < 1.2) {
              const w = 1 - od / 1.2;
              if (od > 0.01) { ax += ox / od * w * sp * 1.1; az += oz / od * w * sp * 1.1; }
              else { r.jit ??= Math.random() * 6.283; ax += Math.sin(r.jit) * sp; az += Math.cos(r.jit) * sp; }
            }
          }
        }
        let dvx = ix + ax, dvz = iz + az; const dl = Math.hypot(dvx, dvz), cap = sp * 1.4;
        if (dl > cap) { dvx *= cap / dl; dvz *= cap / dl; }
        const bl = 1 - Math.exp(-dt * 6);
        r.vx = (r.vx || 0) + (dvx - (r.vx || 0)) * bl; r.vz = (r.vz || 0) + (dvz - (r.vz || 0)) * bl;
        if (r.hidden) { r.vx = r.vz = 0; }
        else { p.x += r.vx * dt; p.z += r.vz * dt; if (r.follow && collide) { const c = collide(p.x, p.z, 0.3); p.x = c[0]; p.z = c[1]; } }
        speed = Math.hypot(r.vx, r.vz); if (speed < 0.05) speed = 0;
        // 向きは「行きたい方向」を優先(よけられて横にずれても、体は進む方を向いたまま)
        if (!(r.talking || r.harpT > 0 || (r.near && !r.hidden && !r.free)) && !(r.follow && !target)) {
          if (ix || iz) r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(ix, iz), Math.min(1, dt * 6));
          else if (speed > 0.3) r.ch.root.rotation.y = angleLerp(r.ch.root.rotation.y, Math.atan2(r.vx, r.vz), Math.min(1, dt * 4));
        }
        r.speed = speed;
        // ポーズ:オカリナを吹いている間 / 池のそばで釣り竿を構えているとき
        if (r.harpT > 0) r.harpT -= dt;
        if (r.def.angler) {
          const a = r.def.angler;
          r.ch.pose = r.harpT > 0 ? 'harp' : (r.goal.place === 'pond' && !r.hidden && Math.hypot(a.spot[0] - p.x, a.spot[1] - p.z) < 0.6 ? 'fish' : null);
        }
        if (r.ch.root.visible) r.ch.update(dt, speed);
      }
    },
    lineFor(r, h) {
      const arr = r.def.lines[period(h)].filter(Boolean);
      const all = arr.length ? arr : r.def.lines.day;
      r.lineIdx = ((r.lineIdx ?? -1) + 1) % all.length;
      return all[r.lineIdx];
    },
  };
  return api;
}
