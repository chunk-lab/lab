import {id} from './animation.js';
export async function drafts(){
  const db=await new Promise((ok,fail)=>{
    const r=indexedDB.open('town-motion-v1',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('sessions');
    r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);
  });
  function run(value,key="active"){
    return new Promise((ok,fail)=>{
      const t=db.transaction('sessions',value?'readwrite':'readonly'),s=t.objectStore('sessions');
      const req=value?s.put(value,key):s.get(key);
      t.oncomplete=()=>ok(req.result);t.onabort=()=>fail(t.error);
    });
  }
  return {read:()=>run(),write:run,collection:v=>run(v,"collections"),close:()=>db.close()};
}
const branch='polish',bookPath='town3d/assets/studio/book.json',dataPath='town3d/assets/paid/take.bin';
function b64(bytes){
  let text='';
  for(let i=0;i<bytes.length;i+=16384)text+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(text);
}
export async function publish(api,token,book,take){
  if(!api.admin()||!token)throw Error('運営用のGitHubキーが必要です');
  async function gh(path,body,method=body?'POST':'GET',raw=false){
    if(!api.admin())throw Error('運営権限を確認してください');
    const r=await fetch('https://api.github.com/repos/chunk-lab/lab/'+path,{
      method,cache:'no-store',redirect:'error',signal:api.signal,
      headers:{Authorization:'Bearer '+token,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json','Content-Type':'application/json'},
      body:body?JSON.stringify(body):undefined
    });
    if([409,422].includes(r.status))throw Error('他の変更と重なりました。最新の状態を確認してください。');
    if(!r.ok)throw Error('GitHub 書き込み不可 ('+r.status+')。キーの期限と書き込み権限を確認してください。');
    return r.json();
  }
  const tip=await gh('git/ref/heads/'+branch),parent=tip.object.sha;
  const current=await gh('contents/'+bookPath+'?ref='+parent,null,'GET',true);
  if(current.revision!==book.revision)throw Error('公開データが更新されています。下書きは端末に残っています。公開版を読み直してから反映してください。');
  const original=await gh('git/commits/'+parent),revision=id();
  const files=[[bookPath,new TextEncoder().encode(JSON.stringify({...book,revision}))],[dataPath,new Uint8Array(take.buffer)]];
  const tree=[];
  for(const [path,data] of files){
    const obj=await gh('git/blobs',{content:b64(data),encoding:'base64'});
    tree.push({path,mode:'100644',type:'blob',sha:obj.sha});
  }
  const root=await gh('git/trees',{base_tree:original.tree.sha,tree});
  const c=await gh('git/commits',{message:'運営モーション編集で動きとライブ振付を保存',tree:root.sha,parents:[parent]});
  await gh('git/refs/heads/'+branch,{sha:c.sha,force:false},'PATCH');
  return {revision,commit:c.sha.slice(0,7)};
}
