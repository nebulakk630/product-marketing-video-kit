// Age and left are scene seconds before the 0.915 playback adjustment.
function drawCaption(g, width, text, key, age, left, opening=false) {
  const vertical=width===1080
  const clamp=x=>Math.min(1,Math.max(0,x)), e=x=>clamp(x)**2*(3-2*clamp(x))
  const idx=text.indexOf(key)
  if(!key||idx<0) throw Error('Caption highlight missing in '+text)
  if(opening) age=Math.max(1,age)
  g.save()
  g.font="79px Arial"
  g.font=Math.min(79,79*(vertical?908:1730)/g.measureText(text).width)+"px Arial"
  g.textAlign='left'
  const words=text.split(' '), y=vertical?555:162
  let x=width/2-g.measureText(text).width/2,pos=0
  const delay=.38/Math.max(1,words.length-1)
  words.forEach((word,i)=>{
    const u=clamp((age-i*delay)/.42),v=e((.34-left+i*.014)/.31)
    const rise=1+2.42*(u-1)**3+1.42*(u-1)**2
    g.save()
    g.globalAlpha=e(u*1.7)*(1-v)
    g.fillStyle=pos>=idx&&pos<idx+key.length?'#72e2de':'#f5f7ff'
    g.translate(x, y+52*(1-rise)-32*v)
    g.rotate(-.048*(1-rise))
    g.fillText(word,0,0)
    g.restore()
    x+=g.measureText(word+' ').width
    pos+=word.length+1
  })
  g.restore()
}
if(typeof module!=='undefined') module.exports=drawCaption
