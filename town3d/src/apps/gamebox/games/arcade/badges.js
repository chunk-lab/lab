// Transparent title art, used in the game shelf and the setup sheet.
const art={
  party:['#8337ed','#ff568e','<path d="M9 44l17-28 6 13 8-13 15 28z" fill="#ffca22"/><circle cx="20" cy="36" r="13" fill="#6afaff"/><circle cx="44" cy="36" r="13" fill="#ff6478"/><path d="M17 32l7 4-7 4m30-8-7 4 7 4" fill="none"/>'],
  chunksort:['#246aff','#49e0de','<rect x="7" y="36" width="50" height="14" rx="7" fill="white"/><path d="M16 42v2m10-2v2m10-2v2m10-2v2"/><path d="M12 35V18h18v17zm20 0V12h18v23z" fill="#ffcc3c"/><path d="M21 18v6m20-12v7"/>'],
  wordrace:['#6537de','#ff50b2','<path d="M12 25h20M8 34h16m-7 9h15" stroke="white" stroke-width="4"/><path fill="#ffe14d" d="M37 7L18 36h13l-4 21 24-32H36l8-18z"/>'],
  listen:['#d53589','#ff8844','<path d="M8 30h6l4-12 5 20 4-9h6m8 5 4 10 4-16 4 6h4" fill="none"/><path d="M8 52L54 9 32 40z" fill="white"/><path d="M35 12v9m-4-5h8" stroke="#fff956"/>'],
  tug:['#0e9995','#5bd46e','<path d="M32 10v12"/><circle cx="32" cy="11" r="5" fill="#ffde47"/><rect x="11" y="17" width="42" height="31" rx="10" fill="#ffbf34"/><rect x="17" y="23" width="30" height="16" rx="7" fill="#192650"/><path d="M25 30v2m14-2v2" stroke="#55ffff" stroke-width="5"/><path d="M6 49h52" stroke="#ffe8c4" stroke-width="8"/><path d="M22 45l9 9m3-9 9 9" stroke="#bc703b"/>'],
  shiritori:['#fd6247','#ffb636','<path d="M35 25q-4-16 12-10" fill="none" stroke="white" stroke-width="5"/><path d="M47 1l4 9 11-2-8 8 5 9-10-5-9 6 3-11-7-8 10 3" fill="#fff457"/><circle cx="29" cy="38" r="19" fill="#343770"/><path stroke="#fff" stroke-width="4" d="M22 35v4m14-4v4"/>'],
  sniper:['#584bec','#81abff','<circle cx="32" cy="31" r="20" fill="#fff"/><circle cx="32" cy="31" r="10" fill="#ff6377"/><path d="M32 5v14m0 24v11M7 31h13m24 0h13"/>'],
};
export function badge(id){
  const [a,b,svg]=art[id];
  return '<svg style="width:1.35em;height:1.35em;vertical-align:middle" viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="6" width="58" height="56" rx="18" fill="'+a+'"/><rect x="3" y="3" width="58" height="54" rx="18" fill="'+b+'"/><path d="M4 46L60 14v23q0 20-20 20H19Q6 57 4 46" fill="'+a+'" opacity=".5"/><g stroke="#222046" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+svg+'</g></svg>';
}
