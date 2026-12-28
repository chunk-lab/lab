import {N,isPerson} from '../engine.js';
import {sbEntry} from '../slot.js';

// Clockwise from ↑. Opposite directions share an axis whenever possible:
// large/small, open/closed, full/empty, heavy/light, new/old.
const profiles={
 person:['気持ち・様子','happy excited kind relaxed sad tired shy afraid'],
 thing:['大きさ・色・重さ','big new red heavy small old blue light'],
 ball:['形・大きさ・色','big round red heavy small soft blue light','round'],
 container:['中身・大きさ・重さ','big open full heavy small closed empty light','full'],
 apple:['味・色・大きさ','big delicious red sweet small fresh green cold','sweet'],
 flower:['色・大きさ・美しさ','big beautiful red pink small fresh white yellow','beautiful'],
 book:['内容・厚さ・重さ','thick interesting open heavy thin boring closed light','interesting'],
 food:['味・温度','hot delicious fresh sweet cold good spicy soft','delicious'],
 fruit:['味・大きさ','big delicious fresh sweet small soft good cold','sweet'],
 drink:['温度・味','hot warm sweet delicious cold fresh good nice','cold'],
 water:['温度・きれいさ','hot warm clean safe cold fresh dirty clear','cold'],
 place:['広さ・にぎわい','big beautiful crowded noisy small clean peaceful quiet','quiet'],
 home:['広さ・様子','big new bright clean small old dark dirty'],
 animal:['体・様子','big fast cute strong small slow hungry weak','cute'],
 door:['開閉・大きさ','big new open heavy small old closed light','open'],
 vehicle:['速さ・大きさ','big new fast clean small old slow dirty','fast'],
 clothes:['大きさ・色','big new red clean small old blue dirty'],
 activity:['楽しさ・難しさ','fun interesting exciting easy popular boring difficult important','fun'],
 event:['長さ・楽しさ','fun interesting exciting long popular boring difficult short','fun'],
 text:['長さ・内容','long interesting easy useful short boring difficult important','interesting'],
 sound:['音・印象','loud beautiful fast exciting quiet nice slow soft','beautiful'],
 media:['おもしろさ・長さ','funny interesting exciting long popular boring short good','interesting'],
 study:['難しさ・面白さ','fun interesting easy useful important boring difficult popular','interesting'],
 abstract:['特徴・評価','good interesting important easy bad different difficult useful'],
 sky:['空の様子','bright clear blue beautiful dark cloudy gray red','blue']
};
const byWord=new Map();
for(const [group,words] of Object.entries({
 ball:'ball basketball football volleyball',
 container:'box bag bottle cup glass basket backpack suitcase jar bowl bucket container handbag mug drawer',
 apple:'apple', flower:'flower rose tulip sunflower', book:'book novel notebook dictionary textbook',
 fruit:'banana pear orange lemon strawberry grape peach melon watermelon fruit pineapple cake donut candy chocolate muffin cookie dessert',
 water:'water', sound:'music song noise jazz', media:'movie anime cartoon drama video game',
 activity:'soccer baseball tennis golf chess', study:'homework lesson test exam quiz',
 place:'place park school garden city town village street station beach store shop library classroom hotel zoo market museum restaurant airport',
 home:'room house home kitchen bathroom building yard bedroom apartment',
 animal:'animal cat dog horse monkey lion bird rabbit tiger elephant butterfly frog',
 door:'door window', vehicle:'car bike bus train bicycle plane boat',
 clothes:'shirt coat dress shoe hat jacket skirt sock',
 sky:'sky'
}))for(const word of words.split(' '))byWord.set(word,group);
const byTag={food:'food',drink:'drink',read:'text',write:'text',word:'text',tell:'text',animal:'animal',
 wear:'clothes',wfoot:'clothes',whead:'clothes',car:'vehicle',ride:'vehicle',event:'event',
 sport:'activity',game:'activity',music:'sound',lang:'study',homework:'study',offer:'abstract',abstract:'abstract'};

export function subjectTraits(ref){
 const n=N(ref);
 const end=String(n?.en||'it').trim().toLowerCase().split(/\s+/).pop();
 // A determiner can turn t:ball into p:d_the_ball. These generated entries
 // retain the visible noun but not the food, drink, etc. tags.
 const singular=end.replace(/ies$/,'y').replace(/(x|ch|sh|ss)es$/,'$1').replace(/([^s])s$/,'$1');
 const native=n?.dbaked||n?.typed||n?.pl ? sbEntry(end)||sbEntry(singular) : null;
 const subject=byWord.has(singular)||native&&native.e.en.toLowerCase().endsWith(' '+singular)?singular:end;
 const human=isPerson(ref);
 const tags=n?.t||native?.e.t||[];
 const group=human?'person':n?.animal?'animal':byWord.get(subject)||byTag[tags.find(k=>byTag[k])]||'thing';
 const [title,words,preferred]=profiles[group];
 const keys=words.split(' ');
 return {kind:human?'person':'thing',subject,title,keys,default:preferred||keys[0]};
}
