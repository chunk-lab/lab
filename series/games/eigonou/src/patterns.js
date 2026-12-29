// Grammar and the suggestion order share the same lexical classes.
// No corpus count grants permission to build a construction.
export const evaluation=/^(hard|easy|difficult|important|necessary|possible|impossible|safe|dangerous|fun|simple|helpful|useful|normal|natural|unfair|fair|convenient|essential|better|best|good|bad|right|wrong|unusual|common|uncommon|rare|unnecessary|illegal|legal|unwise|reasonable|unreasonable|vital|crucial|wise|nice|great|wonderful|pleasant|interesting|exciting|healthy|expensive|cheap|tough|challenging|painful|risky|uncomfortable|comfortable)$/;
export const judgement=/^(kind|nice|sweet|good|thoughtful|generous|considerate|polite|rude|mean|cruel|brave|clever|smart|wise|foolish|silly|stupid|careless|selfish|honest|wrong|right|unwise|unfair|fair)$/;
export const likelihood=/^(clear|true|obvious|apparent|evident|certain|likely|unlikely|possible|impossible|strange|surprising|amazing|interesting|unfortunate|fortunate|sad|great|good|bad|wonderful|nice|funny|natural|normal|important|necessary|essential|crucial|vital|unusual|understandable|reasonable|right|wrong|remarkable|significant|odd|ridiculous|terrible|awful|lucky|unfair|known|correct|false|probable)$/;
export const emotion=/^(confident|anxious|shocked|grateful|convinced|positive|delighted|annoyed|upset|concerned|frustrated|amazed|thankful|pleased|sorry|sure|certain|glad|happy|sad|surprised|worried|excited|proud|disappointed|afraid|aware|angry|relieved|lucky|thrilled|scared|hopeful|satisfied|ashamed|embarrassed)$/;
export const actorPrep=(m,a)=>m.subj==='p:it'&&!m.link?(judgement.test(a)?'of':evaluation.test(a)?'for':''):'';
export const permitsActor=(m,a,p)=>m.subj==='p:it'&&!m.link&&(p==='of'&&judgement.test(a)||p==='for'&&evaluation.test(a));
export const actionNoun=/^(ability|chance|opportunity|time|way|plan|decision|reason|desire|right|need|permission|promise|attempt|effort|goal|intention|power|courage|freedom|place|moment|option|choice|possibility|invitation|will|wish|idea|money)$/;
export const nounLemma=x=>String(x||'').toLowerCase().split(/\s+/).at(-1).replace(/ies$/,'y').replace(/([^su])s$/,'$1');
// Additional bare verb entries from the dictionary can share a frame even
// when the lesson uses a different ID. Particle verbs keep their own entry.
const byLemma=Object.create(null);
for(const [f,line] of Object.entries({
 to:'agree afford aim appear arrange ask attempt choose decide deserve expect fail hesitate hope intend learn manage need offer plan prepare pretend promise refuse seem tend mean threaten volunteer wait wish struggle happen seek demand',
 ing:'admit avoid consider delay deny dislike enjoy finish imagine involve keep mention mind miss practice quit recommend risk suggest appreciate postpone resist discuss escape include tolerate',
 both:'begin continue hate like love prefer start try remember forget stop regret'
}))for(const word of line.split(' '))byLemma[word]={f};
export const verbPattern=v=>v&&!v.caus&&!v.prep&&!v.tail&&!v.pv&&!v.dt&&v.fr!=='cl'?byLemma[v.en]:null;
export function mapping(groups){
 const table=Object.create(null);
 for(const [pre,words] of Object.entries(groups))for(const key of words.split(' '))(table[key]??=[]).push(pre);
 return table;
}
export const nounLinks=mapping({
 of:'part piece group pair cup glass bottle bag lot kind type number member top end beginning side sound picture photo map name price cost color idea example history meaning center result fact way chance importance risk possibility',
 about:'book story movie film information news question article idea problem conversation discussion lesson song',
 for:'reason plan need request ticket money time gift present room respect love demand',
 to:'answer solution key invitation way trip visit train bus ticket guide letter access reply response',
 with:'girl boy man woman person people friend problem trouble relationship experience',
 in:'interest change increase decrease student people person difference',between:'difference relationship connection',on:'report advice information effect book impact'
});
export const verbLinks=mapping({
 to:'go come travel walk run talk listen speak return move respond reply belong happen refer explain write lead agree contribute apologize react',
 for:'wait look ask pay search prepare apply leave work care hope shop thank apologize stand call vote study',
 at:'look arrive laugh smile stare stay work point shout aim stop',about:'talk think worry speak learn read write hear know ask care complain dream',
 with:'play work live agree talk deal help share meet go start compare stay',on:'depend rely focus work concentrate spend insist count agree sit',
 in:'live work stay arrive believe participate succeed sit study play invest',from:'come learn hear borrow suffer return protect recover',
 of:'think dream consist die remind approve',into:'turn get walk run go fall',by:'travel go learn come',through:'walk run go drive',after:'look run'
});
export const advLinks=mapping({to:'close near next back straight directly quickly slowly early late forward',from:'away far back home',with:'together well along',at:'well early late',for:'hard early late',in:'well badly early late',about:'carefully seriously',of:'ahead instead out'});
export const TO=/^(happy|glad|sorry|pleased|sad|excited|surprised|lucky|unlucky|afraid|scared|anxious|curious|ready|free|sure|certain|proud|careful|kind|wise|wrong|right|crazy|brave|silly|embarrassed|disappointed|shocked|grateful|frightened|unhappy|nice|good|great|wonderful|important|necessary|possible|impossible|easy|difficult|hard|safe|dangerous|fun|interesting|boring|strange|helpful|useful|comfortable|convenient|pleasant|natural|normal|simple|illegal|unfair|fair|blessed|determined|fortunate|keen|likely|unlikely|able|unable)$/;
export const ING=/^(happy|busy|comfortable|uncomfortable|nervous|fine|okay|afraid|bored|sad|lonely|excited|relaxed|scared|anxious|unhappy|safe|alone|confident|sick|tired|awkward|embarrassed|calm)$/;
export const preferred={
 aware:'of',capable:'of',responsible:'for',late:'for',keen:'on',dependent:'on',allergic:'to',married:'to',related:'to',close:'to',rich:'in',scared:'of',concerned:'about',used:'to',known:'for as',famous:'for',sure:'of about',fond:'of',crazy:'about',opposed:'to',accustomed:'to',involved:'in',confident:'about in',ashamed:'of',free:'from',safe:'from',useful:'for',prepared:'for',kind:'to',nice:'to',patient:'with',polite:'to',rude:'to',friendly:'to with',careful:'with about',sick:'of',bored:'with',
 happy:'with about for',glad:'about for',pleased:'with about',sorry:'for about',proud:'of',surprised:'at by',angry:'with about at',
 excited:'about by',nervous:'about',sad:'about',afraid:'of',tired:'of from',interested:'in',worried:'about',embarrassed:'about by',
 grateful:'for to',disappointed:'with in',busy:'with',good:'at for with',bad:'at for',ready:'for',important:'to for',
 satisfied:'with',curious:'about',familiar:'with',popular:'with',made:'of from in',full:'of',similar:'to',different:'from',
};

