// Optional mapping for consumers using Tailwind. The portfolio uses native CSS.
import tokens from "./tokens.json" with {type:"json"}
const map = (group) => Object.fromEntries(Object.keys(tokens[group]).map(key=>[key,`var(--${group}-${key})`]))
export default {theme:{extend:{
 colors:{...map('color'),muted:'var(--color-text-muted)'},fontFamily:map('font'),borderRadius:map('radius'),boxShadow:map('shadow'),
 spacing:Object.fromEntries(tokens.space.map(n=>[n,`var(--space-${n})`])),
 fontSize:Object.fromEntries(Object.keys(tokens.type).map(k=>[k,[`var(--type-${k})`,`var(--line-${k})`]]))
}}}
