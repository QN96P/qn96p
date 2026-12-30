// Toàn bộ chữ và liên kết trong game. Muốn đổi lời đùa thì sửa ở đây.
export const MAIL = 'mailto:taquan170496@gmail.com?subject=' + encodeURIComponent('Đặt làm hiệu ứng / video');

export const CONTACT_LINKS = [
  ['Gửi email đặt làm', MAIL],
  ['Nhắn Zalo', 'https://zalo.me/0937874609'],
  ['Gọi 0937874609', 'tel:+84937874609'],
];

// main: true là 4 khu tính vào tiến độ khám phá
export const ZONES = [
  { id: 'tiktok', main: true, name: 'Hiệu ứng TikTok', x: 0, z: -29, color: 0x2ef2ee,
    text: 'Game, filter và thử thách gắn với sản phẩm, làm trên Effect House để người xem tự tham gia và đăng video.',
    links: [
      ['Minigame Vẫy tay Phát Lộc', 'https://vt.tiktok.com/ZS9mSXwQnmqMU-HRLvL/'],
      ['Vũ điệu Lộc Phát', 'https://vt.tiktok.com/ZS9mS419pFmM9-O7I1X/'],
      ['Baloric: Giai điệu 5 đúng', 'https://vt.tiktok.com/ZS9mS4NoX9CrL-tvKv4/'],
    ] },
  { id: 'capcut', main: true, name: 'Template CapCut', x: 29, z: 0, color: 0x5b9bea,
    text: 'Mẫu dựng sẵn theo chiến dịch hoặc dịp riêng. Người dùng chỉ cần chọn ảnh, video là có thành phẩm.',
    links: [['Xem dịch vụ trên qn96p.com', 'https://qn96p.com/#dich-vu']] },
  { id: 'video', main: true, name: 'Video AI', x: -29, z: 0, color: 0xb48cff,
    text: 'Video quảng cáo cho thương hiệu, MV cưới, phim cổ trang và video kỷ niệm cho cá nhân.',
    links: [
      ['Bốn thời đại, một chuyện tình', 'https://www.tiktok.com/@qn96p/video/7722850083280112916'],
      ['Cổ trang đêm đèn lồng', 'https://www.tiktok.com/@qn96p/video/7724379105323535637'],
      ['MV cưới Tokyo', 'https://www.tiktok.com/@qn96p/video/7716901807770848518'],
      ['AI War', 'https://www.tiktok.com/@qn96p/video/7432910343640288520'],
    ] },
  { id: 'contact', main: true, name: 'Liên hệ', x: 0, z: 29, color: 0xffc857 },
  { id: 'temple', name: 'Am Công Đức', x: -21, z: -21, color: 0xff7a59 },
  { id: 'mine', name: 'Mỏ Tinh Thạch', x: 21, z: -21, color: 0x6dffb0 },
];

export const ACTIVITIES = {
  temple: {
    goal: 30, unit: 'công đức', button: 'Gõ mõ', icon: '🪘',
    intro: 'Gõ mõ, nghe tụng, tích đủ 30 công đức là mở khoá số của anh Quân. Công đức ảo, không nhận tiền thật.',
    lines: [
      'Anh Quân đẹp chai, anh Quân sáu múi.',
      'Múi nào cũng có, chỉ là đang ngủ đông.',
      'Anh Quân cười một cái, thuật toán đổ cái rầm.',
      'Anh Quân không ế, anh Quân đang kén.',
      'Ai khen anh Quân, video lên xu hướng.',
      'Ai chê anh Quân, mạng lag ba ngày.',
      'Anh Quân sửa mười lần vẫn cười. Lần mười một cười hơi lạ.',
      'Chuyển cọc đúng hẹn, công đức vô lượng.',
      'Khách nói sửa nhẹ thôi, anh Quân nghe mà run nhẹ.',
      'Anh Quân đẹp từ trong ra ngoài, nhưng bên ngoài lộ nhiều hơn.',
    ],
    done: 'Công đức viên mãn. Anh Quân xúc động, múi thứ bảy vừa nhú.',
  },
  mine: {
    goal: 30, unit: 'nhát cuốc', button: 'Bổ cuốc', icon: '⛏️',
    intro: 'Không muốn khen thì lao động. Bổ đủ 30 nhát, gom 10 viên tinh thạch là mở khoá.',
    lines: [
      'Đào đi, khen một câu thì đã xong rồi đó.',
      'Anh Quân không trả lương, trả bằng tình cảm.',
      'Thà đào đá chứ không chịu khen, cứng như đá luôn.',
      'Viên này đẹp, gần bằng anh Quân.',
      'Mồ hôi rơi, múi của bạn sắp hơn múi anh Quân.',
      'Cố lên, deadline của anh Quân còn cực hơn.',
    ],
    done: 'Đủ 10 viên. Bạn thắng, anh Quân chịu thua sự lì của bạn.',
  },
};

