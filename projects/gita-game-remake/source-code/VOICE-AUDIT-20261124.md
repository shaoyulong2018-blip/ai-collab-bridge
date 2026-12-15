# 《薄伽梵歌》游戏配音全量核对表（2026-11-24）

核对方法：逐句解析前端 DLG 对话 → 解析实际播放的音频 id（v 覆盖优先，否则 站id-序号）→ ffprobe 验可解码与时长 → Gemini 转写（ASR）逐条比对内容。共 38 个配音位（37 句对话＋1 句重访）。

## 本次修复（2026-11-24）

- **缺口**：第一站「两军之间」（armies）第 4–6 句无声。原因：这三句没有写 v 覆盖，代码按默认规则去找 armies-04/05/06.mp3，而录音文件实际叫 armies-01/02/03.mp3（早已生成、内容经 ASR 验证无误），引用对不上 → 静默跳过。
- **修复**：index.html 给这三句补上 v:"armies-01" / v:"armies-02" / v:"armies-03"，已部署上线（备份：服务器 /opt/gitagame/www/index.html.bak-20261124-voicefix、本地 hidden_files/index.html.bak-20261124-voicefix）。未重新生成任何音频，成本 $0（ASR 核对走 Gemini 转写，量极小）。
- **公网实测**：线上页面已含三处 v 覆盖；三个 mp3 公网 200、audio/mpeg、可解码、时长 10.4s/11.1s/8.0s；开局模拟脚本 sim-start-station 全项 PASS。
- **注意**：voice-work/ 里的 tts_manifest_arjuna_narrator.json 与 krishna_lines_pending.json 是 2026-11-19 删改前的旧清单（action 段编号与台词已过时，曾据此误判 action-03 错位——实际文件内容正确）。今后核对以本表＋DLG＋ASR 为准，勿再直接信旧 manifest。

## 全量清单

