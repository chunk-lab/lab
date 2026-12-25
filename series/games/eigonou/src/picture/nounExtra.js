// Optional extended dictionary. An animal may use its nearest pictured
// family (e.g. retrievers use a dog); occupations use the trade or its tools.
// The actor renderer is authoritative for personal identity, age and gender.
function groups(source){
 const index=new Map();
 for(const line of source.trim().split('\n')){
   const [glyph,...terms]=line.trim().split(/\s+/);
   for(const term of terms)index.set(term,glyph);
 }
 return index;
}
let animals,people;
function animalWords(){return groups(`
🐜 ant pismire termite
🐝 bee bumblebee honeybee hornet wasp drone
🐦 bird lark snipe magpie swift warble whitethroat biped catbird emu flycatcher goldfinch grackle linnet marabou oriole passerine rhea redstart robin skylark sparrow yellowhammer avocet bittern bobolink bobwhite bowerbird bulbul bullfinch bustard cassowary chaffinch chickadee cowbird crake curlew dowitcher egret finch fulmar gannet gull heron hummingbird ibis jay junco kingbird kingfisher kittiwake kookaburra lapwing lyrebird martin meadowlark moa mockingbird myna nightingale nightjar nuthatch ortolan ouzel oystercatcher petrel pewee phalarope phoebe pipit plover ptarmigan redbreast roadrunner sandpiper sapsucker seabird shorebird shrike skua songbird spoonbill starling stork tanager tern titmouse towhee vireo wader wagtail waxwing woodcock woodpecker wren bluebird halcyon beak cormorant corncrake pelican
🏃 darter charger
👑 kinglet queen
🐤 chick nestling eaglet
🐓 fowl poultry cackler gamecock rooster cockerel
🐔 hen broody bantam biddy
🐈 cat feline tabby mouser tom tomcat
🐱 kitten
🐄 cow cattle bovine kine heifer shorthorn udder calf ruminant oxtail livestock
🪣 milker
🐂 bull ox bullock beef zebu
🦬 buffalo aurochs bison
🐕 dog stray bobtail bulldog hound husky pup basset cur pooch puppy whelp basenji beagle bloodhound borzoi bullterrier collie coonhound corgi dachshund dalmatian doggie doggy dogie elkhound foxhound greyhound housedog lapdog malamute mastiff mutt pug schnauzer sheepdog spaniel terrier whippet wirehair wolfhound
🐩 poodle
🥚 egg spawn
🐟 fish salmon bluefish bullhead gar gudgeon parr barracuda bonefish brill chub coelacanth dace fingerling goby lamprey lungfish marlin minnow paddlefish platy remora silverside stickleback stingray sturgeon tarpon wrasse beluga
🍏 codling
🐠 angelfish goldfish guppy seahorse
🐡 globefish
🐐 goat antelope eland gazelle gnu hartebeest ibex impala oryx pronghorn springbok steenbok steinbok
🐏 aoudad bighorn sheep lamb ram caracul karakul merino tup wether
🐎 horse mount pony remount horseback fetlock foal mane mare mule trotter bronco carthorse cayuse colt dobbin filly gelding jennet jenny mustang packhorse palfrey pastern pinto racehorse stallion stayer steed withers
🚶 pacer
💰 dun
🐴 hoof
🐛 insect bug armyworm silkworm silverfish cankerworm caterpillar centipede cutworm inchworm larva maggot millepede millipede wireworm woodworm hellgrammite
🦟 gnat chigger chigoe flea louse cootie aphid bedbug greenfly midge mosquito
🪰 fly horsefly blowfly botfly damselfly dragonfly housefly mayfly
🪲 beetle firefly cicada glowworm hexapod leafhopper scarab weevil woodlouse
🕯️ deathwatch
🪳 cockroach earwig
🐒 monkey simian baboon chimpanzee gibbon lemur macaque mandrill marmoset rhesus tarsier
🦍 gorilla
🦧 ape orangutan orangutang
🐖 pig sow piggy porker swine shoat
🐗 boar razorback peccary warthog
🐷 piglet snout
🐀 rat lemming musquash packrat rodent coypu nutria
🐑 ewe lambkin
🐍 snake serpent asp copperhead python sidewinder anaconda cobra mamba rattlesnake viper conger
💪 constrictor
🪽 wing forewing pterodactyl pterosaur
🪶 feather hackle plumage archaeopteryx archeopteryx
🪱 worm leech annelid hookworm parasite angleworm bloodsucker earthworm lugworm nematode nightwalker pinworm roundworm tapeworm trematode trichina
🦆 duck duckbill moorhen canvasback coot dabchick drake eider gallinule grebe mallard merganser waterfowl widgeon
🐘 elephant pachyderm tusker
🐭 mouse dormouse gerbil jerboa vole
🐾 pet tail claw paw feeder feeler albino rump fang crossbreed diploid quadruped ungulate vertebrate carnivore carcass carrion forefoot forepaw foreleg forelimb herbivore mammal marsupial invertebrate pelage scut underpart animal insectivore anteater aardvark armadillo opossum bandicoot hyrax mongoose platypus tapir wombat
🐇 rabbit coney cony hare jackrabbit cottontail leveret
🦇 bat
🦀 crab chela crustacean arthropod
🐦‍⬛ crow raven blackbird daw merl merle
🦅 eagle hawk buzzard falcon kestrel peregrine vulture condor gyrfalcon merlin osprey
🦊 fox
🪿 goose brant gander
🐻 bear bruin
🦋 butterfly moth chrysalis pupa
🦦 ferret stoat polecat marten
🐺 jackal wolf coyote dingo dhole hyaena hyena
🦈 shark sawfish
🦌 stag elk hind wapiti antler caribou deer doe hart reindeer roebuck buckskin
🦪 clam oyster barnacle bivalve abalone
🕊️ dove pigeon turtledove
🐸 frog batrachian bullfrog polliwog pollywog tadpole toad
🦢 swan
🦃 turkey pheasant
🦡 badger wolverine
🦗 cricket locust
🐙 devilfish
🐆 panther catamount bobcat cheetah cougar jaguar leopardess lynx ocelot
🦜 parrot lovebird budgerigar budgie cockatoo macaw parakeet toucan
🦎 salamander saurian triton axolotl gecko iguana lizard newt reptile slowworm
🐌 snail gastropod
🕷️ spider arachnid tarantula
🦠 virus protozoan aerobe ameba amoeba anaerobe animalcule bacillus bacteria bacteriophage ciliate coccus gonococcus microbe microorganism pathogen rickettsia salmonella spirochete staphylococcus streptococcus
🐋 grampus narwhal whale
🐚 clamshell cowrie cowry conch mollusc mollusk seashell
🐬 dolphin porpoise
🦔 hedgehog porcupine
🪼 jellyfish coelenterate
🦁 lion lioness liger
🦣 mammoth mastodon
🐼 panda
🦚 peacock peafowl peahen argus
🐿️ squirrel chipmunk marmot woodchuck
🦖 dinosaur tyrannosaur thecodont
🦕 brontosaur stegosaur triceratops
🐊 caiman crocodile
🐫 camel
🐪 dromedary
🐹 hamster cavy
🦑 cuttlefish
🦩 flamingo
🦒 giraffe okapi
🦛 hippopotamus
🦘 kangaroo wallaby
🐨 koala
🐞 ladybug
🦙 llama
🫎 moose
🦉 owl owlet
🐧 penguin auk puffin
🦝 racoon civet kinkajou coati
🦏 rhinoceros
🦂 scorpion
🐢 turtle terrapin tortoise carapace
🐅 tigress tiger tiglon
🦓 zebra quagga
🌿 alga algae chlorophyl chlorophyll kelp seaweed wrack
🪸 coral zoophyte crinoid
⭐ starfish
👥 humankind mankind
🧑 human giant
♀ female
♂ male
🦴 furcula wishbone trilobite
🔬 cilium diatom plankton pseudopod villus zooplankton
🦭 walrus dugong manatee
🗳️ poll
🧒 young
🥈 argentine
🧌 cyclops
🫏 burro
🫃 craw gizzard
🤱 dug
🤰 fetus foetus
👩 mademoiselle
👄 mouthpart
🥓 rasher
`)}
function peopleWords(){return groups(`
👶 baby infant newborn toddler suckling babe foundling neonate nursling
👦 boy brother son lad stepson nephew schoolboy grandson pageboy boyhood
👧 girl stepdaughter niece granddaughter schoolgirl damsel lass lassie junior
👩 daughter sister aunt wife woman female mother mom mommy mum mummy lady widow hostess landlady spouse miss madam maiden madame matron heroine womanhood stepmother
🧒 child grandchild kid youngster adolescent youth minor teenager juvenile orphan brat kiddie urchin teen
🧑‍🎓 pupil learner student undergraduate graduate freshman sophomore classmate schoolmate alumnus alumna alum apprentice trainee
👑 princess king queen emperor empress royal prince monarch lord noble ruler duke duchess countess earl sultan baron heir sovereign majesty nobleman chieftain kingpin
👨 man male gentleman dad pop father daddy uncle husband chap guy dude widower manservant stepfather landlord
👪 parent relative cousin family ancestor descendant matriarch grandparent sibling forebear kinsman guardian kin
👴 patriarch grandfather grandpa granddad
🧓 elder senior pensioner retiree oldster
👵 grandmother grandma granny
🪖 veteran soldier infantryman infantry legionary marine private mercenary recruit militia warrior trooper gunner rifleman knight cadet grenadier cavalryman dragoon
🤝 friend pal companion roommate affiliate ally colleague comrade chum acquaintance partner collaborator fellow volunteer confidant coworker helper assistant teammate adviser counselor counsellor benefactor sponsor peer familiar intimate auxiliary voluntary
⚖️ advocate lawyer judge barrister attorney solicitor prosecutor defendant jury juror magistrate plaintiff legislator lawmaker
💝 supporter fan
🧑‍💼 associate agent manager secretary representative businessman clerk employee official administrator owner employer master leader superior executive entrepreneur boss chairman organizer organiser broker businesswoman consultant accountant banker ambassador diplomat steward receptionist mediator supervisor trader treasurer cashier bookkeeper coordinator aide negotiator auditor superintendent commissioner
🧑‍✈️ copilot pilot aviator attendant stewardess airman
🫶 admirer sweetheart beloved darling dear favourite favorite lover fiancé fiancee romantic
🏡 neighbor neighbour resident native host guest tenant inhabitant citizen visitor local newcomer settler immigrant emigrant lodger householder
💒 bridegroom groom newlywed
👰 bride
🎖️ general admiral sergeant major lieutenant officer commander chief corporal colonel warlord
👮 marshal police policeman policewoman sheriff constable cop deputy warden jailer
⚓ captain sailor seaman skipper mariner boatman crew
🏹 archer
🥊 fighter boxer lightweight heavyweight wrestler flyweight featherweight
🧭 scout navigator passenger guide explorer adventurer pioneer ranger
🛡️ guard defender escort sentry bodyguard sentinel watchman protector picket patrolman brave
🔍 inspector examiner
🕵️ detective spy investigator informer undercover sleuth
👀 witness observer spectator viewer watcher bystander audience lookout
🔒 suspect convict criminal thief smuggler crook killer outlaw accomplice burglar robber kidnapper murderer assassin gangster bandit culprit delinquent refugee escapee
⛓️ prisoner captive slave
🏴‍☠️ pirate buccaneer
🧑‍🏫 teacher educator professor instructor tutor academician dean principal headmaster headmistress mentor
📚 scholar academic librarian bookworm
🎙️ lecturer entertainer speaker spokesperson presenter announcer narrator commentator orator
🎭 director playwright actor actress clown comedian performer mime joker hero character model star juggler
🏛️ president delegate governor politician premier statesman mayor senator prime chancellor democrat liberal conservative congressman republican bureaucrat
🧳 porter traveler traveller tourist
⌨️ typist
🙏 minister priest monk saint nun bishop missionary clergy clergyman pastor preacher cardinal rabbi believer faithful devotee pope mystic worshipper
🛒 merchant shopkeeper dealer distributor seller salesman saleswoman buyer customer client purchaser retailer shopper wholesaler grocer bookseller
🛍️ vendor
🧑‍⚕️ doctor nurse surgeon physician pharmacist practitioner psychiatrist psychologist therapist vet veterinarian pediatrician orderly radiologist healer midwife paramedic
🦷 dentist orthodontist
🛌 patient casualty sufferer invalid sleeper
🧑‍🔬 researcher scientist chemist physicist analyst geologist inventor archaeologist anthropologist sociologist ecologist mathematician economist zoologist
🧫 biologist
🌿 botanist
🧑‍🔧 technician engineer mechanic machinist electrician plumber repairman installer
🔭 astronomer
🧑‍🚀 astronaut cosmonaut
🧑‍💻 hacker programmer coder developer webmaster operator
🎓 expert genius intellectual sage
🔑 locksmith
🧑‍🎨 craftsman painter artist illustrator sculptor designer cartoonist potter
👷 builder worker miner mason contractor laborer labourer architect handyman foreman
🪚 carpenter
🧱 bricklayer
🧑‍🏭 welder manufacturer artisan smith blacksmith operative
🧑‍🌾 farmer rancher shepherd peasant cultivator grower florist planter
🪴 gardener
🎣 angler fisherman fisher
🪓 lumberjack woodcutter
🚒 firefighter
🧑‍🚒 fireman
✈️ flier
🚕 driver chauffeur cabman motorist cabby
🚚 trucker
🎶 conductor musician instrumentalist
🚂 commuter
🏊 diver swimmer
🚴 cyclist bicyclist biker
🏇 jockey rider equestrian
🐎 horseman
🚶 walker pedestrian passer passerby hiker wanderer pilgrim tramp transient
🧗 climber mountaineer
🧑‍🍳 cook chef baker butcher waiter waitress server bartender diner caterer
🧹 servant maid cleaner janitor housekeeper caretaker
📮 postman courier messenger mailman carrier
💈 barber
💇 hairdresser stylist beautician
🧵 tailor dressmaker seamstress cobbler shoemaker
🧺 weaver
📝 writer poet novelist scribe editor correspondent journalist reporter publisher philosopher historian translator biographer copywriter dramatist
📖 author reader
💬 critic caller reviewer herald
📷 photographer
📸 cameraman
💃 dancer ballerina
🧙 magician witch wizard sorcerer
🎤 singer alto tenor soprano vocalist baritone songwriter rapper soloist contralto chorister rocker MC
🎺 trumpeter
🎹 composer pianist organist
🎸 guitarist bassist
🎻 violinist fiddler
🥁 drummer
🏅 athlete player competitor amateur professional coach Olympian rival challenger sportsman referee medalist
🏆 champion winner victor
🏃 runner racer sprinter jogger jumper
⚽ striker forward midfielder goalkeeper goalie footballer
⚾ pitcher batter catcher baseman outfielder
🏀 basketballer
🎿 skier
🛹 skateboarder
🥋 judoka
🚣 rower
⛳ golfer putter
🎾 tennisplayer
🎯 hunter marksman
🧚 fairy elf
👽 alien extraterrestrial
🧟 zombie zombi
👻 ghost spirit apparition phantom
😇 angel
👿 devil demon fiend
👹 monster ogre hob
🤖 android robot clone cyborg
🧠 thinker
💭 dreamer
🧸 collector
🌱 fledgling
💍 married
📰 extra
👥 member initiate
🧑‍🤝‍🧑 twin
🎒 backpacker
🚪 knocker
🦆 quack
🐴 nag stud
🪄 occult
🔪 cutter
📻 broadcaster
🦴 fossil
🩺 shrink
🦧 anthropoid
🛠️ tackle
🎵 natural
🛞 wheel
🍺 drunk inebriate
📢 crier
🛶 oarsman
🚑 ambulance
🌏 cosmopolitan
💰 affluent bankrupt investor lender debtor
💫 soul
🚜 steamroller
📌 tack
🧰 tinker
🥣 bowl
🎳 bowler
🔮 clairvoyant
♟️ checker
🪶 feather
🎃 pumpkin
👃 sniffer
💵 capitalist
🌍 geographer
🧪 alchemist
🌠 astrologer
`)}
// Additional titles in BIGT may occur only once in the school dictionary.
// Use narrow Japanese glosses, never a guess from gender, origin or ethnicity.
const roles=[
 [/赤ん坊|新生児|乳児|幼児|小児/,'👶'],[/孫|叔母|祖母|おばあさん|母$|妹$|姉$|妻$|伯母|いとこ|兄$|弟$|叔父|祖父|おじいさん|父$|伯父|親$|両親/,'👪'],
 [/結婚|既婚|結婚式|夫婦|配偶者|婚約|新婚/,'💍'],[/双子|双生児/,'👯'],
 [/親友|片方|仲間|同伴|同盟|友達|友人|友$|仲裁|仲立|両者|協力する|助ける|援助する/,'🤝'],
 [/年少|少女|若い|少年|子供|孫|幼い|小さい子/,'🧒'],[/老人|年老いた|高齢|老年|年配/,'🧓'],
 [/昔の|古代|古い時代|原始|先史/,'📜'],[/戦士|勇士|戦う|軍曹|戦闘|軍人|戦争|勇者|武装/,'🛡️'],
 [/王子|王女|公爵|貴族|皇族|領主|国王|皇帝|天皇|領主|主君|君主/,'👑'],
 [/富豪|大金持|貯金|お金|財産|金持|借金|債務|給料|投資|出資|稼ぐ|負債|支払う|買い取る/,'💰'],
 [/踊り|ダンス|舞踊/,'💃'],[/眠る|眠って|寝て|寝る/,'💤'],[/笑わ|笑う|笑い|滑稽|おどけ/,'😄'],
 [/逃げ|急ぐ|走る|飛び跳|跳躍/,'🏃'],[/歩く|歩き|通りがか|散歩/,'🚶'],
 [/運ぶ|配達|荷物|届ける/,'📦'],[/動物の|飼い主|飼う人/,'🐾'],
 [/調査|探す|調べる|検査|検察|検定|探索|見つけ|発見|捜す/,'🔍'],
 [/演じる|演じて|芝居|劇団|劇の|俳優/,'🎭'],
 [/知らせる|使者|伝える|伝令|伝達|宣伝|広告|発言|発表|告げる/,'📢'],
 [/働く人|労働|仕事を|会社員|事務|職員|秘書|職業|職務|技師/,'💼'],
 [/監視|警護|護衛|保護する|防衛|守る人/,'🛡️'],[/海賊/,'🏴‍☠️'],
 [/ホテル|宿泊|宿屋/,'🏨'],[/馬車|馬の|馬を/,'🐎'],
 [/怒る|怒り|けんか|乱暴|暴力|暴れる/,'💢'],[/戦い|競う|競技|争う/,'🏅'],
 [/言葉|語り|物語|しゃべる|言う人|語る|話す|話し好き|おしゃべり/,'💬'],
 [/熱心な|愛好|趣味|熱愛|好きな人/,'❤️'],
 [/新聞|雑誌|印刷|ニュース/,'📰'],[/絵を|色を|塗る/,'🎨'],[/音楽|音を/,'🎵'],
 [/幽霊|亡霊|妖怪/,'👻'],[/鬼|悪魔/,'👹'],[/神$|聖人|天使/,'😇'],
 
 [/ヴァイオリン|バイオリン/,'🎻'],[/ピアノ/,'🎹'],[/ギター/,'🎸'],
 [/奏者|奏家|音楽|作曲|指揮者|演奏|楽団/,'🎵'],[/歌手|歌う人|歌い手|合唱|声楽/,'🎤'],
 [/歌人|俳人|詩人|作家|著者|編集|執筆|筆者|記者|小説|文学|文筆|物書き|書く人|著述|脚本|文人|伝記|評論|批評|出版|作文|翻訳/,'📝'],
 [/画家|美術|芸術|彫刻|絵画|デザイン|絵を|工芸|芸術家/,'🧑‍🎨'],
 [/役者|俳優|女優|演技|芝居|映画|曲芸|芸人|道化|劇場|劇作/,'🎭'],
 [/講演|講話|話し手|話す人|話者|弁論|演説|放送|アナウン/,'🎙️'],
 [/教師|講師|先生|教授|教員|教育|師範|校長|学長|教える人|指導者/,'🧑‍🏫'],
 [/学生|生徒|卒業|大学院|在学|見習|学校|学ぶ人|弟子/,'🧑‍🎓'],
 [/医者|医師|医学|科医|専門医|内科|薬剤|治療|療法|歯医|外科|医$|看護|看病|介護/,'🧑‍⚕️'],
 [/患者|病人|病者|病気|負傷|けが人/,'🛌'],
 [/科学|化学|植物学|生物学|学者|研究者|研究家|研究員|研究する|学士|博士|実験|専門家|発明/,'🧑‍🔬'],
 [/技師|技術者|技工|修理|職人|細工|製造|機械|機関士|加工|工作|を作る人|を造る人|を修理|大工/,'🛠️'],
 [/職工|工員|工事|労働|採掘|建築|土木|建設|鉱山|鉱夫|掘る人/,'👷'],
 [/畑|農家|農民|農業|農場|庭師|飼育|養殖|牧場|栽培|農夫|耕作|園芸/,'🧑‍🌾'],
 [/魚を|漁師|釣り|漁夫/,'🎣'],[/船長|船員|水夫|海員|乗組|船乗り|乗務員|航海/,'⚓'],
 [/客室|飛行|航空|操縦/,'🧑‍✈️'],[/運転|自動車|車掌|車夫/,'🚗'],
 [/競技|選手|競走|スポーツ|運動家|優勝|体操|チーム/,'🏅'],
 [/馬に|乗馬|騎手/,'🏇'],[/狩猟|猟師/,'🏹'],
 [/弁護|裁判|司法|法学|法律|検事|判事|訴訟|陪審|告訴|原告|被告|弁護士|審判/,'⚖️'],
 [/警官|警察|警備|看守|捜査|刑事|巡査|警部/,'👮'],
 [/軍人|兵隊|軍隊|兵士|軍曹|将軍|将校|海軍|陸軍|軍事|士官|騎兵|兵$|軍の/,'🪖'],
 [/政治|政府|議員|国会|議会|市長|閣僚|官吏|役人|議長|行政|大臣|大統領|官僚/,'🏛️'],
 [/王子|王女|君主|国王|皇帝|王位|王様|貴族|王室|女王|公爵|伯爵/,'👑'],
 [/聖職|司祭|神父|説教|教徒|伝道|礼拝|信仰|信者|宗教|牧師|教会|修道|信徒|神官|僧/,'🙏'],
 [/商人|売る人|販売|卸売|小売|取引|商売|商店|買う人|買い手|売り手|業者|屋$|商$/,'🛒'],
 [/所有者|有者|管理者|管理人|経営|雇い主|支配人|代理人|使用人|責任者|会社|事務|職員|従業員|監督|勤務|事業|秘書|代表者|雇用|支配者|業務/,'💼'],
 [/銀行|投資|金銭|財産|金持|金を|お金|出資|支払|会計|金融|資本|債権|債務/,'💰'],
 [/服を|縫う|仕立|裁縫/,'🧵'],[/調理|料理|コック|食堂|給仕/,'🧑‍🍳'],
 [/旅行|観光|探検|移住|移民|旅人|訪問者|外国へ/,'🧳'],
 [/住む人|居住|住民|住人|村人|町民|市民|居る人|下宿|借家/,'🏘️'],
 [/赤ん坊|赤ちゃん|乳児|新生児|乳幼児/,'👶'],
 [/子ども|子供|少年|少女|未成年|幼児|少年|若者|こども|若い人/,'🧒'],
 [/兄弟|姉妹|家族|親戚|親族|親類|父親|母親|子孫|祖先|息子|娘|おじさん/,'👪'],
 [/仲間|共同|味方|友達|友人|同僚|協力|協同|援助|支持者|賛成|支援|助ける人|仲介|連れ/,'🤝'],
 [/恋人|結婚|愛する|婚約|花嫁|夫婦|恋愛/,'💞'],
 [/代表|委員|一員|会員|組合|同じ|団体|集団|仲間|市民|加入/,'👥'],
 [/見る人|見物|監視|見張|目撃|観察|観客|観覧|見ている人/,'👀'],
 [/主義者|主唱者|理論|論者|信奉|思想|考える人|考え方|主張する人/,'💭'],
 [/賊|盗む|盗人|強盗|泥棒|囚人|罪人|犯人|犯罪|容疑者|殺人|暗殺/,'🔒'],
 [/妖精|小人|精霊/,'🧚'],[/魔術|魔法/,'🪄'],[/幽霊|亡霊/,'👻']
];
export function nounExtra(name,raw){
 const word=String(name).toLowerCase().replace(/^(?:a|an|the) /,'');
 if(raw.animal||raw.kind==='an')return (animals||=animalWords()).get(word)||'';
 // A few person-index records in the source are actually another sense.
 // Follow the visible Japanese gloss when that happens.
 const sense=raw.ja||'';
 if(/殺し|殺人|誘拐|盗む|犯罪/.test(sense))return '🔒';
 if(/子ヤギ/.test(sense))return '🐐';
 if(/^支流/.test(sense))return '🌊';
 if(/^船舶/.test(sense))return '🚢';
 if(/^曲がった部分/.test(sense))return '↪️';
 if(/^訪問客/.test(sense))return '🙋';
 if(/老練者/.test(sense))return '🎖️';
 if(/指導者/.test(sense))return '🧑‍🏫';
 if(/初学者/.test(sense))return '🧑‍🎓';
 if(/英雄/.test(sense))return '🦸';
 if(/番ピン/.test(sense))return '🎳';
 if(/弁護士|法律家|法学者/.test(sense))return '⚖️';
 const direct=(people||=peopleWords()).get(word);
 if(direct)return direct;
 for(const [match,icon] of roles)if(match.test(raw.ja||''))return icon;
 return '';
}
