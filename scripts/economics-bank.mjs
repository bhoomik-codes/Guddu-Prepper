// Original supplementary practice for NCERT Understanding Economic Development, CBSE 087 (2026–27).
// Numeric scenarios are invented and marked practice; no claim of previous-year frequency.
import {readFileSync,writeFileSync} from 'node:fs';
const path=new URL('../data/economics.json',import.meta.url);
const chapters=JSON.parse(readFileSync(path,'utf8'));
let ch, n;
function chapter(key){ch=chapters.find(c=>c.id==='econ-'+key);ch.items=ch.items.filter(x=>!x.id.includes('-bank26-'));n=0;}
const stem=(t,p)=>{const topic=ch.topics.find(x=>x.id===ch.id+'-'+t);if(!topic)throw Error(t);return {id:ch.id+'-bank26-'+String(++n).padStart(3,'0'),topic:topic.id,prompt:p,sources:topic.sources,reviewStatus:'editorial-original'}};
function objective(t,p,key,bad,why,format='MCQ',mis=[]){const q=stem(t,p),index=(n*7+Math.floor(n/4))%4, options=[...bad];options.splice(index,0,key);
if(options.length!==4||new Set(options).size!==4)throw Error('Options: '+p+' :: '+options.join('; '));
return {...q,kind:'objective',options,answer:index,explanation:why,format,distractors:mis.length?bad.map((b,j)=>{const i=options.indexOf(b);return String.fromCharCode(65+i)+': '+mis[j]}):[...(bad.map(b=>'“'+b+'” does not fit: '+why))]};
}
function mc(...x){ch.items.push(objective(...x))}
function rec(t,p,key,b1,b2,b3,why,format){mc(t,p,key,[b1,b2,b3],why,format)}
const G=(label,cap,...points)=>({label,cap,points:points.map(p=>({text:p,marks:1}))});
function written(t,p,model,groups,evidence){return {...stem(t,p),kind:'written',marks:groups.reduce((s,g)=>s+g.cap,0),groups,model,...(evidence?{evidence}:{})}}
const wr=(...x)=>ch.items.push(written(...x));
function pair(t,p,a,b){wr(t,p,a+' '+b,[G('First criterion',1,a),G('Second criterion',1,b)]);}
function mixed(t,p,passage,qs){ch.items.push({...stem(t,p),kind:'case',passage,questions:qs});}
function rows(s){return s.trim().split('\n').filter(Boolean).map(r=>r.split('|'))}
const ru=n=>'₹'+n.toLocaleString('en-IN');
const pick=(a,i)=>a[i%a.length];
function sourcesForBank(){for(const ch of chapters){for(const x of ch.items.filter(x=>x.id.includes('-bank26-'))){const check=q=>{if(!q.sources?.length) q.sources=[{url:ch.source}];for(const s of q.questions??[])check(s)};check(x)}}}
chapter('development');
for(const [place,income,count,description] of rows(`
Bansur|28000|16|an annual producer-income register
Ratangarh|36000|19|a block-level payroll survey
Neemrana|41200|21|an annual fictional rural income study
Rohat|17500|25|an anonymised household register
Samod|52600|14|a district planning exercise
Lalsot|24800|32|a fictional earnings survey
Tinwari|19300|17|a comparison of settlement sizes
Hindaun|31700|26|an illustrative district chart
Dausa|27200|34|a student per-capita worksheet
Dudu|51400|19|a model economic census
Reni|16900|35|a simulated residents survey
Badnor|23200|27|a mock annual income register
Bassi|28400|40|a local-development case simulation
Gangapur|33900|48|a mock comparison of residential blocks
Mandawa|42800|18|a model settlement profile
Behror|31200|23|an illustrative income planning table
`)){
const a=+income,b=+count,i=n;
const town=place+' (fictional practice data)';
if(i%3===0)rec('average','In '+description+', '+town+' has total annual income '+ru(a*b)+' and '+b+' residents. Find annual per-capita income.',ru(a),ru(a*b),ru(a+b),ru(a*2),'Divide '+ru(a*b)+' by '+b+'; the result is '+ru(a)+' per resident.','Data interpretation');
else if(i%3===1)rec('average','In '+description+', '+town+' reports '+ru(a)+' per resident and '+b+' residents. What total annual income does that imply?',ru(a*b),ru(a),ru(a+b),ru(a*(b-1)),'Multiply the per-resident figure by all '+b+' residents.','Data interpretation');
else rec('average','In '+description+', '+town+' has annual income '+ru(a*b)+' and mean annual income '+ru(a)+'. What number of residents is consistent with both?',String(b),String(b+1),String(b-1),String(b*2),'The number of residents is total income divided by mean income.','Data interpretation');
const p=Math.min(1000*(i+3), Math.floor(a/3000)*1000);
rec('distribution','Consider two equal-size groups from the '+place+' exercise. Group P earns '+[a-p,a-p,a+2*p].map(ru).join(', ')+'; every member of Q earns '+ru(a)+'. Which comparison is supported?','The groups have the same mean, but P has a wider spread.','P has a higher mean because its highest earner earns more.','The groups have the same spread because they have the same mean.','Q has a higher total because it is more equal.','The deviations from '+ru(a)+' add to zero in P; Q has no differences among its three members.','Data interpretation');
}
for(const [setting,a,b,why,revision] of rows(`
a new bus depot|shopkeepers want more passenger traffic|households bordering the site want less noise|These groups experience different effects from the same depot|Compare alternative sites and consult both sets of residents.
a watershed fence|farmers want to prevent soil loss|herders want continued access to common grazing|A land-use rule may help farms while limiting another livelihood|Negotiate managed grazing access and monitor soil condition.
a coastal expansion|fishers want uninterrupted landing access|port operators want a larger cargo yard|The same shoreline is valuable for different economic uses|Keep a usable landing corridor and assess its effects before expansion.
a night-market closing rule|local vendors want more selling hours|nearby households want quieter nights|Opening hours affect earnings and rest differently|Test limited hours or a quieter location with both groups represented.
a public footbridge|commuters want a shorter route|street vendors want continued use of their stalls|A new route can improve travel but interrupt existing livelihoods|Preserve equivalent access for vendors in the new layout.
a solar site on common land|the district wants cleaner electricity|residents want to keep access to community land|Cleaner energy and fair access are separate goals|Compare rooftop or previously disturbed sites and ask residents about local impacts.
a new irrigation canal|farmers near the head want reliable releases|farmers further downstream want equitable water supply|Access within a network can vary even when overall water availability rises|Set a transparent release schedule for both locations.
a tree-planting programme|the city wants shade quickly|residents want trees that need less water in the long run|Short-term shade and long-term water use can call for different choices|Compare species for survival and water demand as well as shade.
a larger hospital car park|drivers want easier parking|walkers want safe space to enter the hospital|A decision can favour one user group and worsen another’s access|Protect a clear pedestrian entrance while assessing parking needs.
a hill road widening|drivers want a shorter journey|hillside households want lower landslide risk|Travel benefits should be assessed alongside exposure to physical harm|Consider safer alignments and measure slope risk before approval.
a standard shift policy|some workers want predictable schedules|some workers want flexible childcare hours|Different households can value different kinds of job security|Offer workable predictable and flexible shift options where possible.
a riverside park|residents want open space|boat operators want to keep river access|Different groups need different functions from the same place|Assess a design that preserves boarding access and shared space.
`)){
mc('goals','A class debates '+setting+': '+a+'; '+b+'. What does this illustrate?','The same proposal can advance one goal and hinder another.',['The proposal must benefit everyone equally.','Only income can count as a development goal.','A project’s aggregate gains tell us all household outcomes.'],why+'.');
pair('national','For '+setting+', name the conflict between goals and suggest a fairer next step.',a+' whereas '+b+'.',revision);
}
for(const [program,barrier,outcome,limit] of rows(`
community water testing|contaminants are not detectable by sight alone|Safer shared drinking water can reduce exposure to infection|Test treated water at the point where people collect it.
a mobile public clinic|patients cannot always travel to a distant hospital|It can make preventive care or basic treatment accessible|Track coverage and repeat visits, not merely the number of clinic trips.
a girls’ scholarship with school transport|families face transport and attendance costs|It can reduce a barrier to regular attendance|Compare attendance and ask whether the routes serve the intended students.
a publicly funded footpath|safe walking routes may be unavailable|It can improve access to work and school without increasing wages|Check whether intersections and entrances remain accessible.
a shared waste collection service|one household cannot clean all public spaces alone|It can improve sanitation beyond the households that organise it|Check collection continuity and whether waste ends up safely handled.
a rural bus extension|residents without private vehicles cannot easily reach jobs|It can improve access to markets and services|Compare schedules with the hours when residents need to travel.
a public library|some students cannot buy every learning resource|It offers access to books and study space regardless of income|Check hours, accessibility and whether students from different areas actually use it.
an immunisation camp|unprotected households can face preventable illness|Preventive services can help people who otherwise lack access|Measure actual coverage and follow-up, not just the stock of doses.
a subsidised ration outlet|low-income buyers may not afford essential food regularly|It can improve food access without a wage rise|Check reliability, eligibility and distance from intended households.
a public school breakfast|some students arrive hungry|A shared meal can help students meet basic food needs while attending class|Assess participation and whether food is reliably provided.
a communal handwashing station|individual cleanliness does not prevent every shared exposure|Safe shared facilities can reduce the spread of disease|Verify soap and water are reliably available.
a new neighbourhood health centre|private treatment costs exclude some residents|Low-cost public provision can improve access independently of a wage change|Check waiting times and access for low-income households.
`)){
mc('public','Which benefit best explains why '+program+' could improve living conditions without raising salaries?',outcome,['It necessarily raises every household’s income.','It makes per-capita income equal across all districts.','It proves that privately purchased services no longer exist.'],barrier[0].toUpperCase()+barrier.slice(1)+'. '+outcome+'.');
pair('public','Explain how '+program+' can support development and propose one way to check whether it helps the intended people.',outcome+'.',limit);
}
for(const [measure,goal,test,warning] of rows(`
infant mortality|survival before the first birthday|Compare infant deaths per 1,000 live births for the same period|A count of infant deaths without live-birth totals cannot establish the rate.
school attendance|actual participation in school|Compare the proportion of children in the same age group attending school|Enrollment by itself is not the same as actual attendance.
life expectancy|the health dimension of human development|Compare the expected years of life at birth|School completion is not itself a measure of length of life.
educational attainment|the education dimension of human development|Compare consistently measured years of schooling|Hospital beds alone cannot describe this dimension.
per-capita income|average material resources|Compare total income divided by population using compatible figures|The measure does not show whether earnings are concentrated.
access to sanitation|the coverage of a shared public service|Compare the percentage with functioning safe sanitation|The number of toilets built does not prove all of them function.
drinking-water access|basic living conditions|Compare access to a reliable safe source across neighbourhoods|The distance to the nearest mall does not measure water access.
paid workplace safety|conditions beyond income|Compare exposure to hazards and access to protective measures|The highest wage does not establish the safest conditions.
gender equality in school participation|equal access to education|Compare attendance for different genders within the same age groups|The overall attendance average can conceal a difference between groups.
job security|non-income quality of employment|Compare predictability of hours and contract protection|Equal salaries do not prove jobs are equally secure.
`)){
mc('indicators','A student wants to assess '+goal+' using '+measure+'. Which comparison is most appropriate?',test,['Compare state land area only.','Use the most recent total population as the entire comparison.','Assume cash income alone gives the result.'],warning);
pair('indicators','Design a mini comparison using '+measure+' and explain one error to avoid.',test+'.',warning);
}
for(const [resource,shock,fix,consider] of rows(`
shallow wells|recharge remains below pumping over several summers|Reduce withdrawal and restore areas where rain can soak into the ground|Measure seasonal water levels as well as annual withdrawal.
community woodland|trees are harvested faster than they mature|Set a harvest limit consistent with regeneration and protect young trees|Compare replacement growth with the wood removed.
a groundwater-fed farm belt|water-intensive crops expand while rainfall barely changes|Use water-saving methods and choose suitable crops|Track use, yields and recharge together.
a fishery|catch rises while the breeding population declines|Limit harvesting during rebuilding and protect spawning areas|Use catch effort and breeding counts, not only total catch.
a nonrenewable mineral deposit|extraction steadily shrinks the known reserve|Reduce avoidable use, recycle materials and assess alternatives|Track total consumption and what recycled material can realistically replace.
a diesel-based transport fleet|fuel use grows as more journeys depend on it|Improve shared transport and the efficiency of remaining vehicles|Compare resource use per passenger and total consumption.
a village pond|run-off brings sediment and water-holding capacity falls|Protect vegetation upstream and plan maintenance of storage capacity|Measure storage and water quality, not just the pond’s surface area.
a dryland common pasture|grazing pressure exceeds regrowth|Rotate grazing and let the most stressed areas recover|Compare plant recovery with livestock pressure over a season.
`)){
mc('sustain','In '+resource+', '+shock+'. Which response best applies the idea of sustainability?',fix,['Measure success from this year’s income alone.','Increase use because all natural resources replenish automatically.','Ignore resource quality if there is no immediate shortage.'],consider+'. The response protects the resource base or reduces dependence on a depleting stock.');
pair('sustain','Recommend one way to respond when '+shock+' in the case of '+resource+'. Explain what evidence would show whether it works.',fix+'.',consider);
}
for(const [thing,a,b,non] of rows(`
job with a stable roster|regular hours|ability to plan childcare|income stayed fixed
pay rise with more hazards|higher earnings|greater exposure to injury|no protective measures were added
school opening with longer travel|another education option|more time spent commuting|attendance effects are not given
hospital with fees but no bus|expanded medical capacity|distance and user fees can prevent access|patient income is unchanged
phone-based public service|more convenient access for users with connectivity|people without devices can be left out|not all users have internet
larger public playground|more recreation space|less room for another public use|benefits may differ by users’ needs
village hand-pump repair|shorter water collection trips|service depends on continued maintenance|hours saved are more than a cash figure
equal wage enforcement|improved income for underpaid workers|workers also need dignified treatment and safety|pay alone is not the whole job
widened road with fewer crossings|faster vehicle travel|pedestrians have fewer safe crossings|travel benefits differ by transport mode
local school built beside a market|short travel for nearby households|noise can interfere with teaching|a school building does not guarantee good access or quality
`)){
pair('income-other','In the example “'+thing+'”, explain one likely improvement and one consideration beyond income or headline benefits.',a[0].toUpperCase()+a.slice(1)+' can improve conditions.',b[0].toUpperCase()+b.slice(1)+'.');
mc('national','A report mentions this proposed change: '+thing+'. Which extra detail helps evaluate its development trade-offs?',non[0].toUpperCase()+non.slice(1)+'.',['The shape of the report cover.','An unrelated district’s population without context.','How many pages were printed, regardless of findings.'],'A headline change needs complementary evidence about who can use the service, quality, or costs. '+non[0].toUpperCase()+non.slice(1)+'.');
}
for(const [place,incomeDelta, schoolDelta,proxy,condition] of rows(`
Asha Ward|12|5|school attendance|bus routes were extended
Kiran Ward|8|11|school attendance|travel support went to remote households
Bela Ward|15|2|school attendance|new school places arrived only late in the year
Dev Ward|6|9|school attendance|a public school offered more places
Noor Ward|10|4|school attendance|schools increased classroom capacity
Naya Ward|22|6|school attendance|a village added a shared school van
`)){
const ii=+incomeDelta,ss=+schoolDelta;
mixed('indicators','Can spending explain the change in '+place+'?',place+' is a fictional ward. Annual per-capita income rose '+ii+'%, '+proxy+' rose from 70% to '+(70+ss)+'%, and '+condition+'. The two annual reports do not track the same households individually.',[
objective('indicators','By how many percentage points did attendance rise in '+place+'?',String(ss),[String(ii),String(70+ss),String(ss+2)],'Subtract 70% from '+(70+ss)+'% to get '+ss+' percentage points.','Data interpretation',[]),
written('indicators','Name one non-income development indicator in the '+place+' report and explain what it measures.','School attendance records school participation among the relevant group.',[G('Indicator plus meaning',1,'Uses school attendance and explains that it measures participation in school, distinct from income.')],'The passage includes the attendance percentages.'),
written('national','Explain why the '+place+' report cannot prove higher income caused higher attendance. Name one extra comparison that would help.','There was an attendance-related change besides income. Compare similar households or areas with and without the change while accounting for prior attendance and income.',[G('Alternative explanation',1,'The ward also changed access to schooling: '+condition+'.'),G('One useful comparison',1,'Compare changes for similar groups with and without the change in access or at similar income levels.','Follow the same households over time and record whether schooling access changed.')])
]);
ch.items.at(-1).questions[0].marks=1;
}
chapter('sectors');
const classifications={P:['Primary','The activity gets a good directly from a natural resource.'],S:['Secondary','The activity changes material into a manufactured good or built structure.'],T:['Tertiary','The activity provides a service rather than producing the raw material or making a new good.']};
for(const [act,code,link,reason] of rows(`
harvesting coriander from a field|P|sorting orders through a wholesaler|the wholesaler provides trade services
quarrying stone block at an open quarry|P|cutting the block into manufactured tiles|cutting turns the raw stone into a processed good
catching fish for sale at a coastal jetty|P|providing a refrigerated delivery service|transport supplies a service that reduces spoilage
extracting petroleum from a well|P|refining the petroleum into diesel|refining transforms a raw input into a new product
collecting latex from rubber trees|P|making rubber seals from the latex|manufacturing processes the raw latex
growing marigolds for wholesale|P|renting an insulated truck|vehicle rental and transport provide services
harvesting timber grown for commercial use|P|planing lumber into finished doors|making doors changes the raw material
mining bauxite ore for an industrial buyer|P|arranging a business loan for a mine|mining extracts from nature, whereas a loan is a financial service
rearing dairy cattle and obtaining raw milk|P|turning milk into packaged cheese|cheese is a processed output
growing pulses on a family farm|P|running an online marketplace for pulses|a marketplace connects buyers and sellers
rearing silkworms for cocoons|P|weaving silk yarn into fabric|weaving produces manufactured material
growing bamboo for sale|P|manufacturing bamboo furniture|making furniture transforms bamboo
assembling school desks from boards and hardware|S|delivering desks to a school|delivery is a transport service
making flour from purchased wheat|S|insuring the flour mill|insurance supplies a risk-management service
bottling and pasteurising purchased fruit juice|S|obtaining raw oranges from a farm|growing and harvesting oranges are primary
laying bricks to construct a classroom|S|operating the completed classroom as a tutoring centre|tutoring is an education service
stitching finished uniforms from fabric|S|supplying uniforms through a retail shop|retail distributes the goods
processing raw sugarcane into sugar|S|financing the sale of the sugar|finance is a service
producing ceramic mugs from prepared clay|S|extracting raw clay from a deposit|extracting resources directly is primary
manufacturing glass panes for buildings|S|designing a floor plan for an architect’s client|a design commission delivers a service
processing cotton into yarn|S|growing cotton plants|growing crops derives a resource directly from nature
manufacturing pumps from purchased parts|S|repairing customers’ existing pumps|repair maintains a good as a service
making jam from fruit bought at harvest|S|operating a wholesale sales counter|wholesale is a trade service
building a rainwater tank from materials|S|inspecting and advising on the tank’s upkeep|an inspection and advice are services
operating a passenger ferry|T|constructing a ferry at a shipyard|construction produces a good
rented cold-storage space for a grain cooperative|T|harvesting grain at a farm|harvesting is a primary activity
diagnosing patients at a clinic|T|manufacturing diagnostic test kits|equipment making belongs to secondary activity
collecting, analysing and sharing weather forecasts|T|growing crops using the forecasts|growing remains primary
counselling students on education choices|T|printing and binding a careers handbook|printing and binding create a manufactured product
settling payments at a bank branch|T|constructing the bank building|construction belongs to the secondary sector
repairing an existing bicycle for a customer|T|assembling new bicycles in a factory|assembly is a manufacturing activity
selling rechargeable lamps at a shop|T|manufacturing the lamps|production belongs to the secondary sector
operating a courier route|T|assembling delivery vans|vehicle assembly manufactures goods
running a household water-testing service|T|producing testing reagents in a plant|manufacturing chemicals is secondary
hosting a booking system for local hotels|T|constructing a guest house|construction is secondary
training farm workers to operate equipment|T|extracting iron ore for the equipment manufacturer|mining is primary
managing road toll payments|T|building the road surface|road construction is secondary
maintaining tractors at a local workshop|T|manufacturing replacement tractor components|component production is secondary
`)){
const [good,why]=classifications[code];
mc('activities','Classify this specific activity: '+act+'. Which sector is it?',good,[...Object.values(classifications).map(s=>s[0]).filter(x=>x!==good),'It cannot be classified by its output.'],why);
pair('linkages','Compare the activities “'+act+'” and “'+link+'”. Classify the first, then explain how the second belongs to a different activity sector.',good+' sector: '+why,reason[0].toUpperCase()+reason.slice(1)+'.');
}
for(const [raw,inter,final,a,b,c] of rows(`
wheat|flour|loaves|30|65|100
milk|curd base|packed yoghurt|24|40|82
raw cotton|yarn|school towels|60|100|150
oilseeds|edible oil in bulk|bottled retail oil|45|75|120
raw logs|planks|finished doors|500|730|1150
clay|ceramic blanks|glazed mugs|20|45|90
potatoes|sliced and blanched potatoes|packaged crisps|18|34|58
sugarcane|raw cane sugar|wrapped sweets|40|73|125
iron ore|processed steel|manufactured farm tools|300|510|880
raw jute|jute yarn|reusable sacks|55|95|160
tea leaves|dried bulk tea|packaged retail tea|26|44|78
raw turmeric|milled powder|sealed spice packets|32|57|91
cotton lint|cotton weave|finished aprons|60|95|142
sand|glass sheets|fitted mirrors|20|90|155
raw pulp|paper rolls|bound notebooks|62|100|158
fresh tomatoes|tomato paste|sealed sauce jars|23|40|77
stone blocks|tile blanks|polished tiles|150|240|355
raw wool|felt sheets|finished hats|45|80|130
rubber latex|rubber sheet|footwear|75|115|188
raw silk|spun yarn|finished scarves|95|170|245
`)){
const v=[+a,+b,+c];
const set='Model chain (no other inputs): '+raw+' sell for '+ru(v[0])+', '+inter+' for '+ru(v[1])+', and '+final+' for '+ru(v[2])+' to the final buyer.';
const i=n%3;
if(i===0)rec('gdp',set+' What is this chain’s final contribution before any tax adjustments?',ru(v[2]),ru(v[0]+v[1]+v[2]),ru(v[1]),ru(v[2]-v[1]),'The final sale already includes the value at earlier stages.','Data interpretation');
else if(i===1)rec('gdp',set+' What value is added by the second stage alone?',ru(v[1]-v[0]),ru(v[1]),ru(v[2]),ru(v[2]+v[0]),'Second-stage value added equals its output price less its intermediate purchase.','Data interpretation');
else rec('gdp',set+' How much would counting all three sale prices overstate the chain’s final contribution?',ru(v[0]+v[1]),ru(v[2]),ru(v[2]-v[1]),ru(v[0]+v[1]+v[2]),'The overcount is exactly the sum of the first two sales, which are intermediate.','Data interpretation');
pair('gdp',set+' Work out the value added at the last two stages separately.', 'Second-stage contribution: '+ru(v[1])+' minus '+ru(v[0])+' = '+ru(v[1]-v[0])+'.', 'Final-stage contribution: '+ru(v[2])+' minus '+ru(v[1])+' = '+ru(v[2]-v[1])+'.');
}
for(const [entity,kind,nature,detail,measure] of rows(`
municipal health clinic|Public|Tertiary|the municipal council owns it and funds its services|compare patient access in areas near and far from the clinic
cooperative-style tutoring business privately owned by its founders|Private|Tertiary|the founders control the business, not a government|compare whether session fees cover the costs of extra classes
government-run bus depot|Public|Tertiary|the state transport agency controls the buses and routes|compare service at peak and off-peak hours
private fruit factory|Private|Secondary|an independent firm owns the factory and hires staff|compare product output and jobs before and after adding equipment
publicly owned training centre|Public|Tertiary|a state agency owns the centre that teaches job skills|check whether trainees find work using the skills
family-owned grain farm|Private|Primary|a household owns and farms the plot|compare output across seasons before judging productivity
state-owned irrigation pumping service|Public|Tertiary|a government agency provides pumping and water delivery|compare service continuity across farms
private road construction company|Private|Secondary|shareholders own the construction firm that builds roads|compare estimated and completed kilometres
government-run test lab|Public|Tertiary|a government agency owns the laboratory and offers testing|compare turnaround and safety outcomes
private seedling nursery|Private|Primary|a family grows seedlings in a privately owned nursery|check whether saleable seedlings rise per plot
private furniture assembly plant|Private|Secondary|an independent company assembles finished tables|compare material inputs and usable table output
company-owned courier service|Private|Tertiary|a privately owned firm delivers goods for customers|measure time to delivery and coverage
publicly owned mineral mine|Public|Primary|a government-owned enterprise extracts ore from nature|compare extraction output with worker safety conditions
government-owned textile mill|Public|Secondary|a public enterprise converts yarn into fabric|compare machines, worker time and useful production
district library|Public|Tertiary|a district authority owns and operates it|compare attendance and access for young readers
privately owned flour mill|Private|Secondary|the proprietor turns grain into flour for sale|assess output and job conditions separately
own-account potter making dishes|Private|Secondary|the potter owns the operation and transforms clay|check whether additional equipment reduces breakage
village public school|Public|Tertiary|public authorities run education services|compare attendance and student learning before drawing conclusions
privately owned orchard|Private|Primary|an individual owns the orchard and grows apples|compare harvest volume and selling opportunities
state forest nursery growing saplings|Public|Primary|a public agency grows trees for replanting|record germination, survival and number of saplings
`)){
const bad=kind==='Public'?'Private':'Public';
const other=['Primary','Secondary','Tertiary'].filter(x=>x!==nature);
mc('ownership','Classify a '+entity+' by both ownership and activity. Assume '+detail+'.',kind+'; '+nature,[bad+'; '+nature,kind+'; '+other[0],bad+'; '+other[1]],'Ownership identifies who controls the means of production. The nature of the actual work classifies the activity. Here it is '+kind.toLowerCase()+' and '+nature.toLowerCase()+'.','Matching');
pair(kind==='Public'?'public-role':'ownership','For the '+entity+', explain which evidence determines ownership and give one reasonable outcome-measure for its operations.',detail[0].toUpperCase()+detail.slice(1)+'; this makes it '+kind.toLowerCase()+'.',measure[0].toUpperCase()+measure.slice(1)+'.');
}
for(const [loc,work,e,needed,action] of rows(`
a cotton village|sorting bales during slack hours|11|7|set up a repair service for local farm equipment
a fruit-growing settlement|harvesting a small plot of guavas|12|8|provide storage and training for local drying and processing
a dry farming block|working the same rainfed field|8|5|build irrigation facilities to support productive work in another season
an orchard cooperative|grading a fixed harvest|14|10|improve market access so a larger share can be sold
a grain settlement|cleaning a fixed bag inventory|9|6|train workers to maintain local farm pumps
a small hill farm|maintaining a fixed number of terraced plots|7|4|enable training for work in a nearby plant nursery
a tea district|loading the village’s fixed stock|13|8|support local packaging for nearby shops
a market village|carrying the same daily vegetable shipments|10|7|add affordable cold storage that employs operators and reduces spoilage
a fishing village|sorting the same catch at one dock|16|10|prepare safe storage to help sell more of the existing catch
an irrigation cluster|maintaining the same stretch of channel|15|11|fund public works to improve additional irrigation channels
a dairy cluster|checking the same milk collection volume|17|12|support processing to add a higher-value product
a flour-producing settlement|recording the same deliveries manually|18|12|create skills training for alternative local occupations
`)){
const x=+e,y=+needed,d=x-y;if(d<3)throw Error(loc);
rec('employment','At '+loc+', '+x+' people are '+work+'; '+y+' people could complete the same work and output. How many could move to new jobs without lowering this output?',String(d),String(d+1),String(y+2),String(x+3),'Subtract the number needed from the number currently working.','Data interpretation');
pair('expand','What problem is indicated at '+loc+' if '+e+' people do work that '+needed+' can complete with no lower output? Suggest one relevant local response.','This is disguised unemployment: '+d+' workers can leave without lowering output.',action[0].toUpperCase()+action.slice(1)+'.');
}
for(const [job,con,better] of rows(`
a temporary municipal cleaner|hired through an informal daily arrangement, with no written terms|offer written hours, predictable pay and safety equipment
a roadside vegetable seller|self-employed with no paid leave or income security|improve access to social protection and fair credit
a privately employed engineer|given a written contract, regular pay and defined leave|enforce the agreed contract and work standards
a workshop helper|paid irregularly without a formal agreement|create enforceable wage records and safer conditions
a farm labourer|hired only when needed without guaranteed days|offer a clearer wage agreement or alternative local work
a lab worker at a formally registered private provider|given declared hours and documented leave|protect agreed conditions and record actual hours
a bicycle mechanic in a tiny informal shop|without documented holidays or a written agreement|provide written terms and a workable safety standard
a formally employed bus driver|given a duty schedule, appointment letter and paid leave|monitor safe duty hours and ensure benefits are delivered
a domestic worker|negotiating separate verbal terms with several households|make basic written terms and access to protection easier
a parcel sorter at a registered provider|working under fixed contractual shifts and paid formal leave|apply and monitor the promised employment protections
`)){
const organised=/written contract|registered provider|registered private|appointment letter/.test(con);
mc('organisation','Consider '+job+' who is '+con+'. What is the best basis for judging employment protection?','The stated working arrangement and actual benefits, not the occupation alone.',['The number of kilometres to work alone.','Whether the job sounds technical.','The age of tools used at work.'],(organised?'The example includes formal protections. ':'The example points to limited formal protections. ')+'The working terms are the relevant evidence.');
pair('organisation','Name one relevant evidence detail for '+job+', '+con+', then suggest a practical protection.',con[0].toUpperCase()+con.slice(1)+'.',better[0].toUpperCase()+better.slice(1)+'.');
}
chapter('money');
for(const [borrower,purpose,principal,rate,reason] of rows(`
Nisha|farm seed before sowing|8000|5|the harvest is sold after repayment is originally due
Rahul|a soldering iron and testing tools|6000|8|repair orders may not arrive consistently
Dev|a second-hand sewing machine|12000|6|demand for school uniforms is seasonal
Sana|milk chilling equipment|15000|7|an electricity outage can spoil stored stock
Ritu|ingredient stock for a food stall|9000|8|sales fluctuate when the market closes early
Zoya|a pump repair|7500|12|repair delays can cause crop losses
Mehul|bags to pack small orders|5000|14|buyers may not pay at once
Iqbal|a fishing net|13500|8|a weather warning can reduce working days
Gita|a bicycle to make deliveries|8500|10|a bicycle breakdown could interrupt income
Karan|tools for door installation|10000|9|customers may postpone house repairs
Lata|seedlings for a nursery|4500|8|some seedlings may not survive
Anam|supplies to make pottery|16000|5|not all saleable pots may sell quickly
Jay|a cargo cycle|18000|6|demand varies on festival and working days
Uma|irrigation pipes|20000|7|output still depends on rain and timely sales
Om|vegetable trays for a market stall|6000|10|some produce may not sell before it spoils
Disha|an egg incubator|14000|9|hatching rates and electricity reliability affect returns
Reva|a grain-grading screen|11000|8|processing fees are paid after delivery
Amir|a welding kit|17000|7|tool maintenance may reduce earnings
Aruna|cloth for pre-ordered bags|6500|8|a buyer could cancel an order
Asif|a replacement paddle for a rental boat|5500|6|high winds may suspend boat rentals
Adil|cartons and seals|7200|10|a wholesaler might pay late
Manju|a flour mill attachment|9600|5|a motor fault might reduce production
Tara|cleaning equipment|7800|9|client renewals may not arrive as forecast
Pooja|flower seeds and crates|6200|11|sales are concentrated around a few dates
Ramesh|a rain cover for a fruit cart|4800|12|unexpected storms may reduce visits to the market
Ishaan|spare parts for a repair shop|6800|8|some parts may remain unsold
Salma|a beekeeping box|8200|7|weather may reduce flower availability
Mina|paint and equipment for signboards|10200|5|customers may not pay the full amount on delivery
Kavita|a food warmer|13000|8|shorter opening hours can reduce the return
Nadeem|a replacement motor for an irrigation pump|12500|6|a failed crop might reduce ability to repay
`)){
const p=+principal,r=+rate,f=p*r/100, i=n%3, header=borrower+' borrows '+ru(p)+' for '+purpose+'. The loan charges '+r+'% simple interest for the full term, with no extra fees.';
if(i===0)rec('terms',header+' How much interest is payable at the end?',ru(f),ru(p),ru(p+f),ru(f*2),'Multiply the principal by '+r+'/100. This finds interest alone.','Data interpretation');
else if(i===1)rec('terms',header+' What total must be paid by the end of this loan?',ru(p+f),ru(f),ru(p),ru(p+2*f),'Add principal '+ru(p)+' to interest '+ru(f)+'.','Data interpretation');
else {const gross=p+f+p/5;rec('productive',header+' If the project returns '+ru(gross)+' in usable cash after other costs, how much of that cash remains after repayment?',ru(gross-p-f),ru(gross-p),ru(p+f),ru(gross-f),'This question asks for cash remaining after both principal and interest are paid.','Data interpretation');}
pair('debt','For '+borrower+'’s loan to buy '+purpose+', explain how it could help, then consider one risk to timely repayment.','The credit pays for '+purpose+' before earnings arrive; if returns exceed costs, the activity can improve the borrower’s income.','A risk is that '+reason+'.');
}
for(const [seller,good,want,other,later] of rows(`
a carpenter|a stool|rice|a farmer|repairs
a tailor|alterations|vegetables|a grocer|cartons
a potter|water jars|cloth|a cloth seller|transport
a fish seller|fresh fish|flour|a miller|a replacement tool
a fruit farmer|guavas|bags|a bag seller|a bicycle repair
a cobbler|shoe repairs|vegetable oil|an oil seller|a new shelf
a tutor|maths lessons|fruit|a produce vendor|a cooler
a baker|fresh buns|soap|a perfumer|cooking vessels
a basket weaver|woven baskets|milk|a dairy farmer|animal feed
a tool maker|a spade|rice|a paddy grower|a sack
a mechanic|bike maintenance|beans|a pulse grower|a scale
a sign painter|new signboards|fresh eggs|a poultry keeper|storage crates
a musician|music lessons|paper|a stationer|printer maintenance
a cook|prepared meals|sandals|a footwear seller|a cart repair
a farmer|a crate of oranges|engine oil|a machine-parts seller|shade for a kiosk
a weaver|a length of fabric|seeds|a seed seller|packing labels
a bus driver|a ride across town|tea|a stallholder|fresh milk
a printer|leaflets|fishing line|a sporting-goods seller|shelving
`)){
const sentence='Suppose '+seller+' offers '+good+', needs '+want+', and meets '+other+' who sells '+want+' but wants '+later+'.';
mc('barter',sentence+' Why might barter fail here?','The two people do not each want what the other offers.',['They both have exactly the same wants.','Every seller is legally required to accept goods in barter.','The sellers already agreed a bank interest rate.'],'The seller of '+want+' wants '+later+', not '+good+'; the double coincidence of wants is missing.');
pair('barter','Make two separate exchanges with money to solve this problem. '+sentence,'First sell '+good+' for money to a willing buyer.','Then use that money to buy '+want+' from '+other+', who can spend it on '+later+'.');
}
for(const [loan,provider,category,paper,better] of rows(`
stock for a kiosk|a commercial bank|Formal|requires a business record and security|compare the full cost and paperwork before agreeing
tools for a mechanic|the local moneylender|Informal|sets a fast deadline with no written breakdown|ask for total repayment and compare it with institutional credit
a computer for schoolwork|a registered cooperative society|Formal|asks for an application and repayment schedule|check whether instalments fit household income
fertiliser before planting|a produce trader|Informal|requires the harvest to be sold back to the trader|include the value of any below-market sale condition
inventory for a cloth counter|a regional bank branch|Formal|asks for evidence of turnover|ask which records can establish plausible sales
bus fare needed for a medical visit|a relative|Informal|expects return after wages are paid|be clear about when and how the sum will be returned
a harvester repair|the equipment trader|Informal|adds a fee to a sale credit agreement|separate the fee from the equipment price
paint supplies for a worker|an employer|Informal|will deduct agreed instalments from wages|review the effects on take-home pay
an irrigation pipe|a bank|Formal|requires documentation of an asset offered as security|consider whether the risk to that asset is acceptable
new fishing equipment|a cooperative bank|Formal|offers a schedule timed to sales|compare the dates with periods when fishing may stop
market travel for a vendor|a neighbourhood moneylender|Informal|charges a collection fee as well as interest|compare total payment including the collection fee
flour for a home bakery|a shop owner|Informal|sells now in exchange for payment after the fair|check the total due rather than the advertised instalment
sewing supplies|a credit cooperative society|Formal|requires forms and a membership record|ask what alternatives are available if those records are hard to supply
spare bicycle parts|an established commercial bank|Formal|requires a co-applicant and a fixed schedule|check ability to pay during slow periods
storage tubs for a small producer|a friend|Informal|offers an interest-free loan until harvest|agree on a plan if crop revenue is late
early produce purchases|a fruit wholesaler|Informal|requires exclusive sales of the finished produce|estimate the value of the lost sales options
a grain grinding attachment|an institutional bank lender|Formal|quotes a rate and requests collateral|consider both the interest and the risk to the pledged asset
stock for a street-food vendor|a family member|Informal|will wait until regular work resumes|budget for repayment when earnings recover
a pottery kiln repair|a cooperative society|Formal|asks for detailed member records and group approval|check eligibility and write down the timing
stationery inventory|a shopkeeper|Informal|adds to the price when collected later|compare the deferred total with the normal cash price
`)){
const wrong=category==='Formal'?'Informal':'Formal';
rec('formal','A borrower needs '+loan+' and goes to '+provider+'. Following NCERT’s lender classification, which source is it?',category+' credit',wrong+' credit','A demand deposit','Barter',provider[0].toUpperCase()+provider.slice(1)+' is a '+category.toLowerCase()+' loan source.', 'MCQ');
pair('access','A loan for '+loan+' from '+provider+' '+paper+'. Identify the named term or condition, then explain what the borrower should check.',paper[0].toUpperCase()+paper.slice(1)+'.',better[0].toUpperCase()+better.slice(1)+'.');
}
for(const [member,purpose,resource,obstacle,plan] of rows(`
Leela|buying a roll of cloth|steady meeting and savings records|no individually pledged land|review the group’s fund and agree a manageable repayment date
Noor|replacing a stove for her food stall|a group fund from regular small contributions|new customers may take time to arrive|choose instalments that match realistic stall earnings
Ekta|buying animal feed before milk is sold|written records of several internal loans|cash is tight before the next collection cycle|match the instalment date with payment from buyers
Mina|repairing her handcart|past group repayments|the cost exceeds her cash savings|discuss the minimum needed and possible repair quotes
Farah|adding a foot pedal to her sewing machine|a growing collective savings pool|she lacks acceptable individual collateral|compare an internal loan with a small bank loan to the group
Kajal|paying a supplier for seed|the group’s shared decision process|individual crop sales are uncertain|base the loan on funds and repayments the group can afford
Sari|buying supplies for baskets|minutes kept by group members|a missed delivery might delay buyer payment|allow for timing risk and record the agreed loan terms
Veena|buying crates for a vegetable stand|a reliable bank repayment history|daily revenue can move up and down|use a realistic earnings estimate before approving credit
Jiya|replacing her bicycle wheel|a pool of regular community savings|the repair is needed before she can resume trips|consider whether the request can be met from the available group fund
Arya|buying trays for a nursery|records that show who repaid and when|selling seedlings brings seasonal revenue|pick a repayment period tied to the selling season
Shakti|buying service tools|strong participation in group meetings|there is no individual paperwork for a bank loan|see which group records can legitimately support an application
Nazia|signing a bulk ingredients order|everyone’s written agreement on a savings contribution|spoilage could reduce revenue|limit borrowing to stock she can use or sell in time
Kusum|acquiring spare parts|a reliable group account and monthly saving|the loan amount might exceed the shared fund|check the balance and consider a documented group application
Tanu|buying a lamp for evening weaving|written records of contributions|local sales may be slow in the first month|allow a realistic timeline and communicate the risk to the group
`)){
mc('shg',member+' plans on '+purpose+'. The group has '+resource+'; her current obstacle is '+obstacle+'. What is the sensible approach?',plan[0].toUpperCase()+plan.slice(1)+'.',['Assume pooled savings eliminate all repayment obligations.','Hide the purpose of the loan from other members.','Replace group records with an assurance that earnings always rise.'],'Shared records and discussion can help people access credit, but the member and group still need to consider costs and repayment.');
pair('shg','A savings group is considering helping '+member+' with '+purpose+'. Identify its relevant strength and a safeguard against the key obstacle.',resource[0].toUpperCase()+resource.slice(1)+' can support an informed group decision.',plan[0].toUpperCase()+plan.slice(1)+'.');
}
for(const [name,transaction,answer,why] of rows(`
Prisha|issues a signed instruction to her bank to pay her supplier from her account|Cheque|A cheque instructs the bank to pay from the holder’s account.
Kabir|asks the branch for his withdrawable bank funds on the same day|Demand deposit|A demand deposit may be withdrawn on request.
Roshan|does a repair in direct exchange for a basket of mangoes|Barter|Goods or services change hands without a monetary payment.
Alka|promises her scooter as security in case a loan cannot be repaid|Collateral|A pledged asset is security for the lender.
Soham|pays for a book using an authorised note|Currency|Notes and coins are currency used for payment.
Rashi|offers her land documents as security for a loan|Collateral|The land, not the document itself, is the asset pledged.
Nirav|requests that his bank pay the listed person a set amount by written instruction|Cheque|The instruction is to make the payment from the account.
Ira|keeps money at the bank that is available on demand|Demand deposit|Availability on request distinguishes this deposit.
Shweta|swaps a crate of guavas for tailors’ services|Barter|Neither side uses money; each wants what the other supplies.
Rohan|hands over coins for a bus fare|Currency|Coins are currency; they are used here to settle a payment.
`)){
mc('deposits',name+' '+transaction+'. Identify the main form of money, arrangement or instrument involved.',answer,['Cheque','Demand deposit','Barter','Collateral','Currency'].filter(x=>x!==answer).slice(n%2, n%2+3),why,'Matching');
}
for(const [unit,p,r,s,project,condition] of rows(`
tailoring cooperative|8000|600|9200|pre-purchased thread|one customer could cancel
small mill|12000|1200|13500|a replacement sieve|the old motor is also unreliable
vegetable stall|5400|300|5500|produce bought wholesale|produce might not all sell
transport business|16000|1500|19200|a cargo trolley|work could be seasonal
lighting repair shop|9600|400|9600|a basic tools kit|repayment comes before some customers pay
village paper outlet|6000|250|6700|stationery stock|unsold supplies take time to move
bamboo workshop|7400|220|7650|raw bamboo|a shipment might arrive after market day
school uniform supplier|14500|700|15600|fabric for agreed orders|buyers can ask for more time to pay
`)){
const due=+p + +r,bal=+s-due;
const prompt='A '+unit+' borrows '+ru(+p)+' for '+project+'. Interest is '+ru(+r)+'. Cash available for repayment is '+ru(+s)+' after other costs; '+condition+'.';
mixed('productive','Credit decisions at a '+unit,prompt,[
{...objective('terms','In the '+unit+' case, what total must be repaid?',ru(due),[ru(+p),ru(+r),ru(due+500)],'Principal and interest are both due.','Data interpretation'),marks:1},
written('debt','In the '+unit+' case, calculate how much cash is left or still needed after repayment.',bal<0?'A shortfall of '+ru(-bal)+'.':'A surplus of '+ru(bal)+'.',[G('Correct result and sign',1,bal<0?'The borrower has '+ru(-bal)+' less than the amount due.':'The borrower has '+ru(bal)+' remaining after repayment.')],'Subtract the total repayment from the cash the passage says is available.'),
written('productive','For the '+unit+', explain one reason this loan could assist the business and one reason its outcome is not assured.','The loan funds '+project+' before earnings arrive. However, '+condition+'.',[G('Productive potential',1,'The loan makes '+project+' available for work or sales before the borrower receives revenue.'),G('Case risk',1,'Cash flow may be worse than expected because '+condition+'.')],'Use the loan’s purpose and the uncertainty explicitly stated in the case.')
]);
}
for(const [provider,feature,why] of rows(`
town branch|the bank accepts deposits and processes payment instructions|Funds in demand accounts may be used directly to settle payments.
cooperative-lending workshop|borrowers receive loans from funds deposited by savers|The bank connects savers with borrowers through financial intermediation.
retail lending meeting|the loan rate is larger than the savings rate|The difference is part of bank income but is not the same as net profit.
cash machine replenishment example|the branch keeps funds accessible for expected withdrawals|Banks do not lend all deposited funds, because customers also want access to their deposits.
unexpected busy banking day|many customers need cash during the same period|Keeping a share of funds available helps the bank honour requests.
bank examination exercise|rules and supervision require information from banks|Formal bank lending and deposits are subject to institutional oversight.
paying-a-supplier review|a shop sends an instruction to its bank to pay another account|Using a demand deposit can settle payment without carrying notes.
savings and lending model|households save small amounts that can fund a business loan|Deposits and loans support different users’ needs through one institution.
non-banking trader comparison|the borrower must sell goods to the trader as a condition of credit|Formal bank terms and informal trade-linked credit differ; compare all terms.
working capital exercise|a loan lets a seller pay upstream suppliers before customer payments arrive|Credit can finance productive work or trade; repayment depends on later cash flow.
`)){
mc('banking','At a '+provider+', '+feature+'. Which explanation fits the concept most directly?',why,['Deposit balances are usable only as collateral.','A bank’s lending is an example of direct barter.','A bank makes every loan free if it also takes deposits.'],why);
}

