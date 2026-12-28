import {nounExtra} from './nounExtra.js';
import {thingGloss} from './thingGloss.js';
// Shared visual vocabulary. Entries are semantic families, not substring
// matches. One symbol may show a scene (a bee keeper's hive, an airplane at
// an airport) rather than the object itself. Human subjects keep their rig.
const terms=new Map();
for(const row of `
🛠️ ability adjustment breakdown capacity convenience craft fittings function hammer jack maintenance mold repair skill work workshop
⬆️ above high increase north top up upstairs
🏞️ abroad countryside environment field lake landscape valley
🕳️ absence cavity ditch gap hole lack loss pit trench vacuums
🧽 absorption cleaner cleaning sponge
🧩 abstraction assimilation complement complexity complication component constituent element example integration puzzle something
🏫 academy campus class classroom college school university
🗣️ accent caller communication complaint confession conversation declaration gossip interview pronunciation rumor throat voice
✅ acceptable acceptance admission answer certainty completion conclusion confirmation conformity correct decision endorsement execution favour permission resolution responsibility review simplicity
🔓 access entry
💍 accessories accessory bead engagement proposal ring wedding-ring
🚑 accident ambulance crash emergencies
🏨 accommodation hotel inn stay
🧾 account accounting bill budget check estimate expenses invoice receipt
🎯 accuracy ace advantage aim ambition center centre concentration core determination focus goal intention location middle mission motive position purpose spot target will wish
🤝 acquaintance agent agreement alliance cooperation deal dependence escort friendship handshake honesty interaction intervention introduction involvement loyalty partner partnership patronage promise relationship reunion teamwork together trust truth union unity
↔️ across displacement extension movement opposite relation side span spread
🎭 acting actor actress comedy costume culture drama fancy hide-and-seek model opera performance performer play pretense role stage theater theatre version
🤲 action conduct deed duty help sacrifice
🏃 activities activity athlete competition contest player race runner running tag
📢 ad advertisement announcement campaign command demand manifestation message promotion publicity
➕ addition plus
📮 address correspondence mailbox stamp
🏛️ administration agency authority column congress convention council empire establishment exhibition government governor hall hallway institute institution minister museum nation parliament pillar policy politician politics president republic state
🧑 adult anybody anyone applicant beginner citizen customer individual member participant person resident somebody someone
➡️ advance arrow east motion move next right
🧭 adventure approach bearing compass direction expedition exploration explorer guide guideline orientation pioneer traveler traveling traveller
💡 advice beam bulb creation creativity discovery flash hint idea illumination imagination innovation insight inspiration invention lamp light necessity need possibility ray realization recognition solution suggestion tip
🎊 affair case cases ceremony congratulation event occasion
❤️ affinity appreciation care commitment esteem feeling fellowship heart kind kindness love passion preference sweetheart
🌇 afternoon dusk sunset
🔁 again conversion habit practice repetition replacement routine training
🎂 age anniversary birth birthday
🧮 aggregate calculation formula math mathematics maths sum
💢 aggression agitation annoyance argument assault attack clash conflict confrontation disagreement discord disrespect fight outrage quarrel
⏪ ago past
🌾 agriculture crop cultivation farm farmyard grain grassland harvest hay straw wheat
🩹 aid antiseptic bandage remedy
💨 air breeze gas gases oxygen vapor vent wind
✈️ airline aviation flight jet plane
🛩️ airplane
🛫 airport departure exits runway takeoff
🔔 alarm bell
📔 album diary memory
🚨 alert beacon crime offence offense punishment violation
👽 alien
💓 alive existence life
👥 all assembly association audience both club committee community crew crowd delegation each else everybody everyone fellow formation gang group majority mankind mate minority mob organisation organization other others ours ourselves pair participants people population public quartet society subordinate subordination supporter team theirs them they tribe trio turnout us we whom
💸 allowance bribe corruption cost debt expense fare poverty price rebate refund surcharge tax withdrawal
🧍 alone attitude behavior body figure herself himself isolation itself loneliness manner myself people-person posture stand standing stranger themselves yourself
🔤 alphabet grammar idiom language noun phrase predicate sentence spelling superlative syllable tense translation verb vocabulary word
🔀 alternative combination exchange interchange junction option variation
🎼 alto choir chorus composition concert duet tune
🇺🇸 america american usa
📊 amount axis bar chart distribution economy frequency graph panel proportion quarter range rate result section sector statistic tallies tally
🎡 amusement attractions entertainment fair fun
🔍 analysis clue deduction detail evidence examination investigation
⚓ anchor harbor harbour sailor submarine voyage
😇 angel conscience heaven saint
😠 anger angry hatred rage temper
📐 angle dimension geometry line measurement perpendicular radius triangle
🐾 animal anteater beast breeding claw creature mammal paw pet species wildlife
🎞️ animation anime cartoon cinema frame
🦶 ankle feet foot heel toe
🐜 ant
😰 anxiety fear panic pressure stress suspense tension terror worry
🎲 anything everything
🗺️ anywhere area countries country destination district domain everywhere geography land map place quest region scheme sightseeing strategy visit zone
🏢 apartment business company department facility firm flat office
🦧 ape
🙇 apology regard
📱 app mobile phone smartphone
🪞 appearance beauty complexion foil imitation mirror reflection self surface vanity
😋 appetite hunger
🍎 apple fruit
📃 application contract lease paper poster sheet
🗓️ appointment booking calendar day grid march meeting monday reservation schedule season sunday timetable today tomorrow weekday weekend year yesterday
👍 approval good like merit praise quality reputation success virtue
🧑‍🍳 apron baker chef kitchen recipe servant waiter waitress
🐠 aquarium
🌳 arbor bush bushes nature park pulp tree trunk woods
🌉 arch bridge
💪 arm courage dedication effort elbow fitness flexibility muscle power strength
🪑 armchair bench chair desk furniture stool table
🪖 army battle defence military troop veteran war
🔄 around change changed coming flux reform restoration revolution
🗂️ arrangement array classification data format sort type variant variety
🛬 arrival
🎨 art canvas color colour design designer hobby image mosaic paint palette pattern portrayal style watercolor watercolours
📰 article citation headline information journal journalist magazine news newsletter newspaper press reporter
👩‍🎨 artist
🌋 ash eruption lava volcano
🔎 aspect characteristic comparison difference distinction feature inspection search
📝 assignment bracket description draft essay exam form homework project transcription writing
🙋 assistant guest helper host newcomer presence visitor volunteer
💭 assumption belief concept consciousness hope implication meaning mind opinion possible prospect reason theory thought understanding whatever why
🧑‍🚀 astronaut
🌫️ atmosphere mist
⚛️ atom fusion nucleus particle radiation
📎 attachment clip
🧑‍✈️ attendant captain conductor driver pilot steward
👀 attention impression look observation perception seek sight
👩 aunt daughter female lady mom mother sister widow wife wives woman women
🇦🇺 australia
📖 author context definition literature page passage plot poem poet poetry reader reading story text
✍️ autograph editor signature writer
🚗 automobile car garage hybrid ride
🍂 autumn decay decomposition
🛣️ avenue curb highway maneuver manoeuvre path road roadside route rut street way
🎖️ award
↗️ away deviation inclination northeast ramp slant slope tendency trend
🪓 axe
👶 baby childhood infant
🔙 back rear return
🦴 backbone bone rib skeleton spine
🌄 background early horizon scenery view
🎒 backpack bag burden sack schoolbag shoulder
💾 backup disk software
🦠 bacteria cell disease flu infection virus
🏸 badminton
🎣 bait fisherman fishing hook
🥐 bakery
⚖️ balance bias contrast court defendant equality fairness judge justice law lawyer mass matter prejudice scale ton trial
🏙️ balcony city downtown skyline
⚽ ball football soccer
🎈 balloon
🍌 banana
🎸 band bass guitar ukulele
🏦 bank loan saving savings treasury
🍖 barbecue ham
💈 barber haircut
🏷️ bargain brand coupon discount label product purchase sale sticker
🏚️ barn cottage earthquake hut
🛢️ barrel fuel grease oil tank
🚧 barricade barrier blockade fence limit limitation obstruction partition
🧱 base basis bottom brick building cement foundation layer material reinforcement wall
⚾ baseball pitch pitcher
🚰 basin gutter sink tap valve valves
🧺 basket rack storage towel
🏀 basket-ball basketball hoop shot
🦇 bat
🛁 bath
🚻 bathroom restroom toilet
🪄 baton magic trick wand
🔋 batteries battery charge
🌊 bay cascade coast flood ocean pond river sea shore stream tide waterfall
🏖️ beach holiday resort vacation
🐦 beak bird canary flock lark perch sparrow wing
🫘 bean
🐻 bear
🧔 beard
🦫 beaver
🛏️ bed bedroom chamber cradle crib linen pillow
🛌 bedding blanket pajamas rest sleeper
🐝 bee beekeeper hive
🥩 beef flesh meat pork steak
🪲 beetle bug insect pest
🏁 beginning climax end ending finish front referee start starter starting termination
🤰 belly pregnancy
🥋 belt judo karate kendo
➰ bend coil curl curve loop
💰 benefit capital commission earnings finance fortune fund funding income interest investment premium profit rent richness toll value wage wages wealth
🍱 bento lunch lunchtime supper
🍓 berries berry jam strawberries strawberry
🚲 bicycle bike cycle pedal unicycle
🗑️ bin elimination garbage litter rubbish scrap trash waste
🪺 birdhouse nest
🍪 biscuit cookie cookies cracker
🤏 bit crumb fraction piece
🦷 bite dentist teeth tooth
😖 bitter cramp distress
👩‍🏫 blackboard chalk educator lecture
🌑 blackout dark darkness shade shadow
🔪 blade cut knife knives sharpness
🧴 bleach conditioner gel glue lotion paste plastic shampoo
🙏 blessing faith god grace gratitude mercy prayer priest religion respect ritual temple thanks worship
🩸 blood circulation vein
🌸 blossom cherry perfume sakura spring
👚 blouse
🔵 blue node sphere
🪨 bluff boulder cliff hardness lump mineral pebble rock roughness slate stone texture
🪵 board floor log pole rod shaft stake stick stump timber wood
⛵ boat sailboat
🔩 bolt iron metal nut screw steel
💣 bomb explosion
🔗 bond chain conjunction connection link
📚 book bookshelf bookshop bookstore comic comics fiction heap library shelf shelves study
👢 boot
🚩 border boundary edge flag post
🫁 bosom breast breath breathe chest lung
👔 boss businessman career chairman chief collar colleague dealer employee employer executive official salesman staff suit tie
🍶 bottle sake
🏹 bow hunter
🥣 bowl cereal flour powder sugar tofu
📦 box bulk bunch bundle container content freight goods inventory it item load object package parcel shipment stock stuff supply thing
🥊 boxer boxing
👦 boy brother he him his i lad me nephew son
💑 boyfriend couple girlfriend romance
🧠 brain expectation familiarity genius geniuses head intelligence knowledge logic nerve notion sense sensitivity wisdom
🛑 brake resistance restraint
🌿 branch clump garden herb leaves root stem vine weed
🎺 brass horn instrument orchestra recorder trumpet
🇧🇷 brazil
🍞 bread toast
☕ break cafe coffee cup mug
🥞 breakfast pancake
💔 breakup heartbreak
👰 bride veil
💼 briefcase
🇬🇧 britain england uk
🥉 bronze third
🧹 broom rag vacuum
🪥 brush toothbrush
🫧 bubble
🪣 bucket well
🛡️ buffer defense guard insurance prevention protection safety security shield
🍽️ buffet cafeteria canteen diet digestion dining dinner dish feast food meal plate provision restaurant tray
👷 builder engineer industry job occupation profession
🏗️ buildings construction structure
🐂 bull
😡 bully enemy madness
🍔 burger hamburger
🚌 bus buses
🧈 butter
🦋 butterfly
🔘 button dial switch
🛒 buyer cart grocery market purchases retail shopping supermarket wholesale
🥬 cabbage lettuce
🗄️ cabinet closet cupboard drawer
🔌 cable charger cord plug wire
🪤 cage snare trap
🍰 cake delicacy dessert filling part portion share slice
📞 call receiver reception telephone
😌 calm confidence relief satisfaction
📷 camera photography
🏕️ camp camping outdoors picnic
⛺ campsite tent
🥫 can sauce sauces tin
🇨🇦 canada canadian
🕯️ candle
🍬 candy gum
💥 cannon damage destruction devastation effect impact reaction shock wreck
🧢 cap
🦸 cape hero
💊 capsule dose drug drugstore medicine pharmacy pill prescription supplement tablet vitamin
⛓️ captive prisoner slave slavery
💳 card credit
🧶 carpet cloth cotton fabric fiber fibre fleece fur jumper rug sweater wool
🚃 carriage
🚚 carrier pickup trailer transport transportation truck
🥕 carrot radish vegetable
💵 cash dollar fee money
🧑‍💼 cashier clerk director founder leader manager master merchant organizer owner porter principal receptionist salesperson shopkeeper worker
🏰 castle fort sandcastle
🐈 cat kitten
🐄 cattle cow herd
❓ cause doubt how inquiry issue mystery problem question quiz riddle unknown what which
❗ caution emphasis exception importance
🏔️ cave elevation mountain
💿 cd
🎉 celebration festival party
🪙 cent coin gold token
📏 centimeter discipline distance extent half height inch length margin measure meter mile order row ruler sequence series size standard unit width
📅 centuries century date decade month period phase plan saturday
📜 certificate history menu qualification testimonial warrant
⛰️ challenge difficulty hill hillside mound peak pinnacle ridge summit
🏆 champion championship glory honor pride tournament triumph victory winner
🍀 chance luck opportunity
📺 channel program remote rerun television tv
🌀 chaos distortion jumble mess spiral storm turbulence
👨 chap dad father gentleman grandfather grandpa guy husband ken male man men uncle
📑 chapter contents index outline report summary tab test
🔠 character
⚫ charcoal coal
🎗️ charity contribution donation support
✨ charm gloss polish refinement sophistication spark sparkle
🗨️ chat comment debate reply
🙂 cheek chin dimple expression face forehead smile
🧀 cheese
🧪 chemical compound fluid liquid mixture sample substance
♟️ chess shogi
🌰 chestnut
🐣 chick
🐔 chicken
🧒 child kid orphan teenager youth
👫 children
🥶 chill cold freeze frost
🏠 chimney indoors inside interior
🐒 chimpanzee monkey
🇨🇳 china chinese
🍟 chip fries
🍫 chocolate
☑️ choice selection
🥢 chopsticks
⛪ church
🔐 cipher code password vault
⭕ circle rim round tire
⚡ circuit electrical electricity energy force impulse lightning voltage
🎪 circus
💬 claim discussion english explanation keynote media medium phrases point presentation remark response responses saying statement subject term theme title topic
🧑‍🎓 classmate graduate learner pupil student
🏺 clay pottery vase
🧗 climb climber
🧥 cloak coat hood jacket mantle raincoat vest
🕓 clock
🤗 closeness comfort hug sympathy
🚪 closure door doorway entrance exit gate handle opening threshold
👗 clothes clothing dress fashion gown skirt
☁️ cloud overhead sky
🤡 clown fool
🤾 coach handball
🎢 coaster rollercoaster
🍹 cocktail
🥤 cola drink juice smoothie soda thirst
🗃️ collection file pile record reserve resources set
🧑‍🎨 collector
🏘️ colony neighbor neighborhood settler subdivision town village
🪮 comb
🛍️ commerce
🚆 commuter passenger rail railroad subway transit
🧑‍🤝‍🧑 companion cousin friend friends sibling
🖥️ computer desktop display
👎 condemnation criticism rejection
💧 condensation drip drop leak puddle slick sweat tear water
🩺 condition symptom
🔺 cone wedge
😕 confusion dilemma
🤔 consideration deliberation discretion judgement judgment suspicion
🎮 console game gaming
👨‍🍳 cook
🟠 copper
🪸 coral reef
🍾 cork stopper
🌽 corn
↪️ corner succession turn
✔️ correction fact notch tick
🛋️ couch cushion livingroom room sofa
💁 counter service
📓 course note schoolwork studying
📕 cover novel textbook
🦀 crab
🖍️ crayon
🤩 craze excitement thrill
🍦 cream icecream
👕 crease creases cuff laundry shirt sleeve uniform wrinkle
👑 crest crown king kingdom lord palace prince princess queen royal throne
🚔 criminal robbery thief
🆘 crisis emergency
🕵️ critic detective inspector spy
🚦 crossing intersection traffic
🐦‍⬛ crow raven
🛳️ cruise
😢 cry depression despair disappointment melancholy misery sad suffering upset
💎 crystal diamond earring gem jade jewel jewelry treasure
🧊 cube fridge ice igloo refrigerator
🎬 cue movies programme scene screen show spoiler
🍛 curry
🗯️ curse
🪟 curtain window
🛃 customs
🚴 cycling cyclist
💃 dance dancer dancing samba solo
⚠️ danger hazard peril risk threat trouble warning
🌅 dawn morning sunrise
☀️ daylight exposure glare shine summer sun sunlight sunny sunshine
⏳ deadline delay lag patience wait
🪦 death funeral grave
🚢 deck dock fleet port ship shipwreck steamer vessel
🦌 deer
⚙️ defaults efficiency engine factor gear machine machinery mechanism process settings system
❌ defect error failure fault mistake
🎓 degree graduation
🚛 delivery
🪧 demonstration riot
🙅 denial objection opposition refusal
⬇️ depth descent down downstairs south under
🧬 derivation derivative dna evolution gene origin replication reproduction
🏜️ desert
✂️ detachment scissors separation slit
⏩ development haste hurry improvement pace progress rush speed
💻 device equipment laptop mode monitor technology
👿 devil evil
📈 diagram expansion growth rise
📗 dictionary guidebook manual
🦖 dinosaur
🟫 dirt dust ground mud soil
🤯 disorder disturbance
🤿 diver diving
➗ division
🧑‍⚕️ doctor health medical physician vet veterinarian
📄 document header instance instances paragraph reference references worksheet
🏐 dodgeball volleyball
🐕 dog puppy stray tail
🪆 doll dummies dummy
🐬 dolphin
🍩 donut
📌 dot dots indication notice peg pin priority reminder sign situation spike spur
🕊️ dove freedom peace pigeon
🐉 dragon
🖼️ drawing gallery painting photo photograph pic picture portrait representation
💤 dream nap sleep tiredness
🥗 dressing salad
🛸 drone
🥁 drum parade
🦆 duck
📀 dvd
📧 e-mail email
🦅 eagle hawk
👂 ear hearing sensation
🌍 earth world
🧘 ease exercise mat poise relaxation stretching tolerance yoga
🍳 eating frying omelet pan
🧑‍🏫 education instructor leadership learning lesson professor teacher teaching tutor
🥚 egg
⏰ eight five later longer nine now seven six soon ten while
🧓 elder grandparent
🗳️ election poll survey vote voting
🐘 elephant
🛗 elevator lift
🔥 emission fire fireplace flame heat heater oven stove warm warmth
👧 emma girl her hers mika she
💯 enough grade mark score
🎻 ensemble fiddle violin
💌 envelope invitation postcard
💚 envy
✏️ eraser pencil
🪜 escalator ladder stair stairs step tier
🗝️ essence principle
🌃 evening
💫 experience soul
🔬 experiment laboratory research science scientist
🧑‍🔧 expert mechanic plumber
🧯 extinguisher
👁️ eye eyes realism vision witness
🏭 factory mill output pollution production smoke
🍁 fall
🌟 fame popularity star talent
👨‍👩‍👧 family parents
🪭 fan
🧑‍🌾 farmer gardener peasant
🔮 fate future prediction
🥱 fatigue
⭐ favorite favourite
🪶 feather fluff lightness plume softness tenderness
🌡️ fever temperature
🐟 fillet fin fish
🎥 film movie
✋ finger hand skin thumb touch
🧑‍🚒 firefighter
🎆 fireworks
🔢 first lot many much number plenty quantity rank rating some three total twenty
🔦 flashlight
👅 flavor taste tongue
🌷 flower tulip
🪈 flute pipe tube
🌁 fog
📂 folder
👣 footprint imprint trace track
🌦️ forecast
🌲 forest
🍴 fork
⛲ fountain
🦊 fox
🇫🇷 france french
🍃 freshness leaf
📆 friday week
🖐️ fringe
🐸 frog
😤 frustration irritation mood
🧄 garlic
👪 generation grandchild parent relative
🇩🇪 germany
👋 gesture greeting wave welcome
👻 ghost spirit
👹 giant monster
🎁 gift giving offer present reward
🎤 gig karaoke mic speaker speech talk
🫚 ginger
🦒 giraffe
😊 glad happiness happy joy pleasure
🥃 glass
👓 glasses spectacles
🌐 globe international internet network site web website
🧤 glove
🥅 goalpost net
🐐 goat
⛳ golf golfer
🪿 goose
👵 grandma grandmother
🍇 grape
🌱 grass mint pip seed seedling source
🤵 groom
↘️ groove
🏡 guesthouse home hometown house houses loft roof settlement shelter terrace yard
😔 guilt regret sadness sorrow
🔫 gun weapon
🫃 gut stomach
🏋️ gym heavyweight leverage weight workout
💇 hair hairdresser hairstyle
🐹 hamster
👜 handbag leather pouch
🦽 handicap wheelchair
🤕 harm headache injury pain victim wound
🎶 harmonica harmony harp jazz rap rhythm tenor tone
👒 hat
🎧 headphone headphones headset
👇 here these this
🥾 hike hiker hiking tour tourist trail
🦵 hip joint knee leg limb shin
🕰️ historian
🍯 honey honeycomb
🐎 horse
🐴 horses ponies pony saddle
🏥 hospital operation patient surgery treatment ward
🕒 hour time
⌛ hourglass
😂 humor humour joke laugh laughter
🆔 identification identity license name passport profile registration
🤒 illness sick sickness weakness
🇮🇳 india
🧲 influence pull
🖋️ ink
⌨️ input keyboard programming
⏱️ instant moment second
📋 instruction list method obligation preparation regulation rule task
🚫 interference nobody none nothing prohibition restriction sanction shortage void
🔃 inversion transformation
🏝️ island sand
🇮🇹 italy
🐺 jackal wolf
🇯🇵 japan japanese kanji tokyo
🫙 jar
👖 jean jeans pant pants pocket trousers
🍮 jellies jelly trifle
🧳 journey luggage suitcase suitcases tourism travel trip
🌴 jungle palm palm-tree
🦘 kangaroo
🫖 kettle
🔑 key ownership possession property
💋 kiss lip
🪁 kite
🪢 knot rope string
🐨 koala
🇰🇷 korea korean
⚒️ labor labour working
🐑 lamb sheep
🍋 lemon lemonade lime
✉️ letter mail
📶 level signal wireless
🍲 lid pot soup
🦁 lion zoo
🫀 liver pulse
🔒 lock prison secret
🏬 mall shop store
💒 marriage wedding
🏟️ match sporting stadium
🏅 medal
🍈 melon
🎫 membership pass stub ticket
🎙️ microphone podcast recording singer
📻 microwave radio
🕛 midnight noon
🥛 milk yogurt
⛏️ mine shovel spade
⌚ minute watch wrist
🐀 mole
🌙 moon night tonight
🏍️ motor motorcycle
🐭 mouse rat
👄 mouth
🧁 muffin
🤫 murmur silence whisper
🍄 mushroom
🎵 music musician song
💅 nail
🧻 napkin tissue
🍚 natto rice
📍 nearby somewhere verge where
🧣 neck scarf scarves
📿 necklace
🧵 needle sewing silk stitch strand strap tablecloth tailor thread
🔊 noise noises resonance sound volume
🍜 noodle ramen soba udon
↖️ northwest
👃 nose scent smell
📒 notebook
👩‍⚕️ nurse
🐙 octopus
👮 officer police policeman
🕐 once one
🧅 onion
🧑‍💻 operator programmer
🍊 orange
🪐 orbit planet universe
🎹 organ piano
🌆 outside
🦉 owl
🗒️ pad
🖌️ paintbrush painter stroke
🐼 panda
🅿️ parking
🦜 parrot
🍝 pasta spaghetti
🪡 patch
💂 patrol soldier
⏸️ pause suspension
💴 pay payment peso salary yen
🍑 peach plum
🥜 peanut
🍐 pear
🖊️ pen
🐧 penguin
🌶️ pepper spice
📸 photographer
🥧 pie
🐖 pig
🍍 pineapple
🩷 pink
🏴‍☠️ pirate
🍕 pizza
🪴 plant
🚉 platform station terminal
🛝 playground playing slide swing
🚜 plough
🫛 pod
🏊 pool swim swimmer swimming
🍿 popcorn snack
🥔 potato potatoes
🌧️ precipitation rain rainfall rainwater shower
🖨️ printer
🥇 prize
📽️ projection
🚶 promenade sidewalk walk walking
✊ protest
⛽ pump
🎃 pumpkin
🟣 purple
👛 purse wallet
🐇 rabbit
🎾 racket tennis volley volleys
🛶 raft
🚂 railway
📉 recession reduction
♻️ recycling
➖ remainder
🦟 repellent
👨‍💼 representative secretary
📩 request
🎀 ribbon
🤖 robot
🚀 rocket space venture
🛼 roller
🌹 rose
🛞 rubber wheel
🏈 rugby
🇷🇺 russia
🧂 salt
🩴 sandal
🥪 sandwich
🌭 sausage
🍨 scoop vanilla
🛴 scooter
🦐 seafood
💺 seat
⚧️ sex sexes
🔷 shape shapes
🦈 shark
🐚 shell
👟 shoe sole sport sports
🩳 shorts
⛩️ shrine
🥈 silver
😈 sin
🛹 skateboard skater
⛸️ skating
⛷️ skiing
🦨 skunk
⚔️ slaughter violence
🎰 slot
🐌 slug
🐍 snake
❄️ snow snowball winter
☃️ snowman
🧼 soap
🧦 sock stocking
↙️ southwest
🇪🇸 spain spanish
🕷️ spider
😒 spite
🥄 spoon
💦 spray
⬜ square
🐿️ squirrel
🟤 stain
🗿 statue
🚏 stop
〰️ streak stripe
📨 submission
🌻 sunflower
🕶️ sunglasses
🏄 surfing
😲 surprise
🏳️ surrender
🍣 sushi
🩱 swimsuit
🔣 symbol
🌞 tan
📼 tape
🚕 taxi
🍵 tea
🔭 telescope
🍤 tempura
🇹🇭 thailand
👉 that there those
🌩️ thunder
🐅 tiger
😴 tired
🚬 tobacco
🍅 tomato tomatoes
🧰 tool toolbox use utility
🌪️ tornado
🗼 tower
🧸 toy
🎎 tradition
🚊 train
📡 transmission
🚇 tunnel
🐢 turtle
👯 twin
☂️ umbrella
🚐 van
🚙 vehicle
📹 video youtuber
🤸 warmup
🍉 watermelon
⛅ weather
⬅️ west
🐋 whale
🍷 wine
🧙 witch
🪱 worm
🫵 you yours
🦓 zebra
🧟 zombie
`.trim().split('\n')){
 const [glyph,...names]=row.split(' ');
 for(const name of names)terms.set(name,glyph);
}

