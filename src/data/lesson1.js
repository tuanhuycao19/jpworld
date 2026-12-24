// Nội dung tự biên soạn, bám theo phạm vi kiến thức của bài 1 trình độ sơ cấp.
// Mỗi mục: jp = kana có khoảng cách, k = dạng kanji (cũng là văn bản để đọc), vi = nghĩa.
// sim = nhóm nghĩa gần nhau, không được làm đáp án nhiễu cho nhau.
const w = (id, jp, k, vi, extra = {}) => ({ id, jp, k, vi, ...extra });

export const vocabGroups = [
  {
    id: 'people', title: 'Người & xưng hô', words: [
      w('watashi', 'わたし', '私', 'tôi'),
      w('anata', 'あなた', 'あなた', 'bạn, anh, chị', { note: 'Người Nhật thường gọi tên + さん thay vì dùng あなた.' }),
      w('anohito', 'あのひと', 'あの人', 'người kia', { sim: 'ano' }),
      w('anokata', 'あのかた', 'あの方', 'vị kia (lịch sự)', { sim: 'ano', note: 'Cách nói lịch sự của あのひと.' }),
      w('san', '～さん', 'さん', 'anh ~, chị ~ (gắn sau tên)', { sim: 'suffix', note: 'Không gắn さん vào tên của chính mình.' }),
      w('chan', '～ちゃん', 'ちゃん', 'bé ~ (gắn sau tên trẻ em)', { sim: 'suffix' }),
      w('dare', 'だれ', '誰', 'ai', { sim: 'who' }),
      w('donata', 'どなた', 'どなた', 'vị nào (lịch sự)', { sim: 'who', note: 'Cách nói lịch sự của だれ.' }),
    ],
  },
  {
    id: 'jobs', title: 'Nghề nghiệp', words: [
      w('gakusei', 'がくせい', '学生', 'sinh viên, học sinh'),
      w('sensei', 'せんせい', '先生', 'thầy, cô (gọi người khác)', { sim: 'teacher', note: 'Không dùng せんせい để nói về nghề của mình.' }),
      w('kyoushi', 'きょうし', '教師', 'giáo viên (nói về nghề)', { sim: 'teacher' }),
      w('kaishain', 'かいしゃいん', '会社員', 'nhân viên công ty', { sim: 'staff' }),
      w('shain', '～しゃいん', '社員', 'nhân viên của công ty ~', { sim: 'staff', note: 'Dùng sau tên một công ty cụ thể.' }),
      w('ginkouin', 'ぎんこういん', '銀行員', 'nhân viên ngân hàng'),
      w('isha', 'いしゃ', '医者', 'bác sĩ'),
      w('kenkyuusha', 'けんきゅうしゃ', '研究者', 'nhà nghiên cứu'),
    ],
  },
  {
    id: 'places', title: 'Nơi chốn & tuổi', words: [
      w('daigaku', 'だいがく', '大学', 'trường đại học'),
      w('byouin', 'びょういん', '病院', 'bệnh viện'),
      w('sai', '～さい', '歳', '~ tuổi', { sim: 'age', say: 'さい' }),
      w('nansai', 'なんさい', '何歳', 'mấy tuổi', { sim: 'age' }),
      w('oikutsu', 'おいくつ', 'おいくつ', 'bao nhiêu tuổi (lịch sự)', { sim: 'age', note: 'Cách hỏi tuổi lịch sự hơn なんさい.' }),
      w('hai', 'はい', 'はい', 'vâng, đúng'),
      w('iie', 'いいえ', 'いいえ', 'không'),
    ],
  },
  {
    id: 'countries', title: 'Quốc gia', words: [
      w('nihon', 'にほん', '日本', 'Nhật Bản'),
      w('betonamu', 'ベトナム', 'ベトナム', 'Việt Nam'),
      w('kankoku', 'かんこく', '韓国', 'Hàn Quốc'),
      w('chuugoku', 'ちゅうごく', '中国', 'Trung Quốc'),
      w('tai', 'タイ', 'タイ', 'Thái Lan'),
      w('indo', 'インド', 'インド', 'Ấn Độ'),
      w('indoneshia', 'インドネシア', 'インドネシア', 'Indonesia'),
      w('amerika', 'アメリカ', 'アメリカ', 'Mỹ'),
      w('igirisu', 'イギリス', 'イギリス', 'Anh'),
      w('doitsu', 'ドイツ', 'ドイツ', 'Đức'),
      w('burajiru', 'ブラジル', 'ブラジル', 'Brazil'),
      w('jin', '～じん', '人', 'người nước ~', { note: 'Tên nước + じん: ベトナムじん là người Việt Nam.', say: 'じん' }),
    ],
  },
  {
    id: 'greetings', title: 'Câu chào khi gặp lần đầu', words: [
      w('hajimemashite', 'はじめまして', 'はじめまして', 'rất vui được gặp (lần đầu)', { note: 'Câu mở đầu khi tự giới thiệu.' }),
      w('karakimashita', '～から きました', 'から来ました', 'tôi đến từ ~'),
      w('yoroshiku', 'どうぞ よろしく おねがいします', 'どうぞよろしくお願いします', 'rất mong được giúp đỡ', { note: 'Câu kết khi tự giới thiệu.' }),
      w('shitsurei', 'しつれいですが', '失礼ですが', 'xin lỗi, cho tôi hỏi…', { note: 'Nói trước khi hỏi tên, tuổi, nơi ở.' }),
      w('onamae', 'おなまえは？', 'お名前は？', 'tên anh/chị là gì?'),
      w('kochira', 'こちらは ～さんです', 'こちらは', 'đây là anh/chị ~', { note: 'Dùng để giới thiệu người này với người khác.' }),
    ],
  },
];
export const words = vocabGroups.flatMap((g) => g.words.map((x) => ({ ...x, group: g.id })));