chapter('global');
for(const [product,part,source,dest,which,warning] of rows(`
bicycles|gears|a supplier in Vietnam|retailers in Kenya|A producer imports some components and sells its assembled goods abroad|The example does not establish who owns the supplier.
woven bags|fasteners|a factory in Japan|retailers in France|Both the purchase of inputs and the selling of finished goods link countries|The example does not tell us the balance of benefits for workers.
climbing shoes|rubber soles|a workshop in Indonesia|customers in Brazil|Different places participate in the same chain from inputs to sales|Not all firms that trade internationally own overseas production.
kitchen jars|metal lids|a factory in South Korea|a buyer in Nepal|The business connects industries and markets through trade|Foreign sales can exist even when assembly stays in India.
toy puzzles|cardboard sheets|a paper supplier in Malaysia|shops in Sri Lanka|Inputs and finished products pass across borders|The flow of goods does not show an equivalent flow of workers.
tea tins|food-safe lining|a manufacturer in Thailand|shops in the UAE|Procurement and distribution create cross-border links|A shipment from one firm is not evidence of a long-term effect on national income.
table lamps|switch assemblies|a supplier in Taiwan|retailers in Germany|Suppliers and buyers are connected in different economies|The goods move, but workers need not cross borders.
portable tools|motors|a supplier in the Philippines|a retailer in Oman|Networks of buyers, sellers and factories operate across countries|A brand label alone is not evidence of multinational ownership.
rain jackets|zip pulls|a plant in Bangladesh|shops in Tanzania|National markets are linked through both production inputs and finished jackets|No conclusion about worker wages follows from the trade alone.
woven curtains|dyes|a firm in Turkey|customers in Portugal|Imports supply a production input and exports reach buyers elsewhere|Local consumption also exists; global markets do not replace every local one.
portable fans|controllers|a supplier in Singapore|a wholesaler in Egypt|The same finished product connects producers and buyers in several places|Cross-border trade does not show frictionless movement of all capital or people.
canvas shoes|eyelets|a producer in Morocco|shops in Australia|Products move across countries at different stages|A contract with that producer is different from owning its operations.
`)){
const ex='An Indian maker of '+product+' buys '+part+' from '+source+' and sells finished goods to '+dest+'.';
mc('definition',ex+' Which connection best illustrates globalisation?',which+'.',['Every worker in the example moves abroad.','Inputs are never traded between countries.','Only locally owned firms can take part in cross-border trade.'],which+'. '+warning);
pair('definition',ex+' Identify two distinct links with other economies.','Inputs: '+part+' are purchased across a national border from '+source+'.','Market: finished '+product+' are exported to '+dest+'.');
}
for(const [item,change,outcome,compare] of rows(`
perishable orchids|refrigerated air cargo becomes reliable|it makes distant sales more feasible by reducing spoilage during transit|measure arrival condition and freight cost together
precision instruments|containers can be transferred between ships and trains. The instruments remain in the same crate|it simplifies transfers and reduces handling risk|check damaged units and time spent at terminals
bamboo dishes|a faster freight route opens between the manufacturer and overseas wholesalers|it shortens the delivery window and can make reliable supply easier|compare time and cost for the same order size
fresh berries|a usable cold chain reaches the neighbouring country|it may let retailers import a product with a short shelf life|compare spoilage before sale with and without cooling
bicycle spokes|more reliable rail links connect a container port with an inland assembly town|it makes imported inputs easier to supply on schedule|check delivery reliability and inland costs
metal pans|cheaper sea freight makes one small order worth shipping|it lowers the logistics cost of reaching a market across borders|compare total delivered costs rather than the factory price alone
woven mats|containers can move directly from port to truck|it reduces repeated unloading and extra handling|compare damage and handling costs
dairy starters|temperature controls improve during shipment|it enables a cross-border market for a product sensitive to heat|check product condition on arrival and insurance or cooling costs
hand-painted mugs|an improved transfer service reduces breakage in crates|it reduces losses and can make shipping to new buyers profitable|compare breakage rates and delivered prices
school bags|supply ports gain frequent sailings|it can shorten the time buyers wait and let wholesalers place orders more predictably|compare variation in lead times and whether final delivery remains affordable
ceramic tiles|a larger container network cuts transport cost per box|it expands the possible set of foreign buyers and suppliers|compare full landed cost across markets
outdoor lamps|warehouses can dispatch regular consolidations to a neighbouring country|it can lower cost by sharing freight space and speed up reorder cycles|compare the time and cost for individual versus combined shipments
`)){
const norm=s=>s[0].toUpperCase()+s.slice(1)+'.';
mc('transport','When shipping '+item+', '+change+'. Which is the most direct way this can enable globalisation?',norm(outcome),['It abolishes all legal barriers to trade.','It stops international producers competing.','It proves that everyone can migrate freely.'],norm(outcome));
pair('transport','For the international '+item+' example, '+change+'. Explain why the change can support trade and name one measure to test that claim.',norm(outcome),norm(compare));
}
for(const [firm,service,mechanism,gain,caveat] of rows(`
a design collective|revising a foreign buyer’s packaging prototypes|shared design files and online meetings|the team can send design work overseas without moving a physical prototype|local printing might still be needed
a remote support desk|troubleshooting equipment for a client in another country|a secure internet session and shared images|some troubleshooting can happen remotely|some faults still require a technician on site
a language services firm|translating manuals for buyers abroad|document transfer and collaborative editing|the translated service can be exported digitally|specialised translation still requires expert review
an engineering firm|reviewing a foreign manufacturer’s product measurements|data sharing across locations|engineers can exchange readings and advice faster|they still need reliable measurements
an online tutoring company|teaching students based across borders|scheduled video classes|it can offer teaching as an exported service|time zones and internet access still affect availability
a software studio|maintaining a dashboard used by a business abroad|secure remote collaboration tools|software work and updates can be supplied cross-border|the buyer may still need local hardware
a music studio|editing an overseas client’s recording|transferring digital audio files|editors and clients can coordinate without shipping a physical recording|rights and quality requirements remain
a stockroom operator|confirming order quantities with buyers in other countries|shared databases and fast messaging|foreign resellers can plan stock from recent information|the goods still need physical transport
a market analyst|sharing prepared reports for an overseas firm|digital delivery and remote briefings|analysts can supply their work to a foreign firm across a network|the usual data-use rules still apply
a graphic designer|delivering retailer advertisements in another country|file transfer and versioned documents|separate firms can collaborate and sell design services across borders|licensed content and privacy still matter
a seed merchant|coordinating crop import orders from suppliers in different countries|real-time order tracking|suppliers can adjust quantities when the buyer updates demand|physical handling and inspection are still required
a book publisher|arranging proofreading from another country|shared editable manuscripts|text-based services can be delivered through the network|human approval remains important
`)){
const norm=s=>s[0].toUpperCase()+s.slice(1)+'.';
mc('ict','Consider '+firm+' '+service+' through '+mechanism+'. What does the example demonstrate?',norm(gain),['Every international business must own a ship.','The government has necessarily removed every restriction.','Faster communications make all physical steps unnecessary.'],norm(gain)+' However, '+caveat+'.');
pair('ict','Explain why '+mechanism+' helps '+firm+' when '+service+', and state one limit that does not disappear.',norm(gain),norm(caveat));
}
for(const [item,a,b,c,hint] of rows(`
shoe uppers|240|12|6|cheaper inputs can make overseas sourcing more attractive
switches|150|16|8|buyers may compare competing foreign and domestic input costs
paint brushes|250|20|12|an easier route into the market can affect local competition
lamps|400|15|5|buyers may compare variety and the new price rather than price alone
cotton thread|300|10|4|shifts in import costs can alter global sourcing decisions
screw sets|180|20|10|the direct price change does not say who ultimately pays or receives the savings
machine belts|500|12|8|changing the barrier does not remove freight or testing costs
floor tiles|350|20|10|new imported goods could compete more closely with local tiles
grain silos|2000|18|11|demand for foreign equipment could rise but is not guaranteed
toy wheels|100|25|10|lower duties may make parts easier to source from abroad
kitchen scales|800|25|15|post-change landed costs still depend on other charges
radio parts|600|10|5|investment and distribution decisions may change with access
`)){
const base=+a,first=+b,last=+c,d=base*(first-last)/100;
rec('policy','An illustrative trade model applies a tariff on '+item+' worth '+ru(base)+'. It goes from '+first+'% to '+last+'%. Ignoring all other costs, how much smaller is that tariff per unit?',ru(d),ru(d+base/20),ru(d+base/10),ru(base+d),'The tariff change is '+(first-last)+' percentage points of the unit value.','Data interpretation');
pair('policy','A tariff on '+item+' is cut from '+first+'% to '+last+'%. Classify the change and explain one way it could enable integration.','This is trade liberalisation: it lowers an import barrier.',hint[0].toUpperCase()+hint.slice(1)+'.');
}
for(const [t,topic,observe,learn,method] of rows(`
production|mapping a notebook supply chain|Paper, binding and finished notebooks come from separate firms in different countries|Map who supplies which input; distinguish contracts from ownership|Draw a route and label which firm owns or performs each step.
production|another factory versus contract supply|One brand buys fabric from an overseas company but does not own that company|A foreign supply contract is not proof of control over production in another country|Use credible ownership and supplier records to confirm the difference.
production|moving a design abroad|A company hires a local firm to adapt designs in a second country|Foreign production can be coordinated through business partnerships|Compare whether the agreement concerns design, manufacture, rights or sale.
production|location of a battery plant|A firm compares access to materials, skilled staff, transport and buyers|Firms may select production locations using a mix of costs and available resources|Make a table for candidate sites and identify trade-offs instead of naming a universal best.
toys|measuring school-shop toy prices|After imports expand, shops carry more imported toy designs|Consumers might see increased variety even if no data yet show a lower price|Track selected prices and catalogue counts separately.
toys|local artisan competition|A handmade toy maker loses some sales after low-price imports become available|Consumer choice may increase while small local producers face competition|Ask sellers how sales and prices changed, and compare similar items.
toys|a safety comparison of local and imported puzzles|Both groups of products contain safe and unsafe examples|Country of origin alone cannot establish safety or quality|Compare models using the same disclosed checks, not origin stereotypes.
toys|design changes by a toy maker|A local firm competes by making toys for a specific community instead of cutting all prices|Domestic firms may adapt in response to greater competition|Compare the maker’s strategy and outcome with another plausible response.
wto|explaining a trade dispute|Two members disagree over whether an import restriction fits negotiated trade rules|The WTO gives members a forum for trade rules and dispute settlement|Distinguish a member’s claim, the applicable trade rule and the outcome.
wto|a group representing exporting producers|The producers argue that subsidies abroad affect fair competition|Arguments about fair trade can turn on unequal support given to producers|Identify whose support is at issue and compare how the two groups compete.
wto|comparing obligations under agreements|A country participates in multilateral trade discussions but still runs a national food safety system|Negotiating trade rules does not eliminate all national regulation|Separate legitimate safety objectives from claims of disguised protection and cite the relevant policy.
wto|a trade data worksheet|A chart gives imports but does not identify which trade policy changed|A trade pattern does not by itself establish whether an agreement caused it|Look for dated trade decisions, comparison markets and alternative explanations.
impact|different jobs after an export firm expands|Some workers get new jobs while an older supplier receives fewer orders|Benefits and losses from integration can be uneven across firms and workers|Compare job quality and order volumes, with the period clearly stated.
impact|buying affordable goods locally|New imported lines broaden choice while two local suppliers cut production|Consumers may benefit even while some domestic firms lose sales|Compare variety, prices, wages and working hours separately.
impact|outsourcing without stable hours|A new export workshop hires workers, but shifts change with demand|Job creation alone does not measure the security or quality of work|Compare contract duration, wage regularly paid, hours and protections.
impact|overseas markets for bamboo products|A local workshop sells to foreign buyers for the first time through a distributor|Global links can create opportunities for some small producers|Check order frequency, full transport costs and the share of revenue kept by producers.
fair|labour protection in supply chains|Firms can place orders across countries but workers need clear terms and protection|Enforcing labour safeguards can improve how gains and risks are shared|Compare whether protection is written down and whether workers receive it.
fair|support for small exporters|Small makers can produce good items but cannot afford common distribution costs|Training, shared facilities or fair credit can make access to new markets more inclusive|Check which firms use the supports and whether useful orders follow.
fair|consumer gains and producer losses|Imports are cheaper; a small group loses income|A fairer approach can preserve buyer benefits while helping affected producers adapt|Compare targeted support and blanket restriction for each group.
g20|membership and participation in New Delhi|The African Union became a permanent G20 member at the 2023 summit during India’s presidency|G20 participation relates to representation in broad economic cooperation|Compare the leaders’ declaration’s membership decision with the role of negotiations at the WTO.
g20|comparing two institutions|A lesson pairs an economic-cooperation summit with a dispute about trade rules|A broad policy forum and a trade-rule institution are not the same|Make a two-column table with each institution’s scope and one concrete example.
project-plan|tracking a shirt from fibre to buyer|One group has an old trade-route map and a modern supply-chain record|A sound project should connect history, movement of goods and present-day production stages|Draw both routes, label dates and transport modes, and state what can and cannot be compared.
project-plan|choosing sources on jobs and trade|A student has a marketing brochure and a source with dates, volumes and methods|Use verifiable evidence and distinguish a company claim from independently explained data|Record publisher, date and method, then cross-check the key claim.
project-plan|presenting both sides of a local trade decision|Local buyers and suppliers report different outcomes|An interdisciplinary project can explain competing perspectives instead of claiming one uniform outcome|Collect examples from both sides, cite them, and state one limit of the sample.
`)){
mc(t,'Project check: '+topic+'. '+observe+'. Which conclusion is supported?',learn+'.',['All cases will necessarily have the same result.','A single observation proves a universal cause.','Evidence about actors and methods is unnecessary.'],learn+'. '+method);
pair(t,'Project notebook: '+topic+'. '+observe+'. State one lesson to investigate and outline your next evidence step.',learn+'.',method);
}

