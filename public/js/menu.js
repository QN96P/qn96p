// Đóng menu điện thoại sau khi chọn mục hoặc bấm Esc.
const menu = document.querySelector('details.mobile');
menu?.addEventListener('click', (e) => { if (e.target.closest('nav a')) menu.open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu?.open) { menu.open = false; menu.querySelector('summary').focus(); } });
