const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const ff=(...args)=>execFileSync('ffmpeg',['-nostdin','-loglevel','error','-y',...args],{maxBuffer:256*1024*1024})
const [manifest,out]=process.argv.slice(2).map(p=>path.resolve(p))
const source=f=>path.resolve(path.dirname(manifest),f)
const jobs=JSON.parse(fs.readFileSync(manifest))
const R=48000
function mix(tmp,total,lines){
 lines.forEach(([,y],i)=>fs.writeFileSync(path.join(tmp,i+'.raw'),y))
 fs.writeFileSync(path.join(tmp,'starts.json'),JSON.stringify(lines.map(([start])=>start)))
 execFileSync('python3',[path.join(__dirname,'score.py'),tmp,'ffmpeg',String(total)])
}
async function render(job,page,tmp,dest){
 if(!['16:9','9:16',undefined].includes(job.format))throw Error('Use 16:9 or 9:16')
 const vertical=job.format==='9:16'
 const scenes=[...job.scenes]
 const pace=.915
 const lines=[],timing=[]
 let frames=0
 for(const [index,s] of scenes.entries()){
  if(!s.text||!Number.isFinite(s.seconds)||s.seconds<1.5||(s.file||s.number!==undefined)&&(!s.key||!s.text.includes(s.key)))throw Error('Check scene '+index+' in '+job.id)
  let length=s.seconds
  if(s.audio){
   const file=source(s.audio)
   const buf=ff('-i',file,'-ac','1','-ar',String(R),'-f','f32le','-')
   const y=new Float32Array(buf.buffer,buf.byteOffset,buf.byteLength/4)
   length=Math.max(length,y.length/R+.22)
   lines.push([frames/30+.07,y])
  }
  let image=null
  if(s.file&&s.file.endsWith('.svg'))image=fs.readFileSync(source(s.file))
  else if(s.file){
   const args=s.at===undefined?[]:['-ss',String(s.at)]
   const buf=ff(...args,'-i',source(s.file),'-frames:v','1','-f','image2pipe','-c:v','png','-')
   if(!buf.length)throw Error('No frame for '+s.file+' at '+s.at)
   image=buf
  }
  await page.scene({...s,opening:index===0},image,vertical)
  const n=Math.ceil(length*30)
  timing.push({start:Math.round((2*frames)*pace)/60,seconds:(Math.round((2*(frames+n))*pace)-Math.round((2*frames)*pace))/60,text:s.text})
  for(let i=0;i<n;i++){
   const jpg=await page.draw(i,n)
   fs.writeFileSync(path.join(tmp,(frames++)+'.jpg'),jpg)
  }
 }
 const cut=frames/30
 const count=Math.round(cut*60*pace)
 const total=count/60
 if(total<3)throw Error('Use at least 3.3 seconds of scenes')
 mix(tmp,total,lines)
 const filters=[
  '[0:v]scale=in_range=full:out_range=tv,format=yuv420p,settb=AVTB,setpts=PTS*'+pace+',fps=60,tpad=stop_mode=clone:stop=4,trim=end_frame='+count+'[v]',
  '[1:a]atrim=end='+total+'[audio]'
 ].join(';')
 const file=path.join(tmp,'master.mp4')
 ff('-framerate','30','-i',path.join(tmp,'%d.jpg'),'-f','f32le','-ar','48000','-ac','2','-i',path.join(tmp,'mix.raw'),'-filter_complex',filters,'-map','[v]','-map','[audio]','-r','60','-c:v','libx264','-preset','veryfast','-crf','15','-c:a','aac','-b:a','256k','-movflags','+faststart',file)
 ff('-xerror','-i',file,'-map','0:v','-map','0:a','-f','null','-')
 fs.copyFileSync(file,dest,fs.constants.COPYFILE_EXCL)
 console.log(JSON.stringify({dest,total,timing}))
}
async function run(){
 if(!jobs.length||new Set(jobs.map(x=>x.id)).size!==jobs.length||jobs.some(j=>!j.id||!/^[a-z0-9_-]+$/i.test(j.id)||!j.scenes?.length))throw Error('Supply unique job IDs and scenes')
 fs.mkdirSync(out,{recursive:true})
 const p=require('./stage.js')
  for(const job of jobs){
   const dest=path.join(out,job.id+'.mp4')
   if(fs.existsSync(dest)){console.log('Skipped existing',dest);continue}
   const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'video-'))
   try{await render(job,p,tmp,dest)}catch(err){console.error(job.id,err.message);process.exitCode=1}
   finally{fs.rmSync(tmp,{recursive:true,force:true})}
  }
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
