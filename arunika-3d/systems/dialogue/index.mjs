// Highest-priority eligible line wins. Conditions are data, never executable strings.
export function line(rows,{quest,rep,flags={},language='id'}){
 const chosen=rows.find(r=>(!r.branch||r.branch===quest.branch)&&(!r.flag||flags[r.flag])&&
  quest.done.length>=(r.count||0)&&(!r.faction||(rep[r.faction]||0)>=r.minimum))
 return chosen?.[language]||chosen?.id||''
}
export {dialogue,barks} from '../../game/systems/play.mjs'
