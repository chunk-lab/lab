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
in cart 買って手元に shop
keep moon ほっと休む chill calm
across mail 文字を届ける text post email
in clock ゆっくりになる slow
back steps 後ろへ back backstep
find star 理解する figure
change heart 驚き慌てる freak
split crack 乱す mess
keep box 整える sort
inside door 中へ進む log login
away door 外へ出る logout exit
repeat clean きれいにする tidy vacuum iron
wish heart 強く望む long
in nose 香りをとらえる smell
across pen 文字を打つ type
across heart 愛情を伝える kiss
wave hand 手を振る wave
wave sound 声を響かせる yell whistle
repeat eye 目を閉じて開く blink
across fast 走り競う race
across boat 水上を進む sail
keep tent 野外で過ごす camp
in fish 釣り上げる fish
across steps 歩いて進む tiptoe hike
across skate 滑って進む ski skate surf
build star 勝利する defeat
keep calendar 予定を確保する book
down rain 水を注ぐ water shower
wave smile 笑い声が出る giggle
wave breath 息を吐く sigh
wave pulse 震える shiver
change heart 表情がくもる frown
swap chat うわさを交わす gossip
across pen 色をつける color
swap phone 連絡を取る phone contact
opposed clash 傷つける injure bully
orbit turn 再利用する recycle
away drop 汗をかく sweat
in eye そう見える seem
away shirt 脱ぐ undress
lost sun 明かりが消える dark
apart link 離れていく apart
stop phone 通話を切る hangup
stop chat 発話をやめる silent
down moon 意識を失う faint
choose fork 道に迷う lost
swap turn 交代する swap
lost cart 売り切れる sellout
keep eye 目覚めている awake
in coin お金をためる savecoin
away breath 外へ広がる emit
lost dot 足りない lack
change morph 慣れる adapt
find camera 写真に収める photo
keep home 住んでいる live dwell reside lodge
down chair 腰をおろす sit squat kneel
up chair 立ち上がる stand
keep clock 待っている wait pause
up sun 目が覚める wake
across hand 相手へ伝える wavehand
down dot 下に置く put place lay
keep anchor 枝にとまる perch
join crowd 集まる gathering
across clock 経過する duration
keep clock 身につける wrist
up shirt かぶる hat
repeat game ゲームで遊ぶ game
change morph 色が変わる recolor
change cup 飲み物をいれる brew
`;
  for(const row of rows.trim().split('\n')){
    const [path,icon,cue,...list]=row.split(' ');
    for(const word of list)table.set(word,{path,icon,cue});
  }
  return table;
})();

// The same lemma can describe a different event once its particle arrives.
// Keys are existing dictionary or lesson IDs, never inferred from a location.
export const phraseActions = (()=>{
  const map=new Map();
  for(const row of `