| 站 | 句 | 说话人 | 播放文件 | 时长(s) | 台词（中） | ASR 转写（验内容） |
|---|---|---|---|---|---|---|
| armies | 1 | 旁白（全胜） | start-01.mp3 | 11.7 | 俱卢之野，黎明。全胜蒙天眼，替失明的持国王看着这片战场——你听到的每一个字，都是他转述的。 | 巨魔之夜，黎明，全胜蒙天眼，替失明的赤骨王看着这片战场。你听到的每一个字都是他转述的。 |
| armies | 2 | 阿周那 | start-02.mp3 | 5.4 | 两边都是我的族人。老师，真的要打吗？ | 两边都是我的族人，老师，真的要打吗？ |
| armies | 3 | 克里希纳 | start-03.mp3 | 9.0 | 先别问打不打。吹响你的法螺——让两军，也让你自己，听清这一刻。 | Do not ask yet whether to fight. Blow your conch. Let both armies and let yourself hear this moment clearly. |
| armies | 4 | 克里希纳 | armies-01.mp3 | 10.4 | 你要的，我照办了——战车就停在两军之间。看吧，看清你要面对的是谁。 | As you wished, I have done it. The chariot stands between the two armies. Look, see clearly who it is you must face. |
| armies | 5 | 旁白（全胜） | armies-02.mp3 | 11.1 | 对面阵中：白须的毗湿摩、授业的德罗纳、还有从小一起长大的堂兄弟们。点认他们——一个一个来。 | 对面正中，白须的皮什摩，授业的德罗纳，还有从小一起长大的堂兄弟们，点认他们，一个一个来。 |
| armies | 6 | 阿周那 | armies-03.mp3 | 8.0 | 我的手在抖……甘迪瓦滑下去了。口干，心乱，我站不稳了。 | 我的手在抖，甘迪瓦滑下去了，口干，心乱，我站不稳了。 |
| bowdown | 1 | 阿周那 | bowdown-01.mp3 | 8.9 | 我怎么能对祖父和老师放箭？他们值得我供养。宁可乞食而生，我也不杀他们。 | 我怎么能对祖父和老师放箭，他们值得我供养。宁可乞食而生，我也不杀他们。 |
| bowdown | 2 | 阿周那 | bowdown-02.mp3 | 11.6 | 杀了亲人，就算赢了，又有什么乐趣？家破了，法灭了，剩下的是什么？ | 杀了几人，就算赢了，又有什么乐趣？家破了，族灭了，剩下的是什么？ |
| bowdown | 3 | 克里希纳 | bowdown-03.mp3 | 7.4 | 这样的关头，你怎么能被沮丧击倒？抛开这微不足道的软弱——站起来。 | At such a moment, how can you be struck down by despair? Cast off this petty weakness. Arise, |
| bowdown | 4 | 旁白（全胜） | bowdown-04.mp3 | 9.4 | 阿周那把弓放到一旁，坐进战车。他还有最后一句话要说——由你替他说出口。 | 阿囧把弓放在一旁，坐进战车，他还有最后一句话要说，由你替他说出口。 |
| bowdown | 5 | 阿周那 | bowdown-05.mp3 | 8.7 | 我的心被怜悯搅乱，我分不清什么是对的。我是你的弟子，请你教我。 | 我的心被怜悯搅乱，我分不清什么是对的。我是你的弟子，请你教我。 |
| bowdown | 6 | 克里希纳 | bowdown-06.mp3 | 5.1 | 好。你先放下了自己的答案——那我们，从头说起。 | Good, you have first set down your own answer, then let us begin from the beginning. |
| heart | 1 | 克里希纳 | heart-01.mp3 | 10.2 | 你说着智者的话，却在为不值得悲伤的悲伤。智者，既不为生者悲伤，也不为死者悲伤。 | You speak words of wisdom, yet you grieve for what is not worthy of grief. The wise grieve neither for the living nor for the dead. |
| heart | 2 | 克里希纳 | heart-02.mp3 | 8.5 | 灵魂不生，也不灭；不被武器切割，不被火焚烧，不被水浸湿，不被风吹干。 | The soul is never born and never dies. Weapons cannot cut it, fire cannot burn it, water cannot wet it, wind cannot dry it. |
| heart | 3 | 克里希纳 | heart-03.mp3 | 14.8 | 就像人脱下旧衣、换上新衣——灵魂脱下旧身，走向新身。看看车旁那件旧衣吧。 | As a man casts off worn-out clothes and puts on new ones, so the soul casts off the old body and moves to a new one. Look at that old garment beside the chariot. |
| heart | 4 | 阿周那 | heart-04.mp3 | 6.5 | ……如果人不会真正消失，那我刚才在怕什么？ | 如果人不会真正消失，那我刚才在怕什么？ |
| heart | 5 | 克里希纳 | steady-01.mp3 | 12.5 | 前面说的是「看清」。现在说「怎么做」：在这条路上，努力不会白费，一小步也能救你脱离大恐惧。 | What came before was about seeing clearly. Now, how to act. On this path, no effort is ever wasted, even a small step can save you from great fear. |
| heart | 6 | 阿周那 | steady-02.mp3 | 8.6 | 那……心意稳定、安住下来的人，是什么样子？他怎么说话，怎么坐，怎么走？ | 那，心意稳定安住下来的人是什么样子？他怎么说话，怎么做，怎么走？ |
| heart | 7 | 克里希纳 | steady-03.mp3 | 12.4 | 苦来不扰，乐来不贪；无执、无惧、无怒。如龟收四肢，他把感官从对象上收回来。 | Unmoved by sorrow, not greedy for joy, free of attachment, fear, and anger, as a tortoise draws in its limbs, he draws his senses back from their objects. |
| heart | 8 | 克里希纳 | steady-04.mp3 | 11.1 | 江河都流入海，海满而不溢——欲望流入他，他却安然。这样的人，得到安宁。 | All rivers flow into the ocean, yet the ocean stays full and still. So desires flow into him, and he remains at peace. Such a one finds peace. |
| action | 1 | 克里希纳 | action-01.mp3 | 8.2 | 现在把第二章埋下的种子展开：你有权支配的，只是行动本身，永远不是行动的结果。 | Now, the seed planted in the second chapter unfolds, you have a right to the action alone, never to its fruits. |
| action | 2 | 克里希纳 | action-02.mp3 | 9.1 | 不要让结果成为你行动的动机，也不要执着于不行动。该做的事，做了，就放下。 | Do not let the fruits be your motive for acting, and do not cling to inaction either. Do what must be done, and then let it go. |
| action | 3 | 阿周那 | action-03.mp3 | 9.6 | 箭囊里少了三支箭——是刚才手抖时掉的。先把箭拾回来，再谈上路。 | 箭囊里少了三支箭，是刚才手抖时掉的。先把箭拾回来，再谈上路。 |
| mind | 1 | 克里希纳 | mind-01.mp3 | 12.6 | 战场不只在外面。听好：心智抬升自己的人，是自己的朋友；心智放任自己沉下去的人，是自己的敌人。 | The battlefield is not only outside. Listen well. One who lifts himself by his own mind is his own friend. One who lets his mind sink is his own enemy. |
| mind | 2 | 克里希纳 | mind-02.mp3 | 7.1 | 心跑到哪里，就从哪里一次次把它带回来，安住于一处。来，跟着呼吸，做四次。 | Wherever the mind runs to, bring it back from there, again and again, and rest it in one place. Come, follow the breath, four times. |
| mind | 3 | 阿周那 | mind-03.mp3 | 7.3 | ……慢下来了。原来心也可以像马一样，先让它站稳。 | 哇，买下来了。原来心也可以像马一样，先让她站稳。 |
| vishva | 1 | 阿周那 | vishva-01.mp3 | 7.6 | 你讲的一切，我信了。但我想亲眼看——让我看你的宇宙之身吧。 | 你讲的一切我信了，但我想亲眼看，让我看你的宇宙之身吧。 |
| vishva | 2 | 克里希纳 | vishva-02.mp3 | 5.9 | 好。我给你天眼——看吧，帕尔塔。整个宇宙，在一身之中。 | I give you the divine eye. Behold, Partha, the whole universe in a single form. |
| vishva | 3 | 阿周那 | vishva-03.mp3 | 12.5 | 无数的面孔、无数的光……没有开始，没有终结。我看见了一切的所在。 | 无数的面孔，无数的光，没有开始，没有终结，我看见了一切的所在。 |
| vishva | 4 | 阿周那 | vishva-04.mp3 | 7.5 | 够了……请收回我熟悉的样子。我的心，回到安宁里了。 | 够了，请收回我熟悉的样子，我的心，回到安宁里了。 |
| final | 1 | 克里希纳 | final-01.mp3 | 4.5 | 把一切都放下，只到我这里来。不要悲伤——我说的，是这句。 | Lay everything down and come to me alone. Do not grieve, this is my word to you. |
| final | 2 | 阿周那 | final-02.mp3 | 13.2 | 我的迷惑消散了。靠着你的恩典，我记起我是谁了。我站稳了，不再动摇——照你的话去做。 | 我的迷惑消散了，靠着你的恩典，我记起我是谁了。我站稳了，不再动摇，照你的话去做。 |
| final | 3 | 旁白（全胜） | final-03.mp3 | 7.9 | 甘迪瓦就在车旁。雾全散了。这一次，由你亲手拾起它。 | 丹蒂花就在车旁，雾全散了。这一次，由你亲手拾起它。 |
| lake | 1 | 旁白（全胜） | lake-01.mp3 | 8.2 | 梵天圣湖。传说梵天曾在这里创世——大战之前，先有一片静水。 | 梵天圣湖，传说梵天曾在这里创世，大战之前，先有一片净水。 |
| lake | 2 | 克里希纳 | lake-02.mp3 | 5.9 | 你看这朵金莲：水涨水落，它只管开。 | Look at this golden lotus, the water rises, the water falls, it simply blooms. |
| stable | 1 | 旁白（全胜） | stable-01.mp3 | 7.8 | 战车营地。四匹白马安静地站着，缰绳在克里希纳手里。 | 战车营地，四匹白马安静地站着，缰绳在克里希那手里。 |
| stable | 2 | 克里希纳 | stable-02.mp3 | 9.5 | 我不替你打仗。但这条路，我陪你走完——上车吧。 | I will not fight this battle for you, but this road I will walk it with you to the very end. Come, take your place on the chariot. |
| revisit | 1 | 克里希纳 | revisit-01.mp3 | 2.9 | 这一站已经走完。雾不会再回到这里。 | This station is complete. The fog will not return here. |
