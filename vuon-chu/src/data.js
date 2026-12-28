// Vườn Chữ – bộ từ vựng chung cho bản điện thoại và bản máy tính.
// Nội dung tự soạn theo chủ đề thường gặp ở tiểu học (Tiếng Việt lớp 1-5)
// và tiếng Anh cho trẻ em (khoảng trình độ Pre A1 đến A1).
// Quy ước: chỉ THÊM mục mới vào cuối danh sách, không đổi chữ của mục cũ,
// vì tiến độ của bé được lưu theo chữ của từng mục.
//
// Kiểu chủ đề:
//  pic : "emoji từ" (tiếng Anh: "emoji từ=nghĩa tiếng Việt")
//  rel : "từ1~từ2" (cặp đồng nghĩa hoặc trái nghĩa, xem rel: 'syn' | 'ant')
//  sent: "câu có ___|đáp án|nhiễu1,nhiễu2"
//  sort: "từ|số nhóm" với cats là tên các nhóm
window.VC_DATA = {
  vi: {
    name: 'Tiếng Việt',
    grades: {
      1: [
        { id: 'v1-convat', name: 'Con vật', icon: '🐔', type: 'pic',
          items: '🐟 cá,🐔 gà,🦆 vịt,🐱 mèo,🐶 chó,🐄 bò,🐷 lợn,🐐 dê,🐴 ngựa,🐰 thỏ,🐭 chuột,🐝 ong,🐌 ốc,🦀 cua,🦐 tôm,🐘 voi,🐒 khỉ,🐯 hổ,🐻 gấu,🐦 chim' },
        { id: 'v1-dovat', name: 'Đồ vật', icon: '🪑', type: 'pic',
          items: '🪑 ghế,📖 sách,🖊️ bút,🎒 cặp,☂️ ô,💡 đèn,🍲 nồi,🥣 bát,🥛 cốc,✂️ kéo,📏 thước,🚲 xe,🧸 gấu bông,⏰ đồng hồ,🪥 bàn chải' },
        { id: 'v1-caytrai', name: 'Cây và quả', icon: '🍊', type: 'pic',
          items: '🍊 cam,🍌 chuối,🍇 nho,🍉 dưa,🍎 táo,🍐 lê,🌸 hoa,🍃 lá,🌳 cây,🌱 mầm,🥥 dừa,🍓 dâu,🥭 xoài,🌽 ngô,🥕 cà rốt' },
        { id: 'v1-nguoi', name: 'Người thân', icon: '👩', type: 'pic',
          items: '👩 mẹ,👨 bố,👵 bà,👴 ông,👶 bé,👧 chị,👦 anh,🧒 em,👩‍🏫 cô,🧔 chú' },
        { id: 'v1-thiennhien', name: 'Trời đất', icon: '☀️', type: 'pic',
          items: '🌧️ mưa,☀️ nắng,🌬️ gió,☁️ mây,🌙 trăng,⭐ sao,⛰️ núi,🌊 biển,🔥 lửa,🪨 đá,❄️ tuyết,🌈 cầu vồng' }
      ],
      2: [
        { id: 'v2-truong', name: 'Trường học', icon: '🏫', type: 'pic',
          items: '👩‍🏫 cô giáo,✏️ bút chì,📏 thước kẻ,🎒 cặp sách,📓 quyển vở,🏫 trường học,🖍️ bút màu,🧽 cục tẩy,🔔 cái chuông,🌍 quả địa cầu' },
        { id: 'v2-giadinh', name: 'Gia đình', icon: '🏠', type: 'pic',
          items: '🏠 ngôi nhà,👴 ông nội,👵 bà ngoại,👦 anh trai,👧 em gái,👶 em bé,🍚 bữa cơm,🛏️ giường ngủ,🚪 cửa ra vào,🪟 cửa sổ' },
        { id: 'v2-convat', name: 'Con vật quanh em', icon: '🐢', type: 'pic',
          items: '🐢 con rùa,🦋 con bướm,🐜 con kiến,🐸 con ếch,🐍 con rắn,🦁 sư tử,🦒 hươu cao cổ,🐊 cá sấu,🦉 con cú,🐓 gà trống,🐃 con trâu,🦜 con vẹt' },
        { id: 'v2-dochoi', name: 'Đồ chơi', icon: '⚽', type: 'pic',
          items: '⚽ quả bóng,🪆 búp bê,🪁 cánh diều,🚗 ô tô,🚂 tàu hoả,🧩 xếp hình,🎈 bóng bay,🪀 con quay,🥁 cái trống,🎨 bảng màu' },
        { id: 'v2-nghe', name: 'Nghề nghiệp', icon: '👨‍⚕️', type: 'pic',
          items: '👨‍⚕️ bác sĩ,👩‍🌾 nông dân,🧑‍🍳 đầu bếp,👨‍✈️ phi công,👮 công an,🧑‍🚒 lính cứu hoả,👷 thợ xây,🎤 ca sĩ,🧑‍🎨 hoạ sĩ,💈 thợ cắt tóc' }
      ],
      3: [
        { id: 'v3-hoatdong', name: 'Hoạt động', icon: '🏃', type: 'pic',
          items: '🏃 chạy bộ,🏊 bơi lội,📖 đọc sách,🎤 ca hát,🎨 vẽ tranh,🍳 nấu ăn,🧹 quét nhà,🪴 tưới cây,😴 ngủ trưa,⚽ đá bóng,🚴 đạp xe,💃 nhảy múa' },
        { id: 'v3-thoitiet', name: 'Thời tiết', icon: '⛈️', type: 'pic',
          items: '⛈️ sấm sét,🌈 cầu vồng,🌞 mặt trời,🌙 mặt trăng,⭐ ngôi sao,🌊 sóng biển,⛰️ ngọn núi,🌪️ lốc xoáy,🌫️ sương mù,🌡️ nóng bức,🥶 lạnh giá' },
        { id: 'v3-phuongtien', name: 'Phương tiện', icon: '🚌', type: 'pic',
          items: '🚲 xe đạp,🛵 xe máy,🚌 xe buýt,✈️ máy bay,🚢 tàu thuỷ,🚑 xe cứu thương,🚒 xe cứu hoả,🚁 trực thăng,🚕 xe taxi,🛶 thuyền nhỏ' },
        { id: 'v3-tuloai', name: 'Sự vật, hoạt động, đặc điểm', icon: '🗂️', type: 'sort',
          cats: ['Sự vật', 'Hoạt động', 'Đặc điểm'],
          items: 'quyển sách|0,cái bàn|0,dòng sông|0,ngôi trường|0,con đường|0,cây bút|0,chạy|1,nhảy|1,viết|1,học bài|1,hát|1,nấu cơm|1,xanh biếc|2,cao lớn|2,thơm ngát|2,chăm chỉ|2,đỏ tươi|2,hiền lành|2' }
      ],
      4: [
        { id: 'v4-traiNghia', name: 'Từ trái nghĩa', icon: '↔️', type: 'rel', rel: 'ant',
          items: 'to~nhỏ,cao~thấp,nóng~lạnh,nhanh~chậm,vui~buồn,sáng~tối,dài~ngắn,mới~cũ,đầy~vơi,khoẻ~yếu,chăm chỉ~lười biếng,thật thà~dối trá,rộng~hẹp,sạch~bẩn,ngày~đêm' },
        { id: 'v4-dongNghia', name: 'Từ đồng nghĩa', icon: '🟰', type: 'rel', rel: 'syn',
          items: 'siêng năng~chăm chỉ,xinh đẹp~xinh xắn,to lớn~khổng lồ,vui vẻ~vui mừng,bé nhỏ~nhỏ xíu,nhanh nhẹn~lanh lợi,dũng cảm~can đảm,thông minh~sáng dạ,hiền lành~hiền hậu,yên tĩnh~im ắng,sợ hãi~hoảng sợ,trung thực~thật thà' },
        { id: 'v4-cau', name: 'Điền từ vào câu', icon: '✍️', type: 'sent',
          items: 'Bé đi học, mẹ dặn bé phải ___ lời cô giáo.|vâng|vui,chạy;Buổi sáng, ông mặt trời ___ đỏ ở đằng đông.|mọc|lặn,ngủ;Chú gà trống ___ gáy vang ò ó o.|cất tiếng|cất cánh,cất nhà;Em ___ bài xong rồi mới đi chơi.|học|ăn,ngủ;Cánh đồng lúa chín vàng ___.|óng ả|xanh rì,đen nhánh;Trời mưa, bạn Nam mặc áo ___ đi học.|mưa|len,dài;Đàn cò trắng ___ trên cánh đồng.|bay lượn|bơi lội,bò lổm ngổm;Em ___ cây ở vườn trường.|trồng|ăn,đọc;Bà kể chuyện cổ tích cho em ___.|nghe|ngửi,nếm;Mùa hè, hoa phượng nở đỏ ___.|rực|xanh,lạnh;Con mèo nằm ___ bên bếp lửa.|sưởi ấm|tắm mát,bơi lội;Chúng em ___ nhau qua đường.|dắt|đánh,bỏ' },
        { id: 'v4-tuloai', name: 'Danh từ, động từ, tính từ', icon: '🗂️', type: 'sort',
          cats: ['Danh từ', 'Động từ', 'Tính từ'],
          items: 'học sinh|0,bầu trời|0,cánh đồng|0,ngôi sao|0,quê hương|0,suy nghĩ|1,leo trèo|1,giúp đỡ|1,lắng nghe|1,chạy nhảy|1,xanh thẳm|2,ngọt ngào|2,dũng cảm|2,rộng lớn|2,lấp lánh|2' }
      ],
      5: [
        { id: 'v5-tucngu', name: 'Thành ngữ, tục ngữ', icon: '📜', type: 'sent',
          items: 'Uống nước nhớ ___.|nguồn|sông,biển;Ăn quả nhớ kẻ trồng ___.|cây|rau,hoa;Lá lành đùm lá ___.|rách|xanh,vàng;Có công mài sắt, có ngày nên ___.|kim|dao,búa;Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi ___.|cao|xanh,to;Gần mực thì đen, gần đèn thì ___.|rạng|tối,nóng;Học thầy không tày học ___.|bạn|sách,chữ;Tốt gỗ hơn tốt nước ___.|sơn|mưa,sông;Đi một ngày đàng học một sàng ___.|khôn|gạo,chữ;Chị ngã em ___.|nâng|cười,chạy;Thương người như thể thương ___.|thân|nhà,em;Không thầy đố mày làm ___.|nên|xong,bài;Kiến tha lâu cũng đầy ___.|tổ|nhà,hang;Nước chảy đá ___.|mòn|trôi,lăn;Ăn trông nồi, ngồi trông ___.|hướng|ghế,bàn;Tiên học lễ, hậu học ___.|văn|toán,chữ;Một con ngựa đau, cả tàu bỏ ___.|cỏ|ăn,chạy;Cái nết đánh chết cái ___.|đẹp|xấu,tốt' },
        { id: 'v5-dongNghia', name: 'Từ đồng nghĩa nâng cao', icon: '🟰', type: 'rel', rel: 'syn',
          items: 'đất nước~tổ quốc,hạnh phúc~sung sướng,giữ gìn~bảo vệ,mênh mông~bao la,cần cù~chịu khó,đoàn kết~đồng lòng,nhân hậu~nhân từ,kiên trì~bền bỉ,ước mơ~mơ ước,quê hương~quê nhà' },
        { id: 'v5-traiNghia', name: 'Từ trái nghĩa nâng cao', icon: '↔️', type: 'rel', rel: 'ant',
          items: 'chiến tranh~hoà bình,đoàn kết~chia rẽ,thành công~thất bại,giữ gìn~phá hoại,khiêm tốn~kiêu ngạo,dũng cảm~hèn nhát,vui sướng~đau khổ,xuất hiện~biến mất,gần gũi~xa lạ,đông đúc~vắng vẻ' },
        { id: 'v5-cau', name: 'Điền từ vào câu', icon: '✍️', type: 'sent',
          items: 'Mỗi người cần ___ môi trường xanh, sạch, đẹp.|bảo vệ|phá hoại,bỏ quên;Nhờ ___ luyện tập, Lan đã bơi giỏi.|kiên trì|lười biếng,vội vàng;Cả lớp ___ một lòng nên đã thắng cuộc thi.|đoàn kết|chia rẽ,cãi nhau;Biển cả ___ một màu xanh thẳm.|mênh mông|chật hẹp,nhỏ bé;Bạn ấy rất ___, luôn nhận lỗi khi làm sai.|trung thực|dối trá,kiêu ngạo;Ước mơ của em là trở thành nhà ___ khám phá vũ trụ.|du hành|bếp,nông;Tiếng chim hót ___ trong vườn buổi sớm.|líu lo|ầm ầm,lộp độp;Mưa rơi ___ trên mái tôn.|lộp độp|líu lo,thì thầm' }
      ]
    }
  },
  en: {
    name: 'English',
    grades: {
      1: [
        { id: 'e1-colours', name: 'Colours', icon: '🎨', type: 'pic',
          items: '🔴 red=màu đỏ,🔵 blue=màu xanh dương,🟢 green=màu xanh lá,🟡 yellow=màu vàng,🟠 orange=màu cam,🩷 pink=màu hồng,🟣 purple=màu tím,⚫ black=màu đen,⚪ white=màu trắng,🟤 brown=màu nâu' },
        { id: 'e1-numbers', name: 'Numbers', icon: '🔢', type: 'pic',
          items: '1️⃣ one=số một,2️⃣ two=số hai,3️⃣ three=số ba,4️⃣ four=số bốn,5️⃣ five=số năm,6️⃣ six=số sáu,7️⃣ seven=số bảy,8️⃣ eight=số tám,9️⃣ nine=số chín,🔟 ten=số mười' },
        { id: 'e1-animals', name: 'Animals', icon: '🐶', type: 'pic',
          items: '🐱 cat=con mèo,🐶 dog=con chó,🐟 fish=con cá,🐦 bird=con chim,🦆 duck=con vịt,🐄 cow=con bò,🐷 pig=con lợn,🐴 horse=con ngựa,🐸 frog=con ếch,🐰 rabbit=con thỏ' },
        { id: 'e1-toys', name: 'Toys', icon: '🧸', type: 'pic',
          items: '⚽ ball=quả bóng,🪆 doll=búp bê,🪁 kite=cánh diều,🚗 car=ô tô,🤖 robot=người máy,🧸 teddy=gấu bông,🎈 balloon=bóng bay,🚂 train=tàu hoả' }
      ],
      2: [
        { id: 'e2-body', name: 'My body', icon: '✋', type: 'pic',
          items: '👂 ear=tai,👃 nose=mũi,👄 mouth=miệng,👁️ eye=mắt,✋ hand=bàn tay,🦶 foot=bàn chân,🦵 leg=chân,💪 arm=cánh tay,🦷 tooth=răng' },
        { id: 'e2-food', name: 'Food', icon: '🍎', type: 'pic',
          items: '🍎 apple=quả táo,🍌 banana=quả chuối,🥛 milk=sữa,🍞 bread=bánh mì,🥚 egg=quả trứng,🍚 rice=cơm,🍰 cake=bánh ngọt,🧃 juice=nước ép,🍦 ice cream=kem,🍪 cookie=bánh quy' },
        { id: 'e2-family', name: 'Family', icon: '👪', type: 'pic',
          items: '👩 mother=mẹ,👨 father=bố,👧 sister=chị em gái,👦 brother=anh em trai,👶 baby=em bé,👵 grandmother=bà,👴 grandfather=ông' },
        { id: 'e2-clothes', name: 'Clothes', icon: '👕', type: 'pic',
          items: '👒 hat=cái mũ,👟 shoes=đôi giày,👕 T-shirt=áo phông,👗 dress=váy,🧦 socks=đôi tất,👖 jeans=quần bò,🧥 coat=áo khoác,🧤 gloves=găng tay' }
      ],
      3: [
        { id: 'e3-school', name: 'School', icon: '🏫', type: 'pic',
          items: '📖 book=quyển sách,🖊️ pen=bút mực,✏️ pencil=bút chì,📏 ruler=thước kẻ,🎒 bag=cặp sách,👩‍🏫 teacher=cô giáo,🏫 school=trường học,🧽 eraser=cục tẩy,🖍️ crayon=bút sáp,💻 computer=máy tính' },
        { id: 'e3-home', name: 'My home', icon: '🏠', type: 'pic',
          items: '🛏️ bed=giường,🪑 chair=ghế,🚪 door=cửa,🪟 window=cửa sổ,💡 lamp=đèn,🛋️ sofa=ghế sô pha,🛁 bath=bồn tắm,📺 TV=ti vi,🏠 house=ngôi nhà,🌳 garden=khu vườn' },
        { id: 'e3-nature', name: 'Nature', icon: '🌳', type: 'pic',
          items: '☀️ sun=mặt trời,🌧️ rain=mưa,❄️ snow=tuyết,☁️ cloud=mây,🌳 tree=cây,🌸 flower=bông hoa,🌊 sea=biển,⛰️ mountain=núi,🌙 moon=mặt trăng,⭐ star=ngôi sao' },
        { id: 'e3-actions', name: 'Actions', icon: '🏃', type: 'pic',
          items: '🏃 run=chạy,🦘 jump=nhảy,🏊 swim=bơi,🎤 sing=hát,💃 dance=nhảy múa,📖 read=đọc,🎨 draw=vẽ,😴 sleep=ngủ,🍽️ eat=ăn,🚴 ride=đạp xe' }
      ],
      4: [
        { id: 'e4-jobs', name: 'Jobs', icon: '👨‍⚕️', type: 'pic',
          items: '👨‍⚕️ doctor=bác sĩ,👩‍🌾 farmer=nông dân,🧑‍🍳 cook=đầu bếp,👨‍✈️ pilot=phi công,🧑‍🚒 firefighter=lính cứu hoả,🎤 singer=ca sĩ,👮 police officer=cảnh sát,👩‍⚕️ nurse=y tá,🧑‍🔧 mechanic=thợ sửa xe,🧑‍🎨 artist=hoạ sĩ' },
        { id: 'e4-places', name: 'Places', icon: '🏥', type: 'pic',
          items: '🏞️ park=công viên,🦁 zoo=sở thú,🏥 hospital=bệnh viện,🏖️ beach=bãi biển,📚 library=thư viện,🎬 cinema=rạp chiếu phim,🛒 supermarket=siêu thị,🏦 bank=ngân hàng,⛪ church=nhà thờ,🏟️ stadium=sân vận động' },
        { id: 'e4-transport', name: 'Transport', icon: '🚌', type: 'pic',
          items: '🚲 bike=xe đạp,🚌 bus=xe buýt,✈️ plane=máy bay,⛵ boat=con thuyền,🚁 helicopter=trực thăng,🛵 motorbike=xe máy,🚕 taxi=xe taxi,🚀 rocket=tên lửa,🚜 tractor=máy cày,🚇 subway=tàu điện ngầm' },
        { id: 'e4-wild', name: 'Wild animals', icon: '🐘', type: 'pic',
          items: '🐘 elephant=con voi,🐒 monkey=con khỉ,🐯 tiger=con hổ,🦁 lion=sư tử,🦒 giraffe=hươu cao cổ,🦓 zebra=ngựa vằn,🐻 bear=con gấu,🐼 panda=gấu trúc,🐧 penguin=chim cánh cụt,🐬 dolphin=cá heo,🦘 kangaroo=chuột túi,🐊 crocodile=cá sấu' }
      ],
      5: [
        { id: 'e5-feelings', name: 'Feelings', icon: '😊', type: 'pic',
          items: '😊 happy=vui,😢 sad=buồn,😠 angry=tức giận,😴 tired=mệt,😋 hungry=đói,🥤 thirsty=khát,😨 scared=sợ hãi,😲 surprised=ngạc nhiên,🥵 hot=nóng,🥶 cold=lạnh' },
        { id: 'e5-hobbies', name: 'Sports and hobbies', icon: '⚽', type: 'pic',
          items: '⚽ football=bóng đá,🏸 badminton=cầu lông,🎾 tennis=quần vợt,🏀 basketball=bóng rổ,♟️ chess=cờ vua,🎣 fishing=câu cá,⛺ camping=cắm trại,🎹 piano=đàn piano,📷 photography=chụp ảnh,🧗 climbing=leo núi' },
        { id: 'e5-opposites', name: 'Opposites', icon: '↔️', type: 'rel', rel: 'ant',
          items: 'big~small,hot~cold,fast~slow,happy~sad,old~young,tall~short,open~close,up~down,day~night,clean~dirty,heavy~light,full~empty' },
        { id: 'e5-sentences', name: 'Sentences', icon: '✍️', type: 'sent',
          items: 'I ___ my teeth every morning.|brush|eat,drink;She ___ to school by bus.|goes|swims,flies;We play football in the ___.|park|bathroom,kitchen;My father is a doctor. He works in a ___.|hospital|zoo,cinema;It is raining. Take your ___.|umbrella|ball,kite;I am hungry. I want to ___ something.|eat|sleep,read;Fish live in the ___.|water|tree,sky;There are seven days in a ___.|week|day,year;The sun is very ___ today.|hot|cold,wet;Birds can ___.|fly|swim,read;A giraffe has a long ___.|neck|tail,nose;Please ___ the door. It is cold.|close|open,eat' },
        { id: 'e5-days', name: 'Days of the week', icon: '📅', type: 'sent',
          items: 'Monday, Tuesday, ___, Thursday.|Wednesday|Sunday,Friday;Thursday, ___, Saturday.|Friday|Monday,Tuesday;Saturday, ___, Monday.|Sunday|Friday,Wednesday;___, Tuesday, Wednesday.|Monday|Thursday,Saturday;Friday, Saturday, ___.|Sunday|Monday,Tuesday;Tuesday, Wednesday, ___.|Thursday|Saturday,Sunday' }
      ]
    }
  }
};
