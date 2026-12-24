// Path, miniature illustration, cue, base forms. Example senses take precedence.
export const labSenses = (()=>{
  const table=new Map();
  const rows=`
away steps 遠ざかる go depart leave flee escape evacuate retire withdraw stray wander resign
in steps こちらへ come approach arrive reach return
across steps 道を進む walk march step tread stroll commute travel jog hurry advance proceed crawl creep limp stagger shuffle sneak
across fast 速く進む run dash rush dart speed zoom hustle
across wheel 乗って進む ride drive cruise steer
across plane 空を進む fly soar glide
across waves 水の中を進む swim
across flag 向こう側へ cross traverse pass penetrate trespass
inside door 中へ入る enter insert inject install invade import tuck
away door 外へ出す export release discharge extract remove
up hill 上に進む rise ascend climb mount lift heave raise
up jump 地面を離れる jump hop leap skip
down drop 下へ動く fall descend drop dip sink lower dive plunge collapse tumble land bow
down rain 空から降る rain snow
wave waves 流れていく flow drift float pour circulate flush drip drain spill splash spray sprinkle
wave arc 動いて戻る bounce rebound recoil
orbit turn 向きを変える turn rotate spin roll flip reverse twist swirl transpose
wave pulse 揺れが伝わる sway shake quiver tremble vibrate flutter flap swing twitch jerk rattle
across arrow 位置が変わる move shift slip slide skid bend curl tilt incline lean deviate
across feet 足で押し出す kick
across ball 力を伝える push thrust press punch poke knock tap pat click bump slam bat strike hit beat thump slap bang
across arc 放って進ませる throw fling cast launch toss shoot sling
in arrow こちらへ引く pull drag tug draw haul
across arrow 運ぶ bring carry transport convey
across parcel 相手に渡る give offer lend deliver send grant transfer hand relay issue supply provide donate dispatch submit contribute
away parcel 外へ広がる share distribute publish spread scatter disperse circulate broadcast propagate
in parcel 手元に入る get receive obtain earn acquire borrow accept gain collect gather download reclaim capture recover win inherit
in hand つかんで引き寄せる catch grab grasp seize pick pluck snatch take retrieve steal recapture
keep hand 手元で支える hold embrace clutch clasp hug
keep box 持っている have own possess owe
keep box そのまま保つ keep preserve conserve retain store save reserve maintain sustain
inside box 内側に含む contain include involve incorporate accommodate feature comprise
inside bag 収める pack load fill
down dot 位置を決める put set lay place park plant hang base
in cart 代金と引き換える buy rent hire employ recruit invest
across cart 相手に売る sell
away coin 手元から出す pay spend cost compensate waste bet bid
swap coin 互いに交換する trade exchange substitute replace
lost dot 手元を離れる lose abandon miss dump surrender omit discard dispose
in mouth 口に入れる eat bite chew nibble swallow lick suck sip consume taste graze digest savor crunch peck nip
in cup 飲み込む drink
across mouth 食べさせる feed
change food 食材が変わる cook fry bake roast
grow leaf 育っていく grow cultivate nurture breed hatch flourish
grow up 大きくなる increase expand extend enlarge inflate swell double multiply triple treble exceed boost heighten
shrink down 小さくなる reduce shrink decrease lessen deflate decline shorten taper subtract
change morph 別の状態になる become transform convert change alter adjust distort deform warp sharpen soften harden melt freeze dissolve evaporate fade dry condense solidify sublimate lighten strengthen weaken
change heat 熱が移る warm heat burn boil blaze scorch cool
build blocks 形をつくる make create build construct design form produce invent establish compose manufacture devise mould develop found forge reconstruct erect weave knit sew
build plus 新しく加わる add enrich install furnish decorate plant feed equip
change tool 元の状態に近づける repair fix mend restore renew rectify heal cure relieve recover revive regenerate refresh salvage rejuvenate
grow up より良くなる improve upgrade refine strengthen progress
split crack ひとつが壊れる break shatter damage smash crash crush tear rip fracture ruin destroy spoil wreck bust breach explode burst pop erupt
split cut 切り分ける cut slice chop saw split separate divide shave trim slash shed
split apart ほどけて離れる loosen undo disentangle peel strip
join link つながる connect attach link join unite tie stick bind fasten plug buckle marry relate adhere glue unify tack hitch sync synchronize
join mix 一つに混ざる mix combine blend merge stir assimilate harmonize coordinate consolidate
join link 一緒に集まる meet assemble rally line stack group overlap
keep link つながっている belong depend rely fit agree match
keep anchor 位置を保つ stay stand remain wait dwell live linger exist lie last survive rest reside occupy lodge sit kneel squat hover pause
keep moon 休む sleep relax yawn
open door 閉じたものが開く open unlock
close door 開いていたものが閉じる close shut lock seal
hide eye 見えなくなる hide cover wrap bury obscure camouflage block
appear sun 姿を現す appear emerge arise occur happen manifest
lost sun 見えなくなる disappear vanish eliminate delete die extinguish
start play 動き出す start begin activate initiate wake resume arise
stop stop 流れが止まる stop end finish quit cancel conclude complete culminate interrupt stall suspend cease immobilize
repeat repeat 何度も行う repeat practice rehearse replay exercise
across line 続いていく continue endure proceed persist pursue
back clock 後へずらす delay postpone lag
repeat ball 参加して楽しむ play dribble
repeat beat リズムに乗る dance clap
across note 音を届ける sing hum vocalize perform
wave sound 音が広がる ring sound bark hiss howl snarl tweet rumble reverberate roar whisper shout scream boom whine snort
across chat ことばを届ける say tell speak talk chat answer explain inform reply respond declare announce mention communicate introduce report utter express recite pronounce describe articulate quote cite dictate confess preach reveal state
in ask 答えを求める ask inquire beg request wonder demand
swap chat 意見を交わす discuss argue contend complain grumble debate
across chat 考えを伝える advise suggest propose recommend remind warn invite encourage persuade convince assure inspire appeal urge prompt insist promise summon swear order command
across chat 意味を伝える mean indicate imply represent demonstrate define refer signify display show exhibit advertise present mark signal point expose
across pen 印を残す write record print sketch draw paint sign transcribe spell list code copy duplicate reproduce translate film
in book 内容を取り込む read study learn memorize review understand interpret comprehend browse skim
across book 知識を渡す teach educate guide train instruct
in ear 音が届く hear listen
in eye 目に入る see
across eye 注意を向ける look watch observe notice monitor peep stare face gaze focus squint concentrate
find lens 探して確かめる search seek examine investigate scan explore probe check test inspect hunt
find star 見つける find discover realize realise identify recognize recognise detect
in heart 心に届く feel experience suffer
keep thought 頭の中にある know remember recall believe assume trust suppose consider think imagine guess infer judge reason reckon rationalize doubt suspect puzzle dream reflect
lost thought 頭から離れる forget ignore disregard overlook neglect
wish thought まだないものを思う want wish hope need expect desire anticipate plan intend predict pray aim require prepare
wish heart 気持ちが向かう like love enjoy adore appreciate value respect favor prefer admire worship care
away heart 気持ちが離れる dislike hate resent
across heart 気持ちを伝える thank greet praise celebrate congratulate welcome salute cheer console forgive excuse apologize reward support
change heart 感情が動く amuse entertain astonish surprise disappoint excite impress annoy confuse please frighten depress disturb upset arouse satisfy irritate vex offend concern bother stimulate tempt shock bore exhaust tire inspire evoke
wave smile 表情に出る smile laugh cry weep grin
keep thought 気がかりになる worry regret fret lament fuss panic
join hand 力を貸す help assist volunteer serve sponsor benefit
keep shield 守る protect guard rescue defend insure secure support reinforce fortify
stop wall 通さない prevent forbid resist oppose exclude reject refuse deny disagree disapprove condemn dismiss repress suppress restrict limit confine ban repel forbid
apart avoid 離れて避ける avoid dodge flee
across check 先へ進める allow let permit enable approve admit authorize adopt agree confirm acknowledge certify prove qualify register
choose fork 一つを選ぶ choose select decide determine elect vote appoint designate resolve settle
swap compare 違いを見分ける compare distinguish differentiate classify contrast balance measure weigh calculate count gauge
across flag 前に導く lead direct manage operate control govern rule manipulate regulate handle administer dominate reign orient steer
follow steps 後に続く follow obey chase attend accompany visit
across tool 手段を使う use work apply treat try attempt undertake act engage conduct execute do cause affect influence deal process
across arrow 変化を起こす force induce render motivate encourage
build star 目標を達成する achieve succeed solve overcome score accomplish attain graduate master prevail
stop flag 目標に届かない fail struggle
opposed clash ぶつかり合う compete fight battle wrestle confront attack bombard tackle challenge
opposed clash 傷つける hurt kill harm punish threaten poison abuse torment stab insult stab strangle
away talk 相手に向ける accuse blame scold criticize nag tease betray cheat
repeat clean 汚れを落とす clean wash rinse wipe sweep scrub brush clear bathe
repeat tool こすって働きかける rub scrape scratch dig drill grind polish plow hack whisk
keep hand 触れている touch press massage tickle
wave breath 空気が出入りする breathe blow cough sneeze pant ventilate puff
grow sun 光を放つ shine flash sparkle glow gleam flicker radiate light
keep shirt 身につける wear dress
inside ring 周囲を囲む surround enclose
shrink press 力を加えて縮める squeeze tighten pinch wring fold mash compress
grow line 引き伸ばす stretch straighten
change turn 向きや状態を変える switch bend twist flex tweak overturn
keep box 配置や役目を決める arrange organize organise assign name specify specialize
in drop 中に取り込む absorb soak
in arrow 引き寄せる attract
change morph 状態が変わる accustom civilize blur complicate neutralize ease tame hush deflect offset transplant
away drop 外へ出る bleed spit
wave pulse 上下に動く bob nod pump throb juggle ruffle thrash
across tool 働きかける behave capitalize dare harness commit bail
across chat 呼びかける call commend
across fast 勢いよく進む head surge scramble zip overrun quicken
across ball ぶつける butt flick smack
split crack 壊す blast snap puncture
keep link 関係をもつ entail deserve subscribe
in parcel 取り戻す redeem
change thought 見せかける pretend fake falsify
back clock 前へ戻る regress
away parcel 送り出す upload
up up 上へ押し上げる promote
build blocks 作り直す recreate
grow leaf 大きくなる wax
down drop 下へ崩れる flop stoop stumble drown fumble
stop wall 進みを妨げる choke clog gag interfere smother suffocate stunt stifle subdue override
opposed clash 負担をかける plague overload violate
inside arrow 突き入れる prick pierce sting
join link 結びつける lace
wave pulse 体に感じる itch starve
keep shield 支える brace
away coin 対価が発生する charge charter
in dot 由来する derive
split apart 分けて取り出す distill
stop drop 抑える quench
across flag 先に進む precede
across tool 塗り広げる smear
in hand ひねって引く wrench
away hand 相手に譲る yield
`;
  for(const row of rows.trim().split('\n')){
    const [path,icon,cue,...list]=row.split(' ');
    for(const word of list)table.set(word,{path,icon,cue});
  }
  return table;
})();
