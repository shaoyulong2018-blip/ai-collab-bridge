文件名：SL-MP-GPS-04.zip、SL-MP-GPS-05.zip（最新，依次增量）
SHA-256：04 = 3cb1a2db50adc8c5c0ba90c50c591af495437a5ec4716fe31c909e0699b47485，05 = 5d1d901e2cf2ee8389c3be9a773becbd10579fcd69a1cdb9c17eb41d5389d52a
取包位置：持有人私人 Google Drive 根目录，按上述两个完整文件名取件
部署口径：回复 91345dbb（总账 v56），Bruce 要求交 Muse 部署，请基于 GPS-03／0.4.74 验包后按 04 防漂移 → 05 双图分区顺序合入隔离测试后台、调试链及最新微信体验版，保留原版地图、手动标记和校准数据，正式版不动，现场统一用 UAT 原编辑器 /guide/editor/workspace.html，建议以独立测试 OSS 资源仅对 https://uat.timedoor.cn 放行只读跨域并保留同源取点页，勿改生产桶规则，实测几何可见和双图选点后再安排采集，补接 2D 内嵌游客页 ground-map.js 并核对 GCJ-02 与 WGS84，不可直接混用，回传实际版本号、体验指向、选点及游客端测试结果和未测项或阻塞。