export const LEVELS = [
  { at: 0, name: 'Người lạ' },
  { at: 4, name: 'Người quen' },
  { at: 10, name: 'Anh em cây khế' },
];

// Lời của Anh Quân theo độ thân
export const TALK = [
  [
    'Chào bạn, mình là Quân. Mời bạn tham quan đảo, cần hỗ trợ cứ trao đổi với mình.',
    'Mình làm việc nghiêm túc, đúng hẹn. Bạn đi một vòng xem dự án nhé.',
  ],
  [
    'Ơ quay lại rồi à. Thấy đảo ổn không, mình chăm hơn chăm bản thân đấy.',
    'Nói nhỏ nhé: cái am phía tây bắc linh lắm, toàn khen mình thôi.',
  ],
  [
    'Người nhà rồi thì nói thật: sáu múi của mình đang gộp lại thành một cho tiện quản lý.',
    'Đặt làm đi bạn hiền. Sửa thoải mái, mình chỉ khóc thầm thôi.',
    'Bề ngoài nghiêm túc là để báo giá. Bên trong là để tấu hài.',
  ],
];

// Pet robot: mỗi con có lời chào, câu chuyện nhiều hồi, một trò tương tác và lời khen anh Quân.
export const PETS = [
  {
    id: 'dog', name: 'Chó Gâu 4.0', color: 0xffc857, x: -5, z: -2.5, reach: 2.6, pitch: 1.5,
    hello: 'Gâu! Phát hiện người lạ. Đang quét... Kết quả: chưa khen anh Quân lần nào. Nguy hiểm!',
    story: [
      'Tôi vốn là cái máy hút bụi. Một đêm anh Quân nhìn tôi và nói: "Mày xứng đáng được làm chó". Tôi khóc ra ốc vít.',
      'Anh ấy gắn cho tôi bốn chân. Ba chân bằng nhau, một chân ngắn hơn. Anh bảo đó là phong cách.',
      'Từ đó tôi thề: ai chê anh Quân, tôi sủa. Ai khen anh Quân, tôi cũng sủa. Tôi chỉ có mỗi chức năng đó.',
      'Bí mật nhé: đêm nào anh Quân cũng hỏi tôi "Anh đẹp không?". Tôi mà trả lời chậm là bị rút sạc.',
    ],
    play: { label: 'Vuốt đầu', replies: [
      'Gâuuu! Sướng quá. Nhưng tay anh Quân vuốt vẫn mượt hơn, chắc do anh ấy dùng kem dưỡng.',
      'Cảnh báo: tim robot đập nhanh. Từ giờ tôi đi theo bạn, miễn là bạn không chê chủ tôi.',
      'Vuốt nữa là tôi nhận bạn làm chủ phụ. Chủ chính vẫn là anh đẹp chai kia.',
    ] },
    praise: 'Anh Quân đẹp chai tới mức camera tự lấy nét. Không cần bấm. Tôi thấy rồi. Gâu.',
  },
  {
    id: 'sweeper', name: 'Trọc Bóng 3000', color: 0xff7a59, x: -13.5, z: -20.5, reach: 2.8, pitch: 0.6,
    hello: 'Xin dừng chân. Sân vừa quét xong. Muốn đi qua, hãy khen anh Quân một câu cho sạch khẩu nghiệp.',
    story: [
      'Tôi quét sân am này đã ba nghìn ngày. Lá rơi thì ít, lời khen anh Quân rơi thì nhiều. Quét mỏi cả khớp.',
      'Ngày xưa tôi cũng có tóc. Tóc dài, óng ả. Rồi tôi nhìn thấy anh Quân vuốt tóc. Tôi cạo luôn, vì đấu không lại.',
      'Cái đầu bóng này có công dụng: phản chiếu ánh sáng cho anh Quân quay video. Đèn studio còn phải gọi tôi bằng cụ.',
      'Sư phụ tôi là cây chổi. Cây chổi dạy: "Quét sân dễ, quét sự đẹp trai của anh Quân mới khó, vì nó dính chặt quá".',
    ],
    play: { label: 'Gõ đầu', replies: [
      'Cốc! Công đức cộng một. Đùa đấy, đầu tôi không phải cái mõ. Mõ ở trong am.',
      'Cốc! Nghe vang không? Rỗng đấy. Anh Quân tiết kiệm linh kiện để mua sữa tăng múi.',
      'Gõ lần nữa là tôi quét bạn ra khỏi đảo, rồi quét vào lại, vì anh Quân dặn không được đuổi khách.',
    ] },
    praise: 'Anh Quân sáu múi. Tôi lau từng múi mỗi sáng trên tấm poster. Poster thôi, người thật không cho.',
  },
  {
    id: 'spider', name: 'Nhện Tám Múi', color: 0x6dffb0, x: 17, z: -9, reach: 5, pitch: 0.4,
    hello: 'Đừng chạy! Tôi to vậy thôi chứ nhát lắm. Tôi chỉ ăn wifi và lời khen anh Quân.',
    story: [
      'Tôi được chế ra để giăng mạng. Anh Quân hiểu nhầm là mạng internet. Giờ tôi là cục phát wifi có tám chân.',
      'Tên tôi là Tám Múi vì tôi muốn hơn anh Quân hai múi. Anh ấy giận, tắt điện tôi một tuần. Từ đó tôi xin làm năm múi.',
      'Có lần khách hẹn anh Quân sửa video lúc hai giờ sáng. Tôi bò tới nhà khách, gõ cửa nhẹ nhàng. Khách tự huỷ yêu cầu.',
      'Tám chân, chân nào cũng đang chạy deadline giúp anh Quân. Lương thì anh trả bằng câu "cố lên em".',
    ],
    play: { label: 'Bắt tay', replies: [
      'Tay nào? Tôi có tám. Thôi bắt hết đi cho công bằng, không mấy chân kia tủi thân.',
      'Bạn vừa bắt trúng chân hay đá anh Quân lúc ngủ quên. Rửa tay đi.',
      'Bắt tay xong là thành đối tác. Theo điều khoản, bạn phải khen anh Quân trước mỗi bữa ăn.',
    ] },
    praise: 'Anh Quân đẹp đến mức mạng nhện của tôi tự xếp thành hình trái tim. Tôi giăng lại ba lần vẫn vậy.',
  },
  {
    id: 'dragon', name: 'Rồng Xu Hướng', color: 0x7b6fe0, x: -15, z: 12, reach: 6, pitch: 0.3,
    hello: 'Ta là Rồng Xu Hướng, canh giữ thuật toán đã ngàn năm. Kẻ phàm, ngươi đã thả tim cho anh Quân chưa?',
    story: [
      'Thuở hỗn mang, video nào cũng không ai xem. Rồi anh Quân bấm nút đăng. Trời nổi sấm, lượt xem tràn về như lũ.',
      'Ta vốn là con giun đất. Được anh Quân gắn hiệu ứng, ta thành rồng. Gỡ hiệu ứng ra là ta lại chui xuống đất.',
      'Ta từng phun lửa đốt cả deadline. Anh Quân bảo đốt nữa đi. Nên giờ ta làm toàn thời gian.',
      'Lời tiên tri viết rằng: ngày anh Quân tập đủ sáu múi thật sự, mọi video sẽ lên xu hướng. Ta vẫn đang chờ. Lâu lắm rồi.',
    ],
    play: { label: 'Xin vía', replies: [
      'Vía lên xu hướng đã trao. Điều kiện: video đầu tiên phải ghi "anh Quân đẹp chai".',
      'Ta phù hộ ngươi ba triệu view. Không lên thì do mạng, không phải do ta, càng không phải do anh Quân.',
      'Xin nhiều quá. Vía có hạn, múi anh Quân còn có hạn hơn.',
    ] },
    praise: 'Ta đã sống ngàn năm, thấy vô số mỹ nam. Không ai dám khẳng định mình đẹp nhất tự tin như anh Quân. Đó mới là đỉnh cao.',
  },
  {
    id: 'cat', name: 'Mèo Chốt Đơn', color: 0xff8fc4, x: 7, z: 16, reach: 2.8, pitch: 1.8,
    hello: 'Meo. Tôi là kế toán của đảo. Bạn đến đặt làm hay đến ngắm? Ngắm cũng được, anh Quân thích được ngắm.',
    story: [
      'Tôi được lắp để đếm tiền. Anh Quân lắp nhầm bộ đếm lời khen. Sổ sách giờ toàn "đẹp chai", không thấy đồng nào.',
      'Khách hỏi "có giảm giá không". Anh Quân đỏ mặt. Tôi thay anh trả lời: khen mười câu thì anh suy nghĩ, chứ chưa hứa.',
      'Có lần anh đứng trước gương hai tiếng. Tôi ghi vào sổ là "họp khách hàng", cho chuyên nghiệp.',
      'Ngoài đời anh nghiêm túc lắm. Quen rồi mới biết anh đặt tên file là "final_final_thật_sự_lần_này".',
    ],
    play: { label: 'Gãi cằm', replies: [
      'Grrr... được giảm 0 phần trăm. Gãi tiếp thì được thêm 0 phần trăm nữa.',
      'Thích quá. Tặng bạn một bí mật: anh Quân cũng thích được gãi cằm, nhưng đừng thử.',
      'Meo meo. Đã ghi sổ: bạn là khách dễ thương, được ưu tiên trả tiền đúng hẹn.',
    ] },
    praise: 'Anh Quân là khoản đầu tư lãi nhất: đẹp trai miễn phí, tấu hài không tính thêm tiền.',
  },
];
