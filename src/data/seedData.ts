import {
  AppDataBundle,
  BadgeDefinition,
  Chapter,
  CheatSheetItem,
  Flashcard,
  Question,
  TheoryLesson,
} from '@/types';

export const CHAPTERS: Chapter[] = [
  {
    id: 'ch1',
    order: 1,
    title: 'Chương 1: Những vấn đề cơ bản về Nhà nước',
    shortTitle: 'Nhà nước',
    description:
      'Nguồn gốc, bản chất, đặc trưng, chức năng, hình thức Nhà nước và tổ chức bộ máy Nhà nước CHXHCN Việt Nam.',
    color: 'indigo',
    icon: 'Landmark',
  },
  {
    id: 'ch2',
    order: 2,
    title: 'Chương 2: Những vấn đề cơ bản về Pháp luật & Quy phạm pháp luật',
    shortTitle: 'Pháp luật & QPPL',
    description:
      'Nguồn gốc, thuộc tính, hình thức pháp luật, cơ cấu quy phạm pháp luật và hệ thống văn bản QPPL Việt Nam.',
    color: 'violet',
    icon: 'Scale',
  },
  {
    id: 'ch3',
    order: 3,
    title: 'Chương 3: Quan hệ pháp luật',
    shortTitle: 'Quan hệ PL',
    description:
      'Khái niệm, đặc điểm, thành phần quan hệ pháp luật (chủ thể, khách thể, nội dung) và sự kiện pháp lý.',
    color: 'sky',
    icon: 'GitCompare',
  },
  {
    id: 'ch4',
    order: 4,
    title: 'Chương 4: Thực hiện pháp luật, Vi phạm pháp luật & Trách nhiệm pháp lý',
    shortTitle: 'Vi phạm & TNPL',
    description:
      'Bốn hình thức thực hiện pháp luật, cấu thành vi phạm pháp luật, các loại lỗi và trách nhiệm pháp lý.',
    color: 'amber',
    icon: 'ShieldAlert',
  },
  {
    id: 'ch5',
    order: 5,
    title: 'Chương 5: Pháp luật Dân sự & Thừa kế',
    shortTitle: 'Dân sự & Thừa kế',
    description:
      'Quyền sở hữu tài sản, giao dịch dân sự, hợp đồng, hôn nhân gia đình và chia thừa kế theo di chúc/pháp luật.',
    color: 'emerald',
    icon: 'FileSignature',
  },
  {
    id: 'ch6',
    order: 6,
    title: 'Chương 6: Pháp luật Hình sự, Hành chính & Lao động',
    shortTitle: 'Hình sự - HC - LĐ',
    description:
      'Tội phạm, độ tuổi chịu TNHS, hệ thống hình phạt, xử phạt vi phạm hành chính và quy định cốt lõi về hợp đồng lao động.',
    color: 'rose',
    icon: 'Gavel',
  },
];