const s = (jp, k, vi) => ({ jp, k, vi });
export const grammar = [
  {
    id: 'desu', title: 'A は B です', vi: 'A là B',
    explain: [
      'は là trợ từ đánh dấu chủ đề: “nói về A thì…”. Viết là は nhưng đọc là “wa”.',
      'です đứng cuối câu, cho câu lịch sự. Động từ “là” trong tiếng Việt nằm giữa câu, còn です luôn nằm cuối.',
    ],
    ex: [s('わたしは がくせいです。', '私は学生です。', 'Tôi là sinh viên.'), s('リンさんは ベトナムじんです。', 'リンさんはベトナム人です。', 'Linh là người Việt Nam.')],
  },
  {
    id: 'ja', title: 'A は B じゃ ありません', vi: 'A không phải là B',
    explain: [
      'Muốn phủ định, đổi です thành じゃ ありません.',
      'Trong văn viết hoặc lúc trang trọng, dùng では ありません (は ở đây cũng đọc là “wa”).',
    ],
    ex: [s('もりさんは いしゃじゃ ありません。', '森さんは医者じゃありません。', 'Anh Mori không phải là bác sĩ.'), s('わたしは きょうしでは ありません。', '私は教師ではありません。', 'Tôi không phải là giáo viên.')],
  },
  {
    id: 'ka', title: 'A は B ですか', vi: 'A có phải là B không?',
    explain: [
      'Thêm か vào cuối câu là thành câu hỏi. Trật tự từ giữ nguyên, giọng lên ở か.',
      'Trả lời bằng はい (đúng) hoặc いいえ (không), rồi nói lại câu đầy đủ.',
    ],
    ex: [s('ソフィーさんは かいしゃいんですか。', 'ソフィーさんは会社員ですか。', 'Chị Sophie là nhân viên công ty phải không?'), s('はい、かいしゃいんです。', 'はい、会社員です。', 'Vâng, là nhân viên công ty.')],
  },
  {
    id: 'mo', title: 'A も B です', vi: 'A cũng là B',
    explain: [
      'も thay vào chỗ của は khi thông tin giống với người vừa nhắc tới.',
      'Không dùng は và も cạnh nhau: nói わたしも, không nói わたしはも.',
    ],
    ex: [s('リンさんは がくせいです。ジウさんも がくせいです。', 'リンさんは学生です。ジウさんも学生です。', 'Linh là sinh viên. Jiwoo cũng là sinh viên.')],
  },
  {
    id: 'no', title: 'A の B', vi: 'B của A, B thuộc A',
    explain: [
      'の nối hai danh từ. Danh từ trước bổ nghĩa cho danh từ sau.',
      'Trật tự ngược với tiếng Việt: “sinh viên của trường đại học” là だいがくの がくせい.',
    ],
    ex: [s('アルジュンさんは あおばだいがくの けんきゅうしゃです。', 'アルジュンさんは青葉大学の研究者です。', 'Anh Arjun là nhà nghiên cứu của Đại học Aoba.')],
  },
  {
    id: 'who', title: 'だれですか・なんさいですか', vi: 'Là ai? Mấy tuổi?',
    explain: [
      'Từ để hỏi đứng đúng chỗ của câu trả lời: thay tên bằng だれ, thay số tuổi bằng なんさい.',
      'Khi cần lịch sự, đổi だれ thành どなた và なんさい thành おいくつ.',
    ],
    ex: [s('あのひとは だれですか。', 'あの人は誰ですか。', 'Người kia là ai?'), s('ハナちゃんは なんさいですか。', 'ハナちゃんは何歳ですか。', 'Bé Hana mấy tuổi?'), s('はっさいです。', '八歳です。', 'Tám tuổi.')],
  },
  {
    id: 'san', title: '～さん・～ちゃん・～じん', vi: 'Hậu tố gắn sau danh từ',
    explain: [
      'さん gắn sau tên người khác để tỏ ý tôn trọng, không gắn sau tên mình. ちゃん dùng cho trẻ em.',
      'じん gắn sau tên nước để chỉ quốc tịch.',
    ],
    ex: [s('こちらは ルーカスさんです。ブラジルじんです。', 'こちらはルーカスさんです。ブラジル人です。', 'Đây là anh Lucas. Anh ấy là người Brazil.')],
  },
];