chapter('consumer');
for(const [product,situation,right,explain,proof] of rows(`
a kettle|a cracked handle presents a foreseeable burn hazard|Safety|A preventable hazard is directly at issue|Retain a receipt and photograph the visible defect without trying to recreate the danger.
a packaged snack|the declared net quantity is missing|Information|The buyer lacks a material fact for comparing quantities and prices|Keep a photo of the package and the purchase details.
a school notebook bundle|the shop requires customers to buy an unrelated accessory to get the book|Choice|Making the wanted product conditional on an unwanted one restricts the offered choice|Record the items and any written bundle condition.
a replacement torch|the seller refuses even to receive a clear complaint about non-delivery|Being heard|A channel to express a complaint is important before its merits are decided|Keep the dated messages and the order record.
a broken thermos|the advertised refund request is lodged and the buyer seeks a remedy|Redressal|The situation focuses on correcting a loss through repair, refund or another appropriate remedy|Keep the dated transaction and correspondence about the requested remedy.
a food container|use instructions hide that it should not hold hot food|Information|Clear and accessible use information helps the buyer choose a suitable product|Save an accurate photograph of the packaging and instructions.
a classroom extension cord|the plugs overheat during ordinary use|Safety|Protection from foreseeable harm during normal use is foremost|Stop using it; note the product identity and condition without recreating the fault.
a tiffin subscription|the listed price leaves out a compulsory packaging charge|Information|Total price should be discoverable before purchase|Compare the advertised and final totals for the same order.
a book order|the buyer is given no way to present a complaint about an incorrect title|Being heard|The immediate issue is whether concerns can be received and considered|Keep the record of the title ordered and ways you tried to contact the seller.
a phone case|a buyer paying for a cover is required to buy an unrelated cleaning service|Choice|A forced extra purchase limits the choice offered to the buyer|Save the advertised condition and the final itemised purchase.
a safety glove|the glove tears under the very normal light use it is designed for|Safety|The protective product fails in a manner that could directly expose a user to harm|Document the product’s specification and visible tear without testing it again.
a packaged drink|the ingredient label omits material information about contents|Information|A buyer needs reliable ingredient information before deciding|Keep the relevant panels and invoice details.
a reusable bottle|the promised documented replacement process is requested for a defective cap|Redressal|The buyer is seeking an appropriate remedy for a defect|Keep the written promise, purchase record and defect photos.
a power charger|insulation is damaged on a new product|Safety|A defect in insulation creates a risk during normal intended use|Stop using it and note the product identity and visible condition.
a packaged rope|the amount of rope sold is not disclosed on the package|Information|Quantity is important for price and suitability comparisons|Preserve a photo of the label and quantity claim if one exists.
a pair of headphones|a customer cannot submit feedback about the wrong order|Being heard|The case concerns actually getting a statement of the problem considered|Save order confirmation and a short dated log of rejected complaint attempts.
a ruler set|a separate unwanted pencil box is required in order to buy the rulers|Choice|Tied sales can restrict independent choice|Record the displayed terms and ask whether the products can be bought separately.
a bag repair|the repair failed and the customer asks for the work to be corrected|Redressal|The customer is asking for a practical remedy for deficient service|Keep the service ticket and describe the original and later condition.
a sealed supplement packet|the unit price and date information are not available at purchase|Information|Accurate price and date information supports an informed decision|Record labels, seller listing and receipt without personal details.
a ceramic mug|a loose handle could detach when filled|Safety|The main concern is the risk of injury in ordinary use|Record visible condition and avoid handling it with hot liquid.
a lamp order|the seller has no route to acknowledge that the package arrived empty|Being heard|The shopper needs an opportunity to present what happened|Preserve records of delivery, packaging and the communication attempts.
a school bag|the customer is denied a separately displayed purchase option at checkout|Choice|The issue is availability of a genuine choice among the options offered|Save the advertised standalone option and the final checkout screen.
a bicycle helmet|straps come loose despite ordinary intended fastening|Safety|Protective equipment should not introduce foreseeable harm|Document the defect and do not ride while wearing it.
a blender service|the shop needs to respond to a request to redo incomplete repairs|Redressal|The customer requests correction of an inadequate service|Keep the dated service instructions and the described fault.
a bed sheet|there is no disclosed measurement to check whether it fits the bed|Information|Measurements are material to deciding whether the item is suitable|Record advertised dimensions and label details.
a ticket refund|a support team provides no way to register a documented concern|Being heard|Receiving and considering a concern differs from guaranteeing a refund|Keep the booking note and dated contact attempts.
a tablet repair booking|staff require payment for an unrelated subscription before booking|Choice|The package blocks choosing only the service originally requested|Record the screen or quote listing both parts of the offer.
a flashlight|the promised repair has not fixed the problem and an appropriate remedy is sought|Redressal|An outcome is being sought, not merely an initial complaint channel|Keep the work record and write a clear description of the outcome requested.
a wristwatch|the displayed warranty terms are not available before the sale|Information|Purchase decisions depend on access to important warranty information|Compare the dated listing, receipt and warranty supplied.
a heating pad|the outer case exposes a damaged heating component|Safety|The defect poses a direct risk and safe performance matters|Stop using it and document the condition without operating the product.
a household supply delivery|the seller declines to log a documented complaint about items missing|Being heard|The customer needs an accessible route to have the complaint considered|Keep the receipt and a dated list of what was delivered.
a study lamp|a mandatory, unrelated product is inserted into the bill as a condition of purchase|Choice|The customer’s choice is restricted by a compulsory tie-in|Save the itemised offer and the alternative options requested.
a cotton blanket|a buyer requests the stated repair or replacement for defective stitching|Redressal|The aim is to resolve the actual defect by an appropriate remedy|Keep the labelled product information and transaction evidence.
a grain sack|the mass listed on an online image differs from the seller’s written offer|Information|Meaningful comparison requires a consistent statement of quantity|Save dated copies of both claims and confirm what applies to the actual purchase.
a kitchen knife cover|the protective cover fails to fit the blade even as labelled|Safety|A product described as protective may expose users to a foreseeable injury|Do not improvise a test; record the stated fit and visible mismatch.
a used-book purchase|no person or form will record the issue despite repeated reasonable contact attempts|Being heard|Asking someone to consider a complaint is distinct from being guaranteed a remedy|Keep a chronology and the original description of the book sold.
a chalk-dust cloth|the offer forces an additional accessory already owned by the buyer|Choice|The bundle blocks buying only the listed cloth when the accessory is unnecessary|Record the advertised price and whether the separate item can actually be selected.
a laundry service|a paid service returned the wrong item and the buyer now seeks correction|Redressal|Resolution may restore the item or provide another appropriate response|Retain the dated collection ticket and a neutral description of the mix-up.
a poster-printing order|the final price depends on a compulsory colour fee hidden until payment|Information|A compulsory charge is important information before the purchase|Compare the chosen specifications against the dated full bill.
a cycling light|its bracket fails to secure it in ordinary use despite fitting specifications|Safety|A failure could leave the rider without reliable visibility|Do not ride with the faulty bracket; record fitting details and the receipt.
`)){
const names=['Information','Safety','Choice','Being heard','Redressal'];
const others=names.filter(x=>x!==right);
const bad=Array.from({length:3},(_,i)=>others[(i+n)%others.length]);
const sentence='In a school project about '+product+', the example says '+situation+'.';
mc('rights',sentence+' Which right is most directly emphasised by this scenario?',right,bad,explain+'. Related rights might also matter in a real case.','Case interpretation');
pair('market',sentence+' Identify the main concern and name a safe, proportionate way to record evidence.',right+': '+explain[0].toLowerCase()+explain.slice(1)+'.',proof);
}
for(const [item,compare,info,reason,method] of rows(`
two similarly sized grain packets|which package costs less for the same amount?|Net weight and total price|Different packet weights make sticker price alone a bad comparison|calculate a comparable price per kg
two boxed pens|do they contain the same number of units?|Declared unit count|A larger box can contain the same or fewer pens|compare the stated counts, not carton size
two snack packs|how much sugar is declared for an equal serving?|Nutrition amounts and stated serving size|Nutrition quantities need the same basis before they can be compared|convert the figures to a common serving size or weight
two spice jars|who could verify a specific product batch?|Manufacturer or packer and lot identifier where supplied|A batch code connects production information to a group of items|record the complete code and date shown
two appliance cables|does the claimed mark refer to a standard or an unrelated logo?|Type of conformity mark and applicable standard|A familiar-looking graphic alone does not establish certification|check the claimed standard with the issuing authority
two gold pendants|which mark relates to purity?|Relevant hallmark information|A hallmark is about precious-metal purity, not proof of customer satisfaction|compare the marked fineness and seek the official verification route
two agricultural products|what would an AGMARK claim tell you?|Agricultural grading or certification information|AGMARK relates to designated agricultural commodity standards, not every claim on the pack|record the stated grade and verify what that grade covers
two cartons of juice|does the product need special storage?|Storage and use instructions|Correct handling can affect safety and suitability|check whether the instruction applies before or after opening
two service quotes|which price includes inspection and labour?|An itemised quote with compulsory fees shown|Headline figures can hide different services and charges|compare equivalent scope and identify any extra charges
two school bags ordered online|which is large enough for a specific folder?|Declared usable size or dimensions|A photo is not a reliable size scale|use consistent inches or centimetres and compare against folder size
two repair guarantees|how long is each guarantee and what work is covered?|Written guarantee scope, period and exclusions|Both the period and conditions can affect eligibility|read the terms and note when the duration starts
two courier offers|which is cheaper for the same route and parcel size?|A full quote for an identical route, weight and time window|Charges may depend on dimensions, weight or speed|request identical specifications and check the total price shown
`)){
mc('labels','Consumer-project comparison: '+item+'. The research question is “'+compare+'” What information should be compared first?',info,['The colour of the price sticker.','The number of images on the listing.','An anonymous comment with no product details.'],reason+'.');
pair('labels','For '+item+', identify the most useful label or quote detail and explain how you would compare it. Research question: '+compare,info+': '+reason[0].toLowerCase()+reason.slice(1)+'.',method[0].toUpperCase()+method.slice(1)+'.');
}
for(const [issue,record,goal,why] of rows(`
one wrong item from a multiproduct order|order confirmation, box items and dated correspondence|a replacement of the incorrect item or another appropriate resolution|the comparison identifies what was requested and what actually came
a delayed repair after the agreed handover date|written quote, repair ticket and the dated promised and actual milestones|a clear update and a reasonable completion or resolution option|the timeline distinguishes agreement from delay
a screen quote that changes at checkout|dated images of the same product and the full charges|an explanation or correction of the discrepancy|comparing the same specification makes the evidence relevant
an item delivered without an advertised bracket|original product description and dated photos of received contents|the missing part or another agreed remedy|the description establishes the advertised package
a duplicate service fee|two charges and one reference number, with unnecessary personal details removed|an explanation and a correction if the charge was duplicated|linking receipts to one transaction isolates a possible duplicate
charged delivery after stated free collection|dated listing, order option selected and itemised final amount|a correction of the wrongly applied charge if supported by terms|it links the fee to the expectation at purchase
a defective stationery pack|the batch or model and what is missing or defective|one replacement for the affected pack or another remedy|a specific record helps identify the product and fault
unclear cancellation terms for a reservation|time-stamped booking conditions and cancellation history|an explanation of how the cancellation rule was applied|using the terms in effect when booking matters
`)){
const norm=s=>s[0].toUpperCase()+s.slice(1)+'.';
mc('redress','A school complaint-record exercise concerns '+issue+'. Which evidence would best help someone evaluate it?',norm(record),['Only the seller’s logo.','Details about a different purchase with no connection.','An edited image of a message with its meaning changed.'],norm(why));
pair('redress','Prepare a fictional first complaint about '+issue+'. Name the evidence to keep and specify a proportionate outcome sought.',norm(record),norm(goal));
}
for(const [problem,group,why,first] of rows(`
a pattern of misleading quantity claims|a local consumer organisation|many similar observations can show this is not simply one error|collect comparable observations and note sample limitations
unsafe products across several shops|a consumer safety-awareness group|combined reporting lets organisations identify recurrent risks|share verifiable reports through proper channels without unsafe testing
a widespread confusing service fee|a group of affected customers|shared evidence can reveal a consistent pricing pattern|compare itemised receipts for similar services
households not knowing how to raise complaints|a consumer club|awareness can help people organise records and identify a legitimate route|prepare a plain-language guide using official information
multiple buyers facing the same false claim|a consumer-rights organisation|collective advocacy can put pressure on institutions to clarify or follow rules|document the claim and what was actually supplied
unequal access to information on basic products|a neighbourhood club|a group can create a comparative information display for people who lack access|design an accessible factsheet and validate the figures
classmates uncertain about certification marks|a school consumer group|shared learning can make labels easier to interpret|look up one claimed standard with its official authority
poor service responses in a small study|a school project group|changing practices requires evidence beyond isolated frustration|classify examples and separate a delayed reply from a refused complaint
`)){
const norm=s=>s[0].toUpperCase()+s.slice(1)+'.';
mc('movement','Which advantage could '+group+' have when examining '+problem+'?',norm(why),['Groups do not need evidence to be credible.','The organiser automatically decides every legal remedy.','A poll of friends guarantees a representative sample.'],norm(why));
pair('movement','Explain how collective action can help address '+problem+' and list a credible first step for '+group+'.',norm(why),norm(first));
}
for(const [t,question,method,limiting,output] of rows(`
consumer-project|How clearly are prices displayed at local supply shops?|Use the same five common items and record already public price displays at fixed times.|This limited sample cannot represent every shop in the city.|A comparison table that separates missing prices from unclear ones.
consumer-project|What do purchasers understand about return terms?|Use voluntary anonymous responses to the same three short questions.|A convenient sample may overrepresent classmates with online shopping experience.|An anonymous tally with examples of misunderstood wording.
consumer-project|How do product labels help a family compare value?|Choose the same category and calculate price per common unit.|Package size does not measure quality or suitability.|A table showing package weight, price and price per common unit.
consumer-project|How easy is it to locate a complaint channel?|Check the same receipt, packaging and listing locations for each example.|Locating a channel does not prove complaints are resolved there.|A table separating whether a route exists from how clearly it is explained.
social-project|Which route features make school travel harder for some students?|Compare crossings and continuous footpaths at similar times without collecting student names.|Weather or unusual traffic can affect a single observation.|A map of observations and one carefully bounded recommendation.
social-project|Do study materials reach learners with unreliable internet?|Ask optional anonymous questions about format access and timing.|Responses may differ across schools or by household circumstances.|A chart of actual access barriers and two offline options.
social-project|How easily can students reach shared library resources?|Compare opening times and access arrangements with student schedules.|Availability on paper does not prove resources are used.|A simple schedule comparison and an improvement proposal.
social-project|How accessible are two meeting spaces for students with mobility needs?|Assess entrances, paths and signs using a checklist and documented observations.|The project should not claim to speak for everyone affected.|An accessibility checklist and proposals based on the observed barriers.
sustainable-project|How much clean paper goes unused in class each week?|Count the same bins over comparable school days before and after a reuse trial.|One week may include unusual classroom tasks or attendance.|A baseline and follow-up chart with a note on what changed.
sustainable-project|Could refill stations decrease disposable bottle use at school?|Count discarded bottles in the same defined areas before and after a permitted refill reminder.|Temperature and attendance can change drink demand independently of the trial.|A chart of bottle counts with either attendance or weather noted.
sustainable-project|Does a clearer composting sign reduce mixed waste?|Record the same waste-stream categories in comparable time windows.|A short observation period does not establish sustained behaviour.|A before-and-after breakdown of correct and incorrect sorting.
sustainable-project|Which small change reduces lights left on in unused rooms?|Have staff approve a consistent observation method and count occurrences before and after the change.|Changing room usage or timetable may change observed counts.|A dated observation table and one practical follow-up recommendation.
`)){
mc(t,'Project design: '+question+' Which starting method makes the evidence most interpretable?',method,['Collect names and unrelated personal details just in case.','Use a single anecdote as proof of what happens everywhere.','Change definitions halfway through the study to get a clearer result.'],limiting);
wr(t,'Project notebook: '+question+' Outline a method, one evidence limitation, and a useful final artifact.',method+' '+limiting+' Produce '+output[0].toLowerCase()+output.slice(1),[G('Method',1,method),G('One meaningful limitation',1,limiting),G('Evidence artifact',1,output)]);
}
for(const [subject,caseText,method,rule] of rows(`
grocery labels|Three packs describe a similar food. Two state net quantity; the third lacks it. Prices apply to whole packs.|Compare price per a common weight only for packs with known quantities.|Missing quantity limits a fair like-for-like comparison.
two return policies|One receipt states a seven-day return process. Another seller has no policy information on the receipt but might display it nearby.|Check signs and written terms in both locations before concluding.|Missing information in one document does not establish that it is absent everywhere.
shop complaints|The class collects anonymised notes about complaints. Three sellers took complaints in writing, and one said only to call later.|Distinguish receiving a concern from actually resolving it.|The observations do not show who received a remedy.
consumer groups|One classmate sees an inaccurate weight label. A group notices the same label in several shops selling the product.|Use comparable examples and record the product and estimated sample limitations.|Multiple observations can justify investigating but cannot prove every seller was affected.
lunch charges|Two classmates buy the same lunch package. One receipt shows packaging separately; the other does not itemise it.|Record the entire bill and ensure that the order contents actually match.|An itemised line shows what was stated but not, by itself, whether a rule has been broken.
certification marks|Two packages display similar graphics. Only one claims that its mark is tied to a specific standard.|Check claimed marks and standards with suitable official information rather than relying on appearance.|A logo’s appearance cannot establish certification.
student travel|A survey records ten voluntary replies about commuting. Six mention a difficult crossing, particularly at one school exit.|Observe the crossing at similar times and record features that may explain the reports.|A voluntary ten-person sample does not represent every student.
school paper waste|Before a reuse tray was installed a class counted 40 unused sheets. After its introduction the class counted 31 in a similar week.|Use the same counting procedure in later weeks and document changes in work issued.|A difference of nine sheets is suggestive, but a two-week comparison alone does not explain all the causes.
`)){
const t=subject==='student travel'?'social-project':subject==='school paper waste'?'sustainable-project':'consumer-project';
mixed(t,'Project case: '+subject,caseText,[
{...objective(t,'What is the most responsible next step for this '+subject+' project?',method,['Publish a conclusion about all cases immediately.','Discard observations that do not support the original idea.','Assume a meaningful result can be reported without documenting methods.'],'A credible follow-up resolves a specific uncertainty in the passage.','Case interpretation'),marks:1},
written(t,'State one evidence limit in the '+subject+' case.',rule,[G('Interpretation limit',1,rule)],'Point to the case’s limited sample, source or comparison rather than making a stronger claim.'),
written(t,'For the '+subject+' report, identify one useful next action and what to document so someone else can check it.',method+' Record dates, the method and how observations were selected.',[G('Next action',1,method),G('Traceability',1,'Records dates, sample selection, categories or the procedure used to reach the comparison.')],'Use the scenario details to design a follow-up; report observations separately from interpretations.')
]);
}