export const THEORY_LESSONS: TheoryLesson[] = [
  // CHƯƠNG 1
  {
    id: 'lesson-1-1',
    chapterId: 'ch1',
    title: 'Nguồn gốc, bản chất và đặc trưng của Nhà nước',
    summary:
      'Hiểu nguyên nhân ra đời của Nhà nước theo quan điểm Mác - Lênin, tính giai cấp - tính xã hội và 5 dấu hiệu phân biệt Nhà nước với các tổ chức khác.',
    readMinutes: 6,
    sections: [
      {
        heading: '1. Nguồn gốc ra đời của Nhà nước',
        content:
          'Theo chủ nghĩa Mác - Lênin, Nhà nước không phải hiện tượng vĩnh cửu mà xuất hiện khi xã hội loài người phát triển đến một giai đoạn nhất định, trải qua 3 lần phân công lao động xã hội lớn làm tan rã chế độ cộng sản nguyên thủy.',
        keyPoints: [
          'Tiền đề kinh tế: Sự xuất hiện của chế độ tư hữu về tư liệu sản xuất.',
          'Tiền đề xã hội: Xã hội phân hóa thành các giai cấp có lợi ích đối kháng không thể điều hòa.',
          '3 lần phân công lao động xã hội: (1) Chăn nuôi tách khỏi trồng trọt; (2) Thủ công nghiệp tách khỏi nông nghiệp; (3) Thương nghiệp phát triển, xuất hiện tầng lớp thương nhân.',
        ],
        commonTrap:
          'Hay nhầm rằng Nhà nước có từ thuở sơ khai của xã hội loài người hoặc chỉ do "khế ước xã hội" thuần túy. Trong giáo trình VN, tiền đề kinh tế (tư hữu) và tiền đề xã hội (đấu tranh giai cấp) là câu hỏi kinh điển.',
      },
      {
        heading: '2. Bản chất và 5 dấu hiệu đặc trưng của Nhà nước',
        content:
          'Nhà nước luôn mang hai thuộc tính thống nhất biện chứng: tính giai cấp (bảo vệ lợi ích giai cấp thống trị) và tính xã hội (giải quyết các vấn đề chung của cộng đồng như trị thủy, an ninh, hạ tầng).',
        keyPoints: [
          'Thiết lập quyền lực công cộng đặc biệt, tách rời khỏi dân cư và có bộ máy cưỡng chế chuyên nghiệp.',
          'Phân chia lãnh thổ thành các đơn vị hành chính và quản lý dân cư theo lãnh thổ (không theo huyết thống).',
          'Có chủ quyền quốc gia tối cao đối nội và độc lập đối ngoại.',
          'Ban hành pháp luật và sử dụng pháp luật làm công cụ quản lý xã hội mang tính bắt buộc chung.',
          'Quy định và thực hiện việc thu các loại thuế dưới hình thức bắt buộc.',
        ],
      },
    ],
  },
  {
    id: 'lesson-1-2',
    chapterId: 'ch1',
    title: 'Hình thức Nhà nước và Bộ máy Nhà nước CHXHCN Việt Nam',
    summary:
      'Phân biệt 3 yếu tố của hình thức Nhà nước và nắm vững vị trí, chức năng của các cơ quan hiến định trong bộ máy Nhà nước Việt Nam.',
    readMinutes: 7,
    sections: [
      {
        heading: '1. Ba yếu tố cấu thành Hình thức Nhà nước',
        content:
          'Hình thức Nhà nước là cách thức tổ chức quyền lực nhà nước và phương pháp thực hiện quyền lực đó, gồm 3 bộ phận hợp thành.',
        keyPoints: [
          'Hình thức chính thể: Quân chủ (tuyệt đối / hạn chế) và Cộng hòa (quý tộc / dân chủ: Cộng hòa Tổng thống, Cộng hòa Đại nghị, Cộng hòa Hỗn hợp).',
          'Hình thức cấu trúc: Nhà nước đơn nhất (như Việt Nam, Pháp) và Nhà nước liên bang (như Mỹ, Đức, Nga).',
          'Chế độ chính trị: Phương pháp cai trị gồm Dân chủ và Phản dân chủ.',
        ],
        commonTrap:
          'Đừng nhầm "Nhà nước Cộng hòa XHCN Việt Nam" thuộc chính thể Cộng hòa Tổng thống. Việt Nam có chính thể Cộng hòa Dân chủ (nhân dân), cấu trúc Nhà nước đơn nhất.',
      },
      {
        heading: '2. Các cơ quan chủ chốt trong Bộ máy Nhà nước Việt Nam (Hiến pháp 2013)',
        content:
          'Quyền lực nhà nước ở Việt Nam là thống nhất, có sự phân công, phối hợp, kiểm soát giữa các cơ quan nhà nước trong việc thực hiện các quyền lập pháp, hành pháp, tư pháp.',
        keyPoints: [
          'Quốc hội: Cơ quan đại biểu cao nhất của Nhân dân, cơ quan quyền lực nhà nước cao nhất (lập hiến, lập pháp, giám sát tối cao).',
          'Chủ tịch nước: Người đứng đầu Nhà nước, thay mặt nước CHXHCN Việt Nam về đối nội và đối ngoại.',
          'Chính phủ: Cơ quan hành chính nhà nước cao nhất, thực hiện quyền hành pháp, là cơ quan chấp hành của Quốc hội.',
          'Tòa án nhân dân: Cơ quan xét xử, thực hiện quyền tư pháp.',
          'Viện kiểm sát nhân dân: Thực hành quyền công tố và kiểm sát hoạt động tư pháp.',
        ],
      },
    ],
  },

  // CHƯƠNG 2
  {
    id: 'lesson-2-1',
    chapterId: 'ch2',
    title: 'Bản chất, thuộc tính và hình thức của Pháp luật',
    summary:
      'Phân biệt pháp luật với các quy phạm xã hội khác (đạo đức, tập quán) qua 3 thuộc tính cơ bản và 3 hình thức pháp luật phổ biến.',
    readMinutes: 5,
    sections: [
      {
        heading: '1. Ba thuộc tính cơ bản của Pháp luật',
        content:
          'Pháp luật là hệ thống quy tắc xử sự chung do Nhà nước ban hành hoặc thừa nhận và bảo đảm thực hiện để điều chỉnh các quan hệ xã hội.',
        keyPoints: [
          'Tính quy phạm phổ biến (bắt buộc chung): Áp dụng lặp đi lặp lại đối với mọi tổ chức, cá nhân trong phạm vi điều chỉnh.',
          'Tính xác định chặt chẽ về mặt hình thức: Thể hiện bằng ngôn ngữ pháp lý rõ ràng, trong các văn bản có tên gọi và thẩm quyền xác định.',
          'Tính được bảo đảm thực hiện bằng Nhà nước: Nhà nước sử dụng giáo dục, thuyết phục kết hợp cưỡng chế.',
        ],
        commonTrap:
          'Đạo đức cũng có tính quy phạm nhưng KHÔNG có tính xác định chặt chẽ về hình thức và không được bảo đảm bằng cưỡng chế nhà nước.',
      },
      {
        heading: '2. Các hình thức (nguồn) của Pháp luật',
        content:
          'Trong lịch sử và hiện đại tồn tại 3 hình thức pháp luật chủ yếu, trong đó văn bản quy phạm pháp luật giữ vai trò trung tâm tại Việt Nam.',
        keyPoints: [
          'Tập quán pháp: Tập quán lưu truyền được Nhà nước thừa nhận nâng lên thành quy tắc pháp lý bắt buộc.',
          'Tiền lệ pháp (Án lệ): Bản án, quyết định của cơ quan xét xử được Nhà nước thừa nhận làm khuôn mẫu giải quyết các vụ việc tương tự về sau.',
          'Văn bản quy phạm pháp luật (VBQPPL): Hình thức tiến bộ và chủ yếu nhất tại Việt Nam hiện nay.',
        ],
      },
    ],
  },
  {
    id: 'lesson-2-2',
    chapterId: 'ch2',
    title: 'Quy phạm pháp luật và Hệ thống văn bản QPPL Việt Nam',
    summary:
      'Xác định chính xác 3 bộ phận Giả định - Quy định - Chế tài trong một quy phạm pháp luật và thứ tự hiệu lực của hệ thống văn bản QPPL.',
    readMinutes: 7,
    sections: [
      {
        heading: '1. Cơ cấu 3 bộ phận của Quy phạm pháp luật',
        content:
          'Mỗi quy phạm pháp luật là tế bào của hệ thống pháp luật, thường được phân tích theo cấu trúc logic gồm 3 bộ phận.',
        keyPoints: [
          'Giả định: Nêu chủ thể nào, trong hoàn cảnh, điều kiện nào thì chịu sự tác động của quy phạm (Ai? Khi nào? Ở đâu?).',
          'Quy định: Nêu cách xử sự mà chủ thể được làm, không được làm hoặc buộc phải làm.',
          'Chế tài: Nêu biện pháp tác động bất lợi mà Nhà nước dự kiến áp dụng khi chủ thể không thực hiện đúng phần Quy định.',
        ],
        commonTrap:
          'Một điều luật không nhất thiết phải có đủ cả 3 bộ phận cùng nằm ở một chỗ; trong nhiều quy phạm có thể ẩn phần Quy định (thường gặp trong Bộ luật Hình sự) hoặc dẫn chiếu sang điều luật khác.',
      },
      {
        heading: '2. Thẩm quyền ban hành các loại VBQPPL quan trọng',
        content:
          'Theo Luật Ban hành VBQPPL 2015 (sửa đổi 2020), mỗi cơ quan chỉ được ban hành đúng loại văn bản thuộc thẩm quyền và văn bản cấp dưới không được trái văn bản cấp trên.',
        keyPoints: [
          'Quốc hội: Hiến pháp, Bộ luật, Luật, Nghị quyết.',
          'Ủy ban Thường vụ Quốc hội: Pháp lệnh, Nghị quyết.',
          'Chủ tịch nước: Lệnh, Quyết định.',
          'Chính phủ: Nghị định | Thủ tướng Chính phủ: Quyết định.',
          'Bộ trưởng, Thủ trưởng cơ quan ngang bộ: Thông tư.',
          'HĐND các cấp: Nghị quyết | UBND các cấp: Quyết định.',
        ],
        commonTrap:
          'Rất dễ nhầm: Chính phủ ban hành Nghị định (KHÔNG phải Nghị quyết hay Thông tư); Thủ tướng ban hành Quyết định (KHÔNG ban hành Nghị định); Bộ trưởng ban hành Thông tư.',
      },
    ],
  },

  // CHƯƠNG 3
  {
    id: 'lesson-3-1',
    chapterId: 'ch3',
    title: 'Khái niệm và Thành phần của Quan hệ pháp luật',
    summary:
      'Phân biệt 3 thành phần Chủ thể - Khách thể - Nội dung của quan hệ pháp luật và điều kiện trở thành chủ thể.',
    readMinutes: 6,
    sections: [
      {
        heading: '1. Ba yếu tố cấu thành Quan hệ pháp luật (QHPL)',
        content:
          'Quan hệ pháp luật là quan hệ xã hội được quy phạm pháp luật điều chỉnh, trong đó các bên tham gia có các quyền và nghĩa vụ pháp lý nhất định được Nhà nước bảo đảm thực hiện.',
        keyPoints: [
          'Chủ thể: Cá nhân hoặc tổ chức (pháp nhân) có năng lực chủ thể tham gia vào QHPL.',
          'Nội dung: Tổng thể các quyền pháp lý và nghĩa vụ pháp lý của các chủ thể tham gia.',
          'Khách thể: Lợi ích vật chất, tinh thần hoặc hành vi mà các chủ thể hướng tới khi tham gia QHPL (ví dụ: tài sản, danh dự, dịch vụ).',
        ],
        commonTrap:
          'Khách thể của QHPL KHÔNG phải là người tham gia (đó là Chủ thể), cũng không phải đối tượng tác động vật lý đơn thuần mà là lợi ích thúc đẩy các bên thiết lập quan hệ.',
      },
      {
        heading: '2. Năng lực chủ thể (Năng lực pháp luật + Năng lực hành vi)',
        content:
          'Để trực tiếp xác lập và thực hiện quyền, nghĩa vụ pháp lý, chủ thể cần có đủ năng lực pháp luật và năng lực hành vi.',
        keyPoints: [
          'Năng lực pháp luật (NLPL): Khả năng có quyền và nghĩa vụ pháp lý do Nhà nước quy định. Với cá nhân, NLPL có từ khi sinh ra và chấm dứt khi chết.',
          'Năng lực hành vi (NLHV): Khả năng tự mình bằng hành vi của bản thân xác lập, thực hiện quyền và nghĩa vụ pháp lý; phụ thuộc vào độ tuổi và khả năng nhận thức, điều khiển hành vi.',
          'Với pháp nhân: NLPL và NLHV phát sinh đồng thời từ thời điểm được thành lập hợp pháp và chấm dứt khi giải thể/phá sản.',
        ],
      },
    ],
  },
  {
    id: 'lesson-3-2',
    chapterId: 'ch3',
    title: 'Năng lực hành vi dân sự của cá nhân & Sự kiện pháp lý',
    summary:
      'Ghi nhớ các mốc tuổi năng lực hành vi dân sự theo BLDS 2015 và phân loại sự biến pháp lý - hành vi pháp lý.',
    readMinutes: 6,
    sections: [
      {
        heading: '1. Các mức độ năng lực hành vi dân sự (BLDS 2015)',
        content:
          'Bộ luật Dân sự 2015 chia các mức độ năng lực hành vi dân sự của cá nhân theo độ tuổi và tình trạng nhận thức.',
        keyPoints: [
          'Chưa đủ 6 tuổi: Giao dịch dân sự do người đại diện theo pháp luật xác lập, thực hiện.',
          'Từ đủ 6 đến chưa đủ 15 tuổi: Cần người đại diện theo pháp luật đồng ý, trừ giao dịch phục vụ nhu cầu sinh hoạt hằng ngày phù hợp lứa tuổi.',
          'Từ đủ 15 đến chưa đủ 18 tuổi: Tự xác lập giao dịch, trừ giao dịch liên quan BĐS, động sản phải đăng ký và giao dịch luật định cần người đại diện đồng ý.',
          'Từ đủ 18 tuổi trở lên: Có năng lực hành vi dân sự đầy đủ (nếu không bị Tòa án tuyên mất/hạn chế NLHVDS hoặc khó khăn trong nhận thức).',
        ],
      },
      {
        heading: '2. Sự kiện pháp lý làm phát sinh, thay đổi, chấm dứt QHPL',
        content:
          'Sự kiện pháp lý là những sự kiện thực tế xảy ra được pháp luật gắn với việc làm phát sinh, thay đổi hoặc chấm dứt quan hệ pháp luật.',
        keyPoints: [
          'Sự biến pháp lý: Sự kiện xảy ra không phụ thuộc vào ý chí của con người (bão lũ, hỏa hoạn tự nhiên, cái chết tự nhiên, hết thời hạn...).',
          'Hành vi pháp lý: Xảy ra phụ thuộc vào ý chí của con người, gồm hành vi hợp pháp (ký hợp đồng, đăng ký kết hôn) và hành vi bất hợp pháp (trộm cắp, vượt đèn đỏ).',
        ],
        commonTrap:
          'Tai nạn giao thông do người lái xe ngủ gật là HÀNH VI pháp lý (bất hợp pháp, có lỗi vô ý), còn sét đánh cháy nhà là SỰ BIẾN pháp lý.',
      },
    ],
  },

  // CHƯƠNG 4
  {
    id: 'lesson-4-1',
    chapterId: 'ch4',
    title: 'Các hình thức Thực hiện pháp luật',
    summary:
      'Phân biệt chính xác 4 hình thức thực hiện pháp luật: Tuân thủ, Thi hành, Sử dụng và Áp dụng pháp luật.',
    readMinutes: 5,
    sections: [
      {
        heading: '1. Ba hình thức thực hiện pháp luật của mọi chủ thể',
        content:
          'Công dân, tổ chức thực hiện pháp luật hàng ngày thông qua 3 hình thức tự giác dựa trên tính chất của quy phạm (cấm đoán, bắt buộc hay cho phép).',
        keyPoints: [
          'Tuân thủ pháp luật: Kiềm chế không thực hiện điều pháp luật cấm (ví dụ: không buôn bán ma túy, không vượt đèn đỏ).',
          'Thi hành (chấp hành) pháp luật: Chủ động thực hiện nghĩa vụ bằng hành động tích cực (ví dụ: nộp thuế, đội mũ bảo hiểm khi đi xe máy, đăng ký nghĩa vụ quân sự).',
          'Sử dụng (vận dụng) pháp luật: Thực hiện quyền mà pháp luật cho phép — chủ thể có thể làm hoặc không làm (ví dụ: khiếu nại, bầu cử, lập di chúc, ký hợp đồng).',
        ],
      },
      {
        heading: '2. Áp dụng pháp luật — Hình thức đặc thù quyền lực nhà nước',
        content:
          'Áp dụng pháp luật là hoạt động tổ chức cho các chủ thể khác thực hiện pháp luật hoặc xử lý vi phạm do cơ quan nhà nước, người có thẩm quyền tiến hành.',
        keyPoints: [
          'Chủ thể thực hiện: Chỉ cơ quan nhà nước hoặc cá nhân được trao quyền lực nhà nước.',
          'Kết quả: Ban hành văn bản áp dụng pháp luật (quyết định cá biệt chỉ áp dụng một lần cho đối tượng xác định, như Quyết định xử phạt, Bản án, Giấy chứng nhận kết hôn).',
        ],
        commonTrap:
          'Công dân ký hợp đồng mua bán nhà KHÔNG phải là "áp dụng pháp luật" mà là "sử dụng pháp luật". Công chứng viên hoặc Tòa án ra bản án mới là áp dụng pháp luật.',
      },
    ],
  },
  {
    id: 'lesson-4-2',
    chapterId: 'ch4',
    title: 'Vi phạm pháp luật, Cấu thành VPPL và Trách nhiệm pháp lý',
    summary:
      'Nắm vững 4 dấu hiệu nhận diện vi phạm pháp luật, 4 yếu tố cấu thành (đặc biệt là 4 loại lỗi) và 4 loại trách nhiệm pháp lý.',
    readMinutes: 7,
    sections: [
      {
        heading: '1. Dấu hiệu và Cấu thành Vi phạm pháp luật (VPPL)',
        content:
          'Một hành vi chỉ bị coi là vi phạm pháp luật khi hội tụ đủ 4 dấu hiệu: là hành vi xác định của con người, trái pháp luật, có lỗi, và do chủ thể có năng lực trách nhiệm pháp lý thực hiện.',
        keyPoints: [
          'Mặt khách quan: Hành vi trái pháp luật, hậu quả thiệt hại cho xã hội, mối quan hệ nhân quả giữa hành vi và hậu quả, công cụ/thời gian/địa điểm.',
          'Mặt chủ quan: Lỗi (tâm lý của chủ thể đối với hành vi và hậu quả), động cơ, mục đích.',
          'Chủ thể: Cá nhân đủ tuổi và có khả năng nhận thức, điều khiển hành vi; hoặc tổ chức có tư cách pháp lý.',
          'Khách thể: Quan hệ xã hội được pháp luật bảo vệ bị hành vi xâm hại.',
        ],
      },
      {
        heading: '2. Phân biệt 4 hình thức lỗi & 4 loại Trách nhiệm pháp lý',
        content:
          'Lỗi là yếu tố bắt buộc trong mặt chủ quan của mọi vi phạm pháp luật. Dựa trên tính chất vi phạm sẽ phát sinh loại trách nhiệm pháp lý tương ứng.',
        keyPoints: [
          'Lỗi cố ý trực tiếp: Nhận thức rõ hành vi nguy hiểm, thấy trước hậu quả và MONG MUỐN hậu quả xảy ra.',
          'Lỗi cố ý gián tiếp: Nhận thức rõ, thấy trước hậu quả có thể xảy ra, tuy không mong muốn nhưng CÓ Ý THỨC ĐỂ MẶC cho hậu quả xảy ra.',
          'Lỗi vô ý vì quá tự tin: Thấy trước hậu quả có thể xảy ra nhưng TIN RẰNG hậu quả sẽ không xảy ra hoặc có thể ngăn ngừa được.',
          'Lỗi vô ý do cẩu thả: KHÔNG thấy trước hậu quả mặc dù phải thấy trước và có thể thấy trước.',
          '4 loại Trách nhiệm pháp lý: Hình sự, Hành chính, Dân sự, Kỷ luật.',
        ],
        commonTrap:
          'Phân biệt "cố ý gián tiếp" và "vô ý vì quá tự tin": Cả hai đều thấy trước hậu quả và không mong muốn; nhưng cố ý gián tiếp là ĐỂ MẶC (bỏ mặc), còn vô ý quá tự tin là CHỦ QUAN TIN rằng mình ngăn được.',
      },
    ],
  },

  // CHƯƠNG 5
  {
    id: 'lesson-5-1',
    chapterId: 'ch5',
    title: 'Tài sản, Quyền sở hữu và Hợp đồng dân sự',
    summary:
      'Hiểu định nghĩa tài sản, 3 quyền năng của quyền sở hữu và điều kiện có hiệu lực của giao dịch dân sự theo BLDS 2015.',
    readMinutes: 6,
    sections: [
      {
        heading: '1. Tài sản và Nội dung Quyền sở hữu (BLDS 2015)',
        content:
          'Theo Điều 105 và Điều 158 Bộ luật Dân sự 2015, tài sản và quyền sở hữu là nền tảng của pháp luật dân sự.',
        keyPoints: [
          '4 loại tài sản: Vật, tiền, giấy tờ có giá và quyền tài sản (ví dụ: quyền sử dụng đất, quyền đòi nợ, quyền sở hữu trí tuệ).',
          'Quyền chiếm hữu: Nắm giữ, chi phối tài sản trực tiếp hoặc gián tiếp.',
          'Quyền sử dụng: Khai thác công dụng, hưởng hoa lợi, lợi tức từ tài sản.',
          'Quyền định đoạt: Chuyển giao quyền sở hữu (bán, tặng cho, để thừa kế), từ bỏ hoặc tiêu hủy tài sản.',
        ],
      },
      {
        heading: '2. Điều kiện có hiệu lực của Giao dịch dân sự (Điều 117 BLDS 2015)',
        content:
          'Một giao dịch dân sự (như hợp đồng, di chúc) chỉ có hiệu lực pháp luật khi thỏa mãn đầy đủ các điều kiện luật định.',
        keyPoints: [
          'Chủ thể có năng lực pháp luật dân sự và năng lực hành vi dân sự phù hợp với giao dịch xác lập.',
          'Chủ thể tham gia giao dịch hoàn toàn tự nguyện (không bị lừa dối, đe dọa, cưỡng ép, nhầm lẫn).',
          'Mục đích và nội dung không vi phạm điều cấm của luật, không trái đạo đức xã hội.',
          'Hình thức của giao dịch là điều kiện có hiệu lực trong trường hợp luật có quy định (ví dụ: hợp đồng chuyển nhượng quyền sử dụng đất phải công chứng/chứng thực).',
        ],
        commonTrap:
          'Hợp đồng dân sự vô hiệu KHÔNG làm phát sinh quyền và nghĩa vụ của các bên từ thời điểm giao kết; các bên phải khôi phục tình trạng ban đầu, hoàn trả cho nhau những gì đã nhận.',
      },
    ],
  },
  {
    id: 'lesson-5-2',
    chapterId: 'ch5',
    title: 'Thừa kế theo di chúc và Thừa kế theo pháp luật',
    summary:
      'Nắm chắc 3 hàng thừa kế, thừa kế thế vị, trường hợp hưởng di sản không phụ thuộc vào nội dung di chúc và thứ tự thanh toán nghĩa vụ tài sản.',
    readMinutes: 8,
    sections: [
      {
        heading: '1. Thừa kế theo di chúc & Người thừa kế không phụ thuộc di chúc',
        content:
          'Cá nhân có quyền lập di chúc để định đoạt tài sản của mình sau khi chết, nhưng pháp luật vẫn bảo vệ một số đối tượng thân thích đặc biệt tại Điều 644 BLDS 2015.',
        keyPoints: [
          'Di chúc bằng văn bản hoặc di chúc miệng (chỉ khi tính mạng bị cái chết đe dọa và không thể lập văn bản; sau 3 tháng nếu còn sống minh mẫn thì di chúc miệng mặc nhiên hủy bỏ).',
          'Điều 644 BLDS 2015: Con chưa thành niên, cha, mẹ, vợ, chồng; con thành niên mà không có khả năng lao động được hưởng ít nhất bằng 2/3 suất của một người thừa kế theo pháp luật (nếu di chúc không cho họ hoặc cho ít hơn mức đó), trừ khi họ từ chối hoặc không có quyền hưởng di sản.',
        ],
        commonTrap:
          'Con đã thành niên (đủ 18 tuổi) và có khả năng lao động bình thường KHÔNG nằm trong diện hưởng 2/3 suất bắt buộc theo Điều 644 nếu bị truất quyền thừa kế trong di chúc hợp pháp.',
      },
      {
        heading: '2. Ba hàng thừa kế theo pháp luật & Thừa kế thế vị',
        content:
          'Khi không có di chúc, di chúc không hợp pháp hoặc phần di sản không được định đoạt trong di chúc, di sản được chia theo 3 hàng thừa kế (Điều 651 BLDS 2015).',
        keyPoints: [
          'Hàng 1: Vợ, chồng, cha đẻ, mẹ đẻ, cha nuôi, mẹ nuôi, con đẻ, con nuôi của người chết.',
          'Hàng 2: Ông nội, bà nội, ông ngoại, bà ngoại, anh ruột, chị ruột, em ruột; cháu ruột mà người chết là ông/bà nội, ngoại.',
          'Hàng 3: Cụ nội, cụ ngoại; bác/chú/cậu/cô/dì ruột; cháu ruột mà người chết là bác/chú/cậu/cô/dì; chắt ruột.',
          'Nguyên tắc: Hàng sau chỉ được hưởng nếu không còn ai ở hàng trước (do chết, không có quyền, bị truất quyền hoặc từ chối nhận).',
          'Thừa kế thế vị (Điều 652): Con của người để lại di sản chết trước hoặc cùng thời điểm với người để lại di sản thì cháu được hưởng phần của cha/mẹ mình.',
        ],
      },
    ],
  },

  // CHƯƠNG 6
  {
    id: 'lesson-6-1',
    chapterId: 'ch6',
    title: 'Pháp luật Hình sự & Vi phạm Hành chính',
    summary:
      'Phân biệt tội phạm và vi phạm hành chính, ghi nhớ 4 mức phân loại tội phạm, độ tuổi chịu TNHS và nguyên tắc áp dụng hình phạt.',
    readMinutes: 7,
    sections: [
      {
        heading: '1. Độ tuổi chịu trách nhiệm hình sự & Phân loại tội phạm',
        content:
          'Bộ luật Hình sự 2015 (sửa đổi, bổ sung 2017) quy định rõ độ tuổi chịu trách nhiệm hình sự và phân loại 4 nhóm tội phạm theo mức cao nhất của khung hình phạt.',
        keyPoints: [
          'Từ đủ 16 tuổi trở lên: Chịu TNHS về mọi tội phạm (trừ quy định riêng).',
          'Từ đủ 14 tuổi đến dưới 16 tuổi: Chỉ chịu TNHS về tội phạm rất nghiêm trọng hoặc đặc biệt nghiêm trọng thuộc 28 điều luật được liệt kê tại khoản 2 Điều 12 BLHS.',
          '4 loại tội phạm (Điều 9): Ít nghiêm trọng (tù đến 3 năm); Nghiêm trọng (trên 3 đến 7 năm); Rất nghiêm trọng (trên 7 đến 15 năm); Đặc biệt nghiêm trọng (trên 15 đến 20 năm, chung thân hoặc tử hình).',
        ],
        commonTrap:
          'Án tử hình KHÔNG áp dụng đối với người dưới 18 tuổi khi phạm tội, phụ nữ có thai hoặc phụ nữ đang nuôi con dưới 36 tháng tuổi, và người đủ 75 tuổi trở lên.',
      },
      {
        heading: '2. Hệ thống hình phạt & Xử phạt vi phạm hành chính',
        content:
          'Hình phạt trong Luật Hình sự nghiêm khắc hơn hẳn chế tài hành chính và chỉ do Tòa án quyết định.',
        keyPoints: [
          'Nguyên tắc hình phạt (Điều 32 BLHS): Với mỗi tội phạm, người phạm tội chỉ bị áp dụng 01 hình phạt chính và có thể kèm một hoặc nhiều hình phạt bổ sung.',
          '7 hình phạt chính với cá nhân: Cảnh cáo, Phạt tiền, Cải tạo không giam giữ, Trục xuất, Tù có thời hạn, Tù chung thân, Tử hình.',
          'Vi phạm hành chính: Chủ yếu do cơ quan hành chính (Công an, Thanh tra, UBND...) xử phạt; thời hiệu xử phạt thông thường là 01 năm (một số lĩnh vực đặc thù là 02 năm).',
        ],
      },
    ],
  },
  {
    id: 'lesson-6-2',
    chapterId: 'ch6',
    title: 'Pháp luật Lao động (Bộ luật Lao động 2019)',
    summary:
      'Ghi nhớ loại hợp đồng lao động, thời gian thử việc tối đa, thời giờ làm việc - làm thêm giờ và cách tính tiền lương tăng ca.',
    readMinutes: 6,
    sections: [
      {
        heading: '1. Hợp đồng lao động & Thời gian thử việc',
        content:
          'Bộ luật Lao động 2019 (có hiệu lực từ 01/01/2021) chỉ còn quy định 2 loại hợp đồng lao động và giới hạn chặt chẽ thời gian thử việc.',
        keyPoints: [
          '2 loại HĐLĐ (Điều 20): HĐLĐ không xác định thời hạn và HĐLĐ xác định thời hạn (không quá 36 tháng). Đã bỏ loại "hợp đồng mùa vụ dưới 12 tháng".',
          'Thử việc tối đa (Điều 25): 180 ngày (quản lý doanh nghiệp); 60 ngày (trình độ cao đẳng trở lên); 30 ngày (trung cấp, công nhân kỹ thuật, nhân viên nghiệp vụ); 06 ngày làm việc (công việc khác).',
          'Tiền lương thử việc: Ít nhất bằng 85% mức lương của công việc đó (Điều 26).',
        ],
      },
      {
        heading: '2. Thời giờ làm việc, nghỉ ngơi và tiền lương làm thêm giờ',
        content:
          'Quy định bảo vệ người lao động về thời gian làm việc tối đa và mức trả lương khi làm thêm giờ.',
        keyPoints: [
          'Thời giờ làm việc bình thường: Không quá 08 giờ/ngày và không quá 48 giờ/tuần.',
          'Giới hạn làm thêm giờ: Không quá 50% số giờ làm việc bình thường trong 01 ngày, không quá 40 giờ/tháng và không quá 200 giờ/năm (một số ngành đặc biệt tối đa 300 giờ/năm).',
          'Lương làm thêm giờ (Điều 98): Ngày thường ít nhất 150%; ngày nghỉ hằng tuần ít nhất 200%; ngày nghỉ lễ, tết, nghỉ có hưởng lương ít nhất 300%.',
        ],
        commonTrap:
          'Tiền lương thử việc tối thiểu là 85% (không phải 70% hay 80%). Và từ BLLĐ 2019 không còn loại "Hợp đồng lao động theo mùa vụ".',
      },
    ],
  },
];