sit sit sit_down u_sit_up x114_please
stand stand stand_up
wake wake get_up wake_up
fall fall fall_down u_knock_down x29_flop
grow grow grow_up x_grow_plants x289_arrangement
meet hangout get_along run_into make_friends u_get_along x264_shake
listen listen u_make_out
look look look_around x78_quick
wait wait hold_on hang_on u_hold_back u_stand_by
ride get_on
descend get_off u_go_down x179_downstairs x119_pink x138_slowly
overcome get_over u_get_through
return get_back go_back come_back take_back give_back u_put_back x_turn_back x6_connection
exit get_out walk_out u_get_out_of u_move_out x_leave_the_room
continue go_on u_keep_on u_carry_on u_keep_going
leave go_out go_away walk_away u_head_out u_set_off x115_instant x92_suddenly x120_then
review go_over
experience go_through
enter come_in walk_in u_get_in u_go_into u_move_in u_break_in u_let_in x3_and
appear come_out show_up u_come_up u_pop_up x287_manifest
come come_over
find come_across find_out u_turn_out
follow come_along u_catch_up u_catch_up_with u_keep_up u_keep_up_with
undress take_off
remove take_out u_kick_out x111_rid
carry take_away
start take_up u_start_out u_kick_off x13_electric
care take_careof look_after x222_care
rest take_abreak u_sit_back x113_pause
walk take_awalk x_walk_the_dog x144_after x137_cloudy x10_short
shower take_ashower
wear put_on u_dress_up u_try_on x257_chill
delay put_off x7_apparently
organize put_away u_sort_out u_tidy_up x177_bat x43_fold x189_pencil x85_together
put put_down
vanish put_out u_blow_out
endure put_upwith
search look_up look_for look_into x186_particular x68_survey
watch look_out watch_out u_look_out_for
lie lie_down
hurry hurry_up u_come_on
slow slow_down
relax calm_down u_settle_down
cheer cheer_up
shout speak_up x41_hatred
wander walk_around u_hang_around
write sign_up write_down fill_out u_fill_in u_check_in u_write_back
clean clean_up u_clean_out
discard throw_away u_throw_out u_get_rid_of x232_dispose
check check_out u_look_over i_makesure
phone call_back u_get_back_to u_reach_out u_call_up
hope look_forwardto i_hopefor i_lookforwardto
light turn_on u_switch_on
dark turn_off u_shut_down u_switch_off x29_radio
increase turn_up
refuse turn_down
turn turn_around u_turn_over
become turn_into u_end_up x41_seed
quit give_up give_in u_drop_out
give give_away u_hand_over
escape run_away u_get_away u_get_away_with
lose run_outof u_run_out
chase run_after
pick pick_up x_pick_flowers
choose pick_out x178_choice x206_foolish x107_wise
bring bring_back u_bring_in
break break_down
apart break_up
exercise work_out u_warm_up
hangup hang_up
enjoy have_fun u_get_into i_haveagoodtime x237_fun x60_great x109_just x200_super x82_time x135_wonderful
eat have_lunch u_eat_out u_eat_up
fail make_amistake x114_admit x113_deny x63_mistake
try do_possbest u_try_out
cough catch_acold u_come_down_with
copy u_back_up
discuss u_bring_up u_talk_over i_keepintouch x101_contact x261_debate x38_media x65_serious
cancel u_call_off
think u_come_up_with u_think_over i_thinkof i_thinkabout
deal u_deal_with
deliver u_drop_off
feel u_feel_like
understand u_figure_out u_catch_on i_makesense
help u_follow_up u_care_for x237_attitude x296_assist
gather u_get_together x292_convention
proceed u_go_ahead u_move_on
go u_go_for u_head_to
create u_make_up
tell u_open_up
prepare u_set_up u_get_ready
silent u_shut_up x115_silence
work u_work_on
act u_act_on
withdraw u_back_out
need u_call_for
execute u_carry_out
change u_come_around x110_brown x126_golden x195_turn x221_tan x221_transformati
separate u_cut_off u_take_apart x199_stitch
visit u_drop_by x264_bakery x112_come
split u_fall_apart
panic u_freak_out
ring u_go_off
arrange u_lay_out x151_meanwhile
ruin u_mess_up
faint u_pass_out
pay u_pay_back u_pay_for
show u_point_out u_show_off
park u_pull_over
build u_put_together
display u_put_up x117_drill
shine u_stand_out
backstep u_step_back
accept u_take_on
receive u_take_over u_hear_from x205_possession
submit u_turn_in u_hand_in
survive u_get_by
lost u_get_lost
marry u_get_married
improve u_get_better u_brush_up_on x114_hope x278_injury x182_sincere
rise u_go_up x68_number
pass u_go_by x_pass_by x24_through
buy u_go_shopping x43_cash x49_shopping
achieve u_come_true x105_climax
absorb u_take_in x118_lung
swap u_take_turns x75_switch
insert u_put_in
remember u_look_back x247_memory
read u_look_through
respect u_look_up_to x76_respect
dislike u_look_down_on
distribute u_give_out u_hand_out
run u_run_around
extract u_bring_out
happen u_break_out i_takeplace x24_examination x142_kingdom x152_weekly
guide u_show_around
succeed u_make_it x92_amazing
tease u_make_fun_of
fill u_fill_up
inflate u_blow_up
rely u_count_on i_relyon
line u_line_up
login u_log_in u_sign_in
logout u_log_out
mix u_mix_up
pack u_pack_up
bully u_pick_on
plug u_plug_in
sellout u_sell_out
sleep u_sleep_in u_sleep_over u_fall_asleep x284_asleep x162_fail
awake u_stay_up
stay u_stay_in u_stay_out u_stick_around
guard u_stick_to x266_brace
cool u_cool_down
fit u_fit_in x44_nicely
lag u_fall_behind
love u_fall_for x47_fond
disappoint u_let_down x138_despair x139_despair
die u_pass_away
mean u_stand_for
compare u_take_after i_looklike x2_like
spit u_throw_up
wash u_wash_up
interrupt u_jump_in
savecoin u_save_up x_save_money
finish u_wrap_up x297_culminate
damage u_wear_out
decide i_makeupmind
believe i_believein
dream i_dreamof i_dreamabout
ask i_askfor x110_dare
wish i_wishfor i_longfor
pray i_prayfor
learn i_learnabout
hear i_hearof i_hearabout
use i_takeadvantage x283_access x314_capitalize
join i_takepartin x263_clip
focus i_payattention i_focuson x149_zoom
connect i_leadto
release x_let_go x332_curb
hug x_hug_each_other
paint x_paint_pictures
borrow x_borrow_money
miss x_miss_the_bus
feed x_feed_the_cat
cross x21_across
argue x91_argument
keep x64_bar x2_peg
talk x8_casual x71_general
consider x105_consideratio
compete x49_contend
emit x171_divine
affect x202_everyday
open x62_force x111_wrench
lack x133_gas
flow x197_gutter x208_shore x126_trace
worry x190_gossip
derive x77_happiness x248_income
welcome x281_hearty
win x123_luck
catch x247_net
speak x160_presentation x5_speech
hurt x21_strain
climb x42_scramble
travel x128_tour
annoy x56_temper
adapt x179_used
`.trim().split('\n')){
    const [event,...ids]=row.split(' ');
    for(const id of ids)map.set(id,event);
  }
  return map;
})();
