import { SKINS } from "./skinCatalog.js";

// Preview configuration never changes the wallet, owned catalogue or saved equipment.
export function createStorySkinTrial(enabled, equipped) {
  const skins=SKINS.filter(s=>s.collection==="astral"&&!s.unlock);
  const own=()=>SKINS.find(s=>s.id===equipped())??SKINS[0];
  const options=Object.freeze([
    ...skins.map(s=>Object.freeze({value:s.id,label:s.name})),
    Object.freeze({value:"equipped",label:"Mon skin équipé"})
  ]);
  let choice=own().unlock?"equipped":own().collection==="astral"?own().id:skins[0].id;
  function set(value){if(enabled&&options.some(o=>o.value===value))choice=value;}
  return Object.freeze({set,selected:()=>choice,options:enabled?options:[],
    resolve:mode=>enabled&&mode==="story"&&choice!=="equipped"?choice:own().id});
}