// ＿ là chỗ trống. Đáp án đúng luôn ở vị trí đầu, giao diện sẽ xáo trộn.
const f = (g, jp, k, options, vi, why) => ({ g, jp, k, options, vi, why });
export const fills = [
  f('desu', 'わたし＿ かいしゃいんです。', '私は会社員です。', ['は', 'の', 'か'], 'Tôi là nhân viên công ty.', 'は đánh dấu chủ đề “tôi”.'),
  f('desu', 'オリビアさんは いしゃ＿。', 'オリビアさんは医者です。', ['です', 'も', 'の'], 'Chị Olivia là bác sĩ.', 'Câu khẳng định kết thúc bằng です.'),
  f('desu', 'あのひと＿ けんきゅうしゃです。', 'あの人は研究者です。', ['は', 'か', 'じん'], 'Người kia là nhà nghiên cứu.', 'は đi sau chủ đề あのひと.'),
  f('ja', 'わたしは がくせい＿。きょうしです。', '私は学生じゃありません。教師です。', ['じゃ ありません', 'です', 'ですか'], 'Tôi không phải sinh viên. Tôi là giáo viên.', 'Câu sau nói nghề khác nên câu đầu phải là phủ định.'),
  f('ja', 'いいえ、いしゃ＿。', 'いいえ、医者じゃありません。', ['じゃ ありません', 'です', 'も'], 'Không, không phải bác sĩ.', 'Sau いいえ, câu lặp lại nội dung hỏi phải ở dạng phủ định.'),
  f('ja', 'ソフィーさんは タイじん＿。ドイツじんです。', 'ソフィーさんはタイ人じゃありません。ドイツ人です。', ['じゃ ありません', 'です', 'の'], 'Chị Sophie không phải người Thái. Chị ấy là người Đức.', 'Phủ định quốc tịch Thái rồi nêu quốc tịch đúng.'),
  f('ka', 'リンさんは がくせいです＿。…はい、がくせいです。', 'リンさんは学生ですか。はい、学生です。', ['か', 'は', 'の'], 'Linh là sinh viên phải không? … Vâng, là sinh viên.', 'Có câu trả lời はい nên câu trước là câu hỏi, cần か.'),
  f('ka', 'もりさんは ぎんこういんですか。…＿、ぎんこういんです。', '森さんは銀行員ですか。はい、銀行員です。', ['はい', 'いいえ', 'だれ'], 'Anh Mori là nhân viên ngân hàng phải không? … Vâng.', 'Câu đáp là khẳng định nên dùng はい.'),
  f('ka', 'あのかたは せんせいですか。…＿、せんせいじゃ ありません。', 'あの方は先生ですか。いいえ、先生じゃありません。', ['いいえ', 'はい', 'どなた'], 'Vị kia là thầy giáo phải không? … Không.', 'Câu đáp là phủ định nên dùng いいえ.'),
  f('mo', 'もりさんは にほんじんです。ハナちゃん＿ にほんじんです。', '森さんはにほん人です。ハナちゃんもにほん人です。', ['も', 'の', 'か'], 'Anh Mori là người Nhật. Bé Hana cũng là người Nhật.', 'Hai người cùng quốc tịch nên dùng も.'),
  f('mo', 'わたしは がくせいです。リンさん＿ がくせいです。', '私は学生です。リンさんも学生です。', ['も', 'じん', 'の'], 'Tôi là sinh viên. Linh cũng là sinh viên.', 'も mang nghĩa “cũng”.'),
  f('no', 'わたしは あおばだいがく＿ がくせいです。', '私は青葉大学の学生です。', ['の', 'は', 'も'], 'Tôi là sinh viên của Đại học Aoba.', 'の nối trường với sinh viên.'),
  f('no', 'オリビアさんは にじいろびょういん＿ いしゃです。', 'オリビアさんは虹色病院の医者です。', ['の', 'か', 'は'], 'Chị Olivia là bác sĩ của Bệnh viện Nijiiro.', 'の cho biết bác sĩ thuộc bệnh viện nào.'),
  f('who', 'あのひとは ＿ですか。…ルーカスさんです。', 'あの人は誰ですか。ルーカスさんです。', ['だれ', 'なんさい', 'はい'], 'Người kia là ai? … Là anh Lucas.', 'Câu trả lời là tên người nên hỏi bằng だれ.'),
  f('who', 'ハナちゃんは ＿ですか。…はっさいです。', 'ハナちゃんは何歳ですか。八歳です。', ['なんさい', 'だれ', 'どなた'], 'Bé Hana mấy tuổi? … Tám tuổi.', 'Câu trả lời là tuổi nên hỏi bằng なんさい.'),
  f('san', 'こちらは ソフィー＿です。', 'こちらはソフィーさんです。', ['さん', 'じん', 'さい'], 'Đây là chị Sophie.', 'Gọi tên người khác thì thêm さん.'),
  f('san', 'アルジュンさんは インド＿です。', 'アルジュンさんはインド人です。', ['じん', 'さい', 'ちゃん'], 'Anh Arjun là người Ấn Độ.', 'Tên nước + じん.'),
];

