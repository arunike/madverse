import './character-panel.css';
import {CHARACTERS} from './characters.js';

export function characterPanel(current){
  return `<div class="cast" role="group" aria-label="Character">${CHARACTERS.map(({id,name})=>`
    <button data-character="${id}" aria-pressed="${id===current}"><img alt="" width="150" height="190"><span>${name}</span></button>`).join('')}</div>
  <p class="note">You wear the same clothes on foot, on both bikes and on the water. For now, only you see your choice.</p>
  <button class="primary" data-do="close">Done</button>`
}
// Load portraits only once someone opens the list.
export function loadPortraits(panel){
  for(const button of panel.querySelectorAll('[data-character]')){
    const file=`art/characters/${button.dataset.character}.webp`;
    button.querySelector('img').src=globalThis.MENDOTA_FILES?.[file]||'./'+file
  }
}
export function markCharacter(panel,id){
  for(const button of panel.querySelectorAll('[data-character]'))
    button.setAttribute('aria-pressed',String(button.dataset.character===id))
}
