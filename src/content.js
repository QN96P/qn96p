// TOÀN BỘ NỘI DUNG TRANG WEB NẰM Ở ĐÂY. Sửa file này rồi đẩy lên GitHub là web đổi theo.
// Chữ có hai ngôn ngữ viết dạng { vi: '...', en: '...' }.

export const contact = {
  email: 'taquan170496@gmail.com',
  phone: '0937874609',
  phoneIntl: '+84937874609',
  zalo: 'https://zalo.me/0937874609',
};

export const socials = [
  { name: 'TikTok', url: 'https://www.tiktok.com/@qn96p' },
  { name: 'Facebook', url: 'https://www.facebook.com/qn96p' },
  { name: 'YouTube', url: 'https://www.youtube.com/@QN96P' },
];

// Số liệu Effect House (tổng của tất cả hiệu ứng).
export const statsDate = '29/12/2026';
export const stats = [
  { value: { vi: '6,36 tỷ', en: '6.36B' }, label: { vi: 'lượt xem', en: 'views' } },
  { value: { vi: '323 triệu', en: '323M' }, label: { vi: 'lượt dùng thử', en: 'tries' } },
  { value: { vi: '21,8 triệu', en: '21.8M' }, label: { vi: 'video được đăng', en: 'videos posted' } },
  { value: { vi: '426 triệu', en: '426M' }, label: { vi: 'lượt thích', en: 'likes' } },
];

export const services = [
  {
    id: 'effect',
    name: { vi: 'Hiệu ứng TikTok', en: 'TikTok effects' },
    text: {
      vi: 'Game, filter và thử thách gắn với sản phẩm, làm trên Effect House để người xem tự tham gia và đăng video.',
      en: 'Branded games, filters and challenges built in Effect House, so viewers join in and post their own videos.',
    },
  },
  {
    id: 'capcut',
    name: { vi: 'Template CapCut', en: 'CapCut templates' },
    text: {
      vi: 'Mẫu dựng sẵn theo chiến dịch hoặc dịp riêng. Người dùng chỉ cần chọn ảnh, video là có thành phẩm.',
      en: 'Ready-made templates for a campaign or occasion. People add their photos or clips and get a finished video.',
    },
  },
  {
    id: 'video',
    name: { vi: 'Video AI', en: 'AI video' },
    text: {
      vi: 'Video quảng cáo cho thương hiệu, MV cưới, phim cổ trang và video kỷ niệm cho cá nhân.',
      en: 'Brand adverts, wedding music videos, period-costume films and keepsake videos for individuals.',
    },
  },
];

export const projects = [
  {
    brand: 'LPBank x JCB',
    name: 'Vũ Trụ Lộc Phát',
    text: {
      vi: 'Hiệu ứng cho chiến dịch cuối năm: một minigame vẫy tay hứng xu và một thử thách nhảy.',
      en: 'Effects for a year-end campaign: a hand-wave coin-catching minigame and a dance challenge.',
    },
    effects: [
      { title: 'Minigame Vẫy tay Phát Lộc', url: 'https://vt.tiktok.com/ZS9mSXwQnmqMU-HRLvL/', videos: 209 },
      { title: 'Vũ điệu Lộc Phát', url: 'https://vt.tiktok.com/ZS9mS419pFmM9-O7I1X/', videos: 2 },
    ],
  },
  {
    brand: 'Syngenta',
    name: 'Baloric',
    text: {
      vi: 'Hiệu ứng giai điệu “5 đúng”, để bà con hát theo và đăng video ngay trên đồng.',
      en: 'A “5 rights” jingle effect that farmers sing along to and post from their fields.',
    },
    effects: [
      { title: 'Baloric_Giai điệu 5 đúng', url: 'https://vt.tiktok.com/ZS9mS4NoX9CrL-tvKv4/', videos: 45 },
    ],
  },
];

// Video mẫu. Muốn có ảnh bìa: chép ảnh dọc (tỉ lệ 9:16) vào public/images/covers/
// đặt tên đúng bằng "cover" bên dưới, ví dụ cuoi-1.jpg. Chưa có ảnh thì web tự vẽ bìa.
const tiktok = (id) => `https://www.tiktok.com/@qn96p/video/${id}`;
export const videos = [
  { cover: 'cuoi-1', url: tiktok('7722850083280112916'), title: { vi: 'Bốn thời đại, một chuyện tình', en: 'Four eras, one love story' } },
  { cover: 'cuoi-2', url: tiktok('7724379105323535637'), title: { vi: 'Cổ trang đêm đèn lồng', en: 'Lantern night, period costume' } },
  { cover: 'cuoi-3', url: tiktok('7716901807770848518'), title: { vi: 'MV cưới Tokyo', en: 'Tokyo wedding video' } },
  { cover: 'viral-1', url: tiktok('7432910343640288520'), title: { vi: 'AI War', en: 'AI War' }, views: { vi: '4,1 triệu lượt xem', en: '4.1M views' } },
  { cover: 'viral-2', url: tiktok('7430760386619608328'), title: { vi: 'Zombie Halloween', en: 'Halloween zombies' }, views: { vi: '4 triệu lượt xem', en: '4M views' } },
  { cover: 'viral-3', url: tiktok('7441443931931348242'), title: { vi: 'Lễ hội Giáng sinh', en: 'Christmas festival' }, views: { vi: '2,3 triệu lượt xem', en: '2.3M views' } },
];