// Head nouns whose usual image is misleading in these compounds.
const compounds=new Map();
for(const row of `
🎮 video games
🎧 music player
🍃 air conditioner
🚮 trash can|rubbish bin|garbage can
🎲 board game
🃏 card game|playing cards
🎈 birthday card
💌 greeting card|christmas card|new year card
🧳 school trip|summer trip|field trip|travel bag|suit case
🐟 fishing net
🛠️ tool box
📎 paper clip
💻 computer mouse
📺 television show|tv show
🥛 milk carton
🚗 car park
🚍 bus ride|bus trip
🚋 train ride
🍎 apple tree
🌸 cherry tree
🌲 pine tree
🥅 soccer goal
⚽ soccer player
🏀 basketball player
⚾ baseball player
🎤 rock music
📷 digital camera
📱 mobile phone
🧑‍🚒 fire fighter
🏙️ office building
🍽️ dining table
🚮 trash bin
🚦 traffic lights
🍽️ dining room
🌻 flower shop
📜 legal document
🏥 health center
🚰 drinking water
🤝 business deal
🏪 convenience store
📰 school paper
🗑️ rubbish bin
🪪 id card
🏧 cash machine
🗿 stone statue
🎧 sound recording
🪙 loose change
🌲 tree trunk
🧽 kitchen sponge
🔥 hot water
🏰 sand castle
📇 business card
🌦️ weather forecast
⛽ gas station
🚘 parking space
🏗️ construction site
🏞️ open field
🧃 fruit juice
🍦 ice cream
🥤 orange juice|apple juice|fruit juice|soft drink
☕ coffee shop|coffee cup
🥛 milk bottle
🧴 water bottle
🥣 rice bowl
📚 book store|book shelf|comic book
🧸 teddy bear
🍗 fried chicken|roast chicken
🌭 hot dog
🌻 sunflower
🌊 sea shore|sea level
🧊 ice cube
🍙 rice ball
🛝 play ground
🔊 sound system
🎮 video game|computer game
📼 video tape
🔭 space telescope
🏏 baseball bat|cricket bat
🚌 school bus|bus stop
🚉 train station|railway station
🚦 traffic light
🚒 fire engine|fire truck
🧑‍🚒 fire fighter
🚔 police car
👮 police officer
🏢 post office
🅿️ parking lot
📞 phone call
📱 cell phone|mobile phone|smart phone
🥳 birthday party
🎤 rock band
👓 pair of glasses
👟 pair of shoes
👖 pair of pants|pair of jeans|pair of trousers
🧦 pair of socks
✂️ pair of scissors
🥽 swimming goggles
🛏️ living quarters
🛋️ living room
🛁 bath room
🎡 amusement park
🐾 wild animal
👤 human being
🎣 fishing rod
🌍 planet earth
💻 personal computer
🦷 tooth brush
👩‍⚕️ medical doctor
📷 photo album
🗼 tokyo tower
🏢 city hall
⚽ soccer ball|football match|soccer match|soccer game|soccer team
⚾ baseball game|baseball team|baseball field
🏀 basketball game|basketball team|basketball court
🎾 tennis game|tennis match|tennis court|tennis ball|tennis racket|tennis player
🏫 high school|middle school|elementary school|school building
🧮 math class|math problem
🎼 music lesson|music class
🧪 science class
🎨 art class
👨‍👩‍👧 family member
🧑‍🏫 school teacher
☀️ sunny day
🌧️ rainy day
🌙 last night
🗞️ front page
🎥 movie theater
💻 computer screen
🎹 piano lesson
🛒 shopping cart
🧑‍🎓 high school student
🚴 bicycle race
🚂 steam engine
🚀 space ship
🗺️ world map
📋 to do list
🏃 p.e.
`.trim().split('\n')){
 const [glyph,...words]=row.split(' ');
 for(const phrase of words.join(' ').split('|'))compounds.set(phrase,glyph);
}
const rigShapes={ball:'ball',box:'box',flower:'flower',apple:'apple',book:'book',novel:'book'};
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const plural=w=>w.endsWith('ies')?w.slice(0,-3)+'y':
 /(?:s|ch|sh|x|z)es$/.test(w)?w.slice(0,-2):/[^s]s$/.test(w)?w.slice(0,-1):w;
