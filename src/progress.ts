import Dexie,{type EntityTable} from 'dexie';
import {z} from 'zod';
import {nextDue} from './model';
const Attempt=z.object({id:z.string().min(1),score:z.number().min(0).max(1),confidence:z.number().int().min(1).max(3),streak:z.number().int().min(0),at:z.number().nonnegative(),due:z.number().nonnegative(),self:z.boolean()});
const Bookmark=z.object({id:z.string().min(1)});
const Position=z.object({id:z.string().min(1),value:z.number().int().min(0)});
const Backup=z.object({version:z.literal(1),attempts:z.array(Attempt),bookmarks:z.array(Bookmark),positions:z.array(Position)});
export type AttemptType=z.infer<typeof Attempt>;
const db=new Dexie('sst-guddu-prepper-v1') as Dexie & { attempts:EntityTable<AttemptType,'id'>,bookmarks:EntityTable<z.infer<typeof Bookmark>,'id'>,positions:EntityTable<z.infer<typeof Position>,'id'>};
db.version(1).stores({attempts:'id,due,score',bookmarks:'id',positions:'id'});
export async function record(id:string,score:number,self=false,confidence=2){await db.transaction('rw',db.attempts,async()=>{const last=await db.attempts.get(id);const streak=score>=0.7?(last?.streak??0)+1:0;await db.attempts.put({id,score,confidence,streak,at:Date.now(),due:nextDue(score,confidence,streak),self});});}
export async function setConfidence(id:string,confidence:number){const prev=await db.attempts.get(id);if(prev)await db.attempts.update(id,{confidence,due:nextDue(prev.score,confidence,prev.streak,prev.at)});}
export async function readProgress(){const [attempts,bookmarks,positions]=await Promise.all([db.attempts.toArray(),db.bookmarks.toArray(),db.positions.toArray()]);return {attempts,bookmarks,positions};}
export async function bookmark(id:string){if(await db.bookmarks.get(id))await db.bookmarks.delete(id);else await db.bookmarks.put({id});}
export const position=(id:string,value:number)=>db.positions.put({id,value});
export async function exportProgress(){return JSON.stringify({version:1,...await readProgress()},null,2);}
export async function importProgress(raw:string){const p=Backup.parse(JSON.parse(raw));await db.transaction('rw',[db.attempts,db.bookmarks,db.positions],async()=>{await db.attempts.bulkPut(p.attempts);await db.bookmarks.bulkPut(p.bookmarks);await db.positions.bulkPut(p.positions);});}
