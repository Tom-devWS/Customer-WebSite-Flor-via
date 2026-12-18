import { writable } from 'svelte/store';
export const state=writable({zones:[{name:'Sierre',active:1},{name:'Vercorin',active:1}],jobs:[]});
export async function api(path='state',data){
  const res=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'});
  if(!res.headers.get('content-type')?.includes('application/json'))throw Error('API introuvable. Lancez le projet complet V13 avec son fichier vite.config.js.');
  const result=await res.json();
  if(!res.ok)throw Error(result.error);
  if(result.challenge)return result;
  if(data)return api();
  state.set(result);
  return result;
}

export const previousStep=writable(null);