// Reporting and mental-state verbs that alternate between a noun and a
// finite clause. Keep the dictionary ID, including for user-added verbs.
const reporting=/^(accept|admit|agree|announce|answer|argue|assume|believe|claim|complain|conclude|confirm|consider|decide|declare|deny|discover|doubt|expect|explain|fear|feel|find|forget|guess|hear|hope|imagine|insist|know|learn|mean|mention|notice|observe|predict|promise|prove|read|realize|recall|recognize|recommend|remember|repeat|reply|report|reveal|say|see|show|state|suggest|suppose|suspect|think|understand|warn|wish|write)$/;
export const acceptsClause=v=>v&&!v.tail&&!v.prep&&!v.caus&&!v.dt&&reporting.test(v.en);
export const probability=/^(likely|unlikely|possible|clear|obvious|probable|true|apparent|certain|evident)$/;
export const intention=/^(able|unable|ready|likely|willing|eager|glad|pleased|happy|sure|determined)$/;

// Embedded questions with an infinitive use the engine's whTo clause.
// Their missing slot is occupied by the interrogative itself.
export const whInfinitive=/^(know|learn|understand|decide|choose|remember|forget|explain|discover|ask|discuss|consider|wonder|plan|guess|determine|see|realize|check|study)$/;
export const whSlots={how:'manner',what:'obj',where:'place',when:'time'};