// Sắp xếp câu. alt = các trật tự khác cũng chấp nhận (không có ở bài này).
const o = (tiles, k, vi, extra) => ({ tiles, k, vi, extra });
export const orders = [
  o(['わたし', 'は', 'ベトナムじん', 'です'], '私はベトナム人です。', 'Tôi là người Việt Nam.', ['の']),
  o(['あのひと', 'は', 'だれ', 'です', 'か'], 'あの人は誰ですか。', 'Người kia là ai?', ['も']),
  o(['ジウさん', 'も', 'がくせい', 'です'], 'ジウさんも学生です。', 'Jiwoo cũng là sinh viên.', ['か']),
  o(['もりさん', 'は', 'いしゃ', 'じゃ ありません'], '森さんは医者じゃありません。', 'Anh Mori không phải là bác sĩ.', ['です']),
  o(['わたし', 'は', 'あおばだいがく', 'の', 'きょうし', 'です'], '私は青葉大学の教師です。', 'Tôi là giáo viên của Đại học Aoba.', ['も']),
  o(['アメリカ', 'から', 'きました'], 'アメリカから来ました。', 'Tôi đến từ Mỹ.', ['です']),
  o(['リンさん', 'は', 'なんさい', 'です', 'か'], 'リンさんは何歳ですか。', 'Linh mấy tuổi?', ['だれ']),
];