export const CHEAT_SHEETS: CheatSheetItem[] = [
  // 1. AGE (Độ tuổi)
  {
    id: 'cs-age-1',
    category: 'age',
    title: 'Chịu TNHS về mọi tội phạm',
    value: 'Từ đủ 16 tuổi trở lên',
    description: 'Người từ đủ 16 tuổi trở lên phải chịu trách nhiệm hình sự về mọi tội phạm, trừ trường hợp BLHS có quy định khác.',
    legalBasis: 'Khoản 1 Điều 12 BLHS 2015 (sửa đổi 2017)',
  },
  {
    id: 'cs-age-2',
    category: 'age',
    title: 'Chịu TNHS tội rất/đặc biệt nghiêm trọng',
    value: 'Từ đủ 14 đến dưới 16 tuổi',
    description: 'Chỉ chịu TNHS về tội phạm rất nghiêm trọng hoặc đặc biệt nghiêm trọng thuộc 28 điều luật liệt kê (giết người, hiếp dâm, cướp tài sản...).',
    legalBasis: 'Khoản 2 Điều 12 BLHS 2015 (sửa đổi 2017)',
  },
  {
    id: 'cs-age-3',
    category: 'age',
    title: 'Độ tuổi kết hôn hợp pháp',
    value: 'Nam ≥ 20 tuổi | Nữ ≥ 18 tuổi',
    description: 'Tính theo "từ đủ" tuổi trở lên (tròn sinh nhật theo dương lịch).',
    legalBasis: 'Điểm a Khoản 1 Điều 8 Luật HN&GĐ 2014',
  },
  {
    id: 'cs-age-4',
    category: 'age',
    title: 'Độ tuổi lao động tối thiểu & NLHVDS đầy đủ',
    value: 'Lao động: đủ 15t | Dân sự đầy đủ: đủ 18t',
    description: 'Người lao động đủ 15 tuổi có thể ký HĐLĐ (dưới 15 tuổi cần người đại diện ký & chỉ làm việc nhẹ/nghệ thuật). Cá nhân đủ 18 tuổi có NLHVDS đầy đủ.',
    legalBasis: 'Điều 3 BLLĐ 2019 & Điều 20 BLDS 2015',
  },

  // 2. HIERARCHY (Thứ bậc VBQPPL)
  {
    id: 'cs-hier-1',
    category: 'hierarchy',
    title: 'Đạo luật gốc — Hiệu lực tối cao',
    value: '1. Hiến pháp',
    description: 'Do Quốc hội ban hành (cần ít nhất 2/3 tổng số đại biểu tán thành). Mọi văn bản pháp luật khác phải phù hợp Hiến pháp.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015 & Hiến pháp 2013',
  },
  {
    id: 'cs-hier-2',
    category: 'hierarchy',
    title: 'Cấp văn bản của Quốc hội & UBTVQH',
    value: '2. Bộ luật, Luật, NQ Quốc hội → 3. Pháp lệnh',
    description: 'Quốc hội ban hành Bộ luật, Luật, Nghị quyết; UBTVQH ban hành Pháp lệnh, Nghị quyết có giá trị dưới Luật.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015 (sửa đổi 2020)',
  },
  {
    id: 'cs-hier-3',
    category: 'hierarchy',
    title: 'Văn bản hành pháp Trung ương',
    value: 'Nghị định (CP) > Quyết định (TTg) > Thông tư (Bộ trưởng)',
    description: 'Chính phủ ban hành Nghị định; Thủ tướng Chính phủ ban hành Quyết định; Bộ trưởng ban hành Thông tư.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015 (sửa đổi 2020)',
  },
  {
    id: 'cs-hier-4',
    category: 'hierarchy',
    title: 'Văn bản chính quyền địa phương',
    value: 'NQ của HĐND > QĐ của UBND cùng cấp (Tỉnh > Huyện > Xã)',
    description: 'Hội đồng nhân dân các cấp ban hành Nghị quyết; Ủy ban nhân dân các cấp ban hành Quyết định.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015 (sửa đổi 2020)',
  },

  // 3. INHERITANCE (Thừa kế)
  {
    id: 'cs-inh-1',
    category: 'inheritance',
    title: 'Hàng thừa kế thứ nhất',
    value: 'Vợ/Chồng, Cha/Mẹ (đẻ & nuôi), Con (đẻ & nuôi)',
    description: 'Các chủ thể cùng hàng thừa kế được hưởng phần di sản bằng nhau (không phân biệt con đẻ hay con nuôi, con trong hay ngoài giá thú).',
    legalBasis: 'Điểm a Khoản 1 Điều 651 BLDS 2015',
  },
  {
    id: 'cs-inh-2',
    category: 'inheritance',
    title: 'Hàng thừa kế thứ hai',
    value: 'Ông bà nội ngoại, Anh chị em ruột, Cháu ruột (của ông bà)',
    description: 'Chỉ được chia nếu không còn ai ở hàng thứ nhất.',
    legalBasis: 'Điểm b Khoản 1 Điều 651 BLDS 2015',
  },
  {
    id: 'cs-inh-3',
    category: 'inheritance',
    title: 'Suất thừa kế bắt buộc không phụ thuộc di chúc',
    value: 'Tối thiểu 2/3 của 1 suất chia theo pháp luật',
    description: 'Áp dụng cho: Con chưa thành niên, cha, mẹ, vợ, chồng; con thành niên không có khả năng lao động.',
    legalBasis: 'Điều 644 BLDS 2015',
  },
  {
    id: 'cs-inh-4',
    category: 'inheritance',
    title: 'Thừa kế thế vị',
    value: 'Cháu hưởng thay phần của Cha/Mẹ đã chết trước',
    description: 'Nếu con của người để lại di sản chết trước hoặc cùng thời điểm với người để lại di sản thì cháu (rồi đến chắt) được thế vị hưởng phần đó.',
    legalBasis: 'Điều 652 BLDS 2015',
  },

  // 4. DEADLINE (Thời hiệu / Thời hạn)
  {
    id: 'cs-dl-1',
    category: 'deadline',
    title: 'Thời hiệu yêu cầu chia di sản thừa kế',
    value: '30 năm (BĐS) | 10 năm (Động sản)',
    description: 'Tính từ thời điểm mở thừa kế (thời điểm người có tài sản chết). Yêu cầu thực hiện nghĩa vụ tài sản của người chết: 03 năm.',
    legalBasis: 'Điều 623 BLDS 2015',
  },
  {
    id: 'cs-dl-2',
    category: 'deadline',
    title: 'Thời hiệu xử phạt vi phạm hành chính',
    value: '01 năm (cơ bản) | 02 năm (lĩnh vực đặc thù)',
    description: 'Thời hiệu 02 năm áp dụng với thuế, xây dựng, chứng khoán, môi trường, sở hữu trí tuệ, đất đai, nhà ở...',
    legalBasis: 'Điều 6 Luật Xử lý VPHC 2012 (sửa đổi 2020)',
  },
  {
    id: 'cs-dl-3',
    category: 'deadline',
    title: 'Thời gian thử việc tối đa',
    value: '180 / 60 / 30 ngày / 06 ngày làm việc',
    description: '180 ngày (Quản lý DN); 60 ngày (Cao đẳng trở lên); 30 ngày (Trung cấp, NV nghiệp vụ); 06 ngày làm việc (Công việc khác).',
    legalBasis: 'Điều 25 BLLĐ 2019',
  },
  {
    id: 'cs-dl-4',
    category: 'deadline',
    title: 'Hiệu lực di chúc miệng',
    value: 'Tối đa 03 tháng nếu còn sống minh mẫn',
    description: 'Sau 03 tháng kể từ thời điểm di chúc miệng mà người lập còn sống, minh mẫn, sáng suốt thì di chúc miệng mặc nhiên bị hủy bỏ.',
    legalBasis: 'Khoản 2 Điều 629 BLDS 2015',
  },

  // 5. FORMULA (Công thức cấu thành & định lượng)
  {
    id: 'cs-fm-1',
    category: 'formula',
    title: 'Cấu thành Quy phạm pháp luật',
    value: 'QPPL = Giả định + Quy định + Chế tài',
    description: 'Giả định (Ai? Khi nào?), Quy định (Được/Không được/Phải làm gì?), Chế tài (Hậu quả bất lợi nếu vi phạm).',
    legalBasis: 'Lý luận chung về Nhà nước và Pháp luật',
  },
  {
    id: 'cs-fm-2',
    category: 'formula',
    title: 'Công thức Năng lực chủ thể QHPL',
    value: 'Năng lực chủ thể = NLPL + NLHV',
    description: 'NLPL có từ khi sinh ra; NLHV phát triển theo độ tuổi và nhận thức. Pháp nhân có cả hai cùng lúc khi thành lập hợp pháp.',
    legalBasis: 'Điều 16 & Điều 19 BLDS 2015',
  },
  {
    id: 'cs-fm-3',
    category: 'formula',
    title: '4 yếu tố cấu thành Vi phạm pháp luật',
    value: 'VPPL = Mặt khách quan + Mặt chủ quan + Chủ thể + Khách thể',
    description: 'Thiếu 1 trong 4 yếu tố (ví dụ: không có lỗi hoặc chủ thể mất năng lực TNPL) thì không cấu thành VPPL.',
    legalBasis: 'Lý luận chung về Nhà nước và Pháp luật',
  },
  {
    id: 'cs-fm-4',
    category: 'formula',
    title: 'Lương làm thêm giờ & Lương thử việc',
    value: 'Tăng ca: 150% / 200% / 300% | Thử việc: ≥ 85%',
    description: 'Ngày thường ≥ 150%; Ngày nghỉ tuần ≥ 200%; Ngày lễ/tết ≥ 300%. Lương thử việc tối thiểu 85% lương chính thức.',
    legalBasis: 'Điều 26 & Điều 98 BLLĐ 2019',
  },
];

