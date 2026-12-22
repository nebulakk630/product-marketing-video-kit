const clamp=x=>Math.min(1,Math.max(0,x)),e=x=>clamp(x)**2*(3-2*clamp(x))
function box(x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r)}
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const drawCaption=require('./captions.js')
const c=createCanvas(1920,1080),g=c.getContext('2d')
const stage=module.exports
let photo,vertical
const white='#f5f7ff',lime='#72e2de'
stage.scene=async (s,url,portrait)=>{
 vertical=portrait
 c.width=vertical?1080:1920;c.height=vertical?1920:1080
 photo=url?await loadImage(url):null
 stage.draw=(i,n)=>{
  let t=i/30,left=(n-i)/30,p=i/n
  g.save()
  const bg=g.createLinearGradient(0,0,c.width,c.height)
  bg.addColorStop(0,'#10182e');bg.addColorStop(1,'#20385a')
  g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)
  if(s.number!==undefined){
   drawCaption(g,c.width,s.text,s.key,t,left,s.opening)
   let q=e(t/.78),base=vertical?865:620
   g.globalAlpha=e(t/.27)*e(left/.35);g.textAlign='center'
   g.font=(vertical?232:316)+'px Arial';g.fillStyle=lime
   let digits=Number.isInteger(s.number)?0:1
   g.fillText((s.number*(1-(1-q)**2)).toFixed(digits),c.width/2,base+35*(1-q))
   g.font='72px Arial';g.fillStyle=white;g.fillText(s.unit,c.width/2,base+93,905)
   g.globalAlpha*=e((t-.5)/.5);g.font='44px Arial';g.fillText(s.note,c.width/2,base+232,vertical?904:1540)
   g.fillStyle=lime;g.fillRect(c.width/2-312,base+152,624*q,3)
  }else if(!photo){
   let lines=s.text.split('|'),size=vertical?109:134
   g.font=size+'px Arial'
   size=Math.min(size,size*(vertical?904:1710)/Math.max(...lines.map(v=>g.measureText(v).width)))
   g.font=size+'px Arial';g.textAlign='center'
   lines.forEach((v,k)=>{
    let a=s.opening?1:e((t-k*.13)/.45)
    g.globalAlpha=a*e(left/.4);g.fillStyle=k?lime:white
    g.fillText(v,c.width/2,(vertical?855:579)+(k-(lines.length-1)/2)*size*1.05+44*(1-a))
   })
  }else{
   drawCaption(g,c.width,s.text,s.key,t,left,s.opening)
   let a=s.from||[0,0,photo.width,photo.height],b=s.to||a
   for(let [x,y,w,h] of [a,b])if(!(x>=0&&y>=0&&w>0&&h>0&&x+w<=photo.width&&y+h<=photo.height))throw Error('Crop outside image: '+s.text)
   let [x,y,w,h]=a.map((v,k)=>v+(b[k]-v)*e((p-.04)/.48))
   const app=s.app===true
   const reveal=app?e((p-.12)/.28):1
   g.globalAlpha=(s.opening?1:e(t/.11))*e(left/.08)
   if(app){
    const H=vertical?525:763,W=H*photo.width/photo.height
    g.save()
    g.translate(c.width/2+((vertical?221:429)-c.width/2)*reveal,vertical?936:620)
    const z=.83+.17*e(p/.15);g.scale(z,z)
    box(-W/2-9,-H/2-9,W+18,H+18,33);g.fillStyle='#161810';g.fill()
    box(-W/2,-H/2,W,H,26);g.clip();g.drawImage(photo,-W/2,-H/2,W,H);g.restore()
    g.globalAlpha*=e((p-.34)/.14)
   }
   const scale=app?(vertical?Math.min(620/w,510/h):Math.min(960/w,603/h)):(vertical?Math.min(930/w,537/h):Math.min(1510/w,764/h))
   g.translate(app?(vertical?694:1200):c.width/2,(vertical?937:620)+22*(1-e(t/.31))-13*(1-e(left/.18)))
   box(-w*scale/2,-h*scale/2,w*scale,h*scale,32);g.clip()
   g.scale(scale,scale);g.translate(-x-w/2,-y-h/2);g.drawImage(photo,0,0)
   if(s.tap){
    const u=e((p-.56)/.29)
    g.globalAlpha*=Math.sin(Math.PI*u)*.55
    g.beginPath();g.arc(...s.tap,(8+29*u)/scale,0,Math.PI*2);g.fillStyle=lime;g.fill()
   }
  }
  g.restore()
  return c.toBuffer('image/jpeg',96)
 }
}
