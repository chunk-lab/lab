// Additional spellings available only through the shared expanded dictionary.
// Alias to a specific existing event, retaining the original word and gloss.
// Build the index on first use. Unknown or ambiguous entries stay unclassified.
let index;
export function largeAction(word){
 if(!index){
   index=new Map();
   for(const row of `
absorb adsorb
achieve fulfil fulfill actualize effectuate
act enact overact overplay underact
activate innervate
adapt habituate acclimate
add flag jewel ornament associate plume deck braid complement star stud tinsel embellish festoon garnish adorn annex append crusade garland partake spangle bedizen canonise canonize emblazon rejoin bedeck bejewel hydrogenate prettify subjoin
adjust key readjust
advise counsel prescribe
agree compromise indenture covenant acquiesce comply deign
allow decriminalize
annoy anger devil rack rage outrage bristle distress bait gall rib incense nark provoke task ail disrupt exasperate fluster huff madden nettle pique acerbate afflict aggrieve antagonize befuddle bugger confound disconcert discountenance embarrass peeve perplex rile disaffect disgruntle disorganise disorganize displease enrage flummox infuriate irk obfuscate traipse
appear surface loom conjure resurface uncover outcrop materialise materialize
approach near gravitate impend
approve tune guarantee legitimate sanction warrant license pardon rationalise ascertain attest concede countenance endorse licence validate vouch accede accredit justify reinsure visa assent consent authenticate avouch notarise notarize ratify
argue quarrel row quibble remonstrate controvert rebut
arrange array stratify terrace regiment formalise formalize regularise regularize reorganise reorganize standardise standardize tabulate tessellate unscramble codify
ask question claim exact proposition requisition solicit plead decoy petition supplicate undercharge adjure cadge catechise catechize enjoin interrogate mooch query quiz subpoena beseech entreat implore importune intercede interpellate
attach hook clip button pin rivet staple engraft thumbtack sellotape
attack storm ambush inflict waylay wreak
attract entrance flirt lure bewitch enchant mesmerise mesmerize seduce
avoid skirt alien bypass evade wince circumvent flinch sidestep blench scrimshank
backstep retrograde backpedal backspace
balance poise counterbalance countervail equalise equalize
beg panhandle
behave comport demean
believe bolt
belong pertain appertain inhere
bend curve snake arch kink camber crook hunch refract diffract
betray fink
bite gnash
blame humble rag cod kid profane damn dishonor dishonour reprobate slight denounce disdain disgrace fulminate guy jest mock pillory scorn belittle carp censure chaff convict fleer gibe hex impeach malign prosecute reprimand reproach ridicule scoff slander twit affront arraign catcall criticise denigrate deprecate grouch incriminate inveigh jeer objurgate razz rebuke sass stigmatise stigmatize taunt anathematise anathematize asperse badmouth berate calumniate chide decry defame despise disparage flay indict josh nitpick recriminate reprehend reprove sue traduce upbraid vituperate
bleed hemorrhage
blink wink
block sandbag barricade constipate congest occlude
blur blear
boil seethe decoct
boost supercharge
bore pall cloy
bow curtsy curtsey
break crack chip shipwreck crumb daub flake bomb stave torpedo blemish demolish misconduct pestle cleave crumble gangrene goof misplay stultify contravene detonate dynamite excommunicate impair misdeal refute rive confute implode
breathe air repose aspirate smoke aerate respire exhale gasp inhale tootle
bring fetch
broadcast telecast televise
brush comb
build pyramid sculpture
burn scald char inflame torch coke smolder smoulder cremate immolate stoke
bury entomb inter
buy market purchase merchandise
call hail summons beckon convoke
calm sober appease assuage quieten allay pacify tranquilize tranquillise tranquillize relent
camp bivouac encamp
care nurse tend mother hospitalise hospitalize
carry cart bus railroad burden freight sledge lighter overburden barge hump truck waft chauffeur sled tote smuggle
catch arrest rob trap gin collar corner field grip snare noose prey retake apprehend cop deprive heist hijack intercept nab snaffle trawl abduct despoil ensnare entrap harpoon highjack lasso seine wiretap bereave filch kidnap plagiarise plagiarize purloin thieve unfrock
cause effect
change amount brown condition grey level range round square age damp decay grease rust stain foul smut cement ferment muddy bronze phase tan bitter blue blush crimson dirty gray indurate lime macerate modulate naturalize rot rusticate soil sophisticate sour yellow blot conglomerate defile honey infect naturalise neutralise pervert smirch socialise socialize vaporise vaporize vary amend carbonate diversify domesticate dramatise dramatize dye embody flatten mar mechanise mechanize motorize nitrify normalize personify petrify reincarnate revise revolutionize romanticize sallow smudge spiritualize stale sully taint tamper transmute travesty vulgarise vulgarize acidify alkalinize attaint barbarise barbarize besmirch blotch carbonise carbonize characterise characterize chlorinate civilise coarsen commercialize contaminate conventionalize debauch decimalise decimalize demilitarise demilitarize democratise democratize fester fossilise fossilize gild grime henna idealise idealize individualise individualize individuate industrialise industrialize inflect internationalise internationalize iodise iodize ionise ionize liquidize metamorphose metricise metricize militarise militarize mineralize modernise modernize nationalise nationalize normalise oxidise oxidize quantify revolutionise romanticise sanitise sanitize schematize secularize soot spiritualise sweeten transfigure undergird urbanise urbanize veer worsen acidulate aluminise aluminize anglicise anglicize anodize automate befoul begrime besmear bestialise bestialize camphorate citify commercialise conceptualise conceptualize conventionalise decontaminate demodulate denationalise denationalize depersonalise depersonalize draggle edify encode gasify humanise humanize idolise idolize imbrue latinise latinize legalise legalize lignify liquidise metabolise metabolize miniaturize molder motorise moulder mutate oxygenate palatalise palatalize personalise personalize pollute pupate putrefy radicalize reify roughen schematise secularise systematise systematize transmogrify universalise universalize westernise westernize
charge surcharge levy
check vet audit verify diagnose
choose date poll slate bias commission single nominate ordain ballot blackball cull deputise deputize foreordain perm predetermine typecast declassify miscast opt outvote reelect
clap applaud
clean dust sand towel purge groom bleach filter soap spruce swab lave mop preen purify shampoo brainwash cleanse holystone launder pumice disinfect fumigate furbish hoover
climb top ladder shin clamber
collect harvest stockpile accumulate amass
color colour tincture black pale spot white maculate tinge tint discolor mottle peroxide redden blacken blanch dapple discolour incarnadine whiten
come approximate converge mob nestle boomerang
communicate intercommunicate
compare equal parallel grade equate par undervalue collate differ mismatch analogize liken resemble
compete pit
confuse con baffle daze boggle bumble disarray dizzy stupefy addle bewilder derange discombobulate mystify discomfit
connect correlate ascribe
contain bag bottle crowd garage stuff dock compact file douse souse hive barrel cage capsule case chamber cloister closet house pocket sack stock brim consist corral cram curry gorge hock crate entrench refill encapsulate engross jail kennel mortgage overcrowd ravish sidetrack subsume suffuse warehouse containerise containerize encase gawp intercalate overstock replenish
continue outlast perpetuate persevere
control subordinate boss queen subject predominate monopolise monopolize tyrannise tyrannize domineer enslave
cook pan sauce season corn stew jug saute candy caramelise caramelize fricassee frizzle simmer overcrop parboil
cool temper refrigerate
copy ape mirror emulate imitate mimic mimeograph photocopy photostat reduplicate xerox roneo
count enumerate miscount
cover silver plaster prime glaze whitewash cake cap copper earth enamel laminate mantle mat plank plate crust shingle thatch tile asphalt flour infest sheathe veneer blacktop overlie pave bedaub bemire slather
create father sire engender foal beget procreate
cross transit crisscross raft transgress permeate transcend intersect
crush powder pulp crumple pulverise pulverize squish puree
cry blubber sob whimper bemoan mewl pule
cut parcel rat skin grave tide trump gouge partition shear slit zone cube distance knife mangle part portion sequester winnow chisel engrave excise gash lacerate lumber mince paragraph pare quarry rupture saber sabre segment segregate snick snip splinter triangulate truncate bevel bifurcate detach disconnect dissociate hash manicure mow mutilate pollard prune quarantine scalp scarify shred tonsure wangle barber calve chaffer disjoin dismember dissect disunite lop reap retrench sever amputate disassemble disembody dissever factorise factorize ghettoise ghettoize halve hyphenate incise outdistance rend scissor seclude sunder syllabicate uncouple vivisect
damage corrupt canker queer blight ravage vitiate corrode desecrate erode deprave disfigure
dance waltz choreograph
dark cloud mist dim darken overshadow bedim tarnish underexpose
decide fate predestine stipulate destine foredoom
decorate bead fringe grace beautify brocade caparison embroider glamorize glamourise dandify emboss glamorise glamourize redecorate titivate tittivate
defeat skunk worst overpower vanquish
delay adjourn defer procrastinate prorogue
derive stem
describe outline circumstantiate
deserve merit
design style stylise stylize
destroy devastate annihilate
dig trench shovel dredge
disagree sin
disappoint discourage disillusion frustrate deject dishearten dispirit
discuss bargain discourse consult dispute moot wrangle belabor belabour hassle powwow confer negotiate dicker editorialise editorialize
dislike disesteem
display placard
distribute syndicate ration dispense apportion allocate decentralise decentralize redistribute
divide quarter section prorate bisect compartmentalise compartmentalize trisect
do implement perpetrate
double geminate
draw map pattern diagram limn stencil
dress outfit attire
drill trephine
drink wine gulp imbibe inebriate intoxicate swig swill wassail engulf quaff tipple tope
drive motor
dry desiccate dehydrate dehumidify parch
eat stomach lap feast upstage banquet devour dunk picnic precondition scavenge scrunch champ glut gobble scrimmage gnaw ingest masticate munch nosh snack sup gormandise gormandize overeat predigest
emit fume emanate eruct exude suppurate
encourage egg animate ginger invigorate incite enliven foment instigate reanimate vitalise vitalize hearten inspirit liven revivify
end expire
endure tolerate forbear brook
enjoy charm delight baby comfort content fine humor humour jolly lull quiet indulge solace commemorate conciliate fascinate mollify solemnise solemnize allure coddle exult gladden gratify mollycoddle soothe captivate cosset embolden enrapture enthral enthrall flatter overindulge pamper placate propitiate
enlarge ream
enter infiltrate intrude irrupt encroach interpenetrate interlope
equip arm rearm
escape elope
establish institutionalise institutionalize
exceed surpass outdo outgo outstrip overreach overstep excel outclass outmatch outrange overdo overtop
excite thrill electrify titillate elate exhilarate
exist preexist
experience relive undergo
extend jut protrude prolong subtend
extract educe excerpt
face beard brave front outbrave outface
fail foil doom muff bungle fizzle shellac botch err flub flunk miscarry succumb undershoot misdo shellack
fall cave duck trip ditch tank fell founder plunk precipitate slump swoop cascade floor low plop prostrate bilk droop overthrow overwhelm submerge alight debase disintegrate heckle nosedive sag sedate bastardise bastardize befall dismount overbalance parachute plummet silt swoon topple whelm abase detract detrain overmaster overrule resettle unhorse welsh
fasten batten
feed pasture nourish suckle breastfeed
feel disgust sense pity sensitise sensitize sentimentalise sentimentalize sympathise sympathize tingle commiserate empathize intuit
fight rival wage buck riot conflict scuffle war rebel revolt brawl combat contest cope counterattack defy duel tussle feud litigate rampage retaliate withstand outfight outgeneral roughhouse vie
fill pad full surfeit impregnate imbue inundate populate putty recharge teem restock
find nerve discriminate pinpoint twig discern
fit suit conform befit beseem suffice
fix correct doctor remedy vamp supplement patch right recuperate reshuffle modify recast redress remold resurrect gerrymander medicate regain remodel remould repossess retouch bowdlerise bowdlerize convalesce copyedit emend proofread reactivate rearrange recondition refashion restructure
float refloat
flow flood steep stream puddle slop bubble leak gloss percolate purl deluge sop gurgle gush jet sluice spatter swash wet drool funnel immerse ooze overflow splatter spurt squirt belch pee spew spout annotate customise customize debouch foreclose moisten spume syringe trickle urinate bedew bespatter canalise canalize divulge effervesce humidify moisturise moisturize seep
fly volley wing flit overshoot astrogate levitate deplane enplane
focus specialise
fold crease concertina crinkle rumple swathe corrugate swaddle
follow heel stalk trail dog tail track haunt hound retrace
forbid taboo outlaw embargo
force oblige compel enforce coerce
forget unlearn
forgive shrive
freeze ice
frighten scare spook appal appall intimidate horrify overawe
frown pout sulk
gather bunch hay lump people church pile pool agglomerate garner mobilise mobilize rick cluster brigade conscript convene collectivise collectivize congregate foregather forgather
get rake aggregate herd mass muster nobble tenant cash elicit funk overwork overdraw regroup attitudinise attitudinize centralise centralize glean reassemble wrest
give pipe ship afford bless loan fund remit lease vest dose award cable ferry radio route transmit airmail allot bestow consign delegate depute dower entitle impart lavish cede endow entrust telex bequeath endue extradite purvey vouchsafe
go resort stampede spirit banish exile alienate decamp deport elude expatriate flounce recede shuck abscise connive estrange evict ostracise ostracize abscond hightail scram vamoose
grab clench
grind mill grit
grow farm plough root salt mature rear malt vegetate trend bloom bush fat flower garden mushroom pot till blossom bud contour foster sprout evolve fertilise fertilize foam fructify germinate hoe maturate overgrow thicken antiquate fecundate incubate inseminate ripen afforest fatten pollinate prosper reforest repot
guard police soldier
guess divine
guide escort pilot convoy squire
hang overhang
harden steel clot concrete crisp firm jelly calcify buckram callous coagulate curdle ossify starch stiffen clabber vulcanise vulcanize congeal jell
hate envenom execrate abhor abominate detest loathe
heal salve rehabilitate
hear eavesdrop hark hearken overhear rehear
heat flame steam scallop chafe steamroller toast distil flare sear barbecue broil froth grill kindle rehash yen cauterise cauterize deflagrate enkindle enthuse firebomb incinerate overheat rekindle sunburn suntan swelter anneal calcine preheat shirr
help profit further aid avail intermediate mediate capacitate facilitate collaborate disable succor succour abet befriend conduce cooperate cosponsor
hide coat glass shade blind bundle clothe screen veil mask overcast drape frost blanket shroud carpet cloak hood palm paper shadow sheet cache censor fog haze overlay rime sod turf dissemble eclipse encrust fledge muffle skulk conceal murk overcloud secrete stash sugarcoat varnish becloud befog capsize ensconce enshroud envelop enwrap
hit leather nose sock toe whip club drum pink pound shoulder spike jam rap spat stake stub crib pip chuck clash dab lash spar beetle bunt goad jab lance ram scourge squelch batter birch blackjack box buffet chain clout cuff elbow gore hammer horn imprint pelt picket slug stroke yoke leash paw pommel scotch shove spear squash surmount swamp thresh thrum tusk wallop bash bastinado bludgeon bop clobber collide dislodge flagellate flail hurtle jostle knuckle lam overbear putt slog smite swat trounce whack whale bayonet biff confide cudgel declaim flog foist haggle horsewhip impinge kayo lambast lambaste obtrude sideswipe skittle tether throng whop burglarize drub enchain extrude larrup mistime prearrange pummel swinge typewrite wham
hold cup detain imprison sequestrate withhold incarcerate
hug neck cuddle snuggle
hurry hotfoot accelerate scoot
hurt wound murder risk savage assault hazard mug raid bruise butcher cow gas menace peril rape scrag slaughter throttle torture wrong zap ache bloody crucify martyr subvert assail besiege blitz brutalise brutalize bushwhack cripple extort filibuster gibbet maul poleax poleaxe slay strangulate tomahawk victimize assassinate castigate destruct garrote garrotte harrow harry infringe jeopardize maraud massacre racketeer sabotage sic sprain sterilise sterilize stonewall terrorise terrorize undermine victimise daunt derogate hector jeopardise maim maltreat mistreat pasteurise pasteurize penalise penalize persecute raze satirise satirize vandalise vandalize
imagine fancy fantasize
improve better reform fair perfect update freshen ameliorate expedite meliorate streamline
increase plump bulk fluff unbend bell belly billow bulge pullulate quadruple sliver splay amplify balloon broaden deepen intensify reflate sprawl unfold widen crane crescendo distend elongate magnify quadruplicate quintuple redouble abound accrue augment dilate exaggerate lengthen maximise maximize outgrow proliferate steepen unroll aggrandise aggrandize burgeon escalate overspread rankle unfurl
infer deduce
inject inoculate
injure lame
insert slot wedge implant inset interpose countersink inlay interleave sandwich embed
install rig
interfere meddle
involve implicate embroil
join cord edge wire accord joint pair partner rank rope bond contract gum tag couple mesh conjugate strap twin fuse immobilise scent splice trammel truss band belt bridge companion confederate consort crown fillet gang gear girdle graft interest interlock knot mate piece true affiliate affix align cling correspond crystallize integrate league mortar reconcile shackle weld agglutinate ally cohere compile crystallise debar enlist federalise federalize federate gird girth glower ligate mortice mortise spellbind stabilise stabilize team unitise unitize wed alphabetize browbeat coalesce concatenate conjoin constrict dovetail fetter interlink interrelate magnetise magnetize manacle nucleate participate prefix reunite rubberstamp solder suffix unionise unionize aline appose attune braze canoodle carburise carburize enrol enroll entice eventuate intermarry juxtapose
judge sentence adjudge arbitrate
jump spring vault bound caper carom hurdle frisk overleap curvet frolic gambol pounce ricochet cavort
keep harbor stable steady shepherd earmark hoard enshrine immortalise immortalize ingrain stet ensile
kick boot
kiss osculate smooch snog
knit crochet
last outwear
laugh roach sneer chortle chuckle guffaw smirk snicker titter deride
lead captain chair channel skipper spearhead enthrone preside
learn familiarise familiarize internalise internalize
leave desert retreat strand maroon desolate vacate digress oust disembark
lie recline
lift cock uplift hoist shrug
light ignite
listen auscultate
load lade
loosen slack unloose unloosen untangle unclasp uncoil untwist
lose sacrifice scrap forfeit orphan relinquish renounce abnegate bankrupt dice junk impoverish jilt misplace waive abdicate abjure forsake mislay pauperise pauperize
love honor honour court glory glorify relish compliment luxuriate rejoice revel revere dote woo cherish endear eulogise eulogize infatuate laud venerate
lower relegate
make frame net bear coin engineer model tool mold chart landscape bootleg craft fashion machine mint package structure wattle cane constitute carve churn contrive counterfeit institute redact spawn fabricate handcraft hew improvise orchestrate overproduce prefabricate remake revamp sculpt tat ghostwrite innovate interact militate misbehave rebuild reconstitute reestablish
mark dot brand checker stipple trademark fleck pockmark
marry espouse wive betroth remarry
mean symbolise symbolize
measure clock number rate scale size average total plumb tape tally class estimate proportion span sum weight assess overestimate pigeonhole underestimate bushel computerise computerize numerate overcapitalise overcapitalize tot appraise assort demarcate evaluate revalue underquote categorise categorize compute overrate totalise totalize underrate valuate
meet encounter rendezvous pal fraternise fraternize hobnob
melt thaw liquefy smelt deliquesce
mix cream compound harmonise jumble alloy concoct muddle clutter dilute homogenise homogenize mingle amalgamate commingle compost crossbreed disarrange emulsify intersperse muss synthesize admix conflate dishevel garble hybridise hybridize interbreed interlard intermingle intermix marinate mismate randomise randomize synthesise tousle
move angle fan inch rock maneuver manoeuvre fleet streak punt coast function jig pole shunt slick smooth steamer breeze burlesque displace divert seesaw shuttle sleek whoosh immigrate lubricate navigate scud trundle twiddle whiz whizz actuate corkscrew distract glissade jiggle propel relocate skateboard transmigrate bestir budge bulldoze convect emigrate manhandle redeploy rehouse scarper schuss slink slither transship
name term dub nickname christen denominate miscall
need necessitate
occupy colonise colonize
offer tender dedicate devote proffer
open pry gape prise jimmy reopen unbar unbolt unseal
organize marshal
pack pod bale stow
pass overtake elapse
pay tax finance foot cashier recompense repay wager fee refund suborn atone expend indemnify overcompensate amortise amortize defray disburse expiate overpay prepay remunerate requite
perform stage barnstorm extemporize extemporise
persuade campaign coax inveigle proselytise proselytize
photo photograph
pick spoon scoop
pierce honeycomb perforate impale skewer transfix
place localise localize
plan blueprint conspire collude
plant seed
play fiddle trifle lark clown footle
please ingratiate
pour ladle
praise consecrate fawn acclaim beatify sanctify blarney deify ennoble hype adulate blandish bootlick extol hallow lionise lionize
precede predate antedate
predict augur extrapolate foresee presage harbinger prognosticate bode forebode portend
prefer favour
prepare predispose
present table
preserve pickle embalm
press plane indent dent pressurise pressurize knead oppress tamp
pretend fool bluff fox masquerade shaft sham trick disguise gull ham humbug mime parody candle cozen fudge misdirect simulate beeswax beguile belie bullshit deceive diddle dupe feign gyp hoax hoodwink misguide mislead misrepresent outfox outsmart palliate personate spoof swindle bamboozle cajole delude finagle outguess outwit perjure pettifog playact
prevent peg void balk bar bridle counter snub ward baulk contradict counteract hamper hinder inhibit interdict invalidate mortify negate rebuff repulse restrain veto constrain demur intern nullify obstruct revoke snooker annul avert countermand deter fend impede nix obviate preclude quash quell repeal shun thwart cumber disavow eschew immure legislate proscribe recant rescind spurn unsay
prick prickle
print overprint
proceed fare
promise pledge plight vow affiance
protect shield shore harbour castle shelter armor armour bolster parry prop safeguard waterproof bulletproof stockade uphold copyright fireproof forearm insulate soundproof trellis underpin weatherproof extricate forfend
prove proof probate substantiate corroborate vindicate
publish reissue publicise publicize serialise serialize
pull milk strain ebb lug subside deduct hale instance recoup tow yank
punish chasten chastise
push spur bull muscle pressure prod nudge impel
put ground index handicap center centre deposit flank grapple pinnacle position catalog catalogue locate site impose stymie blacklist chronicle collocate empanel gazette impanel pillow shelve situate subjugate superpose deploy
quench slake
quit forego forgo renege apostatise apostatize
reach breast climax peak
read misread peruse sightread
receive incur procure scrounge freeload
record videotape microfilm
reduce narrow thin husband moderate shallow zero discount brief buffer crimp mute reef short stint huddle scant wane atrophy bate decrescendo depreciate minimize rarefy recapitulate telescope abate abbreviate abridge alleviate diminish downgrade economise economize minimise mitigate precis shrivel slenderize summarise summarize underplay cheapen deplete dwindle enfeeble extenuate scrimp simplify slenderise trivialise trivialize
refer allude
refuse repudiate boycott disclaim disqualify flout disincline disobey disprove gainsay
relax unwind
release free reprieve vent liberate demobilise demobilize liberalise liberalize unchain decolonise decolonize defecate excrete exculpate ovulate
remember memorialise memorialize
remove hollow curse empty except rid shell abstract lapse defect draft draught gut loose slough winkle divest eject expel liquidate neuter parole weed disarm disengage dismantle extirpate ravel trepan unravel uproot ablate defoliate demagnetise demagnetize depose derail dislocate dispel emancipate enfranchise eradicate exteriorize molt moult unburden unfasten unhinge unload unscrew unseat untie unwrap degauss demineralise demineralize denude deoxidise deoxidize depolarise depolarize disburden disembroil disencumber disinherit dispossess doff elide exonerate exorcise exorcize exteriorise manumit secede tweeze unbind unhitch unhook unpack unsaddle unsheathe
rent sublease sublet
repair tinker renovate refit
repeat parrot recap recur redo inculcate reiterate
replace sub supersede supplant
respect esteem
respond react
rest recess idle loaf bask laze
restore reinstate
return home rebate reset relapse remand repatriate reciprocate retrogress revert backslide
ride boat wheel taxi cycle horse jockey remount aquaplane bobsled bicycle motorcycle outride sleigh toboggan yacht entrain hitchhike
rise fork tree heap tower loft elaborate sublime well exalt overbid siphon elevate heft lob redound skyrocket syphon beach perk upraise
roll wallow ball bowl
rub mine spade claw grate scour excavate rasp tunnel wee fray kowtow nuzzle piddle truckle abrade curtail understudy unearth disinter embrocate expunge grovel whittle
run rout trot course pedal rocket gallop hasten skitter career freewheel hare lope lunge scurry sprint hie outrun
sail voyage canoe
satisfy sate
save spare
scatter dissipate
search quest canvass ferret prospect service forage grope overhaul research scout rifle ransack scrutinise scrutinize breathalyse delve reconnoiter reconnoitre
see regard sight witness espy sightsee
sell undercut hawk job remainder wholesale retail auction underbid outsell peddle undersell vend
send forward mail
separate riddle sieve isolate sift swarm divorce anatomize disband unpick
serve minister dish stooge pander cater valet
sew needle stitch baste seam tailor quilt
shake cradle lurch jar agitate convulse motion joggle jolt quaver shudder tremor unbalance wobble dither fluctuate pulsate quake swipe wag waggle bobble dandle dangle dodder fidget jounce oscillate roil strew teeter vacillate wiggle wigwag judder unsettle
sharpen hone strop whet
shine sun beam dawn glare scintillate glint highlight twinkle dazzle glimmer glitter illuminate irradiate polarise polarize shimmer bespangle brighten burnish coruscate floodlight glisten outshine
shoot cannon snipe strafe
shout clamor clamour
show delineate phrase bare dwarf sport word incarnate signalise signalize verbalise verbalize denote depict semaphore unveil accentuate bespeak betoken clarify connote disclose elucidate exemplify flaunt overexpose prefigure typify uncloak adduce epitomise epitomize evince
shrink purse skimp emaciate
silent silence shush
sing troll solo chorus jazz vocalise descant trill carol chant strum yodel croon
sit seat bench reseat
skip absent
sleep bed grass bunk nap kip trance drowse slumber chloroform doze hibernate loll snooze aestivate doss hypnotise hypnotize narcotise narcotize oversleep
slow slacken
smell whiff snuff reek perfume sniff stink
sneak lurk
soak drench leach saturate
soften mellow
sound cackle echo tick twang buzz chink bay burr honk hoot noise quack toll bray clink din mew patter rustle sibilate sizzle thud beep blare bleat bur chirp coo ding jingle peal purr reecho squeak ting toot warble whoop baa cheep chime chirrup clang clank cluck creak growl jangle moo neigh nicker oink resonate resound tinkle twitter whinny whish yap yelp yip chirr churr ululate
speak protest address joke remark telegraph stress chatter profess slur sputter comment murmur venture accent babble bill detail drone holler keynote mouth predicate rave voice advocate assert commune converse couch formulate hem lobby mutter premise proclaim purport screech shrill snuffle splutter trumpet acquaint affirm bawl bellow confabulate ejaculate haw illustrate intone maunder moralise moralize mumble rant recount retell shriek squeal tattle underline wail accost aver avow ballyhoo blab blather blazon boo broach caterwaul clatter drawl emphasise emphasize enunciate exclaim excoriate explicate fictionalise fictionalize gab iterate jabber lisp misquote narrate nasalise nasalize niggle paraphrase prate propagandise propagandize slobber stammer stutter testify allege asseverate blurt burble construe expatiate interject misstate natter notify orate overstate parse particularise particularize prevaricate restate reword understate vilify vociferate
spend fritter squander
spit regurgitate vomit puke disgorge expectorate upchuck
split branch diverge fragment atomise atomize decompose
spread diffuse pepper layer roughcast anoint popularise popularize bestrew disseminate pervade
sprinkle besprinkle
squat crouch
squeeze wad
stand pose straddle posture bestride
start chance frequent result synchronise debut occasion pioneer spark transpire trigger generate grub premiere coincide commence embark inaugurate intervene originate betide ensue supervene
starve famish undernourish
stay summer winter nest berth anchor room station homestead billet domicile inhabit abide burrow coexist cohabit sojourn indwell overstay
steal fleece loot pillage snitch poach scam defalcate defraud embezzle misappropriate peculate pilfer shoplift skyjack
stick paste mire
stop halt muzzle blockade curb fast abort calk chock dam roost stagnate superannuate terminate bog checkmate jib punctuate refrain scuttle stalemate abstain deactivate discontinue foreswear inactivate paralyse paralyze staunch wean abolish abrogate becalm decommission desist disallow disestablish forswear intermit prohibit stanch
strengthen potentiate toughen
stretch limber protract
struggle flounder
study major analyse analyze pore swot botanise botanize
succeed triumph consummate thrive finalise finalize outplay outrival
suggest insinuate propound
support champion side buoy patronise patronize buttress underlie
surprise marvel startle stun amaze astound flabbergast scandalise scandalize
surrender capitulate
surround rail bank fence rim bracket compass hedge board circle wall beleaguer encircle overarch embower encompass
survive weather outlive subsist
swap alternate interchange permute
sweat perspire
swim paddle
take preempt hog arrogate confiscate garnishee impound usurp commandeer shanghai
talk jaw
taste sample savour
teach coach discipline infuse instill lecture school enlighten tutor evangelise evangelize indoctrinate instil sermonise sermonize
tease jibe banter lampoon tantalise tantalize
tell herald interview peach apprise invoke promulgate
test assay audition
think mistake romance brood account deliberate attribute contemplate discredit fathom forecast posit postulate presume schedule conceive foretell introvert misinterpret mistrust mull surmise theorize bethink deplore excogitate hypothecate meditate muse opine perceive premeditate prophesy reconsider repute rethink ruminate savvy deem dissuade envisage memorise misapprehend misconceive misconstrue misjudge misunderstand philosophise philosophize ponder preconceive ratiocinate recollect
threaten blackmail endanger imperil
throb pulse palpitate
throw fire sky pitch shy catapult gun bandy hurl jettison
tie thread string snag tangle faggot fagot moor plait reeve intertwine entangle entwine garter interlace enmesh interweave
tighten tense cramp cinch
tilt tip skew
tire fatigue sicken frazzle weary
touch finger border neighbor pet verge dabble neighbour prelude adjoin caress abut copulate fondle foreshadow palpate
trade barter transact
train apprentice
transfer devolve
translate mistranslate
travel migrate circumnavigate
triple triplicate
trust credit
try essay endeavor endeavour strive
turn feather screw slope thumb wind toy port clinch crank spiral coil reel whirl sheer racket romp slant cant orbit patrol pivot twirl welter yaw zigzag belay beset brandish bustle careen circumscribe invert revolve scrabble slew spool swerve whirr gyrate outflank pirouette rev snoop swage swivel upend whir contort furl rollick
twist twine squirm wriggle writhe
understand decipher
undress unclothe
use monkey clerk ply rein fag rough slave appropriate exploit freelance generalise generalize exert hinge misuse moil travail caddie mishandle misspend mothproof overuse ranch toil utilize wield lucubrate misapply reuse utilise
value prize treasure pride
vanish blank obliterate deafen efface erase unsex electrocute exterminate deface encumber perish predecease
wait moon dally tarry await bide dillydally lallygag loiter
wake rouse resuscitate vivify waken
walk journey stamp mouse pace tramp bum clump sashay swagger parade prance promenade blunder lounge stride swan trample countermarch dawdle degenerate prowl ramble saunter slosh straggle strut swank totter amble backpack gad jaunt perambulate plod shamble sidle snowshoe stomp trudge waddle ambulate circumambulate footslog gallivant galumph lollop mosey outmarch roam spacewalk toddle wade wend
wander divagate
want hunger project plot program programme ready scheme lust crave aspire hanker
warn alarm caution
wash lather
watch mind survey spy eye glimpse admonish glance leer peer gawk heed supervise behold beware condone oversee superintend
water irrigate
wavehand undulate ripple
weaken dull blunt invalid sap etiolate numb wilt attenuate degrade emasculate languish palsy aggravate deteriorate exacerbate incapacitate wither benumb debilitate devitalise devitalize unman
wear uniform robe don tog
welcome host induct
win best conquer
wish envy thirst pine yearn
withdraw retract
work labor labour busy putter drudge moonlight
worry fear shame trouble despair spite stump scruple bug falter hobble rue sorrow anguish cringe dismay flurry gravel perturb badger beggar disquiet dread knell mope pother quail agonise agonize bedevil cower grieve harass molest mourn obsess preoccupy repent sadden scamper skedaddle straiten abash bewail despond discompose embitter faze incommode nonplus pester primp repine terrify
wrap mummify wreathe enfold
write ink receipt trace inscribe capitalise document notch chalk cipher cypher distemper etch image note pen pencil picture docket edit portray rhyme scribble tattoo visualise visualize autograph countersign initial jot lithograph reprint rewrite spatchcock stenograph caricature crayon debit doodle foreshorten interpolate itemise itemize misprint rhapsodise rhapsodize scrawl silkscreen stereotype superscribe underwrite encipher handwrite indite transliterate versify
`.trim().split('\n')){
     const [event,...words]=row.split(' ');
     for(const spelling of words)index.set(spelling,event);
   }
 }
 return index.get(word);
}
