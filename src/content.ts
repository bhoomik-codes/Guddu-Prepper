import {z} from 'zod';
import {Chapter,MapPack} from './model';
const files=import.meta.glob('../data/*.json',{eager:true,import:'default'});
export const chapters=z.array(Chapter).parse(['history','geography','civics','economics'].flatMap(k=>(files['../data/'+k+'.json']??[]) as unknown[]));
export const mapPack=files['../data/map.json']?MapPack.parse(files['../data/map.json']):null;
export const asset=(p:string)=>import.meta.env.BASE_URL+p.replace(/^\//,'');
