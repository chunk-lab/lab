import fs from 'node:fs';
import {addresses} from '../../src/game/addresses.js';
import {furnish} from './rooms.mjs';
import {gesture} from './gestures.mjs';
import {stories} from './stories.mjs';
export function buildHouses(dir){
  fs.mkdirSync(dir,{recursive:true});
  for (const id of Object.keys(addresses)){
    const [name,title,hello,again,spots,secret,chat]=stories[id];
    const clips={}, modes=[...spots.map(s=>s[2]),secret[1]];
    for(const mode of new Set(modes))if(id!=='chunkkun'&&mode!=='harp')clips[mode]=gesture(mode);
    const data={version:1,id,name,title,hello,again,spots,secret,chat,clips,...furnish(id)};
    fs.writeFileSync(dir+'/'+id+'.json',JSON.stringify(data));
  }
}
