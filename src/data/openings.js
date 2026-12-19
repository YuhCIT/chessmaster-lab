// 12 essential chess openings (6 White, 6 Black) with Vietnamese coaching notes
// Every mainline sequence is validated against chess.js for 100% SAN legality.

export const OPENINGS = [
  // ===================== WHITE OPENINGS (6) =====================
  {
    id: 'italian-game',
    nameEn: 'Italian Game',
    nameVi: 'Ván cờ Ý',
    color: 'w',
    difficulty: 'Dễ',
    eco: 'C50',
    tag: 'Số 1 cho người mới',
    summary: 'Khai cuộc kinh điển giúp bạn nắm vững 3 nguyên tắc vàng: trung tâm, phát triển quân và nhập thành.',
    goals: [
      'Chiếm lĩnh trung tâm bằng e4 và giữ vững cấu trúc với c3 – d3.',
      'Đưa Tượng lên c4 ngắm thẳng vào ô yếu nhất của Đen là f7.',
      'Nhập thành sớm để bảo vệ Vua và chuẩn bị đẩy d4 phá trung tâm.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Mở đường cho Hậu và Tượng trắng, đồng thời chiếm giữ ô trung tâm quan trọng d5 và f5.',
        hint: 'Hãy đẩy Tốt trước mặt Vua 2 ô lên trung tâm!',
      },
      {
        san: 'e5',
        note: 'Đen đáp trả đối xứng, tranh giành trung tâm và ngăn Trắng đẩy d4 thoải mái.',
      },
      {
        san: 'Nf3',
        note: 'Phát triển Mã ra ô đẹp nhất, đồng thời tấn công trực tiếp vào quân Tốt e5 chưa có ai giữ.',
        hint: 'Phát triển Mã cánh Vua để vừa chiếm trung tâm vừa tấn công Tốt e5.',
      },
      {
        san: 'Nc6',
        note: 'Đen đưa Mã lên b6/c6 hợp lý để bảo vệ Tốt e5 và tiếp tục phát triển quân.',
      },
      {
        san: 'Bc4',
        note: 'Nước đi đặc trưng của Ván cờ Ý! Tượng ngắm thẳng vào điểm yếu f7 — nơi chỉ có mỗi Vua Đen bảo vệ.',
        hint: 'Đưa Tượng ô sáng ra đường chéo vàng nhắm vào ô f7 của Đen.',
      },
      {
        san: 'Bc5',
        note: 'Đen phát triển Tượng đối xứng (nhánh Giuoco Piano), cũng gây sức ép lên ô f2 của Trắng.',
      },
      {
        san: 'c3',
        note: 'Chuẩn bị đẩy Tốt d4 tấn công Tượng c5 và dựng bức tường Tốt vững chắc ở trung tâm.',
        hint: 'Đi Tốt hỗ trợ để nước sau có thể đẩy d4 tranh trung tâm.',
      },
      {
        san: 'Nf6',
        note: 'Đen phát triển Mã cánh Vua, gây sức ép trở lại vào quân Tốt e4 của Trắng.',
      },
      {
        san: 'd3',
        note: 'Củng cố vững chắc Tốt e4 và mở đường chéo cho Tượng ô tối c1 sẵn sàng tham chiến.',
        hint: 'Bảo vệ Tốt e4 đang bị Mã f6 đe dọa bằng một nước Tốt chắc chắn.',
      },
      {
        san: 'd6',
        note: 'Đen làm tương tự: giữ chắc Tốt e5 và mở đường cho Tượng ô sáng c8.',
      },
      {
        san: 'O-O',
        note: 'Hoàn tất 3 nguyên tắc vàng: Vua đã an toàn sau hàng Tốt, Xe đã ra cột f sẵn sàng hoạt động!',
        hint: 'Hãy nhập thành ngắn để đưa Vua về nơi an toàn ngay!',
      },
      {
        san: 'O-O',
        note: 'Đen cũng nhập thành ngắn. Hai bên bước vào trung cuộc cân bằng và giàu tính chiến lược.',
      },
    ],
  },
  {
    id: 'london-system',
    nameEn: 'London System',
    nameVi: 'Hệ thống London',
    color: 'w',
    difficulty: 'Dễ',
    eco: 'D00',
    tag: 'Dễ chơi, cực chắc chắn',
    summary: 'Lối khai cuộc theo "công thức" ổn định, dễ thuộc bài và dùng được trước hầu hết mọi phản ứng của Đen.',
    goals: [
      'Xây dựng kim tự tháp Tốt siêu vững chắc: c3 – d4 – e3.',
      'Đưa Tượng ô tối ra ngoài chuỗi Tốt sớm tại f4 trước khi đóng e3.',
      'Điều Mã về d2 và f3 để kiểm soát chặt ô e5 — bàn đạp tấn công cánh Vua.',
    ],
    moves: [
      {
        san: 'd4',
        note: 'Chiếm giữ trung tâm theo hướng chắc chắn, bảo vệ bởi Hậu ngay từ nước đầu tiên.',
        hint: 'Hệ thống London luôn bắt đầu bằng Tốt trước mặt Hậu!',
      },
      {
        san: 'd5',
        note: 'Đen khóa chặt ô d4, không cho Trắng dễ dàng đẩy e4.',
      },
      {
        san: 'Bf4',
        note: 'Thương hiệu của London System! Đưa Tượng ô tối ra f4 kiểm soát trung tâm trước khi khóa nó sau Tốt e3.',
        hint: 'Đưa Tượng ô tối ra f4 sớm để nó không bị kẹt bên trong hàng Tốt.',
      },
      {
        san: 'Nf6',
        note: 'Đen phát triển Mã cánh Vua tự nhiên, kiểm soát ô e4 và d5.',
      },
      {
        san: 'e3',
        note: 'Củng cố Tốt d4 và mở đường cho Tượng ô sáng f1. Cấu trúc trung tâm bắt đầu thành hình.',
        hint: 'Đẩy nhẹ Tốt trước Vua 1 ô để dựng thế phòng thủ chắc chắn.',
      },
      {
        san: 'c5',
        note: 'Đen lập tức phản công vào Tốt d4 — cách đáp trả chuẩn mực nhất trước 1.d4.',
      },
      {
        san: 'c3',
        note: 'Hoàn thiện kim tự tháp c3–d4–e3! Nếu Đen ăn cxd4, Trắng luôn giữ được Tốt trung tâm vững như bàn thạch.',
        hint: 'Hoàn tất cấu trúc kim tự tháp Tốt bảo vệ d4 bằng Tốt c.',
      },
      {
        san: 'Nc6',
        note: 'Đen tăng thêm quân phát triển và gia tăng áp lực lên trung tâm.',
      },
      {
        san: 'Nd2',
        note: 'Phát triển Mã theo đường d2 để không chặn đường Tốt c3 và sẵn sàng hỗ trợ đẩy e4 hoặc giữ f3.',
        hint: 'Trong London, Mã b1 thường đứng ở d2 để giữ cấu trúc Tốt c3 gọn gàng.',
      },
      {
        san: 'e6',
        note: 'Đen mở đường cho Tượng ô tối f8 và chuẩn bị nhập thành.',
      },
      {
        san: 'Ngf3',
        note: 'Đưa quân Mã còn lại lên f3. Cả hai Mã liên kết chặt chẽ, kiểm soát tuyệt đối ô e5.',
        hint: 'Phát triển Mã cánh Vua lên ô f3 quen thuộc.',
      },
      {
        san: 'Bd6',
        note: 'Đen thách thức Tượng f4 của Trắng. Trắng thường lùi về g3 hoặc đổi ở d6 giữ thế trận vững vàng.',
      },
    ],
  },
  {
    id: 'queens-gambit',
    nameEn: "Queen's Gambit",
    nameVi: 'Gambit Hậu',
    color: 'w',
    difficulty: 'Trung bình',
    eco: 'D06',
    tag: 'Kinh điển thế giới',
    summary: 'Khai cuộc danh tiếng nhất trong lịch sử cờ vua đỉnh cao. Trắng tạm hy sinh Tốt c4 để thống trị trung tâm.',
    goals: [
      'Dùng Tốt cánh c4 lôi kéo Tốt d5 của Đen rời khỏi trung tâm.',
      'Phát triển hai Mã ra c3 và f3 tạo áp lực mạnh lên ô d5 và e4.',
      'Nếu Đen từ chối bằng e6, Trắng đưa Tượng g5 giằng Mã f6 đầy khó chịu.',
    ],
    moves: [
      {
        san: 'd4',
        note: 'Chiếm giữ trung tâm với sự bảo vệ sẵn từ Hậu.',
        hint: 'Bắt đầu Gambit Hậu bằng nước Tốt d4.',
      },
      {
        san: 'd5',
        note: 'Đen chiếm lại ô trung tâm d5 đối xứng.',
      },
      {
        san: 'c4',
        note: 'Tạo nên Gambit Hậu! Trắng "mời" Đen ăn Tốt c4 — thực chất Trắng không sợ mất vì luôn đòi lại dễ dàng và làm chủ trung tâm.',
        hint: 'Đẩy Tốt cạnh bên lên để thách thức ngay lập tức Tốt d5 của Đen.',
      },
      {
        san: 'e6',
        note: 'Đen chọn Gambit Hậu Từ Chối (QGD), giữ chắc ô d5 bằng Tốt e6.',
      },
      {
        san: 'Nc3',
        note: 'Tăng thêm áp lực vào d5 và chuẩn bị mở rộng quyền kiểm soát ô e4.',
        hint: 'Phát triển Mã cánh Hậu để tăng sức ép lên trung tâm d5.',
      },
      {
        san: 'Nf6',
        note: 'Đen phát triển Mã cánh Vua để cùng bảo vệ d5.',
      },
      {
        san: 'Bg5',
        note: 'Ghim (giằng) quân Mã f6 vào Hậu d8! Trắng gián tiếp làm suy yếu khả năng bảo vệ d5 của Đen.',
        hint: 'Đưa Tượng ô tối lên g5 để tạo thế giằng khó chịu lên Mã f6.',
      },
      {
        san: 'Be7',
        note: 'Đen hóa giải thế giằng một cách điềm tĩnh và chuẩn bị nhập thành.',
      },
      {
        san: 'e3',
        note: 'Mở đường cho Tượng ô sáng f1 và bảo vệ Tốt d4.',
        hint: 'Đẩy nhẹ Tốt e3 để mở lối cho Tượng ô sáng.',
      },
      {
        san: 'O-O',
        note: 'Đen hoàn tất nhập thành bảo vệ Vua.',
      },
      {
        san: 'Nf3',
        note: 'Phát triển quân nhẹ cuối cùng phía cánh Vua, chuẩn bị đưa Tượng d3 và nhập thành.',
        hint: 'Phát triển Mã cánh Vua lên f3 để sẵn sàng nhập thành.',
      },
      {
        san: 'Nbd7',
        note: 'Thế trận QGD cổ điển hoàn chỉnh. Trắng có không gian rộng hơn và nhiều hướng tấn công.',
      },
    ],
  },
  {
    id: 'ruy-lopez',
    nameEn: 'Ruy Lopez',
    nameVi: 'Ván cờ Tây Ban Nha',
    color: 'w',
    difficulty: 'Trung bình',
    eco: 'C60',
    tag: 'Ưa thích của các Vua cờ',
    summary: 'Khai cuộc giàu chiều sâu chiến lược, gây áp lực tinh tế và lâu dài lên trung tâm Đen thông qua Mã c6.',
    goals: [
      'Đặt Tượng b5 đe dọa gián tiếp quân bảo vệ Tốt e5 là Mã c6.',
      'Nhập thành sớm và dùng Xe ra e1 bảo vệ chắc chắn Tốt e4.',
      'Giữ Tượng ô sáng ở đường chéo b3–f7 để tích tụ sức ép vào cánh Vua Đen.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Chiếm giữ trung tâm và mở đường cho Hậu cùng Tượng ô sáng.',
        hint: 'Mở ván cờ Tây Ban Nha bằng Tốt e4.',
      },
      {
        san: 'e5',
        note: 'Đen đáp trả vững chắc bằng Tốt e5.',
      },
      {
        san: 'Nf3',
        note: 'Tấn công trực diện vào quân Tốt e5 chưa được bảo vệ.',
        hint: 'Phát triển Mã cánh Vua tấn công Tốt e5.',
      },
      {
        san: 'Nc6',
        note: 'Đen đưa Mã lên giữ Tốt e5.',
      },
      {
        san: 'Bb5',
        note: 'Chìa khóa của Ruy Lopez! Thay vì ngắm f7, Tượng b5 gây áp lực lên Mã c6 — chốt chặn duy nhất bảo vệ e5.',
        hint: 'Đưa Tượng ô sáng lên ô gây áp lực lên quân Mã bảo vệ e5.',
      },
      {
        san: 'a6',
        note: 'Phòng thủ Morphy — Đen hỏi Tượng Trắng muốn đổi lấy Mã hay lùi về?',
      },
      {
        san: 'Ba4',
        note: 'Trắng giữ lại quân Tượng quý giá và tiếp tục duy trì sức ép gián tiếp lên trung tâm.',
        hint: 'Lùi Tượng một ô để giữ áp lực lên Mã c6.',
      },
      {
        san: 'Nf6',
        note: 'Đen phát triển Mã và phản công vào Tốt e4 của Trắng.',
      },
      {
        san: 'O-O',
        note: 'Trắng bình tĩnh nhập thành! Nếu Đen ăn Nxe4, Trắng sẽ dùng Re1 đánh bật lại và có thế tấn công mạnh.',
        hint: 'Nhập thành ngắn thay vì vội bảo vệ Tốt e4 — chiến thuật rất kinh điển!',
      },
      {
        san: 'Be7',
        note: 'Đen tránh các cạm bẫy cột e và chuẩn bị nhập thành.',
      },
      {
        san: 'Re1',
        note: 'Bảo vệ vững chắc Tốt e4 và đặt Xe ngay trên trục Vua Đen. Giờ Trắng thực sự đe dọa ăn Bxc6 rồi Nxe5!',
        hint: 'Đưa Xe sang cột e để bảo vệ Tốt e4 và đe dọa Tốt e5.',
      },
      {
        san: 'b5',
        note: 'Đen đuổi Tượng lần nữa để tránh mất Tốt e5.',
      },
      {
        san: 'Bb3',
        note: 'Tượng lùi về đường chéo vàng b3–g8, giữ trọn sức tấn công nhắm vào ô f7.',
        hint: 'Lùi Tượng về ô an toàn trên đường chéo nhắm vào f7.',
      },
      {
        san: 'O-O',
        note: 'Thế trận Ruy Lopez chuẩn mực! Tiếp theo Trắng sẽ đi c3 rồi d4 làm chủ hoàn toàn trung tâm.',
      },
    ],
  },
  {
    id: 'scotch-game',
    nameEn: 'Scotch Game',
    nameVi: 'Ván cờ Scotland',
    color: 'w',
    difficulty: 'Trung bình',
    eco: 'C45',
    tag: 'Mở cờ nhanh, ít lý thuyết',
    summary: 'Phá vỡ trung tâm sớm bằng d4 ngay nước thứ 3, ép Đen phải đưa ra quyết định khó khăn ngay từ khai cuộc.',
    goals: [
      'Mở trung tâm sớm bằng d4 để giải phóng toàn bộ hai Tượng và Hậu.',
      'Chủ động chiếm lợi thế không gian trước khi Đen kịp ổn định đội hình.',
      'Phối hợp Mã d4 và Tượng e3 kiểm soát trung tâm rộng mở.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Khởi đầu cởi mở, kiểm soát trung tâm.',
        hint: 'Bắt đầu bằng nước Tốt e4.',
      },
      {
        san: 'e5',
        note: 'Đen đáp trả e5.',
      },
      {
        san: 'Nf3',
        note: 'Phát triển Mã và tấn công Tốt e5.',
        hint: 'Đưa Mã cánh Vua lên f3.',
      },
      {
        san: 'Nc6',
        note: 'Đen bảo vệ Tốt e5 bằng Mã.',
      },
      {
        san: 'd4',
        note: 'Đòn đặc trưng của Ván cờ Scotland! Trắng công phá trung tâm ngay lập tức để mở đường cho mọi quân cờ.',
        hint: 'Đẩy thẳng Tốt trước mặt Hậu 2 ô để phá vỡ trung tâm ngay!',
      },
      {
        san: 'exd4',
        note: 'Nước đáp trả tốt nhất của Đen — chấp nhận mở trung tâm.',
      },
      {
        san: 'Nxd4',
        note: 'Lấy lại Tốt bằng Mã! Mã Trắng đứng chễm chệ ngay giữa bàn cờ đầy uy lực.',
        hint: 'Ăn lại quân Tốt ở d4 bằng Mã.',
      },
      {
        san: 'Bc5',
        note: 'Đen phát triển Tượng và tấn công trực diện quân Mã d4 đang thiếu bảo vệ.',
      },
      {
        san: 'Be3',
        note: 'Vừa phát triển Tượng vừa củng cố Mã d4, đồng thời tạo đòn đe dọa ẩn lên Tượng c5 của Đen.',
        hint: 'Phát triển Tượng ô tối để bảo vệ chắc quân Mã trung tâm.',
      },
      {
        san: 'Qf6',
        note: 'Đen tăng gấp đôi áp lực vào Mã d4 (Hậu + Tượng) và đe dọa vào f2.',
      },
      {
        san: 'c3',
        note: 'Tạo chỗ dựa thép cho Mã d4! Bây giờ trung tâm Trắng cực kỳ kiên cố.',
        hint: 'Dùng Tốt c bảo vệ vững chắc cho Mã d4.',
      },
      {
        san: 'Nge7',
        note: 'Đen chuẩn bị nhập thành. Thế cờ cởi mở, Trắng thoải mái phát triển Bc4/Be2 và nhập thành.',
      },
    ],
  },
  {
    id: 'kings-gambit',
    nameEn: "King's Gambit",
    nameVi: 'Gambit Vua',
    color: 'w',
    difficulty: 'Khó',
    eco: 'C30',
    tag: 'Tấn công rực lửa',
    summary: 'Khai cuộc lãng mạn thế kỷ 19: Trắng thí Tốt cánh Vua để mở toang cột f và phát động đợt tấn công chớp nhoáng.',
    goals: [
      'Đánh lạc hướng Tốt e5 của Đen để thống trị trung tâm bằng d4.',
      'Mở cột f cho Xe sau khi nhập thành nhằm nhắm thẳng vào ô f7.',
      'Phát triển quân với tốc độ cực nhanh để bù đắp cho quân Tốt đã thí.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Chiếm giữ trung tâm, mở đường cho lối chơi tấn công.',
        hint: 'Khởi đầu bằng Tốt e4.',
      },
      {
        san: 'e5',
        note: 'Đen đối xứng e5.',
      },
      {
        san: 'f4',
        note: 'Gambit Vua! Trắng táo bạo thí Tốt f4 nhằm đánh bật Tốt e5 và mở cột f để tấn công thẳng vào Vua Đen.',
        hint: 'Đẩy quân Tốt cạnh Vua lên 2 ô để thực hiện Gambit táo bạo!',
      },
      {
        san: 'exf4',
        note: 'Đen chấp nhận Gambit, ăn hơn 1 Tốt nhưng đổi lại để trung tâm suy yếu.',
      },
      {
        san: 'Nf3',
        note: 'Nước bắt buộc rất quan trọng! Ngăn Hậu Đen nhảy sang h4 chiếu Vua khó chịu.',
        hint: 'Phát triển Mã để chặn ngay mối đe dọa Qh4+ từ Đen.',
      },
      {
        san: 'g5',
        note: 'Đen tham vọng giữ chặt Tốt f4 bằng cách đẩy g5 bảo vệ.',
      },
      {
        san: 'Bc4',
        note: 'Phát triển Tượng nhắm thẳng vào f7 — kết hợp cùng cột f sắp mở sẽ cực kỳ nguy hiểm.',
        hint: 'Đưa Tượng ô sáng lên đường chéo ngắm điểm yếu f7.',
      },
      {
        san: 'Bg7',
        note: 'Đen phát triển Tượng fianchetto bảo vệ cánh Vua và nhắm đường chéo dài.',
      },
      {
        san: 'O-O',
        note: 'Nhập thành nhanh! Vua tạm an toàn và Xe đã đứng sẵn trên cột f nửa mở ngắm vào Tốt f4.',
        hint: 'Nhập thành ngắn để đưa Xe lên cột f tấn công.',
      },
      {
        san: 'd6',
        note: 'Đen chặn ô e5 và mở đường cho Tượng c8.',
      },
      {
        san: 'd4',
        note: 'Hoàn tất bộ đôi Tốt trung tâm e4–d4 trong mơ! Trắng đã có ưu thế phát triển áp đảo.',
        hint: 'Đẩy Tốt d4 để chiếm trọn cặp Tốt trung tâm.',
      },
      {
        san: 'h6',
        note: 'Đen củng cố g5. Trắng có thể tiếp tục với c3, g3 phá vỡ cánh Vua Đen đầy kịch tính.',
      },
    ],
  },

  // ===================== BLACK OPENINGS (6) =====================
  {
    id: 'sicilian-defense',
    nameEn: 'Sicilian Defense',
    nameVi: 'Phòng thủ Sicilia',
    color: 'b',
    difficulty: 'Khó',
    eco: 'B90',
    tag: 'Đáp trả 1.e4 mạnh nhất',
    summary: 'Vũ khí phản công sắc bén nhất của bên Đen trước 1.e4, tạo ra thế trận bất đối xứng để chơi giành chiến thắng.',
    goals: [
      'Ngăn Trắng xây cặp Tốt d4–e4 hoàn hảo bằng cách đánh vào d4 từ cánh c.',
      'Đổi Tốt cánh c lấy Tốt trung tâm d để sở hữu lợi thế 2 Tốt trung tâm (e, d).',
      'Khai thác cột c nửa mở cho Xe và phản công mạnh ở cánh Hậu.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Trắng mở đầu phổ biến nhất bằng Tốt e4.',
      },
      {
        san: 'c5',
        note: 'Phòng thủ Sicilia! Đen không đi đối xứng mà dùng Tốt cánh c kiểm soát ô d4, tạo nên thế trận chiến đấu cao.',
        hint: 'Hãy đáp trả 1.e4 bằng quân Tốt c để tạo bất đối xứng!',
      },
      {
        san: 'Nf3',
        note: 'Trắng chuẩn bị đẩy d4 phá trung tâm.',
      },
      {
        san: 'd6',
        note: 'Kiểm soát chặt ô e5 (không cho Trắng đẩy e5) và mở đường cho Tượng ô sáng c8.',
        hint: 'Đẩy nhẹ Tốt d 1 ô để chặn e5 và chuẩn bị mở đường cho Tượng.',
      },
      {
        san: 'd4',
        note: 'Trắng mở Sicilia đúng sách giáo khoa.',
      },
      {
        san: 'cxd4',
        note: 'Đen đổi Tốt cánh c lấy Tốt trung tâm d của Trắng! Cột c đã mở ra cho Xe Đen sau này.',
        hint: 'Ăn quân Tốt d4 để mở cột c nửa mở cho Đen.',
      },
      {
        san: 'Nxd4',
        note: 'Trắng lấy lại Tốt bằng Mã.',
      },
      {
        san: 'Nf6',
        note: 'Phát triển Mã đồng thời tấn công trực tiếp Tốt e4 của Trắng.',
        hint: 'Đưa Mã cánh Vua ra tấn công ngay Tốt e4.',
      },
      {
        san: 'Nc3',
        note: 'Trắng phát triển Mã để bảo vệ Tốt e4.',
      },
      {
        san: 'a6',
        note: 'Nước đi huyền thoại của nhánh Najdorf! Kiểm soát ô b5 không cho Mã hay Tượng Trắng xâm nhập và chuẩn bị đẩy b5.',
        hint: 'Đi một nước Tốt nhỏ ngăn các quân nhẹ Trắng nhảy lên b5.',
      },
      {
        san: 'Be2',
        note: 'Trắng chọn phương án chắc chắn, chuẩn bị nhập thành.',
      },
      {
        san: 'e5',
        note: 'Đánh bật Mã d4 của Trắng ngay lập tức và giành lại không gian trung tâm! Một thế cờ phản công mẫu mực.',
        hint: 'Đẩy Tốt e lên đuổi quân Mã trung tâm d4 của Trắng!',
      },
    ],
  },
  {
    id: 'french-defense',
    nameEn: 'French Defense',
    nameVi: 'Phòng thủ Pháp',
    color: 'b',
    difficulty: 'Trung bình',
    eco: 'C11',
    tag: 'Chắc chắn & Phản công',
    summary: 'Lối phòng thủ kiên cố dùng chuỗi Tốt e6–d5 khóa trung tâm, sau đó phá sập gốc Tốt d4 của Trắng bằng c5.',
    goals: [
      'Bảo vệ trung tâm vững chắc bằng cặp Tốt e6 và d5.',
      'Ngay khi Trắng đẩy e5 khóa trung tâm, phản công tức thì vào gốc Tốt d4 bằng c5.',
      'Tập trung thêm Mã c6 để gây sức ép nghẹt thở lên điểm yếu d4.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Trắng mở đường bằng Tốt e4.',
      },
      {
        san: 'e6',
        note: 'Phòng thủ Pháp! Đen chuẩn bị đẩy d5 nước sau có Tốt e6 bảo vệ vững chắc, đồng thời bảo vệ ô f5.',
        hint: 'Đẩy nhẹ Tốt trước Vua 1 ô để chuẩn bị cho nước d5.',
      },
      {
        san: 'd4',
        note: 'Trắng tranh thủ chiếm cả hai ô trung tâm.',
      },
      {
        san: 'd5',
        note: 'Đánh trả ngay vào Tốt e4! Nếu Trắng ăn exd5, Đen dễ dàng lấy lại bằng exd5.',
        hint: 'Tiến Tốt trước Hậu 2 ô thách thức ngay Tốt e4.',
      },
      {
        san: 'Nc3',
        note: 'Trắng giữ chắc Tốt e4 và phát triển quân.',
      },
      {
        san: 'Nf6',
        note: 'Đen tăng thêm sức ép vào e4, ép Trắng phải lựa chọn hướng xử lý trung tâm.',
        hint: 'Phát triển Mã cánh Vua để tấn công thêm vào Tốt e4.',
      },
      {
        san: 'e5',
        note: 'Trắng đẩy vượt lên tấn công Mã f6 và chiếm không gian.',
      },
      {
        san: 'Nfd7',
        note: 'Mã rút lui rất khéo léo về d7 để tránh bị đuổi và chuẩn bị hỗ trợ cú đập trung tâm c5.',
        hint: 'Lùi Mã về ô an toàn d7 — bàn đạp hỗ trợ cho kế hoạch c5.',
      },
      {
        san: 'f4',
        note: 'Trắng dựng chuỗi Tốt tấn công cánh Vua f4–e5–d4.',
      },
      {
        san: 'c5',
        note: 'Đòn phản công then chốt của Phòng thủ Pháp! Đánh thẳng vào gốc chuỗi Tốt d4 của Trắng.',
        hint: 'Tấn công ngay vào gốc chuỗi Tốt d4 của Trắng bằng Tốt c!',
      },
      {
        san: 'Nf3',
        note: 'Trắng thêm người bảo vệ cho ô d4.',
      },
      {
        san: 'Nc6',
        note: 'Tạo thêm áp lực lên d4. Đen đang triển khai kế hoạch phản công cánh Hậu cực kỳ chuẩn xác!',
        hint: 'Đưa Mã cánh Hậu ra tăng sức ép lên điểm nóng d4.',
      },
    ],
  },
  {
    id: 'caro-kann-defense',
    nameEn: 'Caro-Kann Defense',
    nameVi: 'Phòng thủ Caro-Kann',
    color: 'b',
    difficulty: 'Dễ',
    eco: 'B18',
    tag: 'Rất hợp người mới',
    summary: 'Phiên bản "cải tiến dễ thở" của Phòng thủ Pháp: cực kỳ chắc chắn mà Tượng ô sáng c8 không hề bị kẹt.',
    goals: [
      'Chuẩn bị đẩy d5 với sự hỗ trợ của Tốt c6 (không chặn đường Tượng c8).',
      'Đưa Tượng ô sáng ra f5/g6 trước khi đóng cửa e6.',
      'Xây dựng cấu trúc Tốt vững như đá, rất ít điểm yếu cho Trắng khai thác.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Trắng mở đầu bằng e4.',
      },
      {
        san: 'c6',
        note: 'Phòng thủ Caro-Kann! Chuẩn bị đẩy d5 mà vẫn giữ cho Tượng ô sáng c8 tự do thoát ra ngoài.',
        hint: 'Đẩy nhẹ Tốt c 1 ô để chuẩn bị cho d5 vững chắc.',
      },
      {
        san: 'd4',
        note: 'Trắng chiếm hai ô trung tâm.',
      },
      {
        san: 'd5',
        note: 'Thách thức Tốt e4 của Trắng ngay lập tức.',
        hint: 'Đẩy Tốt d5 tấn công Tốt e4.',
      },
      {
        san: 'Nc3',
        note: 'Trắng phát triển Mã để giữ e4.',
      },
      {
        san: 'dxe4',
        note: 'Đen chủ động đổi Tốt để mở không gian cho quân nhẹ hoạt động.',
        hint: 'Ăn quân Tốt e4 của Trắng.',
      },
      {
        san: 'Nxe4',
        note: 'Trắng lấy lại Tốt bằng Mã.',
      },
      {
        san: 'Bf5',
        note: 'Điểm sáng của Caro-Kann! Đưa Tượng ô sáng ra ngoài tự do và đẩy lui Mã e4 ngay lập tức.',
        hint: 'Phát triển Tượng ô sáng ra ngoài tấn công quân Mã e4!',
      },
      {
        san: 'Ng3',
        note: 'Trắng lùi Mã phản công Tượng f5.',
      },
      {
        san: 'Bg6',
        note: 'Lùi Tượng về ô g6 cực kỳ an toàn, vẫn kiểm soát tốt đường chéo h7–b1.',
        hint: 'Lùi Tượng 1 ô về nơi ẩn nấp an toàn mà vẫn hoạt động tốt.',
      },
      {
        san: 'h4',
        note: 'Trắng đe dọa đẩy h5 bắt chết Tượng g6!',
      },
      {
        san: 'h6',
        note: 'Mở "đường thoát hiểm" tại h7 cho Tượng g6! Nước phòng thủ bắt buộc và cực kỳ tinh tế.',
        hint: 'Mở lối thoát h7 cho Tượng g6 bằng một nước Tốt biên!',
      },
    ],
  },
  {
    id: 'scandinavian-defense',
    nameEn: 'Scandinavian Defense',
    nameVi: 'Phòng thủ Scandinavia',
    color: 'b',
    difficulty: 'Dễ',
    eco: 'B01',
    tag: 'Dễ hiểu, dễ nhớ',
    summary: 'Đối đầu trực diện 1.e4 ngay nước đầu tiên! Quy tắc đơn giản, dễ học và mang lại cấu trúc rất vững cho người mới.',
    goals: [
      'Đập ngay vào Tốt e4 bằng d5 để buộc Trắng đổi Tốt sớm.',
      'Rút Hậu an toàn về a5 (hoặc d6), tránh bị Mã/Tượng Trắng đuổi liên tục.',
      'Xây dựng bức tường Tốt c6–e6 và phát triển Tượng ô sáng ra f5.',
    ],
    moves: [
      {
        san: 'e4',
        note: 'Trắng mở đầu bằng e4.',
      },
      {
        san: 'd5',
        note: 'Phòng thủ Scandinavia! Đánh thẳng vào Tốt e4 ngay nước đầu tiên — rõ ràng và không sợ hàng loạt lý thuyết phức tạp.',
        hint: 'Thách thức trực diện 1.e4 ngay nước đầu bằng Tốt d!',
      },
      {
        san: 'exd5',
        note: 'Trắng hầu như luôn chấp nhận ăn Tốt.',
      },
      {
        san: 'Qxd5',
        note: 'Lấy lại Tốt ngay bằng Hậu. Chú ý nước sau Trắng sẽ đuổi Hậu bằng Nc3.',
        hint: 'Lấy lại quân Tốt vừa mất bằng Hậu.',
      },
      {
        san: 'Nc3',
        note: 'Trắng phát triển Mã kèm đòn tấn công Hậu để kiếm tempo.',
      },
      {
        san: 'Qa5',
        note: 'Ô rút lui kinh điển nhất! Hậu an toàn ở a5 và còn ghim nhẹ Mã c3 vào Vua e1 khi Tốt d di chuyển.',
        hint: 'Rút Hậu sang cánh Hậu (a5) để tránh bị đuổi và gây áp lực gián tiếp.',
      },
      {
        san: 'd4',
        note: 'Trắng kiểm soát trung tâm bằng d4.',
      },
      {
        san: 'Nf6',
        note: 'Phát triển Mã cánh Vua tự nhiên, sẵn sàng nhập thành.',
        hint: 'Phát triển Mã cánh Vua lên ô f6.',
      },
      {
        san: 'Nf3',
        note: 'Trắng tiếp tục phát triển quân nhẹ.',
      },
      {
        san: 'c6',
        note: 'Cực kỳ khôn ngoan! Mở đường rút về c7 cho Hậu và ngăn Mã Trắng nhảy lên b5.',
        hint: 'Đi nước Tốt c để mở đường thoát c7 cho Hậu và chặn b5.',
      },
      {
        san: 'Bc4',
        note: 'Trắng ngắm Tượng vào f7 quen thuộc.',
      },
      {
        san: 'Bf5',
        note: 'Đen đưa Tượng ô sáng ra ngoài trước khi đóng e6. Đội hình Đen gọn gàng, gần giống Caro-Kann rất vững chắc!',
        hint: 'Đưa Tượng ô sáng ra f5 trước khi đẩy e6.',
      },
    ],
  },
  {
    id: 'kings-indian-defense',
    nameEn: "King's Indian Defense",
    nameVi: 'Phòng thủ Ấn Độ cánh Vua',
    color: 'b',
    difficulty: 'Khó',
    eco: 'E97',
    tag: 'Phản công cực mạnh',
    summary: 'Nhường trung tâm cho Trắng tạm thời rồi dùng Tượng g7 bắn tỉa và phát động cuộc công phá dữ dội vào Vua Trắng.',
    goals: [
      'Xây "pháo đài" g6–Bg7–O-O cực kỳ an toàn cho Vua Đen.',
      'Giữ trung tâm linh hoạt rồi tung đòn đánh trả e5 (hoặc c5).',
      'Khi trung tâm khóa lại, dồn lực tấn công cánh Vua đối phương.',
    ],
    moves: [
      {
        san: 'd4',
        note: 'Trắng mở đầu chắc chắn bằng d4.',
      },
      {
        san: 'Nf6',
        note: 'Linh hoạt ngăn Trắng đẩy ngay 2.e4 và giữ kín ý đồ khai cuộc.',
        hint: 'Phát triển Mã cánh Vua để kiểm soát ô e4.',
      },
      {
        san: 'c4',
        note: 'Trắng chiếm thêm không gian cánh Hậu.',
      },
      {
        san: 'g6',
        note: 'Chuẩn bị đưa Tượng lên đường chéo vàng dài g7 (kỹ thuật Fianchetto).',
        hint: 'Đẩy Tốt g 1 ô để mở "tổ chim" cho Tượng ô tối fianchetto.',
      },
      {
        san: 'Nc3',
        note: 'Trắng chuẩn bị hoàn thiện bộ Tốt d4–c4–e4.',
      },
      {
        san: 'Bg7',
        note: 'Con "Rồng" Tượng ô tối đã vào vị trí! Nó bắn xuyên suốt đường chéo h8–a1.',
        hint: 'Đưa Tượng ô tối vào g7 hoàn tất thế Fianchetto.',
      },
      {
        san: 'e4',
        note: 'Trắng dựng trung tâm khổng lồ với 3 quân Tốt c4–d4–e4.',
      },
      {
        san: 'd6',
        note: 'Kiểm soát ô e5 và ngăn Trắng tràn Tốt e5 quá sớm.',
        hint: 'Chặn đứng bước tiến e5 của Trắng bằng Tốt d6.',
      },
      {
        san: 'Nf3',
        note: 'Trắng phát triển quân nhẹ để bảo vệ trung tâm.',
      },
      {
        san: 'O-O',
        note: 'Vua Đen đã ẩn nấp an toàn tuyệt đối sau hàng rào Fianchetto!',
        hint: 'Nhập thành ngắn sớm để hoàn tất pháo đài cánh Vua.',
      },
      {
        san: 'Be2',
        note: 'Trắng chọn hệ thống cổ điển an toàn.',
      },
      {
        san: 'e5',
        note: 'Thời điểm phản công! Đánh thẳng vào trung tâm Trắng, đánh thức sức mạnh của Tượng g7.',
        hint: 'Tung cú đấm phản công vào trung tâm bằng Tốt e!',
      },
    ],
  },
  {
    id: 'slav-defense',
    nameEn: 'Slav Defense',
    nameVi: 'Phòng thủ Slav',
    color: 'b',
    difficulty: 'Trung bình',
    eco: 'D17',
    tag: 'Đáp trả Gambit Hậu',
    summary: 'Một trong những bức tường thép chắc chắn nhất trước Gambit Hậu: giữ vững d5 mà vẫn đưa được Tượng c8 ra ngoài.',
    goals: [
      'Dùng Tốt c6 giữ vững d5 mà không nhốt Tượng ô sáng c8 ở trong.',
      'Chủ động ăn dxc4 rồi đưa Tượng ra f5 trước khi đẩy e6.',
      'Tránh xa mọi điểm yếu Tốt, rất thích hợp cho lối đánh chắc tay.',
    ],
    moves: [
      {
        san: 'd4',
        note: 'Trắng mở đầu bằng d4.',
      },
      {
        san: 'd5',
        note: 'Đen chiếm lại ô trung tâm d5.',
        hint: 'Đáp trả đối xứng bằng Tốt d5.',
      },
      {
        san: 'c4',
        note: 'Trắng đưa ra Gambit Hậu.',
      },
      {
        san: 'c6',
        note: 'Phòng thủ Slav! Giữ chắc ô d5 bằng Tốt c để Tượng c8 sau này tự do thoát ra f5.',
        hint: 'Giữ Tốt d5 bằng Tốt c để không khóa đường Tượng c8.',
      },
      {
        san: 'Nf3',
        note: 'Trắng phát triển Mã cánh Vua, tránh các đòn bẫy sớm.',
      },
      {
        san: 'Nf6',
        note: 'Phát triển Mã tự nhiên để cùng kiểm soát ô e4.',
        hint: 'Phát triển Mã cánh Vua lên f6.',
      },
      {
        san: 'Nc3',
        note: 'Trắng phát triển Mã cánh Hậu chuẩn mực.',
      },
      {
        san: 'dxc4',
        note: 'Biến thể Slav chính thống! Ăn Tốt c4 rồi chuẩn bị đưa Tượng c8 ra ngoài.',
        hint: 'Chấp nhận ăn Tốt c4 của Trắng.',
      },
      {
        san: 'a4',
        note: 'Trắng chặn không cho Đen đẩy b5 bảo vệ Tốt c4.',
      },
      {
        san: 'Bf5',
        note: 'Thành công lớn của Slav! Tượng ô sáng đã thoát ra f5 hoàn hảo và kiểm soát chặt ô e4.',
        hint: 'Đưa Tượng ô sáng ra ngoài kiểm soát ô e4!',
      },
      {
        san: 'e3',
        note: 'Trắng chuẩn bị ăn lại Tốt c4 bằng Tượng f1.',
      },
      {
        san: 'e6',
        note: 'Khép kín thế trận siêu vững chắc! Tiếp theo Đen có thể đi Bb4, Nbd7 và nhập thành an toàn.',
        hint: 'Đẩy nhẹ Tốt e6 để mở đường cho Tượng ô tối và giữ vững trung tâm.',
      },
    ],
  },
];

// Build a fast FEN-less SAN prefix index for Game Review "Book" detection
export function isBookMoveLine(sanMoves) {
  if (!sanMoves || sanMoves.length === 0) return null;
  for (const opening of OPENINGS) {
    if (sanMoves.length > opening.moves.length) continue;
    let matches = true;
    for (let i = 0; i < sanMoves.length; i++) {
      if (opening.moves[i].san !== sanMoves[i]) {
        matches = false;
        break;
      }
    }
    if (matches) return opening;
  }
  return null;
}

export function getOpeningById(id) {
  return OPENINGS.find((o) => o.id === id) || OPENINGS[0];
}