// Bài nghe. v: f = giọng nữ, m = giọng nam. Đáp án đúng đứng đầu.
const l = (v, jp, k, vi) => ({ v, jp, k, vi });
export const listenings = [
  { id: 'l1', use: 'class', lines: [l('f', 'はじめまして。リンです。ベトナムから きました。', 'はじめまして。リンです。ベトナムから来ました。', 'Rất vui được gặp. Tôi là Linh. Tôi đến từ Việt Nam.')], q: 'Linh đến từ nước nào?', options: ['Việt Nam', 'Thái Lan', 'Nhật Bản'] },
  { id: 'l2', use: 'class', lines: [l('m', 'わたしは もりです。ぎんこういんです。', '私は森です。銀行員です。', 'Tôi là Mori. Tôi là nhân viên ngân hàng.')], q: 'Anh Mori làm nghề gì?', options: ['Nhân viên ngân hàng', 'Bác sĩ', 'Giáo viên'] },
  { id: 'l3', use: 'class', lines: [l('m', 'オリビアさんは がくせいですか。', 'オリビアさんは学生ですか。', 'Chị Olivia là sinh viên à?'), l('f', 'いいえ、がくせいじゃ ありません。いしゃです。', 'いいえ、学生じゃありません。医者です。', 'Không, tôi không phải sinh viên. Tôi là bác sĩ.')], q: 'Chị Olivia làm nghề gì?', options: ['Bác sĩ', 'Sinh viên', 'Nhà nghiên cứu'] },
  { id: 'l4', use: 'class', lines: [l('f', 'ハナちゃんは なんさいですか。', 'ハナちゃんは何歳ですか。', 'Bé Hana mấy tuổi?'), l('c', 'はっさいです。', '八歳です。', 'Tám tuổi ạ.')], q: 'Bé Hana mấy tuổi?', options: ['8 tuổi', '6 tuổi', '10 tuổi'] },
  { id: 'l5', use: 'class', lines: [l('f', 'アルジュンさんは にじいろびょういんの いしゃですか。', 'アルジュンさんは虹色病院の医者ですか。', 'Anh Arjun là bác sĩ của Bệnh viện Nijiiro à?'), l('m', 'いいえ。あおばだいがくの けんきゅうしゃです。', 'いいえ。青葉大学の研究者です。', 'Không. Tôi là nhà nghiên cứu của Đại học Aoba.')], q: 'Anh Arjun làm việc ở đâu?', options: ['Trường đại học', 'Bệnh viện', 'Ngân hàng'] },
  { id: 'l6', use: 'class', lines: [l('m', 'リンさんは がくせいです。ジウさんも がくせいです。', 'リンさんは学生です。ジウさんも学生です。', 'Linh là sinh viên. Jiwoo cũng là sinh viên.')], q: 'Câu nào đúng?', options: ['Cả hai đều là sinh viên', 'Chỉ Linh là sinh viên', 'Jiwoo là giáo viên'] },
  { id: 'e1', use: 'exam', lines: [l('f', 'はじめまして。ソフィーです。ドイツから きました。かいしゃいんです。', 'はじめまして。ソフィーです。ドイツから来ました。会社員です。', 'Rất vui được gặp. Tôi là Sophie, đến từ Đức. Tôi là nhân viên công ty.')], q: 'Câu nào đúng về Sophie?', options: ['Người Đức, nhân viên công ty', 'Người Đức, bác sĩ', 'Người Anh, nhân viên công ty'] },
  { id: 'e2', use: 'exam', lines: [l('f', 'しつれいですが、おなまえは？', '失礼ですが、お名前は？', 'Xin lỗi, tên anh là gì?'), l('m', 'ルーカスです。', 'ルーカスです。', 'Tôi là Lucas.')], q: 'Người phụ nữ hỏi điều gì?', options: ['Tên', 'Tuổi', 'Nghề nghiệp'] },
  { id: 'e3', use: 'exam', lines: [l('f', 'あのかたは どなたですか。', 'あの方はどなたですか。', 'Vị kia là ai vậy?'), l('m', 'はやしせんせいです。あおばだいがくの せんせいです。', '林先生です。青葉大学の先生です。', 'Là cô Hayashi. Cô là giáo viên của Đại học Aoba.')], q: 'Người được nhắc tới là ai?', options: ['Giáo viên ở trường đại học', 'Sinh viên ở trường đại học', 'Bác sĩ ở bệnh viện'] },
  { id: 'e4', use: 'exam', lines: [l('m', 'ジウさんは ちゅうごくじんですか。', 'ジウさんは中国人ですか。', 'Jiwoo là người Trung Quốc à?'), l('f', 'いいえ、かんこくじんです。', 'いいえ、韓国人です。', 'Không, tôi là người Hàn Quốc.')], q: 'Jiwoo là người nước nào?', options: ['Hàn Quốc', 'Trung Quốc', 'Nhật Bản'] },
  { id: 'e5', use: 'exam', lines: [l('f', 'しつれいですが、おいくつですか。', '失礼ですが、おいくつですか。', 'Xin lỗi, anh bao nhiêu tuổi?'), l('m', 'さんじゅういっさいです。', '三十一歳です。', 'Tôi 31 tuổi.')], q: 'Người đàn ông bao nhiêu tuổi?', options: ['31 tuổi', '21 tuổi', '37 tuổi'] },
  { id: 'e6', use: 'exam', lines: [l('m', 'もりさんは かいしゃいんじゃ ありません。ぎんこういんです。', '森さんは会社員じゃありません。銀行員です。', 'Anh Mori không phải nhân viên công ty. Anh ấy là nhân viên ngân hàng.')], q: 'Câu nào đúng về anh Mori?', options: ['Làm ở ngân hàng', 'Không làm ở ngân hàng', 'Là nhà nghiên cứu'] },
];

