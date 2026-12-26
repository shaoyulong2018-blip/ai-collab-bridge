'use strict'
// Main-package directory adapter. No references to subpackage data or images.
const entry={
  id:'bigbear',name_zh:'大熊湖',name_en:'Big Bear Lake',city:'California · 加州',
  province:'California',aliases:['大熊湖景区','大熊湖导览','大熊湖滑雪','BigBear','Big Bear','大熊山','美国加州','大熊湖露营'],
  // For distance sorting only. No automatic entry, check-in or location entitlement.
  geofence:{lat:34.2445,lng:-116.9112}
}
function catalog(list){
  const rows=Array.isArray(list)?list:[]
  return [entry].concat(rows.filter(it=>it&&it.id!==entry.id))
}
function go(ctx,id,lang){
  if(id!==entry.id)return false
  if(ctx._bbBusy)return true
  ctx._bbBusy=true
  wx.navigateTo({url:'/bigbear/index?src=directory&lang='+(lang==='en'?'en':'zh'),
    fail(){wx.showToast({title:lang==='en'?'Could not open guide':'暂时无法打开，请重试',icon:'none'})},
    complete(){ctx._bbBusy=false}
  })
  return true
}
module.exports={catalog,go}
