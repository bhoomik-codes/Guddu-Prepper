import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkAnswer, normalize, type ReviewQuestion} from '../src/answer-check';
import type {WrittenType} from '../src/model';

const belgium:WrittenType={id:'fixture',topic:'power-sharing',kind:'written',marks:1,prompt:'Explain one Belgian power sharing measure.',model:'The central government has the same number of Dutch- and French-speaking ministers.',groups:[{label:'Measure',cap:1,points:[{text:'Equal representation of Dutch and French speakers in the central cabinet',marks:1}]}]};
const evidence:ReviewQuestion={steps:[],groups:[[[['equal numbers','dutch','french','central cabinet'],['same number','dutch','french','central government']]]]};
test('understands a supported alias, mark remains a separate decision',()=>assert.deepEqual(checkAnswer(belgium,'Central government has the same number of Dutch and French ministers.',evidence),[['likely']]));
test('does not assemble unrelated points across clauses',()=>assert.deepEqual(checkAnswer(belgium,'The central cabinet is separate. There are equal numbers of Dutch and French staff in my school.',evidence),[['look']]));
test('negated and substring answers are not marked as likely',()=>{
 assert.deepEqual(checkAnswer(belgium,'There are not equal numbers of Dutch and French ministers in the central cabinet.',evidence),[['unclear']]);
 assert.notEqual(checkAnswer(belgium,'Dutchman and Frenchwoman have equal numbers in the central cabinet.',evidence)[0][0],'likely');
});
test('uncurated overlap calls for manual comparison, exact supported phrase can pass',()=>{
 assert.equal(checkAnswer(belgium,'Dutch and French speakers, central cabinet, representation.')[0][0],'unclear');
 assert.equal(checkAnswer(belgium,'Equal representation of Dutch and French speakers in the central cabinet.')[0][0],'likely');
});
test('normalizes punctuation and accented equivalent spelling',()=>assert.equal(normalize('Égalité – FRANÇAIS; 50%'),'egalite francais 50'));