export const ages = [
  [1, 'いっさい'], [2, 'にさい'], [3, 'さんさい'], [4, 'よんさい'], [5, 'ごさい'], [6, 'ろくさい'], [7, 'ななさい'], [8, 'はっさい'],
  [9, 'きゅうさい'], [10, 'じゅっさい'], [18, 'じゅうはっさい'], [20, 'はたち'], [21, 'にじゅういっさい'], [30, 'さんじゅっさい'],
].map(([n, jp]) => ({ n, jp, k: n === 20 ? '二十歳' : jp, irregular: [1, 8, 10, 18, 20, 21, 30].includes(n) }));

export const countries = words.filter((x) => x.group === 'countries' && x.id !== 'jin');
export const jobs = words.filter((x) => ['gakusei', 'kaishain', 'kyoushi', 'ginkouin', 'isha', 'kenkyuusha'].includes(x.id));
export const intro = {
  hello: s('はじめまして。', 'はじめまして。', 'Rất vui được gặp.'),
  from: (c) => s(`${c.jp}から きました。`, `${c.k}から来ました。`, `Tôi đến từ ${c.vi}.`),
  job: (j) => s(`${j.jp}です。`, `${j.k}です。`, `Tôi là ${j.vi.replace(/ \(.*\)/, '')}.`),
  bye: s('どうぞ よろしく おねがいします。', 'どうぞよろしくお願いします。', 'Rất mong được giúp đỡ.'),
};