sourcesForBank();
const ids=new Set(), all=new Set();
const norm=s=>s.trim().toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ');
function checks(q,allowed){
 const p=norm(q.prompt);if(all.has(p))throw Error('Same prompt '+p);all.add(p);
 if(ids.has(q.id))throw Error('Same ID '+q.id);ids.add(q.id);
 if(!allowed.has(q.topic))throw Error('No topic '+q.topic);
 if(q.kind==='objective'){if(q.answer<0||q.answer>=q.options.length||new Set(q.options.map(norm)).size!==q.options.length)throw Error('Invalid options '+q.id);}
 if(q.kind==='written'&&(q.groups.reduce((n,g)=>n+g.cap,0)!==q.marks||!q.groups.every(g=>g.points.reduce((s,p)=>s+p.marks,0)>=g.cap)))throw Error('Rubric '+q.id);
 if(q.kind==='case'){if(q.questions.reduce((a,s)=>a+(s.marks??1),0)!==4)throw Error('Case '+q.id);for(const s of q.questions)checks(s,allowed)}
}
for(const c of chapters){
 const allowed=new Set(c.topics.map(t=>t.id));for(const q of c.items)checks(q,allowed);
 const cate=Object.fromEntries(['objective','written','case','date'].map(k=>[k,c.items.filter(x=>x.kind===k).length]));
 const theory=c.items.filter(i=>c.topics.find(t=>t.id===i.topic).scope.includes('theory')).length;
 console.log(c.title, c.items.length, cate, {board:theory,project:c.items.length-theory});
}
if(!process.argv.includes('--check'))writeFileSync(path,JSON.stringify(chapters,null,2)+'\n');
