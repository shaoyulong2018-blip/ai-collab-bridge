/* 通用 web-view 容器页（拓展坞 7）：将来重内容（含网页版）嵌入走这里，壳结构不用改。
 * 用法：/pages/webview/webview?url=<encodeURIComponent(目标地址)>&title=<标题>
 * 本版无任何入口指向它，仅预留。注意：目标域名须在小程序后台配业务域名后才能打开。 */
var share = require('../../utils/share.js');
var relay = require('../../utils/locrelay.js');

Page({
  data: { url: '' },
  onLoad: function (q) {
    var url = '';
    try { url = q.url ? decodeURIComponent(q.url) : ''; } catch (e) { url = ''; }
    this.setData({ url: url });
    this._title = q.title || '';
    if (q.title) {
      try { wx.setNavigationBarTitle({ title: decodeURIComponent(q.title) }); } catch (e) {}
    }
  },
  onUnload: function () {
    /* 离开嵌入页即停定位中转：坐标只在看导览图期间喂给页面 */
    relay.stop();
  },
  onShareAppMessage: function () {
    var extra = 'url=' + encodeURIComponent(this.data.url || '');
    if (this._title) extra += '&title=' + this._title;
    return { title: share.title(), path: share.pathFor('/pages/webview/webview', extra), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query('url=' + encodeURIComponent(this.data.url || '')), imageUrl: share.image() };
  }
});
