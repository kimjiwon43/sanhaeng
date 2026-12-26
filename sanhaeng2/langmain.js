'use strict';
const langMain=Object.fromEntries(`
소리 켬|Sound on|声音开
소리 끔|Muted|静音
숲속 야영지|Forest camp|林间营地
다람쥐 산장|Squirrel lodge|松鼠山庄
도토리 카페|Acorn café|橡果咖啡馆
별빛 전망대|Star lookout|星光观景台
작은 산장을 짓고 매번 안전줄 1개 추가|Build a lodge for one extra rope per hike|建造山庄，每次登山多一根安全绳
카페를 열고 출발 체력 1칸 추가|Open a café for one extra heart|开设咖啡馆，初始体力加一
전망대를 세워 완등 보너스 +10|Build a lookout for +10 per summit|建造观景台，登顶奖励 +10
마을을 모두 완성했어요|Village complete|村庄已建成
북한산|Bukhansan|北汉山
속공|Rush|速跃
설악산|Seoraksan|雪岳山
금빛 도약|Gold jump|金色飞跃
한라산|Hallasan|汉拿山
감귤|Citrus|柑橘
지리산|Jirisan|智异山
벌꿀|Honey|蜂蜜
월출산|Wolchulsan|月出山
풍경종|Chimes|风铃
대동문 성벽길|Daedong Gate wall|大东门城墙路
동장대 능선|Dongjangdae ridge|东将台山脊
수렴동 계곡|Suryeom Valley|水帘洞溪谷
쌍룡폭포|Twin Dragon Falls|双龙瀑布
왕관릉|Wanggwan ridge|王冠陵
속밭 삼나무숲|Sokbat cedars|束田杉树林
세석평전|Seseok Plateau|细石平田
촛대봉|Chotdaebong|烛台峰
연하봉 능선|Yeonhabong ridge|烟霞峰山脊
바람폭포 길|Wind Falls trail|风瀑布小路
광암터|Gwangam Site|广岩址
용암문 능선|Yongam Gate ridge|龙岩门山脊
만경대 암릉|Mangyeongdae crags|万景台岩脊
백운봉암문|Baegun Gate|白云峰暗门
봉정암 길|Bongjeongam trail|凤顶庵小径
소청봉 능선|Socheong ridge|小青峰山脊
중청봉 바람길|Jungcheong wind path|中青峰风道
사라오름 숲|Sara Oreum forest|纱罗岳森林
진달래밭|Azalea field|杜鹃花田
삼각봉 능선|Samgakbong ridge|三角峰山脊
제석봉 고사목길|Jeseokbong snags|帝释峰枯木道
통천문|Tongcheon Gate|通天门
사자봉 능선|Lion Peak ridge|狮子峰山脊
매봉 바윗길|Maebong rocks|鹰峰岩道
통천문 바위굴|Tongcheon rock gate|通天门岩洞
영암 들녘|Yeongam|灵岩田野
구름다리|Cloud bridge|云桥
천황봉|Cheonhwangbong|天皇峰
지리산 계곡|Jiri valley|智异山谷
장터목|Jangteomok|集市口
천왕봉|Cheonwangbong|天王峰
제주 오름|Jeju hills|济州丘陵
구상나무 숲|Fir woods|冷杉林
백록담 능선|Crater rim|白鹿潭山脊
설악 계곡|Seorak valley|雪岳山谷
울산바위|Ulsanbawi|蔚山岩
대청봉|Daecheongbong|大青峰
북한산성 숲길|Fort woods|山城林道
노적봉 바윗길|Nojeok trail|露积峰岩路
백운대 암릉|Baegun ridge|白云台山脊
오늘|Today|今日
점| pts|分
오늘의 도전|Daily hike|每日挑战
별길 원정|Star trails|星路远征
완등한 산에서 열려요. 움직이는 별 8개 중 6개를 모아 정상에 오르세요.|Revisit a summit and collect 6 of 8 moving stars.|重登已完成的山峰，收集八颗移动星中的六颗。
첫 성공 +40|First clear +40|首次成功 +40
여덟 별 완성 +30 도토리|All eight +30 acorns|集齐八星 +30 橡果
완료|Done|完成
완등 필요|Reach summit first|需先登顶
돌아가기|Back|返回
도토리|Acorns|橡果
완등|Summits|登顶
이어 오르기|Resume|继续攀登
산행 출발|Start hiking|出发登山
마을 산책|Village|村庄
산행 여권|Passport|登山护照
도전|Daily|挑战
야간|Night|夜间
진행 중인 산행|Hike in progress|登山途中
산행을 포기하고 새로 선택|Abandon and choose again|放弃并重新选择
마을로|Village|回村
어느 산에 오를까요?|Choose a mountain|选择山峰
동물 옆 민트 선에 착지하면 구조 성공!|Land on mint marks to rescue animals.|落在动物旁的薄荷绿线上即可救援！
세 마리와 완등하면 구조대 깃발과 도토리 +15|Summit with 3 rescues for a flag and 15 acorns.|救助三只动物并登顶，获得救援旗和15颗橡果。
동료 탐험|Companion trails|伙伴探险
구간| stages|段
빠른 연속 착지|Chain quick landings|快速连续落地
상승기류 연속 도약|Ride updrafts|借上升气流连跳
감귤 수확과 제주 노루|Pick citrus with Deer|与济州小鹿采橘
꿀길과 반달곰|Honey trail with Bear|黑熊蜂蜜小径
흔들다리와 수리부엉이|Owl’s swaying bridge|雕鸮与吊桥
홈|Home|首页
오늘의 북한산|Daily Bukhansan|今日北汉山
매일 새 코스|New trail daily|每日新路线
로프 재도전 보정 없음|No rope assist|无绳索辅助
당일 최고 점수를 여권에 남깁니다.|Your daily best goes in your passport.|护照将记录今日最高分。
오늘 첫 완등 보너스 +20 도토리|First summit today +20 acorns|今日首次登顶 +20 橡果
오늘 최고|Today’s best|今日最佳
보상 수령 완료|Claimed|奖励已领取
시작하면 진행 중인 산행이 종료됩니다.|Starting ends your current hike.|开始将结束当前登山。
오늘의 도전 시작|Start daily hike|开始每日挑战
달빛 산행|Moonlight hike|月夜登山
반딧불 최고|Best fireflies|最多萤火虫
다섯 봉우리의 기록|Five peaks log|五峰记录
사진첩|Album|相册
도전 과제|Goals|成就
별빛 귀환|Home by starlight|星光归途
엔딩|Ending|结局
여섯 갈래의 봄|Six paths to spring|六条春之路
후일담|Epilogue|后记
구조대 깃발|Rescue flags|救援旗
회| times|次
백운대|Baegundae|白云台
백록담|Baengnokdam|白鹿潭
최고 점수|High score|最高分
별|Stars|星星
개||个
박새와 친구가 되었어요|Tit joined you!|山雀加入了！
박새를 만나 완등하면 동료가 돼요|Meet Tit and summit to recruit it.|遇见山雀后登顶即可结伴。
숲길|Forest|林道
암벽|Cliff|岩壁
무실수|Flawless|无失误
꽃길|Blossoms|花路
줄|Rope|绳
반딧불|Fireflies|萤火虫
별을 짧게 탭|Tap a star|轻触星星
키보드 A 후 ← → 로 조준|A then ← →|按A后用← →瞄准
흔들다리|Bridge|吊桥
종이 있는 쪽 끝에 착지!|Land near the bell!|落在铃铛一端！
좁은 꿀단지 발판 +400점|Small honey pad +400|小蜜罐平台 +400
귤|Fruit|橘
수확! 표시가 뜨면 점프|Jump on “Pick!”|出现“采摘！”时起跳
구조|Rescue|救援
동물을 탭하세요|Tap the animal|点击动物
민트 선에 착지 (A 후 ← →)|Mint mark (A then ← →)|落在绿线（A后← →）
두 번 탭 또는 스페이스 두 번|Tap twice or double Space|连点两次或按两次空格
금색 +180|Gold +180|金色 +180
로프 속도 완화|Slower rope|绳索减速
초록에서 놓기|Release on green|绿色时松手
로프|Rope|绳索
초록 구간에서 손을 떼세요|Release on green|在绿色区域松手
민트빛 원에 착지|Land in mint ring|落进薄荷绿圈
누른 채 좌우로 조준하고 놓아 점프|Drag to aim, release to jump|按住左右瞄准，松手跳跃
금빛 중앙 5연속 착지 → 안전줄 +1|5 gold centers in a row → rope +1|连续五次落在金色中心 → 安全绳 +1
금색 막대가 남을 때 중앙 착지 +100점|Hit center before gold fades +100|金条消失前落在中心 +100
빨간 발판에선 숫자가 끝나기 전에 점프|Jump before red pads expire|红色平台倒计时结束前跳跃
점프 중 한 번 더 탭하면 방향 보정|Tap again in air to steer|空中再点一次调整方向
공중에서 발판을 다시 탭!|Tap the pad again in air!|空中再次点击平台！
가장자리의 별을 노리면 +300점|Edge stars +300|边缘星星 +300
민트 발판 중앙을 짧게 탭하면 자동 추적|Tap mint center to track|轻点绿台中心自动追踪
갈림길|Fork|岔路
계곡|Valley|山谷
사라오름|Sara hill|沙罗峰
단풍 계곡|Maple valley|枫叶谷
산성|Fort|山城
현재 목재|Wood|当前木材
광석|Ore|矿石
필요한 재료에 맞춰 길을 골라요.|Choose a trail for supplies.|按所需材料选路。
솔숲길|Pines|松林
넓은 발판|Wide pads|宽平台
박새와 목재|Tit and wood|山雀与木材
화강암길|Granite|花岗岩
좁은 발판|Narrow pads|窄平台
여우와 광석|Fox and ore|狐狸与矿石
숨은 길 탐험|Secret trail|秘径探险
1장|Ch. 1|第1章
2장|Ch. 2|第2章
달빛 쉼터|Moonlit rest|月光驿站
장터목 대피소|Jangteomok hut|集市口避难所
진달래밭 대피소|Azalea hut|杜鹃花田避难所
설악 대피소|Seorak hut|雪岳避难所
노적봉 쉼터|Nojeok rest|露积峰驿站
마지막 암릉에는 옆바람이 불어요.|Crosswinds ahead.|最后的山脊有侧风。
정상까지 쓸 장비 하나를 골라요.|Pick one item for the summit.|选择一件登顶装备。
등산화|Boots|登山鞋
착지 범위 확대|Wider landing|扩大落地范围
바람막이|Windbreaker|防风衣
돌풍 무시|Block gusts|抵挡阵风
도토리 주머니|Acorn bag|橡果袋
수집량 두 배|Double yield|双倍收集
잠시 쉬기|Paused|暂停
목재|Wood|木材
조준선을 발판 위에 맞춰 손을 떼세요.|Aim at a pad and release.|瞄准平台后松手。
점프 중 탭 또는 ← → 로 한 번 보정|Tap or ← → to steer once in air|空中点击或用← →调整一次方向
꽃길 보정 착지 보상|Steer on flowers for a bonus|花路调整落地有奖励
세 번 성공 시 도장|3 wins earn a stamp|成功三次获得印章
H 꿀길 조준|H aims at honey|H 瞄准蜜路
스페이스 자동 조준|Space auto-aim|空格自动瞄准
← → 수동 조절|← → to aim|← → 手动调整
마을에서 이어 오를 수 있어요.|Resume from the village.|可从村庄继续。
계속 오르기|Resume|继续
이번 산행 포기|Abandon hike|放弃本次登山
구조 완료|Rescued|救援完成
m까지 올랐어요.| m reached.|米已到达。
개를 가져왔어요.| collected.|个已带回。
다시 도전|Retry|重试
최고|Best|最佳
동물 구조|Rescues|动物救援
깃발 획득 +15|Flag +15|获得旗帜 +15
연속|Streak|连击
도장|Stamp|印章
사진 저장 공간을 확인해 주세요|Check photo storage|请检查照片存储空间
임시 플레이|Guest mode|临时游玩
저장 불가|Cannot save|无法保存
오늘 첫 완등 +20 포함|Includes daily bonus +20|含今日首次登顶 +20
여권에 기록했어요|Logged in passport|已记入护照
다섯 산 완등|Five peaks conquered|五山登顶
정상 사진 보기|Summit photo|查看登顶照
다른 산 오르기|Other mountains|攀登其他山峰
사진 저장|Save photo|保存照片
결과로|Results|返回结果
첫 달성|First clear|首次达成
별길|Star trail|星路
전부 수집|All collected|全部收集
성공|Success|成功
다음 목표 6개|Next goal 6|下个目标6个
월출|Wolchul|月出
지리|Jiri|智异
한라|Halla|汉拿
설악|Seorak|雪岳
달빛|Moonlight|月光
북한|Bukhan|北汉
첫 완등 지원|First climb aid|首次登顶支援
체력 1, 안전줄 1|1 heart, 1 rope|体力1，安全绳1
안전줄로 복귀|Rope rescue|安全绳救援
다시 조준해요|Aim again|重新瞄准
안전줄|Safety rope|安全绳
박새|Tit|山雀
3칸 순풍|Tailwind ×3|顺风三格
바로 점프!|Jump now!|马上跳！
발판 고정|Pad locked|平台固定
목재와 광석|Wood and ore|木材与矿石
3칸 붕괴 방지|3 safe pads|三格防塌
정중앙!|Perfect!|正中！
착지!|Landed!|落地！
다섯 산의 작은 모험|Five little peaks|五山小冒险
완등!|Summit!|登顶！
산행 2|HIKE II|登山 2
다람쥐의 작은 모험|A squirrel’s adventure|松鼠小冒险
보호|Shield|保护
순풍|Tailwind|顺风
수확!|Pick!|采摘！
한 번 더! 탭 / 스페이스|Again! Tap / Space|再来！点击或空格
여기에 착지|Land here|落在这里
고정|Lock|固定
자석|Magnet|磁铁
바람|Wind|风
성벽 질주|Wall dash|城墙冲刺
빙벽 용오름|Ice vortex|冰壁旋风
분화구 숨결|Crater mist|火山口之息
구름 숲길|Cloud forest|云雾林道
달빛 종루|Moon tower|月光钟楼
1.15초 안에 중앙으로|Center in 1.15s|1.15秒内落在中心
두 번 탭|Tap twice|双击
금색에 도약|Jump on gold|金色时跳跃
수확! 타이밍에 출발|Jump on “Pick!”|采摘时起跳
벌꿀 옆길을 탭|Tap honey path|点击蜂蜜小路
흔들다리 종을 탭|Tap bridge bell|点击吊桥铃铛
빛나는 깃발에서 도전|Try at glowing flags|在发光旗帜处挑战
일시정지|Pause|暂停
`.trim().split('\n').map(row=>{const [key,...pair]=row.split('|');return [key,pair]}));
