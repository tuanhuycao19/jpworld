// Nhân vật và hội thoại tự sáng tác. n = lời nhân vật, ask = lượt người chơi chọn câu.
// Trong mỗi lượt, lựa chọn đầu tiên là đúng; giao diện sẽ xáo trộn.
const n = (jp, k, vi) => ({ n: { jp, k, vi } });
const ask = (goal, ...options) => ({ ask: goal, options: options.map(([jp, k, vi, why], i) => ({ jp, k, vi, why, ok: i === 0 })) });

export const npcs = [
  {
    id: 'rin', name: 'リン', vi: 'Linh', country: 'ベトナム', job: 'がくせい', age: 20, voice: 'f', point: 'A は B です',
    look: { hair: '#2b1d1a', style: 'long', top: '#f2f0e8', bottom: '#3c6e9e', skin: '#f0c9a4', skirt: true }, pos: [-14, -10, 0.6],
    talk: [
      n('はじめまして。リンです。', 'はじめまして。リンです。', 'Rất vui được gặp. Mình là Linh.'),
      ask('Chào lại khi gặp lần đầu', ['はじめまして。', 'はじめまして。', 'Rất vui được gặp.'], ['いいえ。', 'いいえ。', 'Không.', 'いいえ là câu phủ định, không phải lời chào.'], ['だれですか。', '誰ですか。', 'Ai đấy?', 'Hỏi vậy với người vừa chào mình thì bất lịch sự.']),
      n('わたしは ベトナムじんです。がくせいです。', '私はベトナム人です。学生です。', 'Mình là người Việt Nam. Mình là sinh viên.'),
      ask('Xác nhận: Linh là sinh viên à?', ['リンさんは がくせいですか。', 'リンさんは学生ですか。', 'Linh là sinh viên à?'], ['リンさんは いしゃですか。', 'リンさんは医者ですか。', 'Linh là bác sĩ à?', 'いしゃ là bác sĩ. Linh vừa nói がくせい.'], ['わたしは リンです。', '私はリンです。', 'Tôi là Linh.', 'Câu này nghĩa là bạn tự nhận mình là Linh.']),
      n('はい、がくせいです。どうぞ よろしく おねがいします。', 'はい、学生です。どうぞよろしくお願いします。', 'Vâng, mình là sinh viên. Rất mong được giúp đỡ.'),
    ],
  },
  {
    id: 'mori', name: 'もり', vi: 'Mori', country: 'にほん', job: 'ぎんこういん', age: 31, voice: 'm', point: 'A は B ですか',
    look: { hair: '#1c1c22', style: 'short', top: '#2e3f63', bottom: '#2a2d38', skin: '#f2cfae', tie: '#c8402f' }, pos: [21, 10, 3.6],
    talk: [
      n('こんにちは。もりです。', 'こんにちは。森です。', 'Xin chào. Tôi là Mori.'),
      ask('Hỏi anh ấy có phải nhân viên ngân hàng không', ['もりさんは ぎんこういんですか。', '森さんは銀行員ですか。', 'Anh Mori là nhân viên ngân hàng phải không?'], ['もりさんは ぎんこういんです。', '森さんは銀行員です。', 'Anh Mori là nhân viên ngân hàng.', 'Đây là câu kể. Muốn hỏi thì thêm か ở cuối.'], ['もりさんも ぎんこういん。', '森さんも銀行員。', 'Anh Mori cũng nhân viên ngân hàng.', 'Câu thiếu ですか nên chưa thành câu hỏi lịch sự.']),
      n('はい、ぎんこういんです。', 'はい、銀行員です。', 'Vâng, tôi là nhân viên ngân hàng.'),
      ask('Hỏi tuổi thật lịch sự', ['しつれいですが、おいくつですか。', '失礼ですが、おいくつですか。', 'Xin lỗi, anh bao nhiêu tuổi ạ?'], ['なんさい？', '何歳？', 'Mấy tuổi?', 'Quá suồng sã với người lớn mới gặp.'], ['しつれいですが、おなまえは？', '失礼ですが、お名前は？', 'Xin lỗi, tên anh là gì?', 'Câu này hỏi tên, mà anh ấy đã nói tên rồi.']),
      n('さんじゅういっさいです。', '三十一歳です。', 'Tôi 31 tuổi.'),
    ],
  },
  {
    id: 'olivia', name: 'オリビア', vi: 'Olivia', country: 'イギリス', job: 'いしゃ', age: 35, voice: 'f', point: 'じゃ ありません',
    look: { hair: '#b5562c', style: 'bun', top: '#ffffff', bottom: '#5b7f86', skin: '#f7d9c4', coat: true }, pos: [46, 18, 3.4],
    talk: [
      n('はじめまして。オリビアです。イギリスから きました。', 'はじめまして。オリビアです。イギリスから来ました。', 'Rất vui được gặp. Tôi là Olivia, đến từ Anh.'),
      ask('Hỏi chị ấy có phải nhà nghiên cứu không', ['オリビアさんは けんきゅうしゃですか。', 'オリビアさんは研究者ですか。', 'Chị Olivia là nhà nghiên cứu à?'], ['わたしは けんきゅうしゃですか。', '私は研究者ですか。', 'Tôi là nhà nghiên cứu à?', 'わたし là “tôi”, bạn đang hỏi về chính mình.'], ['オリビアさんは だれですか。', 'オリビアさんは誰ですか。', 'Chị Olivia là ai?', 'Chị ấy đang đứng trước mặt bạn và đã giới thiệu tên.']),
      n('いいえ、けんきゅうしゃじゃ ありません。いしゃです。', 'いいえ、研究者じゃありません。医者です。', 'Không, tôi không phải nhà nghiên cứu. Tôi là bác sĩ.'),
      n('あなたも いしゃですか。', 'あなたも医者ですか。', 'Bạn cũng là bác sĩ à?'),
      ask('Trả lời rằng bạn không phải bác sĩ', ['いいえ、いしゃじゃ ありません。', 'いいえ、医者じゃありません。', 'Không, tôi không phải bác sĩ.'], ['はい、いしゃじゃ ありません。', 'はい、医者じゃありません。', 'Vâng, tôi không phải bác sĩ.', 'はい không đi với câu phủ định ở đây.'], ['いいえ、いしゃです。', 'いいえ、医者です。', 'Không, tôi là bác sĩ.', 'Hai vế mâu thuẫn nhau.']),
    ],
  },
  {
    id: 'arjun', name: 'アルジュン', vi: 'Arjun', country: 'インド', job: 'けんきゅうしゃ', age: 28, voice: 'm', point: 'A の B',
    look: { hair: '#15110f', style: 'short', top: '#4c7a52', bottom: '#4a4038', skin: '#b67a4e', glasses: true, beard: true }, pos: [42, -22, 0.2],
    talk: [
      n('アルジュンです。けんきゅうしゃです。', 'アルジュンです。研究者です。', 'Tôi là Arjun. Tôi là nhà nghiên cứu.'),
      ask('Hỏi: anh là nhà nghiên cứu của Đại học Aoba à?', ['あおばだいがくの けんきゅうしゃですか。', '青葉大学の研究者ですか。', 'Anh là nhà nghiên cứu của Đại học Aoba à?'], ['けんきゅうしゃの あおばだいがくですか。', '研究者の青葉大学ですか。', 'Là Đại học Aoba của nhà nghiên cứu à?', 'Ngược trật tự: nơi trực thuộc đứng trước の.'], ['あおばだいがくは けんきゅうしゃですか。', '青葉大学は研究者ですか。', 'Đại học Aoba là nhà nghiên cứu à?', 'は biến trường đại học thành chủ đề, câu trở nên vô lý.']),
      n('はい、あおばだいがくの けんきゅうしゃです。インドから きました。', 'はい、青葉大学の研究者です。インドから来ました。', 'Vâng, tôi là nhà nghiên cứu của Đại học Aoba. Tôi đến từ Ấn Độ.'),
      ask('Kết thúc lời làm quen', ['どうぞ よろしく おねがいします。', 'どうぞよろしくお願いします。', 'Rất mong được giúp đỡ.'], ['しつれいですが。', '失礼ですが。', 'Xin lỗi, cho hỏi…', 'Cụm này dùng để mở đầu câu hỏi, không dùng để kết.'], ['アルジュンちゃん。', 'アルジュンちゃん。', 'Bé Arjun.', 'ちゃん dùng cho trẻ em.']),
      n('こちらこそ。', 'こちらこそ。', 'Tôi cũng vậy.'),
    ],
  },
  {
    id: 'sophie', name: 'ソフィー', vi: 'Sophie', country: 'ドイツ', job: 'かいしゃいん', age: 27, voice: 'f', point: 'おなまえは？',
    look: { hair: '#dcb765', style: 'bob', top: '#c8553d', bottom: '#2f3344', skin: '#f8dcc6', skirt: true }, pos: [12, -13, 0.4],
    talk: [
      n('はじめまして。', 'はじめまして。', 'Rất vui được gặp.'),
      ask('Hỏi tên chị ấy một cách lịch sự', ['しつれいですが、おなまえは？', '失礼ですが、お名前は？', 'Xin lỗi, tên chị là gì ạ?'], ['しつれいですが、おいくつですか。', '失礼ですが、おいくつですか。', 'Xin lỗi, chị bao nhiêu tuổi?', 'Câu này hỏi tuổi.'], ['わたしは おなまえです。', '私はお名前です。', 'Tôi là quý danh.', 'Đây không phải câu hỏi và cũng không có nghĩa.']),
      n('ソフィーです。ほしぞらでんきの しゃいんです。', 'ソフィーです。星空電気の社員です。', 'Tôi là Sophie, nhân viên công ty Hoshizora Denki.'),
      ask('Hỏi chị ấy có phải người Mỹ không', ['ソフィーさんは アメリカじんですか。', 'ソフィーさんはアメリカ人ですか。', 'Chị Sophie là người Mỹ à?'], ['ソフィーさんは アメリカですか。', 'ソフィーさんはアメリカですか。', 'Chị Sophie là nước Mỹ à?', 'Nói về quốc tịch thì phải thêm じん.'], ['ソフィーじんは アメリカですか。', 'ソフィー人はアメリカですか。', 'Người Sophie là Mỹ à?', 'じん gắn sau tên nước, không gắn sau tên người.']),
      n('いいえ、ドイツじんです。', 'いいえ、ドイツ人です。', 'Không, tôi là người Đức.'),
    ],
  },
  {
    id: 'jiu', name: 'ジウ', vi: 'Jiwoo', country: 'かんこく', job: 'がくせい', age: 22, voice: 'm', point: 'A も B です',
    look: { hair: '#3a2a22', style: 'short', top: '#f0b63c', bottom: '#37476b', skin: '#f3d0b0', backpack: '#c8402f' }, pos: [-22, 10, 3.0],
    talk: [
      n('ジウです。かんこくから きました。がくせいです。', 'ジウです。韓国から来ました。学生です。', 'Mình là Jiwoo, đến từ Hàn Quốc. Mình là sinh viên.'),
      ask('Kể rằng Linh cũng là sinh viên', ['リンさんも がくせいです。', 'リンさんも学生です。', 'Linh cũng là sinh viên.'], ['リンさんの がくせいです。', 'リンさんの学生です。', 'Là sinh viên của Linh.', 'の nghĩa là “của”.'], ['リンさんは もがくせいです。', 'リンさんはもがくせいです。', '(câu sai)', 'も phải đứng ngay sau tên và thay cho は.']),
      n('リンさんは ベトナムじんですか。', 'リンさんはベトナム人ですか。', 'Linh là người Việt Nam à?'),
      ask('Trả lời đúng về Linh', ['はい、ベトナムじんです。', 'はい、ベトナム人です。', 'Vâng, là người Việt Nam.'], ['いいえ、ベトナムじんです。', 'いいえ、ベトナム人です。', 'Không, là người Việt Nam.', 'いいえ mâu thuẫn với vế sau.'], ['はい、かんこくじんです。', 'はい、韓国人です。', 'Vâng, là người Hàn Quốc.', 'Jiwoo mới là người Hàn Quốc.']),
      n('どうぞ よろしく おねがいします。', 'どうぞよろしくお願いします。', 'Rất mong được giúp đỡ.'),
    ],
  },
  {
    id: 'hana', name: 'ハナ', suffix: 'ちゃん', vi: 'Hana', country: 'にほん', job: 'がくせい', age: 8, voice: 'c', point: 'なんさいですか',
    look: { hair: '#2a1a16', style: 'twin', top: '#f4a3b5', bottom: '#5a4a8a', skin: '#f6d3b6', skirt: true, scale: 0.72, backpack: '#d23b32' }, pos: [18, 46, 3.8],
    talk: [
      n('こんにちは。ハナです。', 'こんにちは。ハナです。', 'Em chào anh chị. Em là Hana.'),
      ask('Hỏi tuổi bé Hana', ['ハナちゃんは なんさいですか。', 'ハナちゃんは何歳ですか。', 'Hana mấy tuổi?'], ['ハナちゃんは だれですか。', 'ハナちゃんは誰ですか。', 'Hana là ai?', 'だれ hỏi về người, không hỏi tuổi.'], ['ハナちゃんは なんさいです。', 'ハナちゃんは何歳です。', '(câu sai)', 'Câu hỏi thì phải có か ở cuối.']),
      n('はっさいです。', '八歳です。', 'Em tám tuổi.'),
      ask('Khẳng định lại: Hana 8 tuổi', ['ハナちゃんは はっさいです。', 'ハナちゃんは八歳です。', 'Hana tám tuổi.'], ['ハナちゃんは はちさいです。', 'ハナちゃんは、ハチさいです。', 'Hana tám tuổi (đọc sai).', '8 tuổi có cách đọc riêng là はっさい.'], ['ハナちゃんは はたちです。', 'ハナちゃんは二十歳です。', 'Hana hai mươi tuổi.', 'はたち là 20 tuổi.']),
      n('はい！', 'はい！', 'Dạ đúng!'),
    ],
  },
  {
    id: 'lucas', name: 'ルーカス', vi: 'Lucas', country: 'ブラジル', job: 'きょうし', age: 40, voice: 'm', point: 'だれですか',
    look: { hair: '#4a2f20', style: 'short', top: '#2f8f83', bottom: '#d9c9a3', skin: '#cf9468', beard: true }, pos: [-30, 47, 1.4],
    talk: [
      n('ルーカスです。ブラジルから きました。', 'ルーカスです。ブラジルから来ました。', 'Tôi là Lucas, đến từ Brazil.'),
      ask('Lucas là giáo viên. Bạn hỏi nghề của anh ấy', ['ルーカスさんは きょうしですか。', 'ルーカスさんは教師ですか。', 'Anh Lucas là giáo viên à?'], ['ルーカスさんは びょういんですか。', 'ルーカスさんは病院ですか。', 'Anh Lucas là bệnh viện à?', 'びょういん là nơi chốn, không phải nghề.'], ['ルーカスさんの きょうしですか。', 'ルーカスさんの教師ですか。', 'Là giáo viên của anh Lucas à?', 'の làm đổi nghĩa thành “giáo viên của Lucas”.']),
      n('はい、きょうしです。あのひとは だれですか。', 'はい、教師です。あの人は誰ですか。', 'Vâng, tôi là giáo viên. Người kia là ai vậy?'),
      ask('Người kia là bé Hana. Hãy trả lời', ['ハナちゃんです。', 'ハナちゃんです。', 'Là bé Hana.'], ['はい、ハナちゃんです。', 'はい、ハナちゃんです。', 'Vâng, là bé Hana.', 'Câu hỏi có だれ thì không trả lời bằng はい hay いいえ.'], ['はっさいです。', '八歳です。', 'Tám tuổi.', 'Anh ấy hỏi là ai, không hỏi tuổi.']),
      n('ハナちゃんは がくせいですか。', 'ハナちゃんは学生ですか。', 'Hana là học sinh à?'),
      ask('Hana là học sinh. Hãy xác nhận', ['はい、がくせいです。', 'はい、学生です。', 'Vâng, là học sinh.'], ['はい、がくせいですか。', 'はい、学生ですか。', 'Vâng, là học sinh à?', 'Bỏ か đi, vì bạn đang trả lời chứ không hỏi.'], ['いいえ、がくせいです。', 'いいえ、学生です。', 'Không, là học sinh.', 'いいえ mâu thuẫn với vế sau.']),
      n('どうぞ よろしく おねがいします。', 'どうぞよろしくお願いします。', 'Rất mong được giúp đỡ.'),
    ],
  },
];

export const teacher = {
  id: 'hayashi', name: 'はやし', suffix: 'せんせい', vi: 'cô Hayashi', voice: 'f',
  look: { hair: '#2d2430', style: 'bob', top: '#7a3b52', bottom: '#33303c', skin: '#f3d2b4', glasses: true, skirt: true },
  greet: { jp: 'こんにちは。はやしです。', k: 'こんにちは。林です。', vi: 'Xin chào. Cô là Hayashi.' },
};