export const FLASHCARDS: Flashcard[] = [
  // CHƯƠNG 1 (5 thẻ)
  {
    id: 'fc-1-1',
    chapterId: 'ch1',
    front: 'Theo học thuyết Mác - Lênin, 2 tiền đề trực tiếp dẫn đến sự ra đời của Nhà nước là gì?',
    back: 'Tiền đề kinh tế (xuất hiện chế độ tư hữu) và Tiền đề xã hội (phân hóa giai cấp có mâu thuẫn đối kháng không thể điều hòa).',
    legalBasis: 'Lý luận Mác - Lênin về nguồn gốc Nhà nước',
    hint: 'Gắn với 3 lần phân công lao động xã hội',
  },
  {
    id: 'fc-1-2',
    chapterId: 'ch1',
    front: 'Kể tên 5 dấu hiệu đặc trưng của Nhà nước.',
    back: '(1) Quyền lực công cộng đặc biệt; (2) Quản lý dân cư theo lãnh thổ hành chính; (3) Có chủ quyền quốc gia; (4) Ban hành và quản lý bằng pháp luật; (5) Quy định và thu thuế bắt buộc.',
    hint: 'Quyền lực - Lãnh thổ - Chủ quyền - Pháp luật - Thuế',
  },
  {
    id: 'fc-1-3',
    chapterId: 'ch1',
    front: 'Hình thức Nhà nước được hợp thành từ 3 yếu tố nào?',
    back: '(1) Hình thức chính thể (Quân chủ / Cộng hòa); (2) Hình thức cấu trúc (Đơn nhất / Liên bang); (3) Chế độ chính trị (Dân chủ / Phản dân chủ).',
    hint: 'Chính thể - Cấu trúc - Chế độ chính trị',
  },
  {
    id: 'fc-1-4',
    chapterId: 'ch1',
    front: 'Cơ quan nào giữ quyền lực nhà nước cao nhất và cơ quan nào thực hiện quyền hành pháp ở Việt Nam?',
    back: 'Quốc hội là cơ quan đại biểu cao nhất và quyền lực nhà nước cao nhất (lập hiến, lập pháp). Chính phủ là cơ quan hành chính cao nhất, thực hiện quyền hành pháp.',
    legalBasis: 'Điều 69 & Điều 94 Hiến pháp 2013',
  },
  {
    id: 'fc-1-5',
    chapterId: 'ch1',
    front: 'Chức năng đặc thù của Viện kiểm sát nhân dân theo Hiến pháp 2013 là gì?',
    back: 'Thực hành quyền công tố và kiểm sát hoạt động tư pháp.',
    legalBasis: 'Điều 107 Hiến pháp 2013',
    hint: 'Khác với Tòa án (xét xử, quyền tư pháp)',
  },

  // CHƯƠNG 2 (5 thẻ)
  {
    id: 'fc-2-1',
    chapterId: 'ch2',
    front: 'Nêu 3 thuộc tính cơ bản giúp phân biệt Pháp luật với Đạo đức.',
    back: '(1) Tính quy phạm phổ biến (bắt buộc chung); (2) Tính xác định chặt chẽ về mặt hình thức; (3) Tính được bảo đảm thực hiện bằng quyền lực nhà nước.',
    hint: 'Phổ biến - Hình thức chặt chẽ - Cưỡng chế nhà nước',
  },
  {
    id: 'fc-2-2',
    chapterId: 'ch2',
    front: '3 hình thức (nguồn) pháp luật phổ biến trên thế giới gồm những gì?',
    back: '(1) Tập quán pháp; (2) Tiền lệ pháp (Án lệ); (3) Văn bản quy phạm pháp luật (chủ yếu ở Việt Nam).',
  },
  {
    id: 'fc-2-3',
    chapterId: 'ch2',
    front: 'Cấu trúc một Quy phạm pháp luật gồm những bộ phận nào?',
    back: '3 bộ phận: Giả định (chủ thể, hoàn cảnh) — Quy định (cách xử sự) — Chế tài (hậu quả pháp lý bất lợi nếu vi phạm).',
    hint: 'Không phải điều luật nào cũng ghi đủ 3 phần tại 1 điều',
  },
  {
    id: 'fc-2-4',
    chapterId: 'ch2',
    front: 'Chính phủ, Thủ tướng Chính phủ và Bộ trưởng ban hành loại VBQPPL nào?',
    back: 'Chính phủ: Nghị định | Thủ tướng Chính phủ: Quyết định | Bộ trưởng, Thủ trưởng cơ quan ngang bộ: Thông tư.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015 (sửa đổi 2020)',
  },
  {
    id: 'fc-2-5',
    chapterId: 'ch2',
    front: 'Ủy ban Thường vụ Quốc hội ban hành loại văn bản nào có giá trị pháp lý dưới Luật?',
    back: 'Pháp lệnh và Nghị quyết của Ủy ban Thường vụ Quốc hội.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015',
  },

  // CHƯƠNG 3 (5 thẻ)
  {
    id: 'fc-3-1',
    chapterId: 'ch3',
    front: '3 thành phần cấu thành nên một Quan hệ pháp luật là gì?',
    back: 'Chủ thể (người/tổ chức tham gia), Nội dung (quyền và nghĩa vụ pháp lý), và Khách thể (lợi ích mà các bên hướng tới).',
  },
  {
    id: 'fc-3-2',
    chapterId: 'ch3',
    front: 'Năng lực pháp luật của cá nhân phát sinh và chấm dứt khi nào?',
    back: 'Phát sinh từ khi cá nhân sinh ra và chấm dứt khi cá nhân chết.',
    legalBasis: 'Khoản 3 Điều 16 BLDS 2015',
    hint: 'Phân biệt với năng lực hành vi (phụ thuộc độ tuổi & nhận thức)',
  },
  {
    id: 'fc-3-3',
    chapterId: 'ch3',
    front: 'Người từ đủ 15 tuổi đến chưa đủ 18 tuổi tự xác lập giao dịch dân sự có giới hạn gì?',
    back: 'Được tự mình xác lập, thực hiện giao dịch, TRỪ giao dịch liên quan đến bất động sản, động sản phải đăng ký và giao dịch khác theo luật phải có người đại diện đồng ý.',
    legalBasis: 'Khoản 4 Điều 21 BLDS 2015',
  },
  {
    id: 'fc-3-4',
    chapterId: 'ch3',
    front: 'Phân biệt Sự biến pháp lý và Hành vi pháp lý.',
    back: 'Sự biến pháp lý xảy ra KHÔNG phụ thuộc ý chí con người (bão lụt, chết tự nhiên). Hành vi pháp lý phụ thuộc ý chí con người (hành vi hợp pháp hoặc bất hợp pháp).',
  },
  {
    id: 'fc-3-5',
    chapterId: 'ch3',
    front: 'Năng lực pháp luật và năng lực hành vi của Pháp nhân xuất hiện khi nào?',
    back: 'Xuất hiện ĐỒNG THỜI tại thời điểm pháp nhân được thành lập hợp pháp (hoặc cấp đăng ký) và chấm dứt khi pháp nhân chấm dứt tồn tại.',
    legalBasis: 'Điều 86 BLDS 2015',
  },

  // CHƯƠNG 4 (5 thẻ)
  {
    id: 'fc-4-1',
    chapterId: 'ch4',
    front: 'Kể tên 4 hình thức thực hiện pháp luật.',
    back: '(1) Tuân thủ pháp luật (không làm điều cấm); (2) Thi hành pháp luật (làm nghĩa vụ bắt buộc); (3) Sử dụng pháp luật (làm điều được phép); (4) Áp dụng pháp luật (cơ quan có thẩm quyền ra quyết định cá biệt).',
  },
  {
    id: 'fc-4-2',
    chapterId: 'ch4',
    front: 'Một hành vi bị coi là Vi phạm pháp luật khi có đủ 4 dấu hiệu nào?',
    back: '(1) Hành vi xác định của con người; (2) Trái pháp luật; (3) Có lỗi; (4) Chủ thể có năng lực trách nhiệm pháp lý.',
    hint: 'Chỉ suy nghĩ trong đầu chưa biểu hiện ra hành vi thì không bị coi là VPPL',
  },
  {
    id: 'fc-4-3',
    chapterId: 'ch4',
    front: 'Phân biệt lỗi Cố ý gián tiếp và lỗi Vô ý vì quá tự tin.',
    back: 'Cả hai đều thấy trước hậu quả và không mong muốn. Cố ý gián tiếp: để mặc hậu quả xảy ra. Vô ý vì quá tự tin: tin rằng hậu quả sẽ không xảy ra hoặc ngăn được.',
  },
  {
    id: 'fc-4-4',
    chapterId: 'ch4',
    front: '4 loại Trách nhiệm pháp lý phổ biến là gì?',
    back: 'Trách nhiệm hình sự, Trách nhiệm hành chính, Trách nhiệm dân sự, và Trách nhiệm kỷ luật.',
  },
  {
    id: 'fc-4-5',
    chapterId: 'ch4',
    front: 'Đặc điểm phân biệt Áp dụng pháp luật với 3 hình thức thực hiện pháp luật còn lại?',
    back: 'Chỉ do cơ quan nhà nước hoặc người có thẩm quyền thực hiện, mang tính quyền lực nhà nước và tạo ra văn bản áp dụng pháp luật cá biệt.',
  },

  // CHƯƠNG 5 (5 thẻ)
  {
    id: 'fc-5-1',
    chapterId: 'ch5',
    front: 'Theo Điều 105 BLDS 2015, Tài sản bao gồm những gì?',
    back: 'Vật, tiền, giấy tờ có giá và quyền tài sản.',
    legalBasis: 'Điều 105 BLDS 2015',
  },
  {
    id: 'fc-5-2',
    chapterId: 'ch5',
    front: 'Quyền sở hữu bao gồm 3 quyền năng nào?',
    back: 'Quyền chiếm hữu, Quyền sử dụng, và Quyền định đoạt tài sản.',
    legalBasis: 'Điều 158 BLDS 2015',
  },
  {
    id: 'fc-5-3',
    chapterId: 'ch5',
    front: 'Hàng thừa kế thứ nhất gồm những ai?',
    back: 'Vợ, chồng, cha đẻ, mẹ đẻ, cha nuôi, mẹ nuôi, con đẻ, con nuôi của người chết.',
    legalBasis: 'Điểm a Khoản 1 Điều 651 BLDS 2015',
    hint: 'Chú ý: Con dâu, con rể KHÔNG thuộc hàng thừa kế thứ nhất',
  },
  {
    id: 'fc-5-4',
    chapterId: 'ch5',
    front: 'Những ai được hưởng thừa kế không phụ thuộc vào nội dung di chúc và mức hưởng là bao nhiêu?',
    back: 'Con chưa thành niên, cha, mẹ, vợ, chồng; con thành niên không có khả năng lao động — được hưởng ít nhất 2/3 suất của một người thừa kế theo pháp luật.',
    legalBasis: 'Điều 644 BLDS 2015',
  },
  {
    id: 'fc-5-5',
    chapterId: 'ch5',
    front: 'Thời hiệu yêu cầu chia di sản thừa kế là bao lâu?',
    back: '30 năm đối với bất động sản, 10 năm đối với động sản, kể từ thời điểm mở thừa kế.',
    legalBasis: 'Khoản 1 Điều 623 BLDS 2015',
  },

  // CHƯƠNG 6 (5 thẻ)
  {
    id: 'fc-6-1',
    chapterId: 'ch6',
    front: 'Độ tuổi chịu trách nhiệm hình sự theo BLHS 2015 quy định thế nào?',
    back: 'Từ đủ 16 tuổi: chịu TNHS mọi tội phạm. Từ đủ 14 đến dưới 16 tuổi: chỉ chịu TNHS về tội rất nghiêm trọng hoặc đặc biệt nghiêm trọng thuộc 28 điều luật liệt kê.',
    legalBasis: 'Điều 12 BLHS 2015 (sửa đổi 2017)',
  },
  {
    id: 'fc-6-2',
    chapterId: 'ch6',
    front: '4 mức phân loại tội phạm dựa trên mức cao nhất của khung hình phạt tù là gì?',
    back: 'Ít nghiêm trọng (≤ 3 năm); Nghiêm trọng (> 3 đến 7 năm); Rất nghiêm trọng (> 7 đến 15 năm); Đặc biệt nghiêm trọng (> 15 đến 20 năm, chung thân, tử hình).',
    legalBasis: 'Điều 9 BLHS 2015 (sửa đổi 2017)',
  },
  {
    id: 'fc-6-3',
    chapterId: 'ch6',
    front: 'Một tội phạm có thể bị áp dụng tối đa bao nhiêu hình phạt chính và hình phạt bổ sung?',
    back: 'Chỉ được áp dụng 01 hình phạt chính và có thể kèm 01 hoặc nhiều hình phạt bổ sung.',
    legalBasis: 'Khoản 3 Điều 32 BLHS 2015',
  },
  {
    id: 'fc-6-4',
    chapterId: 'ch6',
    front: 'Bộ luật Lao động 2019 quy định những loại hợp đồng lao động nào?',
    back: 'Chỉ còn 2 loại: Hợp đồng lao động không xác định thời hạn và Hợp đồng lao động xác định thời hạn (tối đa 36 tháng).',
    legalBasis: 'Điều 20 BLLĐ 2019',
  },
  {
    id: 'fc-6-5',
    chapterId: 'ch6',
    front: 'Mức tiền lương làm thêm giờ tối thiểu theo Điều 98 BLLĐ 2019 là bao nhiêu?',
    back: 'Ngày thường: ≥ 150%; Ngày nghỉ hằng tuần: ≥ 200%; Ngày nghỉ lễ, tết, nghỉ có hưởng lương: ≥ 300% (chưa kể lương ngày lễ với người hưởng lương ngày).',
    legalBasis: 'Điều 98 BLLĐ 2019',
  },
];

