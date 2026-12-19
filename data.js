/* Prompt Atelier — 配方数据
 * 所有选项都是 [中文, English] 二元组；core.js 会为每个选项生成稳定 id（库 id + 分类序号 + 选项序号）。
 * 样例（example）用中文标签引用选项，core.js 负责解析并校验。
 */
(function (root) {
  const C = (label, en, options) => ({ label, en, options });

  const DATA = {
    meta: {
      siteName: '提示词工坊',
      siteNameEn: 'PROMPT ATELIER',
      version: 1,
      groups: [
        { id: 'image', label: '影像', en: 'IMAGE', formulas: ['photo', 'cinematic'] },
        { id: 'illustration', label: '插画与幻想', en: 'ILLUSTRATION', formulas: ['anime', 'toy'] },
        { id: 'design', label: '设计与空间', en: 'DESIGN', formulas: ['product', 'space', 'poster'] },
        { id: 'oriental', label: '东方美学', en: 'ORIENTAL', formulas: ['guofeng'] }
      ]
    },

    libraries: {
      /* ---------- 通用库：构图 / 光影 / 细节 / 质量 ---------- */
      composition: {
        categories: [
          C('景别与机位', 'Framing & Angle', [
            ['面部特写', 'extreme close-up portrait'],
            ['半身近景', 'medium close-up'],
            ['全身远景', 'full-body wide shot'],
            ['低机位仰拍', 'low-angle shot'],
            ['高位俯拍', 'high-angle shot'],
            ['越肩视角', 'over-the-shoulder shot']
          ]),
          C('构图法则', 'Composition Rules', [
            ['三分法构图', 'rule of thirds composition'],
            ['居中对称构图', 'centered symmetrical composition'],
            ['对角线构图', 'diagonal composition'],
            ['引导线构图', 'leading-lines composition'],
            ['框架式构图', 'natural-frame composition'],
            ['大面积留白', 'generous negative space']
          ])
        ]
      },
      lighting: {
        categories: [
          C('自然光', 'Natural Light', [
            ['黄金时刻暖光', 'warm golden-hour light'],
            ['蓝调时刻冷光', 'cool blue-hour light'],
            ['清晨薄雾柔光', 'soft misty morning light'],
            ['窗边漫射光', 'diffused window light'],
            ['阴天柔和光', 'soft overcast light'],
            ['月光清辉', 'clear cool moonlight']
          ]),
          C('氛围光', 'Atmospheric Light', [
            ['霓虹侧逆光', 'neon rim light'],
            ['伦勃朗布光', 'Rembrandt lighting'],
            ['冷暖对比光', 'warm-and-cool contrast lighting'],
            ['逆光轮廓光', 'backlit rim light'],
            ['烛光暖调', 'warm candlelight'],
            ['硬朗顶光', 'dramatic hard top light']
          ])
        ]
      },
      detail: {
        categories: [
          C('纹理质感', 'Texture', [
            ['细腻皮肤纹理', 'fine skin texture'],
            ['织物纤维细节', 'visible fabric weave'],
            ['水珠与湿润感', 'water droplets and wet surfaces'],
            ['金属拉丝质感', 'brushed metal texture'],
            ['木纹与岁月痕迹', 'wood grain and patina'],
            ['玻璃折射细节', 'glass refraction details']
          ]),
          C('情绪叙事', 'Mood & Narrative', [
            ['电影故事感', 'cinematic storytelling'],
            ['安静克制的情绪', 'quiet restrained mood'],
            ['呼吸感与生命力', 'natural living presence'],
            ['怀旧氛围', 'nostalgic atmosphere'],
            ['梦幻朦胧感', 'dreamy hazy mood'],
            ['生活气息', 'slice-of-life authenticity']
          ])
        ]
      },
      quality: {
        categories: [
          C('精度与完成度', 'Precision', [
            ['8K 超高清', '8K ultra-high definition'],
            ['超精细细节', 'hyper-detailed'],
            ['大师级作品', 'masterpiece quality'],
            ['锐利对焦', 'tack-sharp focus'],
            ['无损画质', 'lossless image quality']
          ]),
          C('风格与质感', 'Finish', [
            ['电影级质感', 'cinematic production value'],
            ['商业级完成度', 'commercial-grade finish'],
            ['自然真实', 'natural and realistic'],
            ['丰富层次', 'rich tonal depth'],
            ['细腻光影过渡', 'smooth lighting transitions']
          ])
        ]
      },

      /* ---------- 写实摄影 ---------- */
      photoStyle: {
        categories: [
          C('摄影类型', 'Genre', [
            ['人像写真', 'editorial portrait photography'],
            ['街头纪实', 'candid street photography'],
            ['时尚大片', 'high-fashion editorial photography'],
            ['旅行风光', 'travel landscape photography'],
            ['静物微距', 'still-life macro photography'],
            ['胶片街拍', '35mm film street photography']
          ]),
          C('影像色调', 'Color Grade', [
            ['柯达胶片', 'Kodak Portra film tones'],
            ['富士胶片', 'Fujifilm Classic Chrome tones'],
            ['黑白银盐', 'black-and-white silver gelatin'],
            ['宝丽来', 'Polaroid instant film look'],
            ['暖调复古', 'warm vintage color grade'],
            ['冷调青橙', 'cool teal-and-orange grade']
          ])
        ]
      },
      photoSubject: {
        categories: [
          C('人物', 'People', [
            ['银发少女', 'silver-haired young woman'],
            ['街头老人', 'elderly street vendor'],
            ['芭蕾舞者', 'ballet dancer'],
            ['滑板少年', 'skateboarding teenager'],
            ['背包旅人', 'backpacker'],
            ['花店女孩', 'florist girl']
          ]),
          C('生灵与物件', 'Creatures & Objects', [
            ['一只橘猫', 'a ginger cat'],
            ['一只柴犬', 'a shiba inu'],
            ['一匹白色骏马', 'a white horse'],
            ['停在指尖的蝴蝶', 'a butterfly resting on a fingertip'],
            ['一束野花', 'a bouquet of wildflowers'],
            ['一台老式胶片相机', 'a vintage film camera']
          ])
        ]
      },
      photoAction: {
        categories: [
          C('人物姿态', 'Poses', [
            ['回眸微笑', 'looking back with a soft smile'],
            ['低头沉思', 'lost in thought'],
            ['迎风奔跑', 'running against the wind'],
            ['撑着透明雨伞', 'holding a transparent umbrella'],
            ['抬头望向远方', 'gazing into the distance'],
            ['安静地翻书', 'quietly turning pages']
          ]),
          C('瞬间氛围', 'Moments', [
            ['风吹动发丝', 'hair lifted by the wind'],
            ['伸手触碰雨滴', 'reaching out to touch raindrops'],
            ['转身的瞬间', 'caught mid-turn'],
            ['与猫安静对视', 'quietly gazing at a cat'],
            ['闭眼感受阳光', 'eyes closed in sunlight'],
            ['站在窗边发呆', 'daydreaming by the window']
          ])
        ]
      },
      photoScene: {
        categories: [
          C('城市人文', 'City & Culture', [
            ['雨夜霓虹街头', 'a neon-lit street on a rainy night'],
            ['老城区巷弄', 'an old-town alley'],
            ['深夜便利店', 'a late-night convenience store'],
            ['屋顶天台', 'a rooftop terrace'],
            ['复古咖啡馆', 'a vintage café'],
            ['地铁站台', 'a subway platform']
          ]),
          C('自然远方', 'Nature & Beyond', [
            ['晨雾森林', 'a misty forest at dawn'],
            ['金色麦田', 'a golden wheat field'],
            ['雪山脚下', 'at the foot of snowy mountains'],
            ['樱花小径', 'a cherry-blossom path'],
            ['湖畔木屋', 'a wooden cabin by the lake'],
            ['秋日落叶大道', 'a boulevard covered in autumn leaves']
          ])
        ]
      },

      /* ---------- 二次元插画 ---------- */
      animeStyle: {
        categories: [
          C('画风', 'Art Style', [
            ['日系赛璐璐', 'Japanese cel-shaded anime style'],
            ['细腻厚涂插画', 'painterly impasto illustration'],
            ['水彩手绘', 'hand-painted watercolor illustration'],
            ['新海诚式光影', 'luminous Makoto Shinkai-inspired lighting'],
            ['90 年代复古动画', '1990s retro anime aesthetic'],
            ['哥特童话绘本', 'gothic fairytale storybook illustration']
          ]),
          C('色彩气质', 'Palette', [
            ['高饱和糖果色', 'vivid candy-colored palette'],
            ['莫兰迪低饱和', 'muted Morandi palette'],
            ['冷暖撞色', 'bold warm-and-cool color clash'],
            ['粉彩马卡龙色', 'pastel macaron palette'],
            ['透明水色', 'translucent watercolor tones'],
            ['赛博霓虹色', 'cyberpunk neon palette']
          ])
        ]
      },
      animeSubject: {
        categories: [
          C('角色', 'Characters', [
            ['元气女高中生', 'cheerful high-school girl'],
            ['白发精灵少女', 'white-haired elf girl'],
            ['黑发少年剑士', 'black-haired young swordsman'],
            ['兽耳小狐狸', 'kemonomimi fox girl with animal ears'],
            ['赛博少女', 'cyberpunk girl'],
            ['魔法学院学徒', 'magic-academy apprentice']
          ]),
          C('伙伴与元素', 'Companions & Elements', [
            ['发光小精灵', 'a tiny glowing sprite'],
            ['巨大鲸鱼', 'a giant whale'],
            ['机械猫', 'a mechanical cat'],
            ['会飞的鱼', 'flying fish'],
            ['水晶球', 'a floating crystal orb'],
            ['发光蘑菇', 'glowing mushrooms']
          ])
        ]
      },
      animeAction: {
        categories: [
          C('动作', 'Actions', [
            ['迎风奔跑', 'running into the wind'],
            ['回头张望', 'glancing back over the shoulder'],
            ['抬手遮挡阳光', 'raising a hand to shade the sun'],
            ['坐在窗边发呆', 'sitting by the window lost in thought'],
            ['旋转雨伞', 'spinning a transparent umbrella'],
            ['挥手告别', 'waving goodbye']
          ]),
          C('情绪瞬间', 'Emotional Moments', [
            ['眼眶微红的微笑', 'a tearful smile'],
            ['闭眼许愿', 'making a wish with eyes closed'],
            ['抱紧怀里的书', 'clutching a book to the chest'],
            ['伸手接住花瓣', 'catching falling petals'],
            ['被风吹乱头发', 'hair tousled by the wind'],
            ['仰望星空', 'gazing up at the starry sky']
          ])
        ]
      },
      animeScene: {
        categories: [
          C('日常与青春', 'Youth & Everyday', [
            ['夏日海边小镇', 'a seaside town in summer'],
            ['樱花飘落的教室', 'a classroom with drifting cherry blossoms'],
            ['放学后的天桥', 'a pedestrian bridge after school'],
            ['雨中的便利店门口', 'outside a convenience store in the rain'],
            ['屋顶水塔与星空', 'a rooftop water tower under a starry sky'],
            ['夏日祭典夜市', 'a summer festival night market']
          ]),
          C('幻想与异世界', 'Fantasy & Other Worlds', [
            ['漂浮在云端的城堡', 'a castle floating above the clouds'],
            ['魔法森林深处', 'deep in an enchanted forest'],
            ['赛博城市上空', 'above a cyberpunk city'],
            ['雪国列车', 'a train crossing a snowy land'],
            ['废弃游乐园', 'an abandoned amusement park'],
            ['海底图书馆', 'an underwater library']
          ])
        ]
      },

      /* ---------- 电影概念 ---------- */
      cineGenre: {
        categories: [
          C('类型题材', 'Genre', [
            ['赛博朋克', 'cyberpunk'],
            ['太空歌剧', 'space opera'],
            ['黑色电影', 'film noir'],
            ['废土末日', 'post-apocalyptic wasteland'],
            ['东方武侠', 'wuxia martial arts'],
            ['现代悬疑', 'modern mystery thriller']
          ]),
          C('故事气质', 'Tone', [
            ['史诗冒险', 'epic adventure'],
            ['孤独而浪漫', 'lonely and romantic'],
            ['紧张压迫', 'tense and suspenseful'],
            ['超现实梦境', 'surreal and dreamlike'],
            ['复古未来主义', 'retro-futurism'],
            ['温柔文艺', 'tender and poetic']
          ])
        ]
      },
      cineLens: {
        categories: [
          C('镜头焦段', 'Focal Length', [
            ['35mm 广角镜头', '35mm wide-angle lens'],
            ['50mm 标准镜头', '50mm standard lens'],
            ['85mm 人像镜头', '85mm portrait lens'],
            ['24mm 超广角镜头', '24mm ultra-wide lens'],
            ['135mm 长焦压缩', '135mm telephoto compression'],
            ['变形宽银幕镜头', 'anamorphic widescreen lens']
          ]),
          C('机位视角', 'Camera Position', [
            ['低角度仰拍', 'low-angle shot'],
            ['高角度俯拍', 'high-angle shot'],
            ['过肩镜头', 'over-the-shoulder shot'],
            ['主观第一视角', 'first-person POV'],
            ['航拍俯瞰', 'aerial overhead view'],
            ['透过车窗的视角', 'view through a car window']
          ])
        ]
      },
      cineSubject: {
        categories: [
          C('人物', 'Characters', [
            ['孤独的宇航员', 'a lone astronaut'],
            ['末日赏金猎人', 'a wasteland bounty hunter'],
            ['雨中女特工', 'a female secret agent in the rain'],
            ['赛博格武士', 'a cyborg samurai'],
            ['荒野牛仔', 'a lone cowboy'],
            ['深夜出租车司机', 'a late-night taxi driver']
          ]),
          C('巨物与场域', 'Giant Objects & Places', [
            ['巨型机甲', 'a colossal mecha'],
            ['外星巨兽', 'an alien leviathan'],
            ['飞驰的列车', 'a speeding train'],
            ['漂浮的遗迹', 'floating ruins'],
            ['发光的灯塔', 'a glowing lighthouse'],
            ['悬浮的城市', 'a floating city']
          ])
        ]
      },
      cineAction: {
        categories: [
          C('动作', 'Actions', [
            ['在废墟中穿行', 'walking through ruins'],
            ['举起武器', 'raising a weapon'],
            ['凝视远方', 'staring into the distance'],
            ['奔跑逃离', 'running away'],
            ['向空中伸手', 'reaching toward the sky'],
            ['发动引擎', 'starting an engine']
          ]),
          C('戏剧瞬间', 'Dramatic Beats', [
            ['风吹起衣摆', 'coat billowing in the wind'],
            ['光影扫过脸庞', 'light sweeping across the face'],
            ['在黎明前等待', 'waiting before dawn'],
            ['推开神秘的门', 'pushing open a mysterious door'],
            ['回头的瞬间', 'caught looking back'],
            ['站在悬崖边缘', 'standing at the edge of a cliff']
          ])
        ]
      },
      cineScene: {
        categories: [
          C('都市未来', 'Urban Futures', [
            ['雨夜赛博都市', 'a cyberpunk city on a rainy night'],
            ['空中列车站', 'a sky-train station'],
            ['地下黑市', 'an underground black market'],
            ['废弃工厂', 'an abandoned factory'],
            ['摩天楼天台', 'a skyscraper rooftop'],
            ['霓虹后巷', 'a neon-lit back alley']
          ]),
          C('荒野异境', 'Wild Frontiers', [
            ['外星荒漠', 'an alien desert'],
            ['冰冻星球', 'a frozen planet'],
            ['无尽公路', 'an endless highway'],
            ['暴风雨海面', 'a stormy sea'],
            ['迷雾森林', 'a misty forest'],
            ['末日荒原', 'a post-apocalyptic wasteland']
          ])
        ]
      },
      cineLight: {
        categories: [
          C('自然与天气', 'Nature & Weather', [
            ['暴雨前的压抑天光', 'oppressive light before a storm'],
            ['冷冽月光', 'cold moonlight'],
            ['破晓第一缕光', 'first light of dawn'],
            ['沙尘中的昏黄日光', 'dusty amber sunlight'],
            ['暴风雪漫射光', 'diffuse blizzard light'],
            ['阴云裂开的耶稣光', 'crepuscular rays breaking through clouds']
          ]),
          C('人造与氛围', 'Artificial & Atmosphere', [
            ['霓虹雨夜光', 'neon glow in the rain'],
            ['车灯扫过的光', 'sweeping headlight beams'],
            ['火焰与余烬光', 'firelight and glowing embers'],
            ['冷白实验室灯光', 'cold white laboratory light'],
            ['强逆光剪影', 'strong backlight silhouette'],
            ['屏幕蓝光映照', 'blue glow from a screen']
          ])
        ]
      },

      /* ---------- 3D 潮玩 ---------- */
      toyRender: {
        categories: [
          C('渲染风格', 'Render Style', [
            ['C4D 质感渲染', 'C4D-style 3D render'],
            ['盲盒潮玩风', 'designer blind-box toy style'],
            ['黏土定格动画', 'claymation stop-motion look'],
            ['皮克斯式 3D', 'Pixar-style 3D animation'],
            ['低多边形风格', 'low-poly style'],
            ['等距微缩场景', 'isometric miniature diorama']
          ]),
          C('色彩气质', 'Palette', [
            ['柔和粉彩', 'soft pastel palette'],
            ['高饱和波普', 'vivid pop-art palette'],
            ['复古童话', 'vintage storybook palette'],
            ['未来科技', 'futuristic tech palette'],
            ['梦幻糖果', 'dreamy candy palette'],
            ['暗黑酷炫', 'dark edgy palette']
          ])
        ]
      },
      toyCharacter: {
        categories: [
          C('角色', 'Characters', [
            ['Q 版宇航员', 'a chibi astronaut'],
            ['针织帽小女孩', 'a little girl in a knit beanie'],
            ['赛博朋克少年', 'a cyberpunk boy'],
            ['古风小侠客', 'a chibi ancient Chinese swordsman'],
            ['魔法师学徒', 'an apprentice mage'],
            ['厨师小熊', 'a chef bear']
          ]),
          C('幻想生物', 'Fantasy Creatures', [
            ['胖橘猫', 'a chubby orange cat'],
            ['小恐龙', 'a baby dinosaur'],
            ['独角兽', 'a baby unicorn'],
            ['章鱼宝宝', 'a baby octopus'],
            ['小狐狸', 'a little fox'],
            ['机械兔', 'a mechanical rabbit']
          ])
        ]
      },
      toyAction: {
        categories: [
          C('动作', 'Actions', [
            ['捧着发光星星', 'holding a glowing star'],
            ['坐在云朵上', 'sitting on a cloud'],
            ['背着小书包', 'wearing a tiny backpack'],
            ['举起双手欢呼', 'cheering with arms raised'],
            ['抱着比自己大的物件', 'hugging something bigger than itself'],
            ['打瞌睡', 'dozing off']
          ]),
          C('情绪状态', 'Mood', [
            ['眨眼卖萌', 'winking playfully'],
            ['好奇心满满', 'full of curiosity'],
            ['有点小委屈', 'slightly pouting'],
            ['开怀大笑', 'laughing joyfully'],
            ['安静发呆', 'quietly spacing out'],
            ['得意洋洋', 'looking smug']
          ])
        ]
      },
      toyScene: {
        categories: [
          C('奇幻场景', 'Fantastical Settings', [
            ['迷你星球', 'a tiny planet'],
            ['云朵之上', 'above the clouds'],
            ['微缩城市街角', 'a miniature city corner'],
            ['太空舱内', 'inside a space capsule'],
            ['森林树屋', 'a forest treehouse'],
            ['海底世界', 'an underwater world']
          ]),
          C('日常场景', 'Everyday Settings', [
            ['甜品店', 'a tiny dessert shop'],
            ['复古游戏厅', 'a retro arcade'],
            ['卧室书桌', 'a bedroom desk'],
            ['月球表面', 'the lunar surface'],
            ['魔法书架', 'a magical bookshelf'],
            ['雪地小屋', 'a snowy cabin']
          ])
        ]
      },
      toyLight: {
        categories: [
          C('棚拍光影', 'Studio Lighting', [
            ['柔和棚拍光', 'soft studio lighting'],
            ['高光轮廓光', 'glossy rim light'],
            ['顶部聚光', 'overhead spotlight'],
            ['逆光透射', 'backlit translucency'],
            ['底部补光', 'subtle underlighting'],
            ['侧逆光勾边', 'side-back edge light']
          ]),
          C('氛围光', 'Ambient Light', [
            ['霓虹灯', 'neon lights'],
            ['暖色台灯', 'warm desk lamp glow'],
            ['月光', 'moonlight'],
            ['糖果色光', 'candy-colored lighting'],
            ['冷光实验室', 'cool laboratory light'],
            ['聚光灯舞台', 'theatrical spotlighting']
          ])
        ]
      },
      toyMaterial: {
        categories: [
          C('表面材质', 'Surface Material', [
            ['PVC 亮面', 'glossy PVC'],
            ['树脂半透', 'semi-translucent resin'],
            ['软胶', 'soft vinyl'],
            ['木质', 'painted wood'],
            ['毛毡', 'felt'],
            ['陶瓷釉面', 'glazed ceramic']
          ]),
          C('玩具细节', 'Toy Details', [
            ['底座铭牌', 'a nameplate on the base'],
            ['关节可动', 'articulated joints'],
            ['滴胶特效件', 'translucent resin effect parts'],
            ['迷你配件', 'tiny accessories'],
            ['包装盒', 'a collectible packaging box'],
            ['发光零件', 'glowing parts']
          ])
        ]
      },

      /* ---------- 商业产品 ---------- */
      productStyle: {
        categories: [
          C('商业风格', 'Commercial Style', [
            ['极简棚拍', 'minimalist studio product photography'],
            ['高端奢华', 'luxury product advertising'],
            ['日系清新', 'airy Japanese lifestyle product shot'],
            ['未来科技感', 'sleek futuristic tech product shot'],
            ['暗调高级感', 'moody dark premium product shot'],
            ['杂志编辑风', 'editorial magazine product photography']
          ]),
          C('画面质感', 'Surface Finish', [
            ['磨砂哑光', 'soft matte finish'],
            ['高光金属', 'glossy metallic finish'],
            ['玻璃通透感', 'clear glassy translucency'],
            ['奶油柔焦', 'creamy soft-focus look'],
            ['硬朗光影', 'crisp hard shadows'],
            ['水润清透', 'fresh dewy clarity']
          ])
        ]
      },
      productLayout: {
        categories: [
          C('产品构图', 'Composition', [
            ['居中英雄构图', 'centered hero composition'],
            ['45 度俯拍', '45-degree top-down view'],
            ['平视特写', 'eye-level close-up'],
            ['对角线陈列', 'diagonal arrangement'],
            ['悬浮构图', 'levitating composition'],
            ['微距细节特写', 'macro detail close-up']
          ]),
          C('拍摄角度', 'Camera Angle', [
            ['低角度仰视', 'low-angle hero view'],
            ['侧面轮廓视角', 'side-profile view'],
            ['俯拍平铺', 'flat-lay top view'],
            ['前景虚化窥视', 'peeking past blurred foreground'],
            ['镜面反射视角', 'mirror-reflection view'],
            ['与视线齐平', 'at eye level with the product']
          ])
        ]
      },
      productSubject: {
        categories: [
          C('美妆个护', 'Beauty & Care', [
            ['精华液瓶', 'a serum dropper bottle'],
            ['香水瓶', 'a glass perfume bottle'],
            ['口红', 'a lipstick'],
            ['面霜罐', 'a face-cream jar'],
            ['香薰蜡烛', 'a scented candle'],
            ['护手霜', 'a hand-cream tube']
          ]),
          C('生活好物', 'Lifestyle Goods', [
            ['咖啡杯', 'a ceramic coffee cup'],
            ['运动鞋', 'a pair of sneakers'],
            ['降噪耳机', 'noise-cancelling headphones'],
            ['机械腕表', 'a mechanical wristwatch'],
            ['皮质手袋', 'a leather handbag'],
            ['精酿啤酒罐', 'a craft beer can']
          ])
        ]
      },
      productStaging: {
        categories: [
          C('陈列方式', 'Arrangement', [
            ['单件居中摆放', 'single hero product centered'],
            ['悬浮在空中', 'floating in mid-air'],
            ['倾斜摆放', 'tilted dynamically'],
            ['半开包装', 'partially opened packaging'],
            ['叠放陈列', 'stacked arrangement'],
            ['放在石台或展台上', 'displayed on a stone pedestal']
          ]),
          C('动态瞬间', 'Dynamic Moment', [
            ['水花飞溅', 'splashing water'],
            ['液体倾倒而下', 'liquid pouring down'],
            ['粉末炸开', 'a burst of fine powder'],
            ['奶油滴落', 'a drip of cream'],
            ['气泡升腾', 'rising bubbles'],
            ['花瓣飘落', 'drifting petals']
          ])
        ]
      },
      productScene: {
        categories: [
          C('台面与背景', 'Surface & Backdrop', [
            ['极简纯色背景', 'minimalist solid-color backdrop'],
            ['大理石台面', 'marble countertop'],
            ['亚克力展台', 'acrylic display stand'],
            ['原木桌面', 'natural wooden tabletop'],
            ['丝绸布料上', 'draped silk fabric'],
            ['水波纹台面', 'rippling water surface']
          ]),
          C('环境与氛围', 'Setting', [
            ['晨光窗边', 'by a window in morning light'],
            ['热带植物旁', 'beside tropical foliage'],
            ['浴室雾气中', 'in a steamy bathroom'],
            ['户外野餐草地', 'on a picnic lawn'],
            ['高级酒店浴室', 'luxury hotel bathroom'],
            ['樱花树下', 'beneath cherry blossoms']
          ])
        ]
      },
      productLight: {
        categories: [
          C('商业布光', 'Studio Lighting', [
            ['柔光箱主光', 'softbox key light'],
            ['硬光侧照', 'hard side light'],
            ['逆光透射', 'backlit translucency'],
            ['轮廓勾边光', 'rim light outlining the product'],
            ['顶部聚光', 'overhead spotlight'],
            ['左右双色温', 'dual color-temperature lighting']
          ]),
          C('氛围光效', 'Atmospheric Light', [
            ['清新晨光', 'fresh morning light'],
            ['暖调落日', 'warm sunset glow'],
            ['冷调科技蓝', 'cool tech-blue lighting'],
            ['高反差暗调', 'high-contrast low-key lighting'],
            ['斑驳树影', 'dappled leaf shadows'],
            ['水滴折射光', 'refracted light through water']
          ])
        ]
      },

      /* ---------- 建筑空间 ---------- */
      spaceStyle: {
        categories: [
          C('建筑风格', 'Architectural Style', [
            ['现代主义', 'modernist architecture'],
            ['北欧极简', 'Scandinavian minimalism'],
            ['日式侘寂', 'Japanese wabi-sabi'],
            ['工业风', 'industrial style'],
            ['新中式', 'contemporary Chinese style'],
            ['未来主义', 'futuristic architecture']
          ]),
          C('空间类型', 'Space Type', [
            ['住宅空间', 'residential interior'],
            ['商业空间', 'commercial interior'],
            ['公共建筑', 'public architecture'],
            ['景观装置', 'landscape installation'],
            ['室内设计', 'interior design'],
            ['概念建筑', 'conceptual architecture']
          ])
        ]
      },
      spacePerspective: {
        categories: [
          C('透视方式', 'Perspective', [
            ['一点透视', 'one-point perspective'],
            ['两点透视', 'two-point perspective'],
            ['等轴测视角', 'isometric view'],
            ['正俯视平面', 'top-down orthographic plan'],
            ['轴测剖面', 'axonometric section'],
            ['虫眼仰视', 'worm’s-eye view']
          ]),
          C('镜头语言', 'Lens & Framing', [
            ['广角 16mm', '16mm wide-angle lens'],
            ['移轴摄影', 'tilt-shift photography'],
            ['长焦压缩', 'telephoto compression'],
            ['航拍俯瞰', 'aerial view'],
            ['反射倒影', 'reflection composition'],
            ['窗框取景', 'framed through a window']
          ])
        ]
      },
      spaceRoom: {
        categories: [
          C('居住空间', 'Living Spaces', [
            ['阳光客厅', 'sunlit living room'],
            ['安静卧室', 'quiet bedroom'],
            ['开放式厨房', 'open-plan kitchen'],
            ['书房', 'a home study'],
            ['浴室', 'a minimalist bathroom'],
            ['庭院', 'a quiet courtyard']
          ]),
          C('公共空间', 'Public Spaces', [
            ['美术馆展厅', 'art gallery hall'],
            ['社区图书馆', 'neighborhood library'],
            ['街角咖啡馆', 'corner café'],
            ['办公楼大堂', 'office lobby'],
            ['车站大厅', 'railway station concourse'],
            ['教堂内部', 'church interior']
          ])
        ]
      },
      spaceMaterial: {
        categories: [
          C('硬装材质', 'Architectural Materials', [
            ['清水混凝土', 'fair-faced concrete'],
            ['水磨石', 'terrazzo'],
            ['原木', 'natural wood'],
            ['红砖', 'red brick'],
            ['微水泥', 'microcement'],
            ['玻璃幕墙', 'glass curtain wall']
          ]),
          C('软装质感', 'Soft Furnishings', [
            ['亚麻布艺', 'linen textiles'],
            ['黄铜细节', 'brass accents'],
            ['藤编家具', 'rattan furniture'],
            ['羊毛地毯', 'wool rug'],
            ['陶瓷器皿', 'ceramic vessels'],
            ['绿植点缀', 'scattered greenery']
          ])
        ]
      },
      spaceEnv: {
        categories: [
          C('室外环境', 'Outdoor Context', [
            ['面朝大海', 'facing the sea'],
            ['隐藏在山林中', 'nestled in a mountain forest'],
            ['被庭院包围', 'surrounded by a courtyard'],
            ['位于屋顶', 'set on a rooftop'],
            ['临街落地窗', 'floor-to-ceiling street-facing windows'],
            ['置于园林之中', 'set within a classical garden']
          ]),
          C('室内氛围', 'Indoor Atmosphere', [
            ['安静的午后', 'a quiet afternoon'],
            ['刚有人离开的痕迹', 'traces of someone who just left'],
            ['壁炉微光', 'soft glow from a fireplace'],
            ['窗外细雨', 'light rain outside the window'],
            ['城市夜景', 'a city night view'],
            ['清晨的第一缕光', 'first light of morning']
          ])
        ]
      },
      spaceDetail: {
        categories: [
          C('空间细节', 'Spatial Details', [
            ['光影在墙面游走', 'light and shadow drifting across walls'],
            ['植物投下斑驳影子', 'dappled plant shadows'],
            ['空气中的微尘', 'dust motes in the air'],
            ['家具的倒影', 'reflections of furniture'],
            ['材质接缝细节', 'visible material joints'],
            ['人物点缀空间比例', 'a small figure for scale']
          ]),
          C('画面质感', 'Photographic Finish', [
            ['建筑摄影质感', 'architectural photography aesthetic'],
            ['移轴景深', 'tilt-shift depth of field'],
            ['柔和胶片颗粒', 'subtle film grain'],
            ['长曝光光轨', 'long-exposure light trails'],
            ['大景深清晰度', 'deep-focus clarity'],
            ['反光表面的高光', 'highlights on reflective surfaces']
          ])
        ]
      },

      /* ---------- 平面海报 ---------- */
      posterStyle: {
        categories: [
          C('经典流派', 'Classic Movements', [
            ['瑞士国际主义', 'Swiss International Style'],
            ['包豪斯', 'Bauhaus geometric style'],
            ['波普艺术', 'pop-art halftone style'],
            ['构成主义', 'Russian Constructivism'],
            ['复古未来主义', 'retro-futurism'],
            ['日式极简', 'Japanese minimalist poster style']
          ]),
          C('当代实验', 'Contemporary Experimental', [
            ['酸性设计', 'acid graphics'],
            ['新丑风', 'neo-brutalist anti-design'],
            ['孟菲斯风格', 'Memphis design'],
            ['拼贴艺术', 'mixed-media collage'],
            ['版画质感', 'printmaking poster aesthetic'],
            ['Y2K 千禧风', 'Y2K aesthetic']
          ])
        ]
      },
      posterLayout: {
        categories: [
          C('版式结构', 'Layout Structure', [
            ['大字报式', 'bold typographic layout'],
            ['网格系统', 'strict grid system'],
            ['中心聚焦', 'centered focal layout'],
            ['对角线构图', 'diagonal layout'],
            ['不对称留白', 'asymmetric negative space'],
            ['多层叠加', 'layered collage layout']
          ]),
          C('画幅形式', 'Format', [
            ['竖版 2:3 海报', 'vertical 2:3 poster'],
            ['横版 3:2 海报', 'horizontal 3:2 poster'],
            ['方形唱片封面', 'square album cover'],
            ['手机壁纸 9:16', '9:16 mobile wallpaper'],
            ['三联画', 'triptych layout'],
            ['杂志跨页', 'magazine spread']
          ])
        ]
      },
      posterSubject: {
        categories: [
          C('物件', 'Objects', [
            ['一颗切开的橙子', 'a sliced orange'],
            ['复古磁带', 'a retro cassette tape'],
            ['一双帆布鞋', 'a pair of canvas sneakers'],
            ['咖啡杯', 'a coffee cup'],
            ['老式电话', 'a vintage telephone'],
            ['机械齿轮', 'mechanical gears']
          ]),
          C('图形与人物', 'Graphics & Figures', [
            ['一只黑猫', 'a black cat'],
            ['热带植物', 'tropical plants'],
            ['宇航员头盔', 'an astronaut helmet'],
            ['几何人像', 'a geometric portrait'],
            ['纸飞机', 'a paper plane'],
            ['跳动的音符', 'dancing musical notes']
          ])
        ]
      },
      posterHeadline: {
        categories: [
          C('中文标题', 'Chinese Headlines', [
            ['超粗无衬线大字「去野」', 'ultra-bold sans-serif Chinese headline “去野”'],
            ['手写涂鸦标题「自由生长」', 'hand-drawn graffiti headline “自由生长”'],
            ['优雅衬线标题「灵感发生」', 'elegant serif headline “灵感发生”'],
            ['霓虹发光标题「不设限」', 'glowing neon headline “不设限”'],
            ['复古印刷标题「城市漫游」', 'vintage letterpress headline “城市漫游”'],
            ['描边空心标题「夏日限定」', 'outlined hollow headline “夏日限定”']
          ]),
          C('英文标题', 'English Headlines', [
            ['超粗无衬线标题 “Stay Curious”', 'ultra-bold sans-serif headline "Stay Curious"'],
            ['手写涂鸦标题 “Be Wild”', 'hand-drawn graffiti headline "Be Wild"'],
            ['优雅衬线标题 “Big Ideas”', 'elegant serif headline "Big Ideas"'],
            ['霓虹发光标题 “After Hours”', 'glowing neon headline "After Hours"'],
            ['复古印刷标题 “City Walk”', 'vintage letterpress headline "City Walk"'],
            ['描边空心标题 “Summer Only”', 'outlined hollow headline "Summer Only"']
          ])
        ]
      },
      posterScene: {
        categories: [
          C('背景', 'Backdrop', [
            ['极简纯色背景', 'minimalist solid background'],
            ['渐变背景', 'smooth gradient background'],
            ['纸张肌理背景', 'textured paper background'],
            ['城市街头', 'a city street'],
            ['复古唱片店', 'a retro record store'],
            ['科幻太空', 'outer space']
          ]),
          C('画面氛围', 'Mood', [
            ['清爽夏日', 'fresh summer vibe'],
            ['深夜迷幻', 'late-night psychedelic mood'],
            ['都市潮流', 'urban streetwear energy'],
            ['安静诗意', 'quiet poetic mood'],
            ['热烈节庆', 'festive vibrant mood'],
            ['未来科技', 'futuristic tech mood']
          ])
        ]
      },
      posterPalette: {
        categories: [
          C('配色方案', 'Color Schemes', [
            ['番茄红 + 奶油白', 'tomato red and cream white'],
            ['克莱因蓝 + 明黄', 'Klein blue and bright yellow'],
            ['墨绿 + 米白', 'deep forest green and off-white'],
            ['黑 + 荧光绿', 'black and fluorescent green'],
            ['粉 + 钴蓝', 'bubblegum pink and cobalt blue'],
            ['橙 + 紫', 'tangerine orange and violet']
          ]),
          C('色彩情绪', 'Color Mood', [
            ['高饱和撞色', 'high-saturation color clash'],
            ['低饱和高级灰', 'muted sophisticated gray tones'],
            ['单色极简', 'minimalist monochrome palette'],
            ['复古三色', 'retro three-color palette'],
            ['霓虹赛博', 'neon cyber palette'],
            ['大地色系', 'earthy palette']
          ])
        ]
      },
      posterDetail: {
        categories: [
          C('印刷与工艺', 'Print & Craft', [
            ['纸张颗粒肌理', 'grainy paper texture'],
            ['丝网印刷错位', 'screen-print misregistration'],
            ['胶版印刷网点', 'offset-print halftone dots'],
            ['烫金工艺', 'gold foil stamping'],
            ['拼贴撕纸边缘', 'torn-paper collage edges'],
            ['渐变噪点', 'gradient noise grain']
          ]),
          C('装饰元素', 'Decorative Elements', [
            ['手绘涂鸦笔触', 'hand-drawn doodle strokes'],
            ['几何线条装饰', 'geometric line ornaments'],
            ['投影层次', 'layered drop shadows'],
            ['光束粒子', 'light beams and particles'],
            ['水彩晕染', 'watercolor stains'],
            ['印章贴纸', 'stamps and stickers']
          ])
        ]
      },

      /* ---------- 东方国风 ---------- */
      guofengSchool: {
        categories: [
          C('画派技法', 'Painting Tradition', [
            ['水墨写意', 'expressive ink-wash painting'],
            ['工笔重彩', 'fine-line gongbi painting with mineral pigments'],
            ['青绿山水', 'blue-and-green landscape painting'],
            ['敦煌壁画', 'Dunhuang mural style'],
            ['宋代院体', 'Song-dynasty court painting style'],
            ['现代新中式', 'contemporary neo-Chinese ink aesthetic']
          ]),
          C('画面气质', 'Temperament', [
            ['古典雅致', 'classical elegance'],
            ['仙气飘逸', 'ethereal and flowing'],
            ['清冷孤寂', 'cool and solitary'],
            ['禅意留白', 'Zen-like emptiness'],
            ['浓墨重彩', 'rich ink and saturated color'],
            ['朦胧诗意', 'hazy poetic atmosphere']
          ])
        ]
      },
      guofengComp: {
        categories: [
          C('章法', 'Traditional Composition', [
            ['大面积留白', 'generous negative space'],
            ['三远法构图', 'traditional three-distance composition'],
            ['对称中轴', 'symmetrical central axis'],
            ['边角构图', 'corner-focused composition'],
            ['团扇圆形', 'round fan-shaped composition'],
            ['立轴竖式', 'vertical hanging-scroll composition']
          ]),
          C('景别', 'Framing', [
            ['远景意境', 'distant atmospheric vista'],
            ['中景叙事', 'midground narrative view'],
            ['近景特写', 'close-up detail view'],
            ['群像', 'group tableau'],
            ['空镜', 'empty scene with no figures'],
            ['俯视鸟瞰', 'bird’s-eye panorama']
          ])
        ]
      },
      guofengSubject: {
        categories: [
          C('人物', 'Figures', [
            ['执扇仕女', 'a lady holding a round silk fan'],
            ['白衣剑客', 'a swordsman in flowing white robes'],
            ['抚琴文人', 'a scholar playing the guqin'],
            ['敦煌飞天', 'a Dunhuang flying apsara'],
            ['江南采莲女', 'a Jiangnan lotus-picking maiden'],
            ['提灯孩童', 'a child carrying a lantern']
          ]),
          C('物象', 'Motifs', [
            ['展翅仙鹤', 'a crane spreading its wings'],
            ['游弋锦鲤', 'swimming koi'],
            ['墨竹', 'ink bamboo'],
            ['寒梅', 'winter plum blossoms'],
            ['苍松', 'an ancient pine'],
            ['九尾狐', 'a nine-tailed fox']
          ])
        ]
      },
      guofengPose: {
        categories: [
          C('人物姿态', 'Poses', [
            ['凭栏远望', 'leaning on a railing and gazing afar'],
            ['泛舟湖上', 'drifting on a lake in a small boat'],
            ['迎风而立', 'standing against the wind'],
            ['舞袖飞天', 'sleeves swirling in a celestial dance'],
            ['对月独酌', 'drinking alone under the moon'],
            ['策马奔腾', 'galloping on horseback']
          ]),
          C('物态动势', 'Motion', [
            ['迎风摇曳', 'swaying in the wind'],
            ['枝干虬曲', 'gnarled twisting branches'],
            ['群鱼游弋', 'fish gliding in a group'],
            ['云雾缠绕', 'wrapped in drifting mist'],
            ['展翅欲飞', 'wings poised for flight'],
            ['含苞待放', 'buds about to bloom']
          ])
        ]
      },
      guofengScene: {
        categories: [
          C('山水意境', 'Landscapes', [
            ['烟雨江南', 'misty rain over Jiangnan'],
            ['深山古寺', 'an ancient temple deep in the mountains'],
            ['竹林幽径', 'a secluded path through a bamboo grove'],
            ['云海仙境', 'a sea of clouds in a fairy realm'],
            ['月下荷塘', 'a lotus pond under the moon'],
            ['大漠孤烟', 'lone smoke over a vast desert']
          ]),
          C('人文场景', 'Human Worlds', [
            ['江南园林', 'a classical Jiangnan garden'],
            ['雪中寒江', 'a cold river in falling snow'],
            ['桃花源', 'a hidden peach-blossom haven'],
            ['古战场', 'an ancient battlefield'],
            ['京城宫阙', 'imperial palace towers'],
            ['山间草庐', 'a thatched cottage in the hills']
          ])
        ]
      },
      guofengLight: {
        categories: [
          C('天光月影', 'Nature’s Light', [
            ['月色清辉', 'clear silvery moonlight'],
            ['晨雾透光', 'light filtering through morning mist'],
            ['夕阳残照', 'lingering sunset glow'],
            ['天光微明', 'faint light of dawn'],
            ['雪地映光', 'reflected light on snow'],
            ['湖面反光', 'shimmering reflections on the lake']
          ]),
          C('氛围光', 'Atmospheric Light', [
            ['烛火摇曳', 'flickering candlelight'],
            ['灯笼暖光', 'warm lantern glow'],
            ['烟云漫射光', 'diffused light through mist and clouds'],
            ['霞光万道', 'radiant sunset rays'],
            ['灯火阑珊', 'dim scattered lantern lights']
          ])
        ]
      },
      guofengDetail: {
        categories: [
          C('细节元素', 'Details', [
            ['衣袂纹样', 'intricate robe patterns'],
            ['发簪珠翠', 'hairpins and pearl ornaments'],
            ['墨迹晕染', 'bleeding ink washes'],
            ['宣纸纹理', 'rice-paper texture'],
            ['水波涟漪', 'delicate water ripples'],
            ['雕梁画栋', 'carved beams and painted rafters']
          ]),
          C('画面质感', 'Surface & Mark-Making', [
            ['香烟袅袅', 'curling incense smoke'],
            ['印章落款', 'a red seal signature'],
            ['金箔点缀', 'gold-leaf accents'],
            ['薄纱质感', 'sheer gauze texture'],
            ['飞白笔触', 'dry-brush flying-white strokes'],
            ['青绿设色', 'mineral blue-green coloring']
          ])
        ]
      }
    },

    formulas: [
      {
        id: 'photo',
        index: 1,
        group: '影像',
        name: '写实摄影',
        alias: '镜间叙事',
        nameEn: 'Photoreal Photography',
        tagline: '像一张真实拍下的照片，留住光线、材质与情绪。',
        slots: [
          { id: 'style', label: '风格', en: 'Style', lib: 'photoStyle', max: 2, hint: '先定摄影类型与胶片色调。' },
          { id: 'composition', label: '构图', en: 'Composition', lib: 'composition', max: 1, hint: '决定取景远近与视觉重心。' },
          { id: 'subject', label: '主体', en: 'Subject', lib: 'photoSubject', max: 2, hint: '画面里最重要的对象，最多选 2 个。' },
          { id: 'action', label: '动作', en: 'Action', lib: 'photoAction', max: 1, hint: '让主体动起来，画面才有故事。' },
          { id: 'scene', label: '场景', en: 'Scene', lib: 'photoScene', max: 1, hint: '把主体放进一个具体的地方。' },
          { id: 'light', label: '光影', en: 'Lighting', lib: 'lighting', max: 1, hint: '光线是照片的情绪。' },
          { id: 'detail', label: '细节', en: 'Detail', lib: 'detail', max: 2, hint: '用纹理和氛围补足质感。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：清晰度与完成度。' }
        ],
        example: {
          style: ['人像写真', '柯达胶片'],
          composition: ['三分法构图'],
          subject: ['银发少女', '一束野花'],
          action: ['回眸微笑'],
          scene: ['雨夜霓虹街头'],
          light: ['霓虹侧逆光'],
          detail: ['水珠与湿润感', '电影故事感'],
          quality: ['8K 超高清', '电影级质感']
        },
        negative: {
          zh: '低分辨率，模糊，过曝，欠曝，手部畸形，多余手指，五官扭曲，水印，文字，卡通插画，塑料感皮肤，过度锐化',
          en: 'lowres, blurry, overexposed, underexposed, deformed hands, extra fingers, distorted face, watermark, text, cartoon, plastic skin, oversharpened'
        }
      },
      {
        id: 'cinematic',
        index: 2,
        group: '影像',
        name: '电影概念',
        alias: '银幕时刻',
        nameEn: 'Cinematic Concept',
        tagline: '把脑海里的电影画面，拆成类型、镜头和戏剧性的一瞬。',
        slots: [
          { id: 'genre', label: '题材', en: 'Genre', lib: 'cineGenre', max: 2, hint: '先定类型与故事气质。' },
          { id: 'lens', label: '镜头', en: 'Camera', lib: 'cineLens', max: 2, hint: '焦段与机位决定电影感。' },
          { id: 'subject', label: '主体', en: 'Subject', lib: 'cineSubject', max: 2, hint: '银幕上的主角或巨物。' },
          { id: 'action', label: '动作', en: 'Action', lib: 'cineAction', max: 1, hint: '抓住一个戏剧性的瞬间。' },
          { id: 'scene', label: '场景', en: 'Scene', lib: 'cineScene', max: 1, hint: '故事发生在哪里？' },
          { id: 'light', label: '光影', en: 'Lighting', lib: 'cineLight', max: 1, hint: '天气与光线塑造氛围。' },
          { id: 'detail', label: '细节', en: 'Detail', lib: 'detail', max: 2, hint: '补足质感与情绪余韵。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：清晰度与完成度。' }
        ],
        example: {
          genre: ['赛博朋克', '孤独而浪漫'],
          lens: ['变形宽银幕镜头', '低角度仰拍'],
          subject: ['赛博格武士'],
          action: ['风吹起衣摆'],
          scene: ['雨夜赛博都市'],
          light: ['霓虹雨夜光'],
          detail: ['电影故事感', '水珠与湿润感'],
          quality: ['8K 超高清', '电影级质感']
        },
        negative: {
          zh: '低分辨率，模糊，业余摄影感，平光，五官扭曲，多余肢体，水印，文字，卡通，过度饱和',
          en: 'lowres, blurry, amateur photography, flat lighting, deformed faces, extra limbs, watermark, text, cartoon, oversaturated'
        }
      },
      {
        id: 'anime',
        index: 3,
        group: '插画与幻想',
        name: '二次元插画',
        alias: '纸面幻想',
        nameEn: 'Anime Illustration',
        tagline: '用画风、色彩和角色，拼出属于你的纸上世界。',
        slots: [
          { id: 'style', label: '画风', en: 'Style', lib: 'animeStyle', max: 2, hint: '决定画风与色彩气质。' },
          { id: 'composition', label: '构图', en: 'Composition', lib: 'composition', max: 1, hint: '景别与画面组织。' },
          { id: 'subject', label: '主体', en: 'Subject', lib: 'animeSubject', max: 2, hint: '角色或标志性元素，最多选 2 个。' },
          { id: 'action', label: '动作', en: 'Action', lib: 'animeAction', max: 1, hint: '一个动作或情绪瞬间。' },
          { id: 'scene', label: '场景', en: 'Scene', lib: 'animeScene', max: 1, hint: '故事发生在哪里？' },
          { id: 'light', label: '光影', en: 'Lighting', lib: 'lighting', max: 1, hint: '光线决定时间与情绪。' },
          { id: 'detail', label: '细节', en: 'Detail', lib: 'detail', max: 2, hint: '补充肌理与叙事氛围。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：清晰度与完成度。' }
        ],
        example: {
          style: ['日系赛璐璐', '透明水色'],
          composition: ['三分法构图'],
          subject: ['白发精灵少女', '发光小精灵'],
          action: ['伸手接住花瓣'],
          scene: ['樱花飘落的教室'],
          light: ['窗边漫射光'],
          detail: ['细腻皮肤纹理', '梦幻朦胧感'],
          quality: ['超精细细节', '电影级质感']
        },
        negative: {
          zh: '低分辨率，线条杂乱，人体结构错误，多余手指，五官崩坏，模糊，水印，文字，写实照片，3D 渲染感，色彩灰暗',
          en: 'lowres, messy lineart, bad anatomy, extra fingers, deformed face, blurry, watermark, text, photorealistic, 3d render, dull colors'
        }
      },
      {
        id: 'toy',
        index: 4,
        group: '插画与幻想',
        name: '3D 潮玩',
        alias: '掌心宇宙',
        nameEn: '3D Art Toy',
        tagline: '把角色装进一个可以握在掌心的迷你宇宙。',
        slots: [
          { id: 'render', label: '渲染', en: 'Render', lib: 'toyRender', max: 2, hint: '先定渲染风格与色彩气质。' },
          { id: 'composition', label: '构图', en: 'Composition', lib: 'composition', max: 1, hint: '决定视角与画面重心。' },
          { id: 'character', label: '角色', en: 'Character', lib: 'toyCharacter', max: 2, hint: '主角与它的幻想伙伴。' },
          { id: 'action', label: '动作', en: 'Action', lib: 'toyAction', max: 1, hint: '一个动作，或一种情绪状态。' },
          { id: 'scene', label: '场景', en: 'Scene', lib: 'toyScene', max: 1, hint: '把它放进一个迷你世界。' },
          { id: 'light', label: '光影', en: 'Lighting', lib: 'toyLight', max: 1, hint: '棚拍光或氛围光，选一个。' },
          { id: 'material', label: '材质', en: 'Material', lib: 'toyMaterial', max: 2, hint: '表面材质与玩具细节。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：清晰度与完成度。' }
        ],
        example: {
          render: ['盲盒潮玩风', '柔和粉彩'],
          composition: ['居中对称构图'],
          character: ['Q 版宇航员'],
          action: ['捧着发光星星'],
          scene: ['云朵之上'],
          light: ['柔和棚拍光'],
          material: ['PVC 亮面', '滴胶特效件'],
          quality: ['8K 超高清', '超精细细节']
        },
        negative: {
          zh: '低分辨率，模糊，多余肢体，五官歪斜，双眼不对称，粗糙表面，背景杂乱，水印，文字，写实照片，2D 扁平',
          en: 'lowres, blurry, extra limbs, deformed face, asymmetrical eyes, rough surfaces, messy background, watermark, text, photorealistic, 2d flat'
        }
      },
      {
        id: 'product',
        index: 5,
        group: '设计与空间',
        name: '商业产品',
        alias: '静物广告',
        nameEn: 'Commercial Product',
        tagline: '让一件产品站上舞台，质感、布光和摆置缺一不可。',
        slots: [
          { id: 'style', label: '质感', en: 'Style & Finish', lib: 'productStyle', max: 2, hint: '商业风格与表面质感。' },
          { id: 'layout', label: '构图', en: 'Composition', lib: 'productLayout', max: 2, hint: '产品构图与拍摄角度，最多各选 1 个。' },
          { id: 'subject', label: '产品', en: 'Product', lib: 'productSubject', max: 2, hint: '主角产品，最多选 2 件。' },
          { id: 'staging', label: '摆置', en: 'Staging', lib: 'productStaging', max: 1, hint: '怎么摆放？或者制造一个动态瞬间。' },
          { id: 'scene', label: '场景', en: 'Scene', lib: 'productScene', max: 1, hint: '台面、背景与整体环境。' },
          { id: 'light', label: '布光', en: 'Lighting', lib: 'productLight', max: 2, hint: '商业布光与氛围光效。' },
          { id: 'detail', label: '细节', en: 'Detail', lib: 'detail', max: 2, hint: '用纹理和叙事收束画面。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：商业完成度。' }
        ],
        example: {
          style: ['极简棚拍', '玻璃通透感'],
          layout: ['居中英雄构图', '低角度仰视'],
          subject: ['精华液瓶'],
          staging: ['悬浮在空中'],
          scene: ['水波纹台面'],
          light: ['柔光箱主光', '逆光透射'],
          detail: ['水珠与湿润感', '玻璃折射细节'],
          quality: ['8K 超高清', '商业级完成度']
        },
        negative: {
          zh: '低分辨率，模糊，logo 变形，文字拼写错误，多余物体，杂乱背景，生硬阴影，水印，廉价感，包装变形',
          en: 'lowres, blurry, distorted logo, misspelled text, extra objects, cluttered background, harsh shadows, watermark, cheap look, deformed packaging'
        }
      },
      {
        id: 'space',
        index: 6,
        group: '设计与空间',
        name: '建筑空间',
        alias: '场所精神',
        nameEn: 'Architecture & Space',
        tagline: '从视角到材质，搭出一个有光线、有呼吸感的空间。',
        slots: [
          { id: 'style', label: '风格', en: 'Style', lib: 'spaceStyle', max: 2, hint: '建筑风格与空间类型。' },
          { id: 'perspective', label: '视角', en: 'Perspective', lib: 'spacePerspective', max: 1, hint: '透视方式与镜头语言。' },
          { id: 'space', label: '空间', en: 'Space', lib: 'spaceRoom', max: 1, hint: '这是什么样的地方？' },
          { id: 'material', label: '材质', en: 'Material', lib: 'spaceMaterial', max: 2, hint: '硬装材质与软装质感。' },
          { id: 'environment', label: '环境', en: 'Environment', lib: 'spaceEnv', max: 1, hint: '空间之外或之中的氛围。' },
          { id: 'light', label: '光影', en: 'Lighting', lib: 'lighting', max: 1, hint: '自然采光或设计光。' },
          { id: 'detail', label: '细节', en: 'Detail', lib: 'spaceDetail', max: 2, hint: '空间细节与摄影质感。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：清晰度与完成度。' }
        ],
        example: {
          style: ['日式侘寂', '住宅空间'],
          perspective: ['一点透视'],
          space: ['阳光客厅'],
          material: ['原木', '亚麻布艺'],
          environment: ['被庭院包围'],
          light: ['窗边漫射光'],
          detail: ['光影在墙面游走', '空气中的微尘'],
          quality: ['8K 超高清', '大师级作品']
        },
        negative: {
          zh: '低分辨率，模糊，透视畸变，线条歪斜，杂乱堆砌，悬空物体，过度饱和，水印，文字，卡通，色散',
          en: 'lowres, blurry, distorted perspective, warped lines, cluttered layout, floating objects, oversaturated, watermark, text, cartoon, chromatic aberration'
        }
      },
      {
        id: 'poster',
        index: 7,
        group: '设计与空间',
        name: '平面海报',
        alias: '版式宣言',
        nameEn: 'Graphic Poster',
        tagline: '用版式、配色和一句标题，让画面替你先开口。',
        slots: [
          { id: 'style', label: '风格', en: 'Style', lib: 'posterStyle', max: 2, hint: '海报流派与实验方向。' },
          { id: 'layout', label: '版式', en: 'Layout', lib: 'posterLayout', max: 2, hint: '版式结构与画幅形式。' },
          { id: 'subject', label: '主体', en: 'Subject', lib: 'posterSubject', max: 2, hint: '主视觉物件或图形。' },
          { id: 'headline', label: '标题', en: 'Headline', lib: 'posterHeadline', max: 1, hint: '一句话点题，选中文或英文。' },
          { id: 'scene', label: '场景', en: 'Scene', lib: 'posterScene', max: 1, hint: '背景与画面氛围。' },
          { id: 'palette', label: '配色', en: 'Palette', lib: 'posterPalette', max: 2, hint: '配色方案与色彩情绪。' },
          { id: 'detail', label: '细节', en: 'Detail', lib: 'posterDetail', max: 2, hint: '印刷工艺与装饰元素。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：清晰度与完成度。' }
        ],
        example: {
          style: ['瑞士国际主义'],
          layout: ['网格系统', '竖版 2:3 海报'],
          subject: ['一颗切开的橙子', '热带植物'],
          headline: ['超粗无衬线大字「去野」'],
          scene: ['极简纯色背景'],
          palette: ['番茄红 + 奶油白', '高饱和撞色'],
          detail: ['纸张颗粒肌理', '丝网印刷错位'],
          quality: ['8K 超高清', '大师级作品']
        },
        negative: {
          zh: '低分辨率，模糊，文字拼写错误，乱码文字，版式杂乱，对比度不足，水印，颜色浑浊，文字被裁切，多余手指',
          en: 'lowres, blurry, misspelled text, gibberish text, cluttered layout, low contrast, watermark, muddy colors, cropped text, extra fingers'
        }
      },
      {
        id: 'guofeng',
        index: 8,
        group: '东方美学',
        name: '东方国风',
        alias: '山水意境',
        nameEn: 'Oriental Aesthetics',
        tagline: '以画派为骨、留白为气，写一幅会呼吸的东方画面。',
        slots: [
          { id: 'school', label: '画派', en: 'Style', lib: 'guofengSchool', max: 2, hint: '绘画传统与画面气质。' },
          { id: 'composition', label: '构图', en: 'Composition', lib: 'guofengComp', max: 1, hint: '章法与景别。' },
          { id: 'subject', label: '主体', en: 'Subject', lib: 'guofengSubject', max: 2, hint: '人物或东方意象。' },
          { id: 'pose', label: '姿态', en: 'Pose', lib: 'guofengPose', max: 1, hint: '一个姿态或物态。' },
          { id: 'scene', label: '场景', en: 'Scene', lib: 'guofengScene', max: 1, hint: '山水意境或人文场景。' },
          { id: 'light', label: '光影', en: 'Lighting', lib: 'guofengLight', max: 1, hint: '天光月影或灯火氛围。' },
          { id: 'detail', label: '细节', en: 'Detail', lib: 'guofengDetail', max: 2, hint: '细节元素与笔墨质感。' },
          { id: 'quality', label: '质量', en: 'Quality', lib: 'quality', max: 2, hint: '收尾：清晰度与完成度。' }
        ],
        example: {
          school: ['水墨写意', '禅意留白'],
          composition: ['三远法构图'],
          subject: ['白衣剑客', '展翅仙鹤'],
          pose: ['迎风而立'],
          scene: ['云海仙境'],
          light: ['晨雾透光'],
          detail: ['墨迹晕染', '衣袂纹样'],
          quality: ['超精细细节', '大师级作品']
        },
        negative: {
          zh: '低分辨率，模糊，现代物品，西式画风，手部畸形，多余肢体，水印，文字，过度饱和，笔墨杂乱',
          en: 'lowres, blurry, modern objects, western style, deformed hands, extra limbs, watermark, text, oversaturated, messy brushwork'
        }
      }
    ]
  };

  root.PROMPT_ATELIER_DATA = DATA;
  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
