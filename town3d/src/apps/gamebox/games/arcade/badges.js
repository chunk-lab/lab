// Transparent title art, used in the game shelf and the setup sheet.
const art={
  party:['#8337ed','#ff568e','<path d="M18 56l8-32 20 20z" fill="#ffdf4b"/><ellipse cx="23" cy="23" rx="12" ry="15" fill="#ff739a"/><ellipse cx="41" cy="20" rx="13" ry="16" fill="#62efff"/><path d="M18 22h1m7 0h1m9-3h1m7 0h1" stroke-width="4"/><path d="M33 33l2 9 7-8" fill="white"/>'],
  chunksort:['#246aff','#49e0de','<g transform="rotate(33 32 31)"><path fill="#ffba34" d="M22 39l10 20 10-20"/><path fill="#f46080" d="M25 20L12 43l20-5 20 5-13-23"/><path fill="white" d="M32 4q-17 16-9 37h18Q49 20 32 4Z"/><circle cx="32" cy="24" r="6" fill="#72e4ff"/></g>'],
  wordrace:['#6537de','#ff50b2','<path d="M12 25h20M8 34h16m-7 9h15" stroke="white" stroke-width="4"/><path fill="#ffe14d" d="M37 7L18 36h13l-4 21 24-32H36l8-18z"/>'],
  listen:['#d53589','#ff8844','<circle cx="32" cy="34" r="18" fill="#252255"/><circle cx="32" cy="34" r="8" fill="#ff729c"/><path d="M10 34a22 22 0 1 1 44 0" stroke="#fff" fill="none" stroke-width="6"/><rect x="6" y="28" width="13" height="23" rx="6" fill="#6cf9ff"/><rect x="45" y="28" width="13" height="23" rx="6" fill="#6cf9ff"/>'],
  tug:['#0e9995','#5bd46e','<path d="M32 10v12"/><circle cx="32" cy="11" r="5" fill="#ffde47"/><rect x="11" y="17" width="42" height="31" rx="10" fill="#ffbf34"/><rect x="17" y="23" width="30" height="16" rx="7" fill="#192650"/><path d="M25 30v2m14-2v2" stroke="#55ffff" stroke-width="5"/><path d="M6 49h52" stroke="#ffe8c4" stroke-width="8"/><path d="M22 45l9 9m3-9 9 9" stroke="#bc703b"/>'],
  shiritori:['#fd6247','#ffb636','<path d="M35 25q-4-16 12-10" fill="none" stroke="white" stroke-width="5"/><path d="M47 1l4 9 11-2-8 8 5 9-10-5-9 6 3-11-7-8 10 3" fill="#fff457"/><circle cx="29" cy="38" r="19" fill="#343770"/><path stroke="#fff" stroke-width="4" d="M22 35v4m14-4v4"/>'],
  sniper:['#584bec','#81abff','<ellipse cx="32" cy="26" rx="16" ry="17" fill="#62ffc9"/><path d="M26 24v4m12-4v4" stroke-width="5"/><ellipse cx="32" cy="38" rx="25" ry="10" fill="#ff80c5"/><path d="M18 38h1m12 2h2m12-2h1" stroke="white" stroke-width="5"/>']
};
export function badge(id){
  const [a,b,svg]=art[id];
  return '<svg style="width:1.35em;height:1.35em;vertical-align:middle" viewBox="0 0 64 64" aria-hidden="true"><rect x="3" y="6" width="58" height="56" rx="18" fill="'+a+'"/><rect x="3" y="3" width="58" height="54" rx="18" fill="'+b+'"/><path d="M4 46L60 14v23q0 20-20 20H19Q6 57 4 46" fill="'+a+'" opacity=".5"/><g stroke="#222046" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+svg+'</g></svg>';
}
