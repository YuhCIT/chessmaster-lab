// Beginner Cheat Sheet: 3 Golden Opening Principles + Piece Values + Quick Tips

export const GOLDEN_PRINCIPLES = [
  {
    number: 1,
    title: 'Chiếm lĩnh trung tâm',
    subtitle: '4 ô vàng: e4, d4, e5, d5',
    color: '#81b64c',
    description:
      'Hãy đẩy Tốt ra e4 hoặc d4 ngay từ đầu để mở đường cho Tượng và Hậu hoạt động. Quân đứng ở trung tâm luôn kiểm soát được nhiều ô nhất.',
    example: '1. e4 hoặc 1. d4',
    tip: 'Tránh đẩy nhiều Tốt ở biên (a3, h3) khi chưa hoàn thành khai cuộc.',
  },
  {
    number: 2,
    title: 'Phát triển Mã và Tượng',
    subtitle: 'Đưa quân nhẹ tham chiến sớm',
    color: '#f7c631',
    description:
      'Nhanh chóng đưa Mã (lên f3/c3 hoặc f6/c6) và Tượng ra khỏi hàng ngang đầu tiên. Hạn chế đi lặp lại một quân nhiều lần và đừng vội tung Hậu ra quá sớm.',
    example: 'Nf3, Nc3, Bc4 / Bb5',
    tip: 'Thông thường nên phát triển Mã trước Tượng vì vị trí đẹp của Mã dễ đoán hơn.',
  },
  {
    number: 3,
    title: 'Nhập thành bảo vệ Vua',
    subtitle: 'Thực hiện trước nước thứ 8–10',
    color: '#1baca6',
    description:
      'Nhập thành (O-O hoặc O-O-O) vừa đưa Vua vào góc an toàn sau hàng Tốt, vừa kéo Xe ra gần trung tâm để sẵn sàng kiểm soát các cột mở.',
    example: 'O-O (cánh Vua) · O-O-O (cánh Hậu)',
    tip: 'Không nên di chuyển Vua hay đẩy các Tốt che trước Vua nhập thành khi chưa cần thiết.',
  },
];

export const PIECE_VALUES = [
  {
    piece: 'p',
    name: 'Tốt (Pawn)',
    points: 1,
    role: 'Xương sống thế trận, có thể phong Hậu ở hàng cuối.',
    color: '#a88865',
  },
  {
    piece: 'n',
    name: 'Mã (Knight)',
    points: 3,
    role: 'Nhảy qua quân khác theo hình chữ L, cực mạnh ở thế cờ kín.',
    color: '#96bc4b',
  },
  {
    piece: 'b',
    name: 'Tượng (Bishop)',
    points: 3,
    role: 'Đi chéo không giới hạn, cặp Tượng rất mạnh ở thế cờ mở.',
    color: '#95bb4a',
  },
  {
    piece: 'r',
    name: 'Xe (Rook)',
    points: 5,
    role: 'Thống trị cột mở và hàng 7, cực lợi hại ở trung và tàn cuộc.',
    color: '#e58f2a',
  },
  {
    piece: 'q',
    name: 'Hậu (Queen)',
    points: 9,
    role: 'Quân mạnh nhất bàn cờ — kết hợp sức mạnh của Xe và Tượng.',
    color: '#1baca6',
  },
  {
    piece: 'k',
    name: 'Vua (King)',
    points: '∞',
    role: 'Mục tiêu sống còn của ván cờ. Mất Vua (bị chiếu hết) là thua.',
    color: '#ca3431',
  },
];

export const QUICK_TIPS = [
  {
    term: 'Kiểm tra CCT trước mỗi nước đi',
    detail: 'Nhìn theo thứ tự: Chiếu (Checks) → Ăn quân (Captures) → Đe dọa (Threats).',
  },
  {
    term: 'Đừng để quân không có người giữ',
    detail: 'Quân "treo" là món quà miễn phí cho đối thủ. Luôn nhìn xem nước đối thủ vừa đi đang tấn công ô nào.',
  },
  {
    term: 'Ký hiệu nước đi cơ bản (SAN)',
    detail: 'K=Vua · Q=Hậu · R=Xe · B=Tượng · N=Mã · x=Ăn quân · +=Chiếu · #=Chiếu hết · O-O=Nhập thành ngắn.',
  },
  {
    term: 'Lợi thế hơn 3 điểm trở lên',
    detail: 'Khi đã hơn một quân nhẹ hoặc một Xe, hãy đổi bớt quân cùng giá trị (không đổi khi đang kém quân) để về tàn cuộc dễ thắng.',
  },
];