export const QUESTIONS: Question[] = [
  // CHƯƠNG 1 (8 câu)
  {
    id: 'q-1-1',
    chapterId: 'ch1',
    content: 'Theo học thuyết Mác - Lênin, nguyên nhân kinh tế trực tiếp dẫn đến sự ra đời của Nhà nước là gì?',
    options: [
      'Sự xuất hiện chế độ tư hữu về tư liệu sản xuất',
      'Sự ra đời của tôn giáo và chữ viết',
      'Sự thỏa thuận tự nguyện qua khế ước xã hội',
      'Nhu cầu chống giặc ngoại xâm của các bộ lạc',
    ],
    correctIndex: 0,
    explanation:
      'Ba lần phân công lao động xã hội làm năng suất tăng, sản phẩm dư thừa xuất hiện và dẫn tới chế độ tư hữu (tiền đề kinh tế), từ đó phân hóa giai cấp đối kháng (tiền đề xã hội).',
    legalBasis: 'Lý luận Mác - Lênin về nguồn gốc Nhà nước',
    difficulty: 'easy',
  },
  {
    id: 'q-1-2',
    chapterId: 'ch1',
    content: 'Đặc trưng nào sau đây KHÔNG phải là dấu hiệu riêng có của Nhà nước so với các tổ chức xã hội khác?',
    options: [
      'Phân chia lãnh thổ theo đơn vị hành chính và quản lý dân cư theo lãnh thổ',
      'Quy định và thu các loại thuế dưới hình thức bắt buộc',
      'Ban hành điều lệ nội bộ để quản lý các thành viên tự nguyện tham gia',
      'Thiết lập quyền lực công cộng đặc biệt có bộ máy cưỡng chế chuyên nghiệp',
    ],
    correctIndex: 2,
    explanation:
      'Ban hành điều lệ nội bộ quản lý hội viên tự nguyện là đặc điểm của các tổ chức xã hội, đoàn thể; Nhà nước ban hành pháp luật có hiệu lực bắt buộc chung đối với toàn xã hội.',
    legalBasis: 'Lý luận chung về Nhà nước',
    difficulty: 'easy',
  },
  {
    id: 'q-1-3',
    chapterId: 'ch1',
    content: 'Hình thức Nhà nước bao gồm 3 yếu tố cấu thành nào?',
    options: [
      'Hình thức chính thể, hình thức cấu trúc và chế độ chính trị',
      'Cơ quan lập pháp, cơ quan hành pháp và cơ quan tư pháp',
      'Chức năng đối nội, chức năng đối ngoại và chủ quyền quốc gia',
      'Tính giai cấp, tính xã hội và tính dân tộc',
    ],
    correctIndex: 0,
    explanation:
      'Hình thức Nhà nước là tổng thể gồm: Hình thức chính thể (cách tổ chức quyền lực tối cao), Hình thức cấu trúc (đơn nhất/liên bang) và Chế độ chính trị (phương pháp cai trị).',
    legalBasis: 'Lý luận chung về Hình thức Nhà nước',
    difficulty: 'easy',
  },
  {
    id: 'q-1-4',
    chapterId: 'ch1',
    content: 'Nhà nước Cộng hòa XHCN Việt Nam có hình thức cấu trúc nào?',
    options: [
      'Nhà nước đơn nhất',
      'Nhà nước liên bang',
      'Nhà nước liên minh',
      'Nhà nước tự trị',
    ],
    correctIndex: 0,
    explanation:
      'Việt Nam là Nhà nước đơn nhất: có một lãnh thổ toàn vẹn thống nhất, một Hiến pháp, một hệ thống pháp luật và một hệ thống cơ quan nhà nước thống nhất từ trung ương đến địa phương.',
    legalBasis: 'Điều 1 & Điều 2 Hiến pháp 2013',
    difficulty: 'easy',
  },
  {
    id: 'q-1-5',
    chapterId: 'ch1',
    content: 'Theo Hiến pháp 2013, cơ quan nào là cơ quan quyền lực nhà nước cao nhất ở Việt Nam?',
    options: ['Quốc hội', 'Chính phủ', 'Chủ tịch nước', 'Tòa án nhân dân tối cao'],
    correctIndex: 0,
    explanation:
      'Điều 69 Hiến pháp 2013 quy định: Quốc hội là cơ quan đại biểu cao nhất của Nhân dân, cơ quan quyền lực nhà nước cao nhất của nước CHXHCN Việt Nam.',
    legalBasis: 'Điều 69 Hiến pháp 2013',
    difficulty: 'easy',
  },
  {
    id: 'q-1-6',
    chapterId: 'ch1',
    content: 'Theo Hiến pháp 2013, cơ quan nào thực hiện quyền hành pháp?',
    options: ['Chính phủ', 'Quốc hội', 'Chủ tịch nước', 'Viện kiểm sát nhân dân tối cao'],
    correctIndex: 0,
    explanation:
      'Điều 94 Hiến pháp 2013 khẳng định Chính phủ là cơ quan hành chính nhà nước cao nhất, thực hiện quyền hành pháp, là cơ quan chấp hành của Quốc hội.',
    legalBasis: 'Điều 94 Hiến pháp 2013',
    difficulty: 'medium',
  },
  {
    id: 'q-1-7',
    chapterId: 'ch1',
    content: 'Trong chính thể Quân chủ hạn chế (Quân chủ lập hiến), quyền lực của nhà vua như thế nào?',
    options: [
      'Bị giới hạn bởi Hiến pháp và Nghị viện',
      'Tuyệt đối và vô hạn trên mọi lĩnh vực',
      'Do Thủ tướng bổ nhiệm theo nhiệm kỳ 5 năm',
      'Không tồn tại ngôi vua mà bầu Tổng thống',
    ],
    correctIndex: 0,
    explanation:
      'Trong quân chủ lập hiến (như Anh, Nhật Bản), nhà vua nắm ngôi theo thế tập nhưng quyền lực bị giới hạn bởi Hiến pháp; quyền lập pháp thuộc Nghị viện và hành pháp thuộc Chính phủ.',
    legalBasis: 'Lý luận chung về Hình thức chính thể',
    difficulty: 'medium',
  },
  {
    id: 'q-1-8',
    chapterId: 'ch1',
    content: 'Cơ quan nào trong bộ máy Nhà nước Việt Nam có chức năng thực hành quyền công tố và kiểm sát hoạt động tư pháp?',
    options: [
      'Viện kiểm sát nhân dân',
      'Tòa án nhân dân',
      'Bộ Tư pháp',
      'Thanh tra Chính phủ',
    ],
    correctIndex: 0,
    explanation:
      'Điều 107 Hiến pháp 2013 quy định Viện kiểm sát nhân dân thực hành quyền công tố, kiểm sát hoạt động tư pháp; còn Tòa án nhân dân là cơ quan xét xử thực hiện quyền tư pháp.',
    legalBasis: 'Điều 107 Hiến pháp 2013',
    difficulty: 'medium',
  },

  // CHƯƠNG 2 (8 câu)
  {
    id: 'q-2-1',
    chapterId: 'ch2',
    content: 'Thuộc tính nào sau đây là đặc trưng giúp phân biệt rõ nhất Pháp luật với Đạo đức?',
    options: [
      'Tính xác định chặt chẽ về mặt hình thức và được bảo đảm bằng cưỡng chế nhà nước',
      'Tính nhân văn và hướng tới các giá trị công bằng',
      'Được hình thành từ lịch sử phát triển xã hội loài người',
      'Điều chỉnh hành vi ứng xử giữa con người với con người',
    ],
    correctIndex: 0,
    explanation:
      'Cả pháp luật và đạo đức đều điều chỉnh hành vi xã hội, nhưng chỉ pháp luật mới có tính xác định chặt chẽ về hình thức văn bản và được bảo đảm thực hiện bằng quyền lực cưỡng chế của Nhà nước.',
    legalBasis: 'Lý luận chung về Pháp luật',
    difficulty: 'easy',
  },
  {
    id: 'q-2-2',
    chapterId: 'ch2',
    content: 'Hình thức (nguồn) pháp luật chủ yếu và quan trọng nhất tại Việt Nam hiện nay là gì?',
    options: [
      'Văn bản quy phạm pháp luật',
      'Tập quán pháp',
      'Tiền lệ pháp (Án lệ)',
      'Học thuyết pháp lý',
    ],
    correctIndex: 0,
    explanation:
      'Việt Nam thuộc truyền thống pháp luật thành văn nên Văn bản quy phạm pháp luật là nguồn chủ yếu nhất; án lệ và tập quán pháp đóng vai trò nguồn bổ trợ.',
    legalBasis: 'Luật Ban hành VBQPPL 2015 & Điều 5, 6 BLDS 2015',
    difficulty: 'easy',
  },
  {
    id: 'q-2-3',
    chapterId: 'ch2',
    content: 'Trong một Quy phạm pháp luật, bộ phận nào nêu lên điều kiện, hoàn cảnh và chủ thể chịu sự tác động?',
    options: ['Giả định', 'Quy định', 'Chế tài', 'Lời nói đầu'],
    correctIndex: 0,
    explanation:
      'Bộ phận Giả định trả lời câu hỏi "Ai? Khi nào? Trong điều kiện, hoàn cảnh nào?". Quy định nêu cách xử sự và Chế tài nêu hậu quả pháp lý bất lợi.',
    legalBasis: 'Lý luận về Quy phạm pháp luật',
    difficulty: 'easy',
  },
  {
    id: 'q-2-4',
    chapterId: 'ch2',
    content: 'Xét điều luật: "Người nào vô ý làm chết người, thì bị phạt cải tạo không giam giữ đến 03 năm hoặc phạt tù từ 01 năm đến 05 năm". Bộ phận "Người nào vô ý làm chết người" là phần nào?',
    options: ['Giả định', 'Quy định', 'Chế tài', 'Khách thể'],
    correctIndex: 0,
    explanation:
      '"Người nào vô ý làm chết người" xác định chủ thể và hành vi/hoàn cảnh làm phát sinh trách nhiệm — đó là bộ phận Giả định. Phần "thì bị phạt..." là Chế tài (bộ phận Quy định bị ẩn: không được vô ý làm chết người).',
    legalBasis: 'Điều 128 BLHS 2015 & Lý luận QPPL',
    difficulty: 'medium',
  },
  {
    id: 'q-2-5',
    chapterId: 'ch2',
    content: 'Theo Luật Ban hành VBQPPL 2015 (sửa đổi 2020), Chính phủ có thẩm quyền ban hành loại văn bản QPPL nào?',
    options: ['Nghị định', 'Thông tư', 'Pháp lệnh', 'Lệnh'],
    correctIndex: 0,
    explanation:
      'Chính phủ ban hành Nghị định (và Nghị quyết liên tịch với Đoàn Chủ tịch UBTƯ MTTQVN). Thông tư do Bộ trưởng ban hành; Pháp lệnh do UBTVQH ban hành; Lệnh do Chủ tịch nước ban hành.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015 (sửa đổi 2020)',
    difficulty: 'easy',
  },
  {
    id: 'q-2-6',
    chapterId: 'ch2',
    content: 'Văn bản QPPL nào dưới đây có giá trị pháp lý cao nhất trong các phương án được liệt kê?',
    options: [
      'Pháp lệnh của Ủy ban Thường vụ Quốc hội',
      'Nghị định của Chính phủ',
      'Quyết định của Thủ tướng Chính phủ',
      'Thông tư của Bộ trưởng Bộ Tư pháp',
    ],
    correctIndex: 0,
    explanation:
      'Theo thứ tự Điều 4 Luật Ban hành VBQPPL 2015: Pháp lệnh của UBTVQH > Lệnh/QĐ Chủ tịch nước > Nghị định Chính phủ > Quyết định Thủ tướng > Thông tư Bộ trưởng.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015 (sửa đổi 2020)',
    difficulty: 'medium',
  },
  {
    id: 'q-2-7',
    chapterId: 'ch2',
    content: 'Cơ quan nào có thẩm quyền ban hành "Nghị quyết" ở cấp tỉnh?',
    options: [
      'Hội đồng nhân dân cấp tỉnh',
      'Ủy ban nhân dân cấp tỉnh',
      'Chủ tịch UBND cấp tỉnh',
      'Sở Tư pháp cấp tỉnh',
    ],
    correctIndex: 0,
    explanation:
      'Ở địa phương, Hội đồng nhân dân các cấp ban hành Nghị quyết, còn Ủy ban nhân dân các cấp ban hành Quyết định.',
    legalBasis: 'Điều 4 Luật Ban hành VBQPPL 2015',
    difficulty: 'medium',
  },
  {
    id: 'q-2-8',
    chapterId: 'ch2',
    content: 'Trường hợp các văn bản quy phạm pháp luật có quy định khác nhau về cùng một vấn đề, ta áp dụng văn bản nào?',
    options: [
      'Áp dụng văn bản có hiệu lực pháp lý cao hơn',
      'Áp dụng văn bản được ban hành trước',
      'Áp dụng văn bản có hình phạt nhẹ hơn cho mọi trường hợp',
      'Áp dụng văn bản của cơ quan chuyên môn địa phương',
    ],
    correctIndex: 0,
    explanation:
      'Theo khoản 2 Điều 156 Luật Ban hành VBQPPL 2015, trong trường hợp các VBQPPL có quy định khác nhau về cùng một vấn đề thì áp dụng văn bản có hiệu lực pháp lý cao hơn.',
    legalBasis: 'Khoản 2 Điều 156 Luật Ban hành VBQPPL 2015',
    difficulty: 'hard',
  },

  // CHƯƠNG 3 (8 câu)
  {
    id: 'q-3-1',
    chapterId: 'ch3',
    content: 'Thành phần của một Quan hệ pháp luật bao gồm những yếu tố nào?',
    options: [
      'Chủ thể, Khách thể và Nội dung',
      'Giả định, Quy định và Chế tài',
      'Mặt khách quan, Mặt chủ quan và Chủ thể',
      'Công dân, Cơ quan nhà nước và Tài sản',
    ],
    correctIndex: 0,
    explanation:
      'Quan hệ pháp luật gồm 3 thành phần: Chủ thể (các bên tham gia), Nội dung (quyền và nghĩa vụ pháp lý) và Khách thể (lợi ích các bên hướng tới).',
    legalBasis: 'Lý luận về Quan hệ pháp luật',
    difficulty: 'easy',
  },
  {
    id: 'q-3-2',
    chapterId: 'ch3',
    content: 'Theo Bộ luật Dân sự 2015, năng lực pháp luật dân sự của cá nhân chấm dứt khi nào?',
    options: [
      'Khi cá nhân đó chết',
      'Khi cá nhân mất năng lực hành vi dân sự',
      'Khi cá nhân bị kết án tù chung thân',
      'Khi cá nhân đủ 75 tuổi',
    ],
    correctIndex: 0,
    explanation:
      'Điều 16 BLDS 2015 quy định năng lực pháp luật dân sự của cá nhân có từ khi người đó sinh ra và chấm dứt khi người đó chết. Việc mất NLHVDS hay chấp hành án phạt tù không làm chấm dứt NLPL.',
    legalBasis: 'Khoản 3 Điều 16 BLDS 2015',
    difficulty: 'easy',
  },
  {
    id: 'q-3-3',
    chapterId: 'ch3',
    content: 'An (16 tuổi) muốn tự mình ký hợp đồng bán một chiếc xe máy đứng tên mình trị giá 25 triệu đồng. Giao dịch này theo BLDS 2015 là:',
    options: [
      'Phải được người đại diện theo pháp luật đồng ý vì xe máy là động sản phải đăng ký',
      'Hoàn toàn tự thực hiện được vì đã đủ 15 tuổi',
      'Bị cấm tuyệt đối cho đến khi đủ 20 tuổi',
      'Chỉ cần bạn bè làm chứng là có hiệu lực',
    ],
    correctIndex: 0,
    explanation:
      'Khoản 4 Điều 21 BLDS 2015 quy định người từ đủ 15 đến chưa đủ 18 tuổi tự xác lập giao dịch dân sự, TRỪ giao dịch liên quan đến bất động sản, động sản phải đăng ký (như ô tô, xe máy) phải được người đại diện theo pháp luật đồng ý.',
    legalBasis: 'Khoản 4 Điều 21 BLDS 2015',
    difficulty: 'hard',
  },
  {
    id: 'q-3-4',
    chapterId: 'ch3',
    content: 'Anh Minh ký hợp đồng thuê nhà trọ với bà Hoa trong thời hạn 1 năm. Trong quan hệ thuê nhà này, "quyền sử dụng căn nhà trọ và tiền thuê nhà" tương ứng với yếu tố nào?',
    options: ['Khách thể của QHPL', 'Chủ thể của QHPL', 'Sự biến pháp lý', 'Chế tài pháp lý'],
    correctIndex: 0,
    explanation:
      'Anh Minh và bà Hoa là Chủ thể; quyền sử dụng căn phòng và tiền thuê là những lợi ích mà hai bên hướng tới khi tham gia quan hệ — đó là Khách thể của QHPL.',
    legalBasis: 'Lý luận về Quan hệ pháp luật',
    difficulty: 'medium',
  },
  {
    id: 'q-3-5',
    chapterId: 'ch3',
    content: 'Sự kiện nào sau đây là "Sự biến pháp lý"?',
    options: [
      'Cơn bão làm sập nhà khiến hợp đồng bảo hiểm tài sản phát sinh nghĩa vụ bồi thường',
      'Hai bên ký kết hợp đồng mua bán hàng hóa',
      'Một người thực hiện hành vi trộm cắp tài sản',
      'Cặp đôi đi đăng ký kết hôn tại UBND xã',
    ],
    correctIndex: 0,
    explanation:
      'Sự biến pháp lý là hiện tượng tự nhiên hoặc sự kiện xảy ra không phụ thuộc vào ý chí của con người (như bão lụt, cái chết tự nhiên), làm phát sinh/thay đổi/chấm dứt QHPL.',
    legalBasis: 'Lý luận về Sự kiện pháp lý',
    difficulty: 'easy',
  },
  {
    id: 'q-3-6',
    chapterId: 'ch3',
    content: 'Điều kiện nào sau đây KHÔNG phải là điều kiện để một tổ chức được công nhận là Pháp nhân theo Điều 74 BLDS 2015?',
    options: [
      'Phải có trụ sở đặt tại Thủ đô Hà Nội hoặc TP. Hồ Chí Minh',
      'Được thành lập hợp pháp theo quy định pháp luật',
      'Có cơ cấu tổ chức chặt chẽ và tài sản độc lập với cá nhân, pháp nhân khác',
      'Nhân danh mình tham gia quan hệ pháp luật một cách độc lập',
    ],
    correctIndex: 0,
    explanation:
      'Điều 74 BLDS 2015 quy định 4 điều kiện của pháp nhân: thành lập hợp pháp; cơ cấu tổ chức chặt chẽ; có tài sản độc lập và tự chịu trách nhiệm bằng tài sản đó; nhân danh mình tham gia QHPL độc lập. Pháp nhân không bắt buộc đặt trụ sở tại Hà Nội/TP.HCM.',
    legalBasis: 'Điều 74 BLDS 2015',
    difficulty: 'medium',
  },
  {
    id: 'q-3-7',
    chapterId: 'ch3',
    content: 'Người chưa đủ 6 tuổi khi thực hiện giao dịch dân sự theo BLDS 2015 thì:',
    options: [
      'Mọi giao dịch dân sự do người đại diện theo pháp luật của người đó xác lập, thực hiện',
      'Được tự mua đồ dùng học tập có giá trị nhỏ',
      'Phải xin phép UBND cấp xã trước mỗi giao dịch',
      'Có năng lực hành vi dân sự đầy đủ đối với tài sản được tặng cho',
    ],
    correctIndex: 0,
    explanation:
      'Theo khoản 2 Điều 21 BLDS 2015, giao dịch dân sự của người chưa đủ 6 tuổi do người đại diện theo pháp luật của người đó xác lập, thực hiện.',
    legalBasis: 'Khoản 2 Điều 21 BLDS 2015',
    difficulty: 'medium',
  },
  {
    id: 'q-3-8',
    chapterId: 'ch3',
    content: 'Khi Tòa án tuyên bố một người thành niên "mất năng lực hành vi dân sự", điều kiện pháp lý bắt buộc phải có là gì?',
    options: [
      'Bị bệnh tâm thần hoặc mắc bệnh khác không thể nhận thức, làm chủ hành vi và có kết luận giám định pháp y tâm thần',
      'Bị kết án tù từ 5 năm trở lên',
      'Nghiện ma túy dẫn đến phá tán tài sản gia đình',
      'Vắng mặt tại nơi cư trú liên tục 2 năm',
    ],
    correctIndex: 0,
    explanation:
      'Điều 22 BLDS 2015 quy định mất NLHVDS cần có bệnh tâm thần hoặc bệnh khác không thể nhận thức, làm chủ hành vi và có kết luận giám định pháp y tâm thần. Trường hợp nghiện ma túy phá tán tài sản là "hạn chế năng lực hành vi dân sự" (Điều 24).',
    legalBasis: 'Điều 22 & Điều 24 BLDS 2015',
    difficulty: 'hard',
  },

  // CHƯƠNG 4 (8 câu)
  {
    id: 'q-4-1',
    chapterId: 'ch4',
    content: 'Việc công dân đội mũ bảo hiểm khi điều khiển xe mô tô, xe gắn máy tham gia giao thông là biểu hiện của hình thức thực hiện pháp luật nào?',
    options: [
      'Thi hành (chấp hành) pháp luật',
      'Tuân thủ pháp luật',
      'Sử dụng pháp luật',
      'Áp dụng pháp luật',
    ],
    correctIndex: 0,
    explanation:
      'Đội mũ bảo hiểm là việc chủ thể chủ động thực hiện nghĩa vụ bắt buộc bằng hành động tích cực theo quy định của Luật Giao thông đường bộ — đây là Thi hành (chấp hành) pháp luật.',
    legalBasis: 'Lý luận về Thực hiện pháp luật',
    difficulty: 'medium',
  },
  {
    id: 'q-4-2',
    chapterId: 'ch4',
    content: 'Chủ thể kiềm chế KHÔNG làm điều mà pháp luật cấm (ví dụ: không buôn bán hàng giả) là hình thức thực hiện pháp luật nào?',
    options: [
      'Tuân thủ pháp luật',
      'Thi hành pháp luật',
      'Sử dụng pháp luật',
      'Áp dụng pháp luật',
    ],
    correctIndex: 0,
    explanation:
      'Tuân thủ pháp luật thể hiện qua hành vi thụ động: kiềm chế không thực hiện những hành vi bị pháp luật ngăn cấm.',
    legalBasis: 'Lý luận về Thực hiện pháp luật',
    difficulty: 'easy',
  },
  {
    id: 'q-4-3',
    chapterId: 'ch4',
    content: 'Hoạt động nào dưới đây là "Áp dụng pháp luật"?',
    options: [
      'Cảnh sát giao thông lập biên bản và ra quyết định xử phạt người vượt đèn đỏ',
      'Sinh viên ký hợp đồng thuê phòng trọ',
      'Công dân đi bỏ phiếu bầu cử đại biểu Quốc hội',
      'Doanh nghiệp thực hiện kê khai và nộp thuế đúng hạn',
    ],
    correctIndex: 0,
    explanation:
      'Áp dụng pháp luật chỉ do cơ quan nhà nước hoặc người có thẩm quyền thực hiện để ban hành quyết định cá biệt (quyết định xử phạt). Ký hợp đồng, bầu cử là sử dụng pháp luật; nộp thuế là thi hành pháp luật.',
    legalBasis: 'Lý luận về Áp dụng pháp luật',
    difficulty: 'easy',
  },
  {
    id: 'q-4-4',
    chapterId: 'ch4',
    content: 'Một người đang lên cơn tâm thần (mất khả năng nhận thức và điều khiển hành vi) đánh người khác gây thương tích. Người này có vi phạm pháp luật không?',
    options: [
      'Không cấu thành vi phạm pháp luật vì chủ thể không có năng lực trách nhiệm pháp lý và không có lỗi',
      'Có vi phạm pháp luật hình sự nhưng được miễn phạt tiền',
      'Có vi phạm pháp luật hành chính',
      'Có vi phạm pháp luật với lỗi vô ý do cẩu thả',
    ],
    correctIndex: 0,
    explanation:
      'Để cấu thành vi phạm pháp luật phải hội tụ đủ 4 dấu hiệu, trong đó chủ thể phải có năng lực trách nhiệm pháp lý (có khả năng nhận thức và điều khiển hành vi) và có lỗi.',
    legalBasis: 'Lý luận về Vi phạm pháp luật & Điều 21 BLHS 2015',
    difficulty: 'medium',
  },
  {
    id: 'q-4-5',
    chapterId: 'ch4',
    content: 'Bác sĩ trực cấp cứu vì chủ quan không kiểm tra lại nhóm máu bệnh nhân trước khi truyền dẫn đến bệnh nhân tử vong, mặc dù lẽ ra phải kiểm tra và có thể kiểm tra được. Đây là loại lỗi gì?',
    options: [
      'Vô ý do cẩu thả',
      'Vô ý vì quá tự tin',
      'Cố ý gián tiếp',
      'Cố ý trực tiếp',
    ],
    correctIndex: 0,
    explanation:
      'Người vi phạm KHÔNG thấy trước hậu quả nguy hiểm cho xã hội mà hành vi của mình có thể gây ra, mặc dù phải thấy trước và có thể thấy trước hậu quả đó — đó là lỗi Vô ý do cẩu thả.',
    legalBasis: 'Điều 11 BLHS 2015 & Lý luận về Lỗi',
    difficulty: 'medium',
  },
  {
    id: 'q-4-6',
    chapterId: 'ch4',
    content: 'Ông A giăng dây điện trần quanh ao cá để chống trộm, dù biết có thể làm chết người qua lại nhưng ông bỏ mặc hậu quả miễn giữ được cá. Kết quả có người bị điện giật tử vong. Lỗi của ông A là gì?',
    options: [
      'Cố ý gián tiếp',
      'Cố ý trực tiếp',
      'Vô ý vì quá tự tin',
      'Vô ý do cẩu thả',
    ],
    correctIndex: 0,
    explanation:
      'Ông A nhận thức rõ hành vi nguy hiểm, thấy trước hậu quả chết người có thể xảy ra, tuy không mong muốn nhưng có ý thức để mặc cho hậu quả xảy ra — đây là lỗi Cố ý gián tiếp.',
    legalBasis: 'Khoản 2 Điều 10 BLHS 2015',
    difficulty: 'hard',
  },
  {
    id: 'q-4-7',
    chapterId: 'ch4',
    content: 'Trong cấu thành vi phạm pháp luật, yếu tố nào bao gồm hành vi trái pháp luật, hậu quả và mối quan hệ nhân quả?',
    options: ['Mặt khách quan', 'Mặt chủ quan', 'Khách thể', 'Chủ thể'],
    correctIndex: 0,
    explanation:
      'Mặt khách quan là những biểu hiện ra bên ngoài của vi phạm pháp luật, gồm: hành vi trái PL, hậu quả thiệt hại, mối quan hệ nhân quả, thời gian, địa điểm, phương tiện.',
    legalBasis: 'Lý luận về Cấu thành vi phạm pháp luật',
    difficulty: 'easy',
  },
  {
    id: 'q-4-8',
    chapterId: 'ch4',
    content: 'Sinh viên vi phạm quy chế thi cử và bị Hiệu trưởng nhà trường ra quyết định cảnh cáo, đình chỉ thi. Đây là loại trách nhiệm pháp lý nào?',
    options: [
      'Trách nhiệm kỷ luật',
      'Trách nhiệm hành chính',
      'Trách nhiệm dân sự',
      'Trách nhiệm hình sự',
    ],
    correctIndex: 0,
    explanation:
      'Trách nhiệm kỷ luật do người đứng đầu cơ quan, tổ chức, trường học áp dụng đối với cán bộ, công chức, người lao động hoặc học sinh, sinh viên vi phạm nội quy, quy chế nội bộ.',
    legalBasis: 'Lý luận về Trách nhiệm pháp lý',
    difficulty: 'easy',
  },

  // CHƯƠNG 5 (8 câu)
  {
    id: 'q-5-1',
    chapterId: 'ch5',
    content: 'Theo Điều 105 Bộ luật Dân sự 2015, loại nào sau đây KHÔNG được liệt kê là "tài sản"?',
    options: ['Vật, tiền, giấy tờ có giá và quyền tài sản đều là tài sản; danh dự, nhân phẩm không phải tài sản', 'Giấy tờ có giá (cổ phiếu, trái phiếu)', 'Quyền sử dụng đất (quyền tài sản)', 'Tiền mặt và ngoại tệ'],
    correctIndex: 0,
    explanation:
      'Điều 105 BLDS 2015 quy định tài sản gồm: vật, tiền, giấy tờ có giá và quyền tài sản. Danh dự, nhân phẩm, uy tín là quyền nhân thân, không phải tài sản.',
    legalBasis: 'Điều 105 BLDS 2015',
    difficulty: 'easy',
  },
  {
    id: 'q-5-2',
    chapterId: 'ch5',
    content: 'Ba quyền năng hợp thành Quyền sở hữu theo Điều 158 BLDS 2015 là gì?',
    options: [
      'Quyền chiếm hữu, quyền sử dụng, quyền định đoạt',
      'Quyền mua bán, quyền cho thuê, quyền thế chấp',
      'Quyền sở hữu tư nhân, sở hữu chung, sở hữu toàn dân',
      'Quyền quản lý, quyền kiểm tra, quyền thu hồi',
    ],
    correctIndex: 0,
    explanation:
      'Điều 158 BLDS 2015 ghi nhận: Quyền sở hữu bao gồm quyền chiếm hữu, quyền sử dụng và quyền định đoạt tài sản của chủ sở hữu theo quy định của luật.',
    legalBasis: 'Điều 158 BLDS 2015',
    difficulty: 'easy',
  },
  {
    id: 'q-5-3',
    chapterId: 'ch5',
    content: 'Theo Luật Hôn nhân và Gia đình 2014, độ tuổi kết hôn hợp pháp của công dân Việt Nam là:',
    options: [
      'Nam từ đủ 20 tuổi trở lên, nữ từ đủ 18 tuổi trở lên',
      'Nam từ đủ 18 tuổi trở lên, nữ từ đủ 18 tuổi trở lên',
      'Nam bước sang tuổi 20, nữ bước sang tuổi 18',
      'Nam từ đủ 21 tuổi trở lên, nữ từ đủ 19 tuổi trở lên',
    ],
    correctIndex: 0,
    explanation:
      'Điểm a khoản 1 Điều 8 Luật HN&GĐ 2014 quy định: Nam từ đủ 20 tuổi trở lên, nữ từ đủ 18 tuổi trở lên mới đủ điều kiện kết hôn (tính tròn ngày tháng sinh).',
    legalBasis: 'Điểm a Khoản 1 Điều 8 Luật HN&GĐ 2014',
    difficulty: 'easy',
  },
  {
    id: 'q-5-4',
    chapterId: 'ch5',
    content: 'Người nào sau đây KHÔNG thuộc hàng thừa kế thứ nhất của người chết theo Điều 651 BLDS 2015?',
    options: [
      'Anh ruột, chị ruột, em ruột của người chết',
      'Cha nuôi, mẹ nuôi của người chết',
      'Con nuôi của người chết',
      'Vợ hoặc chồng hợp pháp của người chết',
    ],
    correctIndex: 0,
    explanation:
      'Anh ruột, chị ruột, em ruột thuộc hàng thừa kế thứ hai. Hàng thừa kế thứ nhất chỉ gồm: vợ, chồng, cha đẻ, mẹ đẻ, cha nuôi, mẹ nuôi, con đẻ, con nuôi của người chết.',
    legalBasis: 'Điều 651 BLDS 2015',
    difficulty: 'medium',
  },
  {
    id: 'q-5-5',
    chapterId: 'ch5',
    content: 'Ông Hùng qua đời để lại di sản 900 triệu đồng và lập di chúc hợp pháp cho toàn bộ số tiền cho một người bạn thân (không để lại gì cho vợ là bà Lan và con trai 25 tuổi khỏe mạnh). Biết ông Hùng không còn cha mẹ và chỉ có vợ và con trai này. Theo Điều 644 BLDS 2015, bà Lan được hưởng tối thiểu bao nhiêu?',
    options: ['300 triệu đồng', '450 triệu đồng', '600 triệu đồng', '0 đồng'],
    correctIndex: 0,
    explanation:
      'Nếu chia theo pháp luật, hàng 1 có 2 người (vợ + con trai) nên mỗi suất là 900 / 2 = 450 triệu. Con trai 25 tuổi khỏe mạnh không thuộc diện Điều 644; chỉ vợ (bà Lan) được hưởng bắt buộc bằng 2/3 của 1 suất theo pháp luật = 2/3 × 450 = 300 triệu đồng.',
    legalBasis: 'Điều 644 & Điều 651 BLDS 2015',
    difficulty: 'hard',
  },
  {
    id: 'q-5-6',
    chapterId: 'ch5',
    content: 'Ông An có 2 người con là Bình và Cường. Bình chết trước ông An và có 2 người con là Dũng và Em. Khi ông An mất không để lại di chúc (tài sản 600 triệu đồng, chỉ còn Cường và 2 cháu Dũng, Em). Dũng được hưởng bao nhiêu theo chế định thừa kế thế vị?',
    options: ['150 triệu đồng', '300 triệu đồng', '200 triệu đồng', '0 đồng'],
    correctIndex: 0,
    explanation:
      'Nếu Bình còn sống, tài sản 600 triệu chia đôi cho Bình và Cường (mỗi người 300 triệu). Vì Bình chết trước ông An nên 2 con của Bình (Dũng và Em) được thừa kế thế vị hưởng chung suất 300 triệu của Bình, mỗi cháu nhận 150 triệu đồng.',
    legalBasis: 'Điều 652 BLDS 2015',
    difficulty: 'hard',
  },
  {
    id: 'q-5-7',
    chapterId: 'ch5',
    content: 'Thời hiệu để người thừa kế yêu cầu chia di sản là bất động sản kể từ thời điểm mở thừa kế là bao nhiêu năm?',
    options: ['30 năm', '10 năm', '20 năm', '03 năm'],
    correctIndex: 0,
    explanation:
      'Khoản 1 Điều 623 BLDS 2015 quy định thời hiệu chia di sản là 30 năm đối với bất động sản và 10 năm đối với động sản kể từ thời điểm mở thừa kế.',
    legalBasis: 'Khoản 1 Điều 623 BLDS 2015',
    difficulty: 'medium',
  },
  {
    id: 'q-5-8',
    chapterId: 'ch5',
    content: 'Sau khi lập di chúc miệng hợp pháp trong tình trạng nguy kịch, nếu người lập di chúc còn sống, minh mẫn, sáng suốt trong bao lâu thì di chúc miệng mặc nhiên bị hủy bỏ?',
    options: ['Sau 03 tháng', 'Sau 01 tháng', 'Sau 06 tháng', 'Sau 12 tháng'],
    correctIndex: 0,
    explanation:
      'Khoản 2 Điều 629 BLDS 2015 quy định: Sau 03 tháng, kể từ thời điểm di chúc miệng mà người lập di chúc còn sống, minh mẫn, sáng suốt thì di chúc miệng mặc nhiên bị hủy bỏ.',
    legalBasis: 'Khoản 2 Điều 629 BLDS 2015',
    difficulty: 'medium',
  },

  // CHƯƠNG 6 (8 câu)
  {
    id: 'q-6-1',
    chapterId: 'ch6',
    content: 'Theo Điều 12 BLHS 2015 (sửa đổi 2017), người từ đủ 14 tuổi đến dưới 16 tuổi phải chịu trách nhiệm hình sự trong trường hợp nào?',
    options: [
      'Phạm tội rất nghiêm trọng hoặc đặc biệt nghiêm trọng thuộc danh mục 28 điều luật được quy định cụ thể tại khoản 2 Điều 12',
      'Phạm bất kỳ tội phạm nào có mức án tù từ 3 năm trở lên',
      'Chỉ chịu trách nhiệm khi phạm tội đặc biệt nghiêm trọng có mức án tử hình',
      'Chịu trách nhiệm hình sự về mọi tội phạm trừ tội ít nghiêm trọng',
    ],
    correctIndex: 0,
    explanation:
      'Khoản 2 Điều 12 BLHS 2015 (sửa đổi 2017) thu hẹp phạm vi: người từ đủ 14 đến dưới 16 tuổi chỉ chịu TNHS về tội phạm rất nghiêm trọng hoặc đặc biệt nghiêm trọng thuộc 28 điều luật liệt kê (như Giết người, Cố ý gây thương tích, Hiếp dâm, Cướp tài sản...).',
    legalBasis: 'Khoản 2 Điều 12 BLHS 2015 (sửa đổi 2017)',
    difficulty: 'medium',
  },
  {
    id: 'q-6-2',
    chapterId: 'ch6',
    content: 'Theo Điều 9 BLHS 2015, tội phạm có mức cao nhất của khung hình phạt do Bộ luật này quy định là từ trên 07 năm đến 15 năm tù thuộc loại tội phạm nào?',
    options: [
      'Tội phạm rất nghiêm trọng',
      'Tội phạm nghiêm trọng',
      'Tội phạm ít nghiêm trọng',
      'Tội phạm đặc biệt nghiêm trọng',
    ],
    correctIndex: 0,
    explanation:
      'Phân loại theo Điều 9 BLHS 2015: Ít nghiêm trọng (≤ 3 năm tù); Nghiêm trọng (> 3 đến 7 năm tù); Rất nghiêm trọng (> 7 đến 15 năm tù); Đặc biệt nghiêm trọng (> 15 đến 20 năm tù, chung thân, tử hình).',
    legalBasis: 'Điều 9 BLHS 2015 (sửa đổi 2017)',
    difficulty: 'medium',
  },
  {
    id: 'q-6-3',
    chapterId: 'ch6',
    content: 'Biện pháp nào sau đây vừa có thể là hình phạt chính, vừa có thể là hình phạt bổ sung đối với cá nhân phạm tội theo BLHS 2015?',
    options: [
      'Phạt tiền và Trục xuất',
      'Tù có thời hạn và Cảnh cáo',
      'Tịch thu tài sản và Quản chế',
      'Cải tạo không giam giữ và Cấm đảm nhiệm chức vụ',
    ],
    correctIndex: 0,
    explanation:
      'Theo Điều 32 BLHS 2015, Phạt tiền và Trục xuất có thể được áp dụng là hình phạt chính hoặc hình phạt bổ sung (khi không áp dụng là hình phạt chính). Tịch thu tài sản, quản chế, cấm đảm nhiệm chức vụ chỉ là hình phạt bổ sung.',
    legalBasis: 'Điều 32 BLHS 2015',
    difficulty: 'hard',
  },
  {
    id: 'q-6-4',
    chapterId: 'ch6',
    content: 'Thời hiệu xử phạt vi phạm hành chính thông thường theo Luật Xử lý vi phạm hành chính là bao lâu?',
    options: ['01 năm', '06 tháng', '03 năm', '05 năm'],
    correctIndex: 0,
    explanation:
      'Điều 6 Luật Xử lý vi phạm hành chính quy định thời hiệu xử phạt VPHC cơ bản là 01 năm; riêng một số lĩnh vực đặc thù (thuế, xây dựng, môi trường, chứng khoán, đất đai...) là 02 năm.',
    legalBasis: 'Điều 6 Luật XLVPHC 2012 (sửa đổi 2020)',
    difficulty: 'easy',
  },
  {
    id: 'q-6-5',
    chapterId: 'ch6',
    content: 'Theo Bộ luật Lao động 2019, loại hợp đồng lao động nào sau đây ĐÃ BỊ BÃI BỎ (không còn quy định)?',
    options: [
      'Hợp đồng lao động theo mùa vụ hoặc theo một công việc nhất định có thời hạn dưới 12 tháng',
      'Hợp đồng lao động không xác định thời hạn',
      'Hợp đồng lao động xác định thời hạn dưới 36 tháng',
      'Hợp đồng thử việc bằng văn bản riêng',
    ],
    correctIndex: 0,
    explanation:
      'Từ ngày 01/01/2021, BLLĐ 2019 chỉ còn quy định 2 loại HĐLĐ tại Điều 20: HĐLĐ không xác định thời hạn và HĐLĐ xác định thời hạn (không quá 36 tháng); đã bỏ loại hợp đồng mùa vụ dưới 12 tháng.',
    legalBasis: 'Điều 20 BLLĐ 2019',
    difficulty: 'medium',
  },
  {
    id: 'q-6-6',
    chapterId: 'ch6',
    content: 'Thời gian thử việc tối đa đối với công việc có chức danh nghề nghiệp cần trình độ chuyên môn, kỹ thuật từ cao đẳng trở lên là bao nhiêu ngày?',
    options: ['Không quá 60 ngày', 'Không quá 30 ngày', 'Không quá 90 ngày', 'Không quá 180 ngày'],
    correctIndex: 0,
    explanation:
      'Điều 25 BLLĐ 2019: tối đa 180 ngày (quản lý doanh nghiệp); 60 ngày (trình độ cao đẳng trở lên); 30 ngày (trung cấp, công nhân kỹ thuật, nhân viên nghiệp vụ); 06 ngày làm việc (công việc khác).',
    legalBasis: 'Điều 25 BLLĐ 2019',
    difficulty: 'easy',
  },
  {
    id: 'q-6-7',
    chapterId: 'ch6',
    content: 'Tiền lương của người lao động trong thời gian thử việc theo BLLĐ 2019 phải đạt mức tối thiểu là bao nhiêu?',
    options: [
      'Ít nhất bằng 85% mức lương của công việc đó',
      'Ít nhất bằng 70% mức lương của công việc đó',
      'Ít nhất bằng 80% mức lương của công việc đó',
      'Phải bằng 100% mức lương của công việc đó',
    ],
    correctIndex: 0,
    explanation:
      'Điều 26 BLLĐ 2019 quy định: Tiền lương của người lao động trong thời gian thử việc do hai bên thỏa thuận nhưng ít nhất phải bằng 85% mức lương của công việc đó.',
    legalBasis: 'Điều 26 BLLĐ 2019',
    difficulty: 'easy',
  },
  {
    id: 'q-6-8',
    chapterId: 'ch6',
    content: 'Theo Điều 98 Bộ luật Lao động 2019, người lao động làm thêm giờ vào ngày nghỉ hằng tuần được trả lương ít nhất bằng bao nhiêu phần trăm đơn giá tiền lương của công việc đang làm?',
    options: ['200%', '150%', '250%', '300%'],
    correctIndex: 0,
    explanation:
      'Điều 98 BLLĐ 2019 quy định tiền lương làm thêm giờ vào ban ngày: ngày thường ít nhất 150%; ngày nghỉ hằng tuần ít nhất 200%; ngày nghỉ lễ, tết, ngày nghỉ có hưởng lương ít nhất 300%.',
    legalBasis: 'Khoản 1 Điều 98 BLLĐ 2019',
    difficulty: 'medium',
  },
];

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first_step',
    title: 'Bước Khởi Đầu',
    description: 'Hoàn thành hoạt động học tập đầu tiên và tích lũy XP đầu tiên.',
    icon: 'Sparkles',
    color: 'indigo',
  },
  {
    id: 'streak_3',
    title: 'Kiên Trì 3 Ngày',
    description: 'Duy trì chuỗi học tập liên tiếp 3 ngày không gián đoạn.',
    icon: 'Flame',
    color: 'amber',
  },
  {
    id: 'streak_7',
    title: 'Chiến Binh 7 Ngày',
    description: 'Duy trì chuỗi học tập liên tiếp 7 ngày — thói quen vững vàng!',
    icon: 'Crown',
    color: 'orange',
  },
  {
    id: 'theory_master',
    title: 'Thông Thạo Lý Thuyết',
    description: 'Đánh dấu hoàn thành từ 6 bài lý thuyết trọng tâm trở lên.',
    icon: 'BookOpenCheck',
    color: 'emerald',
  },
  {
    id: 'exam_pro_8',
    title: 'Thủ Khoa Pháp Lý',
    description: 'Đạt điểm từ 8.0 trở lên trong một bài thi thử hoàn chỉnh.',
    icon: 'Award',
    color: 'violet',
  },
  {
    id: 'mistake_cleaner',
    title: 'Sạch Sổ Câu Sai',
    description: 'Ôn tập đúng liên tiếp và xóa sạch ít nhất 3 câu sai khỏi sổ tay.',
    icon: 'CheckCircle2',
    color: 'sky',
  },
];

export const SEED_DATA: AppDataBundle = {
  chapters: CHAPTERS,
  lessons: THEORY_LESSONS,
  cheatSheets: CHEAT_SHEETS,
  flashcards: FLASHCARDS,
  questions: QUESTIONS,
  badges: BADGES,
};
