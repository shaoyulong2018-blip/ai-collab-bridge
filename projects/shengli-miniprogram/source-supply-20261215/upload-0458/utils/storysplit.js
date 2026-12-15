/* 故事三段拆分：与配音第 2-4 段对应（第 1 段配音是开场白 greet）。
 * 优先用清单 storySegs（后台可逐段改）；缺失时按句切分均衡拆 3 段——
 * 算法与内容服务清单生成口径一致，兜底清单（无 storySegs）也能分段呈现。 */
function split3(text, lang) {
  text = (text || '').trim();
  if (!text) return [];
  var parts;
  if (lang === 'zh') {
    parts = text.split(/(?<=[。！？；])/);
  } else {
    parts = text.split(/(?<=[.!?])\s+(?=[A-Z“”‘’"(])/);
  }
  var sents = [];
  parts.forEach(function (p) { p = (p || '').trim(); if (p) sents.push(p); });
  if (sents.length <= 3) return sents;
  var total = 0; sents.forEach(function (s) { total += s.length; });
  var target = total / 3, groups = [[]], acc = 0;
  sents.forEach(function (s) {
    if (groups.length < 3 && groups[groups.length - 1].length && acc + s.length / 2 > target) {
      groups.push([]); acc = 0;
    }
    groups[groups.length - 1].push(s); acc += s.length;
  });
  return groups.map(function (g) { return lang === 'zh' ? g.join('') : g.join(' '); });
}

/* 取本站某语言的故事段落数组（长度 0-3） */
function segsFor(station, lang) {
  if (!station) return [];
  var ss = station.storySegs && station.storySegs[lang];
  if (ss && ss.length) {
    var out = ss.filter(function (x) { return x && String(x).trim(); });
    if (out.length) return out;
  }
  return split3(station.story ? station.story[lang] : '', lang);
}

module.exports = { split3: split3, segsFor: segsFor };
