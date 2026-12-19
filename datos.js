// Lo que comparten la página y el panel de los dueños.
// Supabase > Project Settings > API Keys. Va la clave "publishable" (sb_publishable_...), que es pública: lo que protege los datos son los permisos de supabase.sql.
// NUNCA poner acá la clave "secret" ni "service_role".
// Con las dos vacías funciona en modo de prueba: lee la planilla y los cambios quedan solo en este navegador.
const SUPA_URL='https://xikevaudgwaywnidlkcr.supabase.co',SUPA_CLAVE='sb_publishable_ZD-V6MeJR2rZAgKUjmQ5lQ_AK50Ek_c';
const PLANILLA='pantalones.csv',CLAVE='jeans-prueba';
const TALLAS=[36,38,40,42,44,46,48,50,52,54],LARGOS=[28,30,32,34,36,38],MARCAS=['Wrangler','Lee'],NOMBRES_CORTE=['Recto','Holgado','Bota ancha'],NOMBRES_COLOR=['Azul oscuro','Azul medio','Azul claro','Negro'];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const plano=t=>(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
function leerCSV(t){const f=[[]];let c='',q=false;
 for(let i=0;i<t.length;i++){const x=t[i];if(q){if(x=='"'&&t[i+1]=='"'){c+='"';i++}else if(x=='"')q=false;else c+=x}else if(x=='"')q=true;else if(x==','){f.at(-1).push(c);c=''}else if(x=='\n'){f.at(-1).push(c);c='';f.push([])}else if(x!='\r')c+=x}
 f.at(-1).push(c);const cab=f.shift().map(x=>x.trim().toLowerCase());return f.filter(r=>r.some(x=>x.trim())).map(r=>Object.fromEntries(cab.map((k,i)=>[k,(r[i]||'').trim()])))}
const numeros=t=>(t||'').match(/\d+/g)?.map(Number)||[];
async function cargar(){
 if(SUPA_URL){const r=await fetch(SUPA_URL+'/rest/v1/pantalones?select=*&order=id.desc',{headers:{apikey:SUPA_CLAVE}});if(!r.ok)throw r.status;
  return(await r.json()).map(deFila)}
 try{const g=JSON.parse(localStorage.getItem(CLAVE));if(Array.isArray(g))return g}catch{}
 const r=await fetch(PLANILLA);if(!r.ok)throw r.status;
 return leerCSV(await r.text()).map(p=>({marca:p.marca||'',modelo:p.modelo||'',corte:p.corte||'',color:p.color||'',t:numeros(p.tallas),l:numeros(p.largos),hay:plano(p.estado)=='disponible'}))}
const deFila=f=>({id:f.id,marca:f.marca,modelo:f.modelo,corte:f.corte,color:f.color,t:f.tallas,l:f.largos,hay:f.disponible});
const guardar=P=>localStorage.setItem(CLAVE,JSON.stringify(P));
