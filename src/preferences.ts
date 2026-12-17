export const preferenceKey='guddu-preferences-v1';
export type Preferences={theme:'system'|'dark'|'light';motion:'system'|'on'|'off';scope:'board'|'all'};
export const defaultPreferences:Preferences={theme:'dark',motion:'system',scope:'board'};
export function parsePreferences(input:unknown):Preferences{
 const value=typeof input==='object'&&input!==null?input as Record<string,unknown>:{};
 return {
  theme:value.theme==='system'||value.theme==='light'?value.theme:'dark',
  motion:value.motion==='on'||value.motion==='off'?value.motion:'system',
  scope:value.scope==='all'?'all':'board'
 };
}
export function readPreferences(){
 try{return parsePreferences(JSON.parse(localStorage.getItem(preferenceKey)??'null'));}catch{return defaultPreferences;}
}
export function applyPreferences(settings:Preferences,systemDark:boolean){
 const theme=settings.theme==='system'?(systemDark?'dark':'light'):settings.theme;
 document.documentElement.dataset.theme=theme;
 document.documentElement.dataset.motion=settings.motion;
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',theme==='dark'?'#080f1e':'#f0f4ff');
}
export function persistPreferences(settings:Preferences){
 try{localStorage.setItem(preferenceKey,JSON.stringify(settings));}catch{/* Browser storage may be disabled. */}
}
