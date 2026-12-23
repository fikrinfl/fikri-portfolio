import fs from 'node:fs'
import tokens from './tokens.json' with {type:'json'}
const vars=[]
for(const [group,values] of Object.entries(tokens)){
  if(group==='pairs') continue
  for(const [key,value] of Object.entries(values)){
    if(group==='type'){
      vars.push(`--type-${key}: ${value.size}px;`,`--line-${key}: ${value.line}px;`)
    }else if(group==='space') vars.push(`--space-${value}: ${value}px;`)
    else vars.push(`--${group}-${key}: ${value}${group==='radius'?'px':''};`)
  }
}
fs.writeFileSync(new URL('tokens.css',import.meta.url),':root {\n  '+vars.join('\n  ')+'\n}\n')