function lookup(word){
 let k=word;
 if(!terms.has(k)){
   const simple=word.endsWith('s')&&word.slice(0,-1);
   k=simple&&terms.has(simple)?simple:plural(word);
 }
 return has(rigShapes,k)?rigShapes[k]:terms.get(k);
}
function compound(head){
 const words=head.split(' ');
 if(words.length<2)return '';
 for(const count of [3,2]){
   if(words.length<count)continue;
   const part=words.slice(-count).join(' ');
   const glyph=compounds.get(part)||compounds.get(plural(part));
   if(glyph)return glyph;
 }
 return '';
}
const continuation=/\s+(?:of|in|on|with|for|from|at|about|by|over|under|into|during|who|that|which|as|after|before|where|through|to|beside|near|out|like|against|made|sold|used|found|filled|we|you|he|she|i|they)\s+/;
const roleWords=/^(?:of|at|from|above|across|over|under|through|along|around|by|in|to|near|beside|between|behind|for|on|about|with|inside|outside|into|towards?|underneath|below|after|before|during|and|an?|the|their|our|my|your|her|his|its|this|that|these|those)$/;
const groups=/^(?:(?:a|an|the) )?(?:pair|lots?|number|plenty|set|group|bunch|pile|dozen|cup|glass|bowl|piece|slice|pack|box|bag|bottle|can|amount|most|many|each|some|one|few|half|all|part|variety|kind|type|supply) of /;
export function nounArt(name,raw){
 if(raw?.big){
   const person=raw.animal||raw.p&&!raw.thing||raw.kind==='p'||raw.kind==='an';
   const base=String(name||'').toLowerCase().replace(/^(?:a|an|the) /,'');
   if(person){
     const item=nounExtra(name,raw);if(item)return item;
   }else if(!lookup(base)||['lead','order','account','care','band','current','letter'].includes(base)){
     const item=thingGloss(raw);if(item)return item;
   }
 }
 const text=String(name||'').toLowerCase().replace(/\{poss\}|['’]s\b/g,'').replace(/\s+/g,' ').trim();
 if(!text)return '';
 const ja=raw?.ja||'';
 if(text==='mine'&&/わたし|私/.test(ja))return '👆';
 if(text==='rock'&&/ロック/.test(ja))return '🎸';
 if(text==='tag'&&/鬼/.test(ja))return '🏃';
 if(text==='the keyboard'&&raw?.id==='x_keyboard')return '🎹';
 if(/\bcoach(?:es)?$/.test(text)&&/バス/.test(ja))return '🚌';
 if(/\bspeakers?$/.test(text)&&/スピーカー/.test(ja))return '🔊';
 if(/\bfans?\b/.test(text)&&/ファン/.test(ja))return '👏';
 if(/\bbands?$/.test(text)&&/ゴム/.test(ja))return '⭕';
 if(/\bgames?$/.test(text)&&/試合/.test(ja))return compound(text)||'🏟️';
 if(/\bshows?$/.test(text)&&/番組/.test(ja))return '📺';
 if(/\bfields?$/.test(text)&&/グラウンド/.test(ja))return '🏟️';
 if(/\bfields?$/.test(text)&&/畑/.test(ja))return '🌾';
 if(/\bgoals?$/.test(text)&&/ゴール/.test(ja))return '🥅';
 if(/\bplayers?$/.test(text)&&/プレーヤー/.test(ja)&&/music/.test(text))return '🎧';
 if(/\bcards?$/.test(text)&&/トランプ/.test(ja))return '🃏';
 if(/\bcold$/.test(text)&&/かぜ|風邪/.test(ja))return '🤧';
 if(/\bchanges?$/.test(text)&&/おつり/.test(ja))return '🪙';
 if(/\b(?:fans?|organs?|bats?|banks?|matches|match|clubs?|letters?|glasses|chicken|rice|tablets?|pens?|capital|players?|branches?|stamps?|nails?)$/.test(text)){
   if(/ファン|愛好/.test(ja))return '👏';
   if(/器官|臓器/.test(ja))return '🫀';
   if(/オルガン/.test(ja))return '🎹';
   if(/バット/.test(ja))return '🏏';
   if(/川岸|川沿い|土手/.test(ja))return '🏞️';
   if(/試合/.test(ja))return compound(text)||'🏟️';
   if(/文字|アルファベット/.test(ja))return '🔤';
   if(/グラス|コップ/.test(ja))return '🥛';
   if(/鶏肉|チキン/.test(ja))return '🍗';
   if(/タブレット/.test(ja))return '📱';
   if(/首都/.test(ja))return '🏙️';
   if(/支店/.test(ja))return '🏢';
   if(/爪/.test(ja))return '💅';
   if(/くぎ|釘/.test(ja))return '🔨';
 }
 if(!text.includes(' '))return lookup(text)||compounds.get(text)||'';
 const main=text.replace(/^(?:(?:out of|across from|away from|close(?:r)? to|in front of|on top of|next to|in|at|by|to|into|under|over|on|from|through|around|outside|near|beside|behind|inside|with|above|across|along|towards?|below) )+/,'');
 const head=main.replace(groups,'').split(continuation,1)[0];
 const combined=compound(head);
 if(combined)return combined;
 if(/^(?:why |whatever |how |what |where )/.test(main)){
   // A content clause represents an event. Use its subject if concrete.
   for(const word of main.split(' ').slice(1)){
     if(roleWords.test(word)||/^(?:she|he|they|you|i|much|many|do|does|were|old|will|can|no|to|it|that)$/.test(word))continue;
     const picture=lookup(word);
     if(picture)return picture;
   }
   return '❓';
 }
 const words=head.match(/[a-z]+/g)||[];
 for(let i=words.length-1;i>=0;i--){
   if(roleWords.test(words[i])&&words.length>1)continue;
   const icon=lookup(words[i]);
   if(icon)return icon;
 }
 return '';
}

// A chair cannot stand in for a table. A bird's beak needs to be visible
// separately when the bird itself is also illustrated as the subject.
export function nounDetail(text){
 return String(text||'').toLowerCase().match(/\b(fence|beak|table|desk)s?$/)?.[1]||'';
}
export function drawNounDetail(g,key,x,y,size){
 g.save();g.translate(x,y);g.scale(size/100,size/100);
 const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
 const path=(d,color)=>{g.fillStyle=color;g.fill(new Path2D(d))};
 if(key==='beak'){
   path('M-38 31Q-54 0 -36 -20Q-20 -38 -4 -25L-8 31Z','#91c5d8');
   path('M-3 -24Q49 -23 45 13Q30 0 -7 8Z','#ffb536');
   path('M-7 9Q18 4 37 11Q24 28 -7 23Z','#dc6221');
   path('M-4 -19Q17 -17 27 -10Q10 -14 -5 -11Z','#ffe1a4');
   g.fillStyle='#173658';g.beginPath();g.arc(-19,-10,5,0,Math.PI*2);g.fill();
 }else if(key==='fence'){
   for(const h of [-20,12])rect(-49,h,98,10,'#a36337');
   for(const post of [-36,-12,12,36]){
     g.save();g.translate(post,0);
     path('M-9 34V-29L0 -39L9 -29V34Z','#e7a45e');
     rect(5,-28,4,62,'#cc7b42');
     for(const h of [-17,15])rect(-4,h,5,5,'#815134');
     g.restore();
   }
 }else{
   for(const leg of [-39,30])rect(leg,-10,9,49,'#ac6237');
   if(key==='desk'){
     rect(4,-12,35,47,'#d99553');
     for(const h of [-7,13]){
       rect(7,h,29,17,'#f9c575');rect(16,h+5,10,3,'#715538');
     }
     rect(-36,-30,29,7,'#198e87');rect(-33,-37,30,7,'#ee6240');
   }
   rect(-47,-23,94,12,'#eca254');rect(-47,-14,94,4,'#a86534');
 }
 g.restore();
}
