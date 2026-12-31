// Build a self-contained offline game using only Node's standard library.
'use strict'
const fs=require('node:fs')
const vm=require('node:vm')
process.chdir(__dirname)

const text=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n')
const base64=file=>fs.readFileSync(file).toString('base64')
const code=['world','boss','paint','replay','game']
  .map(module=>text('src/'+module+'.js')).join('\n;\n')
new vm.Script(code,{filename:'index.html'})
const sounds={}
for(const entry of fs.readdirSync('assets/audio').sort()){
  if(!/^[a-z]+\.mp3$/.test(entry)) continue
  sounds[entry.slice(0,-4)]='data:audio/mpeg;base64,'+base64('assets/audio/'+entry)
}
if(!sounds.music||!sounds.dash||!sounds.win)throw Error('Missing audio files')
const values={
  FONT:base64('assets/fonts/Smiley.woff2'),
  LICENSE:text('assets/fonts/OFL.txt'),
  SOUNDS:JSON.stringify(sounds),
  CODE:code
}
const html=text('src/game.html').replace(/%%([A-Z]+)%%/g,(_,key)=>{
  if(!Object.hasOwn(values,key))throw Error('Missing template value '+key)
  return values[key].replace(/<\/script/ig,'<\\/script')
})
if(process.argv.includes('--check')){
  if(html!==fs.readFileSync('index.html','utf8'))throw Error('Run node build.js to refresh index.html')
  console.log('index.html matches source')
}else{
  fs.writeFileSync('index.html',html)
  console.log('Built index.html ('+(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB)')
}
