// A clause is immutable for the lifetime of a playback. Editing builds a new
// clause even when its text stays the same (e.g. changing the selected sense).
// Weak keys let the editor release the old clause and its flight path together.
const layouts=new WeakMap();
export function layoutFor(source,kind,w,top,area,position,full,tall,action,place,create){
 const last=layouts.get(source);
 if(last&&last.kind===kind&&last.w===w&&last.top===top&&last.area===area&&
    last.position===position&&last.full===full&&last.tall===tall&&
    last.action===action&&last.place===place)return last.result;
 const result=create();
 layouts.set(source,{kind,w,top,area,position,full,tall,action,place,result});
 return result;
}
