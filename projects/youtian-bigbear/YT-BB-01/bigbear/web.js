const c=require('./services/core')
Page({
 data:{url:''},
 onLoad(q){
   // Only navigate to checked, static, pre-approved destinations. An incoming URL alone grants no access.
   let url=''
   try{url=decodeURIComponent(q.target||'')}catch(e){}
   const allowed=!!c.host(url)&&c.cfg.webHosts.includes(c.host(url))&&
     (c.hotel('zh').url===url||c.data.places.some(p=>c.links(p,'zh').some(item=>item.url===url)))
   if(!allowed){wx.redirectTo({url:'/bigbear/index'});return}
   this.setData({url})
 },
 failure(){c.copy(this.data.url,c.language({}));this.setData({url:''})},
 back(){wx.redirectTo({url:'/bigbear/index'})}
})
