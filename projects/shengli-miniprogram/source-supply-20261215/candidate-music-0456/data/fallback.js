/* 包内兜底清单（引擎离线/未拉到服务器清单时用）：只带文字与坐标等 essentials
 * ＋胜利街导览图（assets/guide-map.jpg 走 site.guideMap 的本地路径），不带立绘与配音文件。
 * 内容与服务器清单同源（母本 data/stations.js 逐字搬运），结构与 manifest.json 一致。
 * SSOT：店铺相关站名由 shopsMaster 自动生成，勿手改（regen_fallback.py 生成；生成日期 2026-12-11，dataVersion 3）。
 */
module.exports = {
 "version": 0,
 "effective_from": null,
 "effective_to": null,
 "rollout": null,
 "asset_sign": null,
 "site": {
  "id": "shengli",
  "name": {
   "zh": "胜利街",
   "en": "Shengli Street"
  },
  "city": "荆州",
  "title": {
   "zh": "胜利街 · 七站导览",
   "en": "Shengli Street · Seven Stops"
  },
  "subtitle": {
   "zh": "走到站点附近即可打卡集章，不用按顺序",
   "en": "Walk to a stop to check in and collect its stamp — any order"
  },
  "portal": {
   "welcome": {
    "zh": "欢迎来到胜利街，慢慢逛，老街有故事",
    "en": "Welcome to Shengli Street — take your time, every corner has a story"
   },
   "guide": {
    "on": true,
    "title": {
     "zh": "地图导览",
     "en": "Map Guide"
    },
    "sub": {
     "zh": "分层导览图 · 实时定位 · 店铺故事",
     "en": "Layered guide map · live location · shop stories"
    }
   },
   "theme": {
    "primary": "#A7472D",
    "accent": "#B79A62",
    "deep": "#40594B",
    "bg": "#F7F2E7"
   },
   "hero": {
    "on": true,
    "kicker": {
     "zh": "荆州 · 沙市",
     "en": "Jingzhou · Shashi"
    },
    "slogan": {
     "zh": "一条老街，半部沙市史",
     "en": "One old street, half the history of Shashi"
    },
    "slogan2": {
     "zh": "慢慢走，细细看，遇见旧时光",
     "en": "Walk slowly, look closely, meet the old days"
    },
    "tag": {
     "zh": "历史文化街区",
     "en": "Historic District"
    },
    "images": [
     "https://timedoor.cn/show/scenic-content/shengli/assets/scene-start.jpg"
    ]
   },
   "notices": [],
   "quick": [
    {
     "key": "food",
     "on": true,
     "icon": "food",
     "title": {
      "zh": "老街美食",
      "en": "Local Food"
     },
     "route": {
      "type": "web"
     }
    },
    {
     "key": "history",
     "on": true,
     "icon": "arch",
     "title": {
      "zh": "历史人文",
      "en": "History"
     },
     "route": {
      "type": "stations"
     }
    },
    {
     "key": "shops",
     "on": true,
     "icon": "shop",
     "title": {
      "zh": "特色商铺",
      "en": "Shops"
     },
     "route": {
      "type": "web"
     }
    },
    {
     "key": "services",
     "on": true,
     "icon": "sign",
     "title": {
      "zh": "便民服务",
      "en": "Services"
     },
     "route": {
      "type": "web"
     }
    }
   ],
   "stamps": {
    "on": true,
    "title": {
     "zh": "寻迹胜利街",
     "en": "Trace Shengli Street"
    },
    "sub": {
     "zh": "走遍七站，收集专属纪念章",
     "en": "Walk all seven stops and collect their stamps"
    },
    "btnText": {
     "zh": "开始集章",
     "en": "Start Collecting"
    }
   },
   "recommend": {
    "on": true,
    "title": {
     "zh": "老街值得一游",
     "en": "Worth a Visit"
    },
    "moreText": {
     "zh": "查看全部",
     "en": "View All"
    }
   },
   "news": [],
   "newsTitle": {
    "zh": "景区动态",
    "en": "News"
   },
   "welcomePage": {
    "on": true,
    "hero": {
     "on": true,
     "img": "https://static.timedoor.cn/shengli/assets/v3/welcome-poster.jpg"
    },
    "poster": {
     "on": true,
     "imgW": 852,
     "imgH": 2210,
     "hotzone": {
      "x": 0.2,
      "y": 0.542,
      "w": 0.6,
      "h": 0.06
     }
    },
    "bigTitle": {
     "on": true,
     "text": {
      "zh": "胜利街",
      "en": "Shengli Street"
     }
    },
    "seal": {
     "on": true,
     "text": {
      "zh": "沙市",
      "en": "Shashi"
     }
    },
    "slogan": {
     "on": true,
     "text": {
      "zh": "百年老街 · 烟火人家",
      "en": "A Century-Old Street, Alive with Everyday Stories"
     }
    },
    "title": {
     "on": true,
     "text": {
      "zh": "欢迎来到胜利街",
      "en": "Welcome to Shengli Street"
     }
    },
    "body": {
     "on": true,
     "text": {
      "zh": "欢迎来到胜利街\n在一砖一瓦、一院一巷中\n探寻老沙市的市井烟火与岁月故事",
      "en": "Welcome to Shengli Street\nAmid every brick, courtyard and lane\nlie the everyday life and tales of old Shashi"
     }
    },
    "intro": {
     "on": false,
     "text": {
      "zh": "胜利街原名九十埠街，俗称九十埠，建在长江边的古堤（寸金堤）上，因岸边多埠头得名；明清时商铺密集，名称演变为九十铺。街西起管家牌楼、东至青龙观，全长约1.8公里，原为青石板路面，是沙市最老的街道之一、湖北省第一批历史文化街区。2026年10月1日，改造后的九十埠首开区正式开街（东至江汉南路、西至高家巷、北至胜利后街，约10600平方米），首批进驻24家商户。",
      "en": ""
     }
    },
    "button": {
     "text": {
      "zh": "开启老街之旅",
      "en": "Begin the Old Street Journey"
     }
    },
    "strip": {
     "on": true,
     "items": [
      {
       "icon": "🗺",
       "text": {
        "zh": "老街地图",
        "en": "Old Street Map"
       },
       "target": "guide"
      },
      {
       "icon": "🏠",
       "text": {
        "zh": "老宅故事",
        "en": "Old House Stories"
       },
       "target": "guide"
      },
      {
       "icon": "📖",
       "text": {
        "zh": "市井往事",
        "en": "Tales of the Town"
       },
       "target": "guide"
      },
      {
       "icon": "🎭",
       "text": {
        "zh": "沉浸体验",
        "en": "Immersive Tales"
       },
       "target": "guide"
      },
      {
       "icon": "☕",
       "text": {
        "zh": "书食集",
        "en": "Books & Bites"
       },
       "target": "guide"
      }
     ]
    },
    "footer": {
     "on": true,
     "img": "https://timedoor.cn/show/scenic-content/shengli/assets/welcome-footer.jpg"
    },
    "festival": {
     "on": false,
     "name": "",
     "welcomeText": "",
     "primaryColor": "",
     "accentColor": "",
     "motif": ""
    }
   },
   "menu": [
    {
     "key": "tour",
     "on": true,
     "icon": "🏮",
     "title": {
      "zh": "纪念章 · 集章之旅",
      "en": "Stamps · Collection Tour"
     },
     "sub": {
      "zh": "七站导览图 · 走到站点附近打卡集章",
      "en": "Seven stops · check in on site to collect stamps"
     }
    },
    {
     "key": "avatar",
     "on": true,
     "icon": "🎭",
     "title": {
      "zh": "我的定位小人",
      "en": "My Guide Figure"
     },
     "sub": {
      "zh": "头像 / 性别 / 生日，自愿完善",
      "en": "Avatar / gender / birthday — optional"
     }
    },
    {
     "key": "team",
     "on": true,
     "icon": "👥",
     "title": {
      "zh": "结伴同行",
      "en": "Walk Together"
     },
     "sub": {
      "zh": "和同伴一起走完这条街",
      "en": "Walk this street with companions"
     }
    },
    {
     "key": "activity",
     "on": false,
     "icon": "🎉",
     "title": {
      "zh": "今日活动",
      "en": "Today's Events"
     },
     "sub": {
      "zh": "街区活动与优惠",
      "en": "Street events and offers"
     }
    },
    {
     "key": "timegate",
     "on": false,
     "icon": "🕰",
     "title": {
      "zh": "时光门故事",
      "en": "Time Gate Stories"
     },
     "sub": {
      "zh": "穿越老街，听当年人讲当年事",
      "en": "Step back in time and hear their stories"
     }
    },
    {
     "key": "services",
     "on": true,
     "icon": "🧭",
     "title": {
      "zh": "便民服务",
      "en": "Visitor Services"
     },
     "sub": {
      "zh": "卫生间 · 游客服务中心 · 出入口",
      "en": "Restrooms · visitor center · entrances"
     }
    }
   ]
  },
  "guideMap": "/assets/guide-map.jpg",
  "features": {
   "team": false
  },
  "center": {
   "lat": 30.30415,
   "lng": 112.25385
  },
  "themeColor": "#b3541e",
  "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/bgm.mp3",
  "shareText": null,
  "cardText": null,
  "finalLockedText": {
   "zh": "集齐前六枚纪念章后，老井终章开启",
   "en": "Collect the first six stamps to unlock the Old Well finale"
  },
  "allDoneText": {
   "zh": "七站走遍，老街走完！",
   "en": "All seven stops walked — the whole street, done!"
  },
  "checkin": {
   "radiusM": 5,
   "accMax": 40,
   "winMs": 45000,
   "maxSamples": 60,
   "minSamples": 3,
   "confirmNeed": 3
  }
 },
 "stations": [
  {
   "id": "start",
   "seq": 1,
   "name": {
    "zh": "九十埠 · 壁画墙",
    "en": "Jiushibu · The Mural Wall"
   },
   "shortName": {
    "zh": "九十埠",
    "en": "Jiushibu"
   },
   "lat": 30.30394,
   "lng": 112.254241,
   "mx": 52.5,
   "my": 64.1,
   "gateEra": {
    "zh": "百年前",
    "en": "a hundred years ago"
   },
   "icon": "🧱",
   "hook": {
    "zh": "启程站：在九十埠壁画墙前推开时光门，领纪念章册",
    "en": "Start: push open the Time Gate at the Jiushibu mural wall and take the stamp book"
   },
   "story": {
    "zh": "「九十埠」三个大字竖排写在一面山墙上——整面墙是一幅黑白老街壁画，画里是当年的石板街、老店铺和人力车；画外的广场上铺着石板地，立着一圈环形石凳，一棵大树撑着钢架站在墙前。街对面白楼的檐下挂着一排纸灯笼，其中一只印着「胜利街」，楼身上写着：「忆一巷老砖墙里的烟火气。」这面墙，就是整条街的门面。",
    "en": "“Jiushibu” stands in tall characters down a gable wall — the whole wall is a black-and-white mural of the old street: stone lanes, old shopfronts and rickshaws. Outside the painting, the plaza is paved with stone slabs, ringed with round stone stools, and a great tree stands before the wall in a steel brace. Across the street, paper lanterns hang under a white building’s eaves — one of them printed “Shengli Street” — and the wall reads: “Remember the everyday warmth inside an alley of old brick.” This wall is the face of the whole street."
   },
   "storySegs": {
    "zh": [
     "「九十埠」三个大字竖排写在一面山墙上——整面墙是一幅黑白老街壁画，画里是当年的石板街、老店铺和人力车；",
     "画外的广场上铺着石板地，立着一圈环形石凳，一棵大树撑着钢架站在墙前。",
     "街对面白楼的檐下挂着一排纸灯笼，其中一只印着「胜利街」，楼身上写着：「忆一巷老砖墙里的烟火气。」这面墙，就是整条街的门面。"
    ],
    "en": [
     "“Jiushibu” stands in tall characters down a gable wall — the whole wall is a black-and-white mural of the old street: stone lanes, old shopfronts and rickshaws.",
     "Outside the painting, the plaza is paved with stone slabs, ringed with round stone stools, and a great tree stands before the wall in a steel brace.",
     "Across the street, paper lanterns hang under a white building’s eaves — one of them printed “Shengli Street” — and the wall reads: “Remember the everyday warmth inside an alley of old brick.” This wall is the face of the whole street."
    ]
   },
   "place": {
    "zh": "胜利街入口 · 九十埠",
    "en": "Shengli Street Entrance · Jiushibu"
   },
   "stamp": {
    "zh": "启程",
    "en": "Departure"
   },
   "quiz": [
    {
     "type": "quiz",
     "q": {
      "zh": "帮引路人把新灯笼挂上檐——先认出哪一只是要挂的灯笼。",
      "en": "Help the guide hang the new lantern — first pick the right one."
     },
     "options": {
      "zh": [
       "🏮 素面白纸灯笼",
       "🏮 印着「胜利街」的纸灯笼",
       "🏮 大红绸灯笼"
      ],
      "en": [
       "🏮 A plain white paper lantern",
       "🏮 The paper lantern printed “Shengli Street”",
       "🏮 A big red silk lantern"
      ]
     },
     "answer": 1,
     "explain": {
      "zh": "引路人眯眼点头：「对，就是它——『胜利街』三个字一挂上去，客就找得到门。」",
      "en": "The guide nods, eyes narrowed: “That’s the one — once ‘Shengli Street’ hangs up there, guests can find the door.”"
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "引路人又问：早年间，这一带的人过江，靠的是什么？",
      "en": "The guide asks on: in the early days, how did folk around here cross the river?"
     },
     "options": {
      "zh": [
       "开汽车过桥",
       "靠摆渡船，从埠头上船下船",
       "坐缆车过江"
      ],
      "en": [
       "Driving cars over a bridge",
       "By ferry boat, boarding at the wharf",
       "Riding a cable car across"
      ]
     },
     "answer": 1,
     "explain": {
      "zh": "引路人一拍大腿：「对喽！埠就是码头——人也渡，货也渡，一条街的日子，都是从埠头上渡出来的。」",
      "en": "The guide slaps his thigh: “Right! A bu is a wharf — people crossed, goods crossed; the life of a whole street was ferried out from this wharf.”"
     }
    }
   ],
   "npc": {
    "name": {
     "zh": "码头引路人",
     "en": "The Wharf Guide"
    },
    "role": {
     "zh": "九十埠码头引路人（虚构演绎）",
     "en": "Guide of the Jiushibu wharf (a fictional portrayal)"
    },
    "img": ""
   },
   "greet": {
    "zh": "后生，头一回进胜利街吧？——哦，你是从时光门里来的。这九十埠是整条街的门脸，老汉我在这儿迎了一辈子人。想先听听这地方的来历吗？",
    "en": "First time into Shengli Street, young traveller? — Ah, you came through the Time Gate. Jiushibu is the face of this whole street; I have greeted people here all my life. Would you hear how this place came to be?"
   },
   "audio": [],
   "audio_low": [],
   "video": "",
   "pano": "",
   "gallery": [],
   "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/scene-mural.mp3",
   "merchant": {
    "name": {
     "zh": "",
     "en": ""
    },
    "redeem_note": {
     "zh": "",
     "en": ""
    },
    "share_ratio": null
   }
  },
  {
   "id": "house240",
   "seq": 2,
   "name": {
    "zh": "胜利街 119 号 · 老宅",
    "en": "No. 119 Shengli Street · The Old House"
   },
   "shortName": {
    "zh": "119号老宅",
    "en": "No. 119 House"
   },
   "lat": 30.303944,
   "lng": 112.253769,
   "mx": 34.3,
   "my": 53.9,
   "gateEra": {
    "zh": "清代",
    "en": "the Qing dynasty"
   },
   "icon": "🏠",
   "hook": {
    "zh": "找物：找到「保障荆江」匾、典当老招牌和 1914 年的老纸币",
    "en": "Find: the “Guarding the Jingjiang” plaque, the old pawnshop sign and a banknote from 1914"
   },
   "story": {
    "zh": "119 号是清代民居：介绍牌上写着，通面阔 9.26 米、进深 40.66 米，面积 380 平方米，坐南朝北，五进四重、五座院落，天井里墁着青条石。上世纪 90 年代，这里是「119 号杂货副食店」——油盐酱醋、针头线脑一应俱全，临街还开过便民理发按摩店。如今院子修旧如旧，办成了小展陈：大门横匾写着「保障荆江」，墙上挂着老地图、老纸币和「恒昇典當」的老招牌。",
    "en": "No. 119 is a Qing-dynasty house. Its board reads: 9.26 m wide, 40.66 m deep, 380 m² in all, facing north, five courtyards deep with bluestone-paved wells of sky between them. In the 1990s this was the “No. 119 Grocery” — oil, salt, sauce, vinegar, needles and thread — with a barber-and-massage shop by the street. Restored as it was, the house is now a small exhibition: the gate plaque reads “Guarding the Jingjiang”, and the walls carry old maps, an old banknote and the sign of the Hengsheng pawnshop."
   },
   "storySegs": {
    "zh": [
     "119 号是清代民居：介绍牌上写着，通面阔 9.26 米、进深 40.66 米，面积 380 平方米，坐南朝北，五进四重、五座院落，天井里墁着青条石。",
     "上世纪 90 年代，这里是「119 号杂货副食店」——油盐酱醋、针头线脑一应俱全，临街还开过便民理发按摩店。",
     "如今院子修旧如旧，办成了小展陈：大门横匾写着「保障荆江」，墙上挂着老地图、老纸币和「恒昇典當」的老招牌。"
    ],
    "en": [
     "No. 119 is a Qing-dynasty house. Its board reads: 9.26 m wide, 40.66 m deep, 380 m² in all, facing north, five courtyards deep with bluestone-paved wells of sky between them.",
     "In the 1990s this was the “No. 119 Grocery” — oil, salt, sauce, vinegar, needles and thread — with a barber-and-massage shop by the street.",
     "Restored as it was, the house is now a small exhibition: the gate plaque reads “Guarding the Jingjiang”, and the walls carry old maps, an old banknote and the sign of the Hengsheng pawnshop."
    ]
   },
   "place": {
    "zh": "胜利街 119 号老宅（清代民居）",
    "en": "The No. 119 Old House (a Qing-dynasty residence)"
   },
   "stamp": {
    "zh": "石板",
    "en": "Bluestone"
   },
   "quiz": [
    {
     "type": "quiz",
     "q": {
      "zh": "客人递来票子。哪一张是 1914 年湖北省银行的 100 铜元票？（票面编号 L1881269）",
      "en": "The guest hands over a note. Which is the 1914 Hupeh Provincial Bank 100-copper-cent note? (Serial L1881269)"
     },
     "options": {
      "zh": [
       "🧧 盖着红印的当票",
       "🪙 一串制钱铜钱",
       "🎫 1914 年湖北省银行 100 铜元票",
       "📜 杂货店的赊账单"
      ],
      "en": [
       "🧧 A pawn ticket with a red seal",
       "🪙 A string of copper cash",
       "🎫 1914 Hupeh Bank 100-copper-cent note",
       "📜 A grocery credit slip"
      ]
     },
     "answer": 2,
     "explain": {
      "zh": "先生凑近看了看：「1914 年，湖北省银行，100 铜元，编号 L1881269——是真票。好眼力。」",
      "en": "The accountant leans in: “1914, Hupeh Provincial Bank, 100 copper cents, serial L1881269 — genuine. A fine eye.”"
     }
    }
   ],
   "npc": {
    "name": {
     "zh": "账房先生",
     "en": "The Accountant"
    },
    "role": {
     "zh": "老宅账房先生（虚构演绎）",
     "en": "Accountant of the old house (a fictional portrayal)"
    },
    "img": ""
   },
   "greet": {
    "zh": "客官里边请——这院子五进四重，账房在第二进。今日登门，是结账，还是听听这老宅的旧事？",
    "en": "Step in, traveller — five courtyards deep, and the ledger room is in the second. Have you come to settle an account, or to hear the old house’s tales?"
   },
   "audio": [],
   "audio_low": [],
   "video": "",
   "pano": "",
   "gallery": [],
   "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/scene-accounting.mp3",
   "merchant": {
    "name": {
     "zh": "",
     "en": ""
    },
    "redeem_note": {
     "zh": "",
     "en": ""
    },
    "share_ratio": null
   }
  },
  {
   "id": "hengchunmao",
   "seq": 3,
   "name": {
    "zh": "麒麟轩 · 原义成生药铺",
    "en": "Qilinxuan · The Old Yichengsheng Pharmacy"
   },
   "shortName": {
    "zh": "麒麟轩",
    "en": "Qilinxuan"
   },
   "lat": 30.303952,
   "lng": 112.253612,
   "mx": 28.3,
   "my": 46.2,
   "gateEra": {
    "zh": "同治八年（1869）",
    "en": "1869"
   },
   "icon": "💊",
   "hook": {
    "zh": "守店滞兽拦路：答对两题，进店看古玩旧书",
    "en": "A shop-guard wraith blocks the way: answer 2 questions right to browse the antiques"
   },
   "story": {
    "zh": "麒麟轩在胜利街 115 号，门头挂着文物牌——未定级不可移动文物「义成生药铺」。说明牌上写着：药铺是同治八年（1869 年）嘉鱼武昌帮商人李弼恭创办的，前堂卖药、后堂制药，旧时实力仅次于恒春茂；这栋中西合璧的三层老楼，顶层正中还塑着一颗五角星。如今药铺成了古玩旧物店：博古架上瓷瓶林立，旧书成堆，门口立着一对描金大瓷瓶。",
    "en": "Qilinxuan, at No. 115 Shengli Street, carries a heritage plaque — the ungraded immovable relic “Yichengsheng Pharmacy”. Its board tells the story: founded in 1869 by Li Bigong, a Jiayu merchant of the Wuchang guild, selling medicine in the front hall and making it in the back — in its day second only to Hengchunmao. The three-storey house mixes Chinese and Western styles, with a five-pointed star moulded at the top centre. Today the pharmacy is an antique and old-book shop: curio shelves of porcelain, piles of old books, and a pair of gilt vases standing in the doorway."
   },
   "storySegs": {
    "zh": [
     "麒麟轩在胜利街 115 号，门头挂着文物牌——未定级不可移动文物「义成生药铺」。",
     "说明牌上写着：药铺是同治八年（1869 年）嘉鱼武昌帮商人李弼恭创办的，前堂卖药、后堂制药，旧时实力仅次于恒春茂；",
     "这栋中西合璧的三层老楼，顶层正中还塑着一颗五角星。如今药铺成了古玩旧物店：博古架上瓷瓶林立，旧书成堆，门口立着一对描金大瓷瓶。"
    ],
    "en": [
     "Qilinxuan, at No. 115 Shengli Street, carries a heritage plaque — the ungraded immovable relic “Yichengsheng Pharmacy”.",
     "Its board tells the story: founded in 1869 by Li Bigong, a Jiayu merchant of the Wuchang guild, selling medicine in the front hall and making it in the back — in its day second only to Hengchunmao.",
     "The three-storey house mixes Chinese and Western styles, with a five-pointed star moulded at the top centre. Today the pharmacy is an antique and old-book shop: curio shelves of porcelain, piles of old books, and a pair of gilt vases standing in the doorway."
    ]
   },
   "place": {
    "zh": "麒麟轩 · 原义成生药铺（胜利街 115 号）",
    "en": "Qilinxuan · the old Yichengsheng Pharmacy (No. 115 Shengli Street)"
   },
   "stamp": {
    "zh": "药香",
    "en": "Herbs"
   },
   "quiz": [
    {
     "type": "quiz",
     "q": {
      "zh": "药称好了。客人问：「后堂那台带轮子的石碾，是做什么的？」该怎么答？",
      "en": "The weighing is done. The guest asks: “That stone roller with a wheel in the back room — what is it for?” How do you answer?"
     },
     "options": {
      "zh": [
       "那是药碾，把药材碾成细粉用的——前店后厂，后堂制药就靠它",
       "那是称药的大秤，称整包药材用的",
       "那是熬药的炉子，点了火就能煮"
      ],
      "en": [
       "It’s the herb roller, for grinding medicine to powder — the back workshop made medicine with it",
       "It’s a big scale for weighing whole sacks of herbs",
       "It’s a stove for decocting medicine"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "掌柜捋须点头：「答对了。前堂卖药，后堂制药——药碾碾过的药，才好入方。」",
      "en": "The keeper strokes his beard: “Right. Medicine sold in front, made in the back — herbs ground by the roller go into the prescriptions.”"
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "麒麟轩的前身是什么老字号？",
      "en": "What old house stood here before Qilinxuan?"
     },
     "options": {
      "zh": [
       "义成生药铺",
       "恒春茂药店",
       "李义顺斋铺"
      ],
      "en": [
       "The Yichengsheng pharmacy",
       "The Hengchunmao pharmacy",
       "The Liyishunzhai shop"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "门头文物牌和说明牌都写着「义成生药铺」；恒春茂是当年比它更大的一家，李义顺斋铺是 109 号的同源后人店。",
      "en": "The heritage plaque and the board both say “Yichengsheng Pharmacy”. Hengchunmao was the bigger rival of its day; Liyishunzhai at No. 109 is a descendant shop of the same family."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "麒麟轩现在主营什么？",
      "en": "What does Qilinxuan deal in today?"
     },
     "options": {
      "zh": [
       "古玩旧物",
       "中药",
       "牛肉面"
      ],
      "en": [
       "Antiques and old goods",
       "Chinese medicine",
       "Beef noodles"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "如今店里是博古架、瓷器和旧书，药铺已经成为往事。",
      "en": "Today the shop holds curio shelves, porcelain and old books — the pharmacy is a memory."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "麒麟轩的门牌是胜利街几号？",
      "en": "What is Qilinxuan’s door number on Shengli Street?"
     },
     "options": {
      "zh": [
       "115 号",
       "119 号",
       "220-1 号"
      ],
      "en": [
       "No. 115",
       "No. 119",
       "No. 220-1"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "说明牌上写着：义成生药铺位于胜利街南侧 115 号。",
      "en": "The board says the Yichengsheng pharmacy stands at No. 115, on the south side of Shengli Street."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "门口左门洞里立着一对大瓷瓶，其中描金龙纹的那一只是什么底色？",
      "en": "A pair of great vases stands in the left doorway. What is the ground colour of the one with gilt dragons?"
     },
     "options": {
      "zh": [
       "深蓝色",
       "大红色",
       "月白色"
      ],
      "en": [
       "Deep blue",
       "Bright red",
       "Moon white"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "左门洞里立着深蓝黑釉描金龙纹大瓷瓶，旁边是粉彩人物纹大瓷筒瓶——站在门口就能看见。",
      "en": "The left doorway holds a deep-blue, black-glazed vase with gilt dragons, beside a famille-rose vase painted with figures — visible right from the door."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "这栋三层老楼的顶层正中，塑着什么图案？",
      "en": "What motif is moulded at the top centre of this three-storey house?"
     },
     "options": {
      "zh": [
       "五角星",
       "葫芦",
       "铜钱"
      ],
      "en": [
       "A five-pointed star",
       "A gourd",
       "A copper coin"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "说明牌「老宅风貌」写着：顶层中心塑有五角星。",
      "en": "The board’s “The Old House” section says a five-pointed star is moulded at the top centre."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "义成生药铺是哪一年创办的？",
      "en": "In which year was the Yichengsheng pharmacy founded?"
     },
     "options": {
      "zh": [
       "同治八年（1869 年）",
       "1914 年",
       "1942 年"
      ],
      "en": [
       "1869",
       "1914",
       "1942"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "说明牌「烟火往事」写着：同治八年（1869 年），嘉鱼武昌帮商人李弼恭创办。1914 年是隔壁院里老纸币的年份，1942 年是老地图的年份。",
      "en": "The board says it was founded in 1869 by Li Bigong of the Wuchang guild. 1914 is the year on the old banknote next door; 1942 is the year of the old map."
     }
    }
   ],
   "npc": {
    "name": {
     "zh": "药铺掌柜",
     "en": "The Pharmacy Keeper"
    },
    "role": {
     "zh": "义成生药铺掌柜（虚构演绎）",
     "en": "Keeper of the Yichengsheng Pharmacy (a fictional portrayal)"
    },
    "img": ""
   },
   "greet": {
    "zh": "客官，抓药还是看古玩？——哦，看你这眼神，是穿过时光门来的吧。这义成生药铺的旧事，想听听吗？",
    "en": "Medicine or antiques, traveller? — Ah, by your look, you came through the Time Gate. Would you hear the old tales of Yichengsheng?"
   },
   "audio": [],
   "audio_low": [],
   "video": "",
   "pano": "",
   "gallery": [],
   "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/scene-pharmacy.mp3",
   "merchant": {
    "name": {
     "zh": "",
     "en": ""
    },
    "redeem_note": {
     "zh": "",
     "en": ""
    },
    "share_ratio": null
   }
  },
  {
   "id": "laozihao",
   "seq": 4,
   "name": {
    "zh": "老曾牛铺",
    "en": "Old Zeng Beef Pot Shop"
   },
   "shortName": {
    "zh": "老曾牛铺",
    "en": "Old Zeng"
   },
   "lat": 30.304049,
   "lng": 112.253673,
   "mx": 32.9,
   "my": 40.9,
   "icon": "🍲",
   "hook": {
    "zh": "收集：集齐老铺三样——木匾、牛腩锅和门前餐车",
    "en": "Collect: the old shop’s three marks — wooden plaque, beef pot and the food cart"
   },
   "story": {
    "zh": "胜利街 220-1 号的「老曾牛鋪」，木匾是书法字，末字还是繁体的「鋪」。店里出餐口挂着横匾，自称「沙市第一牛腩锅子」，右下角盖着一枚「中华美食」红印；门口停着一辆售卖餐车，车身写着「沙市第一锅 · 把日子煮得热气腾腾」，五种口味任选。店堂里挂着成组的老照片：城门洞下下象棋的老人、牌楼前的石狮子，都是老沙市的模样。",
    "en": "At No. 220-1 stands the “Old Zeng Beef Pot Shop” — its wooden plaque is calligraphy, the last character still in traditional form. Over the serving hatch hangs its own boast, “Shashi’s No. 1 Beef-Brisket Pot”, with a red “Chinese Cuisine” seal stamped at the corner. A food cart waits at the door lettered “Shashi’s No. 1 Pot — simmering life till it steams”, with five flavours to choose from. Inside hang framed old photographs: elders playing chess under a city gate, a stone lion before a memorial arch — old Shashi, looking back."
   },
   "storySegs": {
    "zh": [
     "胜利街 220-1 号的「老曾牛鋪」，木匾是书法字，末字还是繁体的「鋪」。",
     "店里出餐口挂着横匾，自称「沙市第一牛腩锅子」，右下角盖着一枚「中华美食」红印；",
     "门口停着一辆售卖餐车，车身写着「沙市第一锅 · 把日子煮得热气腾腾」，五种口味任选。店堂里挂着成组的老照片：城门洞下下象棋的老人、牌楼前的石狮子，都是老沙市的模样。"
    ],
    "en": [
     "At No. 220-1 stands the “Old Zeng Beef Pot Shop” — its wooden plaque is calligraphy, the last character still in traditional form.",
     "Over the serving hatch hangs its own boast, “Shashi’s No. 1 Beef-Brisket Pot”, with a red “Chinese Cuisine” seal stamped at the corner.",
     "A food cart waits at the door lettered “Shashi’s No. 1 Pot — simmering life till it steams”, with five flavours to choose from. Inside hang framed old photographs: elders playing chess under a city gate, a stone lion before a memorial arch — old Shashi, looking back."
    ]
   },
   "place": {
    "zh": "老曾牛鋪（胜利街 220-1 号）",
    "en": "Old Zeng Beef Shop (No. 220-1 Shengli Street)"
   },
   "stamp": {
    "zh": "老号",
    "en": "Old House"
   },
   "quiz": [
    {
     "type": "quiz",
     "q": {
      "zh": "开市前先擦匾——认出哪一块是「沙市第一牛腩锅子」的横匾。",
      "en": "Before opening, polish the plaque — pick out the horizontal “Shashi’s First Beef-Brisket Pot” plaque."
     },
     "options": {
      "zh": [
       "🪧 书法木匾「老曾牛鋪」",
       "🛒 门前餐车的车身字",
       "🏮 横匾「沙市第一牛腩锅子」（角上盖着「中华美食」红印）"
      ],
      "en": [
       "🪧 The calligraphy plaque “Old Zeng Beef Shop”",
       "🛒 The lettering on the selling cart",
       "🏮 The horizontal plaque “Shashi’s First Beef-Brisket Pot” (red “Chinese Delicacy” seal in the corner)"
      ]
     },
     "answer": 2,
     "explain": {
      "zh": "老曾竖起大拇指：「对！就是这块——红印在角上，擦得锃亮，开市！」",
      "en": "Old Zeng gives a thumbs-up: “That’s it — red seal in the corner. Polish it bright: we’re open!”"
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "客人进门就问：你家牛腩锅子有几种口味？怎么报才对？",
      "en": "A guest walks in and asks: how many flavours does the brisket pot come in? Call them right."
     },
     "options": {
      "zh": [
       "只有原味和麻辣两种",
       "原味、微辣、中辣、麻辣、香辣，五种都有",
       "甜口、咸口、酸口三种"
      ],
      "en": [
       "Only two: original and numbing-hot",
       "Five: original, mild, medium, numbing-hot and fragrant-hot",
       "Three: sweet, salty and sour"
      ]
     },
     "answer": 1,
     "explain": {
      "zh": "老曾哈哈一笑：「报得一字不差！五种口味，能吃辣的、不能吃辣的，都照顾到了。」",
      "en": "Old Zeng laughs: “Word-perfect! Five flavours — something for every tongue, hot or not.”"
     }
    }
   ],
   "npc": {
    "name": {
     "zh": "老曾掌柜",
     "en": "Keeper Zeng"
    },
    "role": {
     "zh": "老曾牛鋪掌柜（虚构演绎）",
     "en": "Keeper of the Old Zeng Beef Shop (a fictional portrayal)"
    },
    "img": ""
   },
   "greet": {
    "zh": "来啦？锅里的牛腩正咕嘟着呢——哦，看你这身打扮，是打时光门里来的稀客。老曾牛鋪的门道，想不想听老曾给你说道说道？",
    "en": "Come in! The brisket is bubbling in the pot — ah, by your dress, a rare guest through the Time Gate. Shall Old Zeng tell you the ways of this shop?"
   },
   "audio": [],
   "audio_low": [],
   "video": "",
   "pano": "",
   "gallery": [],
   "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/scene-beefshop.mp3",
   "merchant": {
    "name": {
     "zh": "",
     "en": ""
    },
    "redeem_note": {
     "zh": "",
     "en": ""
    },
    "share_ratio": null
   }
  },
  {
   "id": "chaguan",
   "seq": 5,
   "name": {
    "zh": "胜利街茶馆",
    "en": "Shengli Street Teahouse"
   },
   "shortName": {
    "zh": "茶馆",
    "en": "Teahouse"
   },
   "lat": 30.304587,
   "lng": 112.254016,
   "mx": 61.7,
   "my": 30.7,
   "icon": "🍵",
   "hook": {
    "zh": "收集：集齐陈列架上的老物件——提梁大茶壶、搪瓷纪念杯、圆筒食盒",
    "en": "Collect: the old things on the display shelf — the great teapot, the enamel cup, the food carrier"
   },
   "story": {
    "zh": "茶馆有两副面孔：临街是修缮后新开的「醒山拾茶」（214-1 号），穿过通道，老院门楣上黑底金字的繁体牌匾写着「勝利街茶館」——这院子是胜利街 214 号民居，未定级不可移动文物、荆州市历史建筑。院里有茅草顶的竹棚舞台，黑板上写着「喝茶听戏」：快板、戏法、变脸轮番上演，晚上还有吐火；一客一茶，无限续水。灯笼上写着「戏里戏外」「胜在快活」。",
    "en": "The teahouse has two faces: on the street, the newly opened “Xingshan Shicha” (No. 214-1); through the passage, the old courtyard’s lintel carries a black-and-gold plaque in traditional characters — “Shengli Street Teahouse”. The yard is the No. 214 residence, an ungraded immovable relic and a listed Jingzhou historic building. Inside stands a thatched bamboo stage; the blackboard reads “Tea and Theatre”: clapper tales, magic and face-changing in rotation, fire-breathing at night — one tea per guest, endless refills. The lanterns say “In the play, out of the play” and “Joy wins”."
   },
   "storySegs": {
    "zh": [
     "茶馆有两副面孔：临街是修缮后新开的「醒山拾茶」（214-1 号），穿过通道，老院门楣上黑底金字的繁体牌匾写着「勝利街茶館」——这院子是胜利街 214 号民居，未定级不可移动文物、荆州市历史建筑。",
     "院里有茅草顶的竹棚舞台，黑板上写着「喝茶听戏」：快板、戏法、变脸轮番上演，晚上还有吐火；一客一茶，无限续水。",
     "灯笼上写着「戏里戏外」「胜在快活」。"
    ],
    "en": [
     "The teahouse has two faces: on the street, the newly opened “Xingshan Shicha” (No. 214-1); through the passage, the old courtyard’s lintel carries a black-and-gold plaque in traditional characters — “Shengli Street Teahouse”.",
     "The yard is the No. 214 residence, an ungraded immovable relic and a listed Jingzhou historic building.",
     "Inside stands a thatched bamboo stage; the blackboard reads “Tea and Theatre”: clapper tales, magic and face-changing in rotation, fire-breathing at night — one tea per guest, endless refills. The lanterns say “In the play, out of the play” and “Joy wins”."
    ]
   },
   "place": {
    "zh": "胜利街茶馆（胜利街 214 号老院）",
    "en": "Shengli Street Teahouse (the old No. 214 courtyard)"
   },
   "stamp": {
    "zh": "茶香",
    "en": "Tea"
   },
   "quiz": [
    {
     "type": "quiz",
     "q": {
      "zh": "陈列架上，给客人上茶该用哪一件？（想想掌柜的话：壶身带「囍」字的那件）",
      "en": "On the display shelf, which piece serves the tea? (Remember: the one with the double-happiness mark)"
     },
     "options": {
      "zh": [
       "🧳 老皮箱",
       "🫖 白瓷提梁大茶壶",
       "☕ 搪瓷纪念杯",
       "🧺 圆筒提梁食盒"
      ],
      "en": [
       "🧳 Old suitcase",
       "🫖 White porcelain teapot",
       "☕ Enamel cup",
       "🧺 Round food carrier"
      ]
     },
     "answer": 1,
     "explain": {
      "zh": "掌柜点头：「对喽！提梁大茶壶，壶身一个红『囍』字——上茶就得用它。」",
      "en": "The keeper nods: “That’s the one! The great teapot with the red double-happiness — tea is served from it.”"
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "客人落座了。按茶馆黑板上的规矩，该怎么招待？",
      "en": "The guest is seated. By the rule on the teahouse blackboard, how should he be served?"
     },
     "options": {
      "zh": [
       "先看完 19:00 的吐火，再给他上茶",
       "茶水按杯收费，喝完不能续",
       "一客一茶，提梁壶奉上热茶，无限续水"
      ],
      "en": [
       "Let him watch the 19:00 fire-breathing first, then serve tea",
       "Charge per cup, no refills",
       "One tea per guest — serve hot tea from the great pot, refills without end"
      ]
     },
     "answer": 2,
     "explain": {
      "zh": "客人捧着热茶直点头：「这九十埠的茶，喝的是个实在。」掌柜在一旁笑眯了眼。",
      "en": "The guest cradles the hot tea and nods: “Jiushibu tea — honest and true.” The keeper beams beside you."
     }
    }
   ],
   "npc": {
    "name": {
     "zh": "老掌柜",
     "en": "The Old Keeper"
    },
    "role": {
     "zh": "胜利街茶馆掌柜（虚构演绎）",
     "en": "Keeper of the Shengli Street Teahouse (a fictional portrayal)"
    },
    "img": ""
   },
   "greet": {
    "zh": "客官，来得正巧！这九十埠每日人来人往，想听听当年的故事吗？",
    "en": "Welcome, traveller — perfect timing! Jiushibu bustles all day long. Would you like to hear the tales of those years?"
   },
   "audio": [],
   "audio_low": [],
   "video": "",
   "pano": "",
   "gallery": [],
   "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/scene-teahouse.mp3",
   "merchant": {
    "name": {
     "zh": "",
     "en": ""
    },
    "redeem_note": {
     "zh": "",
     "en": ""
    },
    "share_ratio": null
   }
  },
  {
   "id": "shudian",
   "seq": 6,
   "labelUp": true,
   "name": {
    "zh": "江汉书店书食集",
    "en": "Jianghan Bookstore · SHOOSH"
   },
   "shortName": {
    "zh": "江汉书店",
    "en": "Bookstore"
   },
   "lat": 30.304444,
   "lng": 112.253715,
   "mx": 54.5,
   "my": 14.1,
   "gateEra": {
    "zh": "清代",
    "en": "the Qing dynasty"
   },
   "icon": "📚",
   "hook": {
    "zh": "找物：找到后院大黑盆里那棵大叶树",
    "en": "Find: the broad-leaf tree in the great black pot in the back yard"
   },
   "story": {
    "zh": "江汉书店开在胜利街 220 号民居里，招牌是「江汉书店 SHOOSH 书食集」。介绍牌上写着：这宅子是清代建筑，面阔三间 11.4 米、进深 51.88 米，前店后宅——它最早是沿街有名的秦家豆铺，天蒙蒙亮就挑水泡豆、推石磨做豆花；秦家的孩子在豆香里长大，后来成了心脑血管专家。如今宅子里是书香：文学书架、儿童读物区，后院摆着藤椅茶几，还有一棵种在大黑盆里的大叶树。",
    "en": "Jianghan Bookstore — “SHOOSH, a feast of books” — lives inside the No. 220 residence. Its board reads: a Qing house, three bays wide at 11.4 m and 51.88 m deep, shop in front and home behind. It began as the famous Qin family bean shop, soaking beans and turning the stone mill for bean curd before dawn; the Qin child who grew up in that bean fragrance became a cardiovascular specialist. Today the house smells of books: literature shelves, a children’s corner, rattan chairs in the back yard — and a broad-leaf tree growing in a great black pot."
   },
   "storySegs": {
    "zh": [
     "江汉书店开在胜利街 220 号民居里，招牌是「江汉书店 SHOOSH 书食集」。",
     "介绍牌上写着：这宅子是清代建筑，面阔三间 11.4 米、进深 51.88 米，前店后宅——它最早是沿街有名的秦家豆铺，天蒙蒙亮就挑水泡豆、推石磨做豆花；",
     "秦家的孩子在豆香里长大，后来成了心脑血管专家。如今宅子里是书香：文学书架、儿童读物区，后院摆着藤椅茶几，还有一棵种在大黑盆里的大叶树。"
    ],
    "en": [
     "Jianghan Bookstore — “SHOOSH, a feast of books” — lives inside the No. 220 residence. Its board reads: a Qing house, three bays wide at 11.4 m and 51.88 m deep, shop in front and home behind.",
     "It began as the famous Qin family bean shop, soaking beans and turning the stone mill for bean curd before dawn; the Qin child who grew up in that bean fragrance became a cardiovascular specialist.",
     "Today the house smells of books: literature shelves, a children’s corner, rattan chairs in the back yard — and a broad-leaf tree growing in a great black pot."
    ]
   },
   "place": {
    "zh": "江汉书店 · 原秦家豆铺（胜利街 220 号）",
    "en": "Jianghan Bookstore · the old Qin Bean Shop (No. 220 Shengli Street)"
   },
   "stamp": {
    "zh": "书香",
    "en": "Books"
   },
   "quiz": [
    {
     "type": "quiz",
     "q": {
      "zh": "回到书店里——帮店员找到后院那棵总被客人找不见的大叶树。",
      "en": "Back in the bookstore — find the big-leafed tree in the back yard that guests never can find."
     },
     "options": {
      "zh": [
       "☁️ 云朵吊灯",
       "🌳 后院大黑盆里的大叶树",
       "📮 红色邮筒"
      ],
      "en": [
       "☁️ The cloud lamps",
       "🌳 The big-leafed tree in the great black pot",
       "📮 The red postbox"
      ]
     },
     "answer": 1,
     "explain": {
      "zh": "店员笑了：「就是它！明明站在院角，客人偏偏找不见——这回记住了吧。」",
      "en": "The clerk smiles: “That’s it! It stands right in the yard’s corner, yet guests never find it — now you’ll remember.”"
     }
    }
   ],
   "npc": {
    "name": {
     "zh": "书店店员",
     "en": "The Bookshop Clerk"
    },
    "role": {
     "zh": "江汉书店店员（虚构演绎）",
     "en": "Clerk of the Jianghan Bookstore (a fictional portrayal)"
    },
    "img": ""
   },
   "greet": {
    "zh": "客官来得早——书店还没开门呢。哦，你是从时光门里来的？那正好，回到这宅子还是秦家豆铺的年头了。天刚亮，磨还没推，你来得巧。",
    "en": "You’re early — the bookstore isn’t open yet. Oh, you came through the Time Gate? Then you’ve arrived in the years when this house was still the Qin bean shop. Dawn has just broken, the mill not yet turned — you come at the right moment."
   },
   "audio": [],
   "audio_low": [],
   "video": "",
   "pano": "",
   "gallery": [],
   "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/scene-beanmill.mp3",
   "merchant": {
    "name": {
     "zh": "",
     "en": ""
    },
    "redeem_note": {
     "zh": "",
     "en": ""
    },
    "share_ratio": null
   }
  },
  {
   "id": "final",
   "seq": 7,
   "final": true,
   "name": {
    "zh": "老井",
    "en": "The Old Well"
   },
   "shortName": {
    "zh": "老井",
    "en": "The Old Well"
   },
   "lat": 30.304249,
   "lng": 112.253666,
   "mx": 49.7,
   "my": 17.7,
   "gateEra": {
    "zh": "清代",
    "en": "the Qing dynasty"
   },
   "icon": "🕳️",
   "hook": {
    "zh": "终点：走进 222 号的天井，答赢井底大滞兽",
    "en": "Finale: step into the No. 222 courtyard and out-answer the great well wraith"
   },
   "story": {
    "zh": "老井不在街边，在胜利街 222 号民居的天井里——222 号是清代民居、荆州市历史建筑，如今和 220 号一道融入了江汉书店书食集。井口是一整块方形大石，正中凿一个深圆洞，洞里漆黑、深不见底；井旁的红牌上写着「水井（有水）」。井没有碑、没有栏，院里的介绍牌也只字未提它——它就是这条街的收尾：从九十埠走到老井，一条胜利街，半部沙市史。",
    "en": "The old well is not by the street — it sits in the sky-well courtyard of the No. 222 residence, a Qing house and listed Jingzhou historic building, now joined with No. 220 into the Jianghan Bookstore. Its mouth is a single square slab of stone with a deep round hole cut in the middle — black inside, bottomless to the eye. A red sign beside it reads “Well (has water)”. No stele, no railing, and the house’s board never mentions it — it is simply the street’s full stop: from Jiushibu to the Old Well, one Shengli Street, half the history of Shashi."
   },
   "storySegs": {
    "zh": [
     "老井不在街边，在胜利街 222 号民居的天井里——222 号是清代民居、荆州市历史建筑，如今和 220 号一道融入了江汉书店书食集。",
     "井口是一整块方形大石，正中凿一个深圆洞，洞里漆黑、深不见底；井旁的红牌上写着「水井（有水）」。",
     "井没有碑、没有栏，院里的介绍牌也只字未提它——它就是这条街的收尾：从九十埠走到老井，一条胜利街，半部沙市史。"
    ],
    "en": [
     "The old well is not by the street — it sits in the sky-well courtyard of the No. 222 residence, a Qing house and listed Jingzhou historic building, now joined with No. 220 into the Jianghan Bookstore.",
     "Its mouth is a single square slab of stone with a deep round hole cut in the middle — black inside, bottomless to the eye. A red sign beside it reads “Well (has water)”.",
     "No stele, no railing, and the house’s board never mentions it — it is simply the street’s full stop: from Jiushibu to the Old Well, one Shengli Street, half the history of Shashi."
    ]
   },
   "place": {
    "zh": "胜利街 222 号民居天井（与 220 号相通）",
    "en": "The sky-well of No. 222 Shengli Street (joined to No. 220)"
   },
   "stamp": {
    "zh": "终章 · 老井",
    "en": "Finale · The Old Well"
   },
   "quiz": [
    {
     "type": "quiz",
     "q": {
      "zh": "先认井口——哪一个才是这口老井的井口？",
      "en": "First, know the well mouth — which one is this old well’s?"
     },
     "options": {
      "zh": [
       "🪜 带井栏和辘轳的井口",
       "🕳️ 整块方石正中凿出的深圆洞",
       "🪣 盖着木板的大水缸"
      ],
      "en": [
       "🪜 A well mouth with railing and windlass",
       "🕳️ A deep round hole cut in one whole square stone",
       "🪣 A big water vat with a wooden lid"
      ]
     },
     "answer": 1,
     "explain": {
      "zh": "守井人点头：「对。整块方石，一个圆洞——这就是它的样子，错不了。」",
      "en": "The keeper nods: “Right. One whole square stone, one round hole — that is its look, beyond mistake.”"
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "再读井旁的红牌——牌子上写的是什么？",
      "en": "Now read the red sign beside the well — what does it say?"
     },
     "options": {
      "zh": [
       "水井（已枯）",
       "禁止取水",
       "水井（有水）"
      ],
      "en": [
       "“Well (dried up)”",
       "“No drawing water”",
       "“Well (has water)”"
      ]
     },
     "answer": 2,
     "explain": {
      "zh": "守井人笑了：「读对了——『水井（有水）』。几辈人过去了，它还活着。」",
      "en": "The keeper smiles: “Read right — ‘Well (has water)’. Generations have passed, and it lives still.”"
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "这口井的井口是什么样子？",
      "en": "What does the mouth of this well look like?"
     },
     "options": {
      "zh": [
       "整块方石上凿一个圆洞",
       "砖砌的圆井圈",
       "带辘轳的木井架"
      ],
      "en": [
       "A round hole cut in one square slab of stone",
       "A ring of bricks",
       "A wooden frame with a windlass"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "井口是一整块方形灰白大石，正中凿着深圆洞——没有井栏，也没有辘轳。",
      "en": "The mouth is one square slab of grey-white stone with a deep round hole in the middle — no railing, no windlass."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "井旁边的红牌上写着什么？",
      "en": "What does the red sign beside the well say?"
     },
     "options": {
      "zh": [
       "水井（有水）",
       "文物保护",
       "请勿靠近"
      ],
      "en": [
       "“Well (has water)”",
       "“Protected relic”",
       "“Keep away”"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "红牌上写着「水井（有水）」——井里真有水。",
      "en": "The red sign reads “Well (has water)” — and the well truly has water."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "这口井在什么地方？",
      "en": "Where exactly is this well?"
     },
     "options": {
      "zh": [
       "胜利街 222 号民居的天井里",
       "胜利街的街口广场",
       "茶馆的后院"
      ],
      "en": [
       "In the sky-well courtyard of No. 222",
       "On the plaza at the street entrance",
       "In the teahouse’s back yard"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "井在 222 号院落的天井铺地里，紧挨着长苔的墙根，进院才看得见。",
      "en": "The well sits in the paved sky-well of No. 222, against a mossy wall — you only see it once you step inside."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "222 号民居如今和隔壁 220 号一道，融入了什么业态？",
      "en": "Together with No. 220 next door, what has No. 222 become part of?"
     },
     "options": {
      "zh": [
       "江汉书店书食集",
       "胜利街茶馆",
       "老曾牛鋪"
      ],
      "en": [
       "The Jianghan Bookstore",
       "The Shengli Street Teahouse",
       "The Old Zeng Beef Pot Shop"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "222 号介绍牌原文：该建筑与相邻院落一道，融入了江汉书店书食集的书香业态。",
      "en": "The No. 222 board says it plainly: together with the neighbouring yard, it has joined the Jianghan Bookstore’s world of books."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "介绍牌上写着，222 号民居面阔三间、多少米？",
      "en": "The board gives No. 222 a width of three bays — how many metres?"
     },
     "options": {
      "zh": [
       "10.45 米",
       "11.4 米",
       "9.26 米"
      ],
      "en": [
       "10.45 m",
       "11.4 m",
       "9.26 m"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "222 号面阔三间、10.45 米；11.4 米是 220 号江汉书店，9.26 米是 119 号老宅。",
      "en": "No. 222 measures 10.45 m across. 11.4 m is No. 220, the bookstore; 9.26 m is No. 119, the old house."
     }
    },
    {
     "type": "quiz",
     "q": {
      "zh": "拍照那天，井口是什么状态？",
      "en": "On the day the photos were taken, what state was the well mouth in?"
     },
     "options": {
      "zh": [
       "敞开着，没有盖",
       "盖着仿古井盖",
       "围着木栏杆"
      ],
      "en": [
       "Open, with no cover",
       "Under an antique-style cover",
       "Ringed by a wooden fence"
      ]
     },
     "answer": 0,
     "explain": {
      "zh": "照片里井口敞开无盖，洞内漆黑；井旁地上放着一块黑色扁石板，墙角还倚着一块圆形大石板。",
      "en": "In the photos the mouth stands open and black, with a flat black slab lying beside it and a round stone slab leaning against the wall."
     }
    }
   ],
   "npc": {
    "name": {
     "zh": "守井人",
     "en": "The Well-Keeper"
    },
    "role": {
     "zh": "222 号天井守井人（虚构演绎）",
     "en": "Well-keeper of the No. 222 sky-well (a fictional portrayal)"
    },
    "img": ""
   },
   "greet": {
    "zh": "脚步放轻些——这天井里睡着一口老井。你是穿过时光门来的吧？走到这儿，胜利街就到头了。这井的门道，想听老汉说说吗？",
    "en": "Step softly — an old well sleeps in this sky-well. You came through the Time Gate, didn’t you? Reaching here, Shengli Street comes to its end. Shall this old man tell you the ways of this well?"
   },
   "audio": [],
   "audio_low": [],
   "video": "",
   "pano": "",
   "gallery": [],
   "bgm": "https://flowersong.co/show/scenic-content/shengli/assets/audio/scene-well.mp3",
   "merchant": {
    "name": {
     "zh": "",
     "en": ""
    },
    "redeem_note": {
     "zh": "",
     "en": ""
    },
    "share_ratio": null
   }
  }
 ]
};
