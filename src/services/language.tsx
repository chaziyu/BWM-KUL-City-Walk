import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
export type Language = 'en' | 'ms' | 'zh-CN';
const KEY = 'bwm_walk_language_v1';
export const LANGUAGES: { value: Language; label: string }[] = [{ value: 'en', label: 'English' }, { value: 'ms', label: 'Bahasa Melayu' }, { value: 'zh-CN', label: '简体中文' }];
const translations: Record<string, [string, string]> = {
  'Saved map · heritage area': ['Peta tersimpan · kawasan warisan', '已保存地图 · 文化遗产区'],
  'Loading online map…': ['Memuatkan peta dalam talian…', '正在加载在线地图…'],
  'Explore without internet': ['Terokai tanpa internet', '无需网络也能探索'],
  'Save the heritage map before your walk.': ['Simpan peta warisan sebelum berjalan.', '出发前保存文化遗产地图。'],
  'Save offline map': ['Simpan peta luar talian', '保存离线地图'],
  'Up to 40 MB': ['Sehingga 40 MB', '最多 40 MB'],
  'Dismiss offline map suggestion': ['Tutup cadangan peta luar talian', '关闭离线地图提示'],
  'Downloading offline map': ['Memuat turun peta luar talian', '正在下载离线地图'],
  'Ready for your walk without internet.': ['Sedia untuk berjalan tanpa internet.', '已准备好离线探索。'],
  'Offline & storage': ['Luar talian & storan', '离线与存储'],
  'App data is saved automatically. Download the central KL map before your walk.': ['Data aplikasi disimpan secara automatik. Muat turun peta pusat KL sebelum berjalan.', '应用数据自动保存。出发前可下载吉隆坡市中心地图。'],
  'Progress stays on this device. GPS is optional. Directions need internet access.': ['Kemajuan disimpan pada peranti ini. GPS adalah pilihan. Arah memerlukan internet.', '进度保存在此设备。定位为可选功能，导航需要互联网。'],
  'Site storage': ['Storan laman', '网站存储'], 'Offline map': ['Peta luar talian', '离线地图'],
  'Offline map · heritage area': ['Peta luar talian · kawasan warisan', '离线地图 · 文化遗产区'], 'Try online map': ['Cuba peta dalam talian', '尝试在线地图'],
  'Not downloaded · up to 40 MB': ['Belum dimuat turun · sehingga 40 MB', '未下载 · 最多 40 MB'],
  'Download': ['Muat turun', '下载'], 'Remove': ['Buang', '移除'], 'Cancel': ['Batal', '取消'], 'Clear': ['Padam', '清除'], 'tiles': ['jubin', '瓦片'],
  'Saved photos': ['Foto tersimpan', '已保存照片'], 'Saved AI answers': ['Jawapan AI tersimpan', '已保存 AI 回答'], 'Saved answer': ['Jawapan tersimpan', '已保存回答'],
  'Open the installed or online production app to enable map downloads.': ['Buka aplikasi terpasang atau dalam talian untuk memuat turun peta.', '打开已安装或正式在线应用以启用地图下载。'],
  'Offline map shows roads, water, buildings and heritage markers; street labels and directions require internet.': ['Peta luar talian menunjukkan jalan, air, bangunan dan penanda warisan; nama jalan dan arah memerlukan internet.', '离线地图显示道路、水域、建筑及文化遗产标记；街道名称与导航需要互联网。'],
  'Clearing these caches does not delete your visits or preferences.': ['Memadam cache ini tidak memadam lawatan atau pilihan anda.', '清除这些缓存不会删除到访记录或偏好。'],
  'Offline map saved.': ['Peta luar talian disimpan.', '离线地图已保存。'], 'Download cancelled.': ['Muat turun dibatalkan.', '已取消下载。'],
  'Download failed. Check connection and storage.': ['Muat turun gagal. Semak sambungan dan storan.', '下载失败，请检查网络和存储。'],
  'Saved data cleared.': ['Data tersimpan dipadam.', '已清除保存的数据。'], 'Storage unavailable.': ['Storan tidak tersedia.', '存储不可用。'],
  'Overview': ['Gambaran umum', '概览'], 'Discover': ['Terokai', '探索'], 'Site details': ['Butiran tapak', '地点详情'],
  'Back to catalogue': ['Kembali ke katalog', '返回列表'], 'Expand details': ['Luaskan butiran', '展开详情'], 'Compact details': ['Ringkaskan paparan', '缩小详情'],
  'Suggested visit': ['Tempoh lawatan', '建议游览时间'], 'min': ['min', '分钟'], 'min stop': ['min berhenti', '分钟停留'],
  'What is the history of this place?': ['Apakah sejarah tempat ini?', '这里有什么历史？'],
  'What makes its architecture unique?': ['Apakah keunikan seni binanya?', '这里的建筑有何特色？'],
  'Why is this place significant?': ['Mengapakah tempat ini penting?', '这里为何重要？'],
  'KL Heritage Walk': ['Jejak Warisan KL', '吉隆坡文化遗产步道'],
  'Every street has a story': ['Setiap jalan ada kisah', '每条街道都有故事'],
  'Must visit': ['Wajib dikunjungi', '必游'], 'Recommended': ['Disyorkan', '推荐'],
  'Explore': ['Terokai', '探索'], 'Walks': ['Laluan', '步道'], 'My Walk': ['Jejak Saya', '我的步道'],
  'visited': ['dikunjungi', '已到访'], 'Visited': ['Dikunjungi', '已到访'], 'Not visited': ['Belum dikunjungi', '未到访'],
  'Help and preferences': ['Bantuan dan tetapan', '帮助与偏好'], 'Help & settings': ['Bantuan & tetapan', '帮助与设置'],
  'Text size': ['Saiz teks', '文字大小'], 'Language': ['Bahasa', '语言'], 'Close help': ['Tutup bantuan', '关闭帮助'],
  'Explore heritage sites, follow a walk and mark your visits.': ['Terokai tapak warisan, ikuti laluan dan tandakan lawatan anda.', '探索文化遗产，沿步道游览并标记到访地点。'],
  'Progress stays on this device. GPS is optional. Maps and directions need internet access.': ['Kemajuan disimpan pada peranti ini. GPS adalah pilihan. Peta dan arah memerlukan internet.', '进度仅保存在此设备。定位为可选功能。地图和导航需要互联网。'],
  'Progress stays on this device.': ['Kemajuan disimpan pada peranti ini.', '进度仅保存在此设备。'],
  'Install app': ['Pasang aplikasi', '安装应用'], 'Explore the old city': ['Terokai bandar lama', '探索老城区'],
  'Find a heritage site': ['Cari tapak warisan', '查找文化遗产'], 'Name or landmark': ['Nama atau mercu tanda', '名称或地标'],
  'matching sites': ['tapak sepadan', '个匹配地点'], 'must-visit sites': ['tapak wajib dikunjungi', '个必游地点'],
  'recommended sites': ['tapak disyorkan', '个推荐地点'], 'heritage sites': ['tapak warisan', '个文化遗产地点'],
  'Loading heritage sites…': ['Memuatkan tapak warisan…', '正在加载文化遗产地点…'],
  'Retry loading sites': ['Cuba muat semula', '重新加载'], 'No matching heritage sites.': ['Tiada tapak sepadan.', '没有匹配的文化遗产地点。'],
  'Close heritage sites': ['Tutup tapak warisan', '关闭文化遗产列表'], 'Close site details': ['Tutup butiran tapak', '关闭地点详情'],
  'Directions': ['Arah', '导航'], 'Mark visited': ['Tanda dikunjungi', '标记到访'], 'Date:': ['Tarikh:', '日期：'],
  'Look closely': ['Perhatikan', '仔细观察'], 'Before you visit': ['Sebelum berkunjung', '到访前'],
  'Access': ['Akses', '开放情况'], 'Admission': ['Kemasukan', '入场'], 'Tip:': ['Petua:', '提示：'],
  'Accessibility:': ['Kebolehcapaian:', '无障碍设施：'], 'Read the full history': ['Baca sejarah penuh', '阅读完整历史'],
  'Architects:': ['Arkitek:', '建筑师：'], 'Source:': ['Sumber:', '来源：'],
  'Visitor information may change. Check locally before entering.': ['Maklumat lawatan mungkin berubah. Semak sebelum masuk.', '参观信息可能变化，请在入内前确认。'],
  'Discover & Learn': ['Terokai & Belajar', '探索与学习'], 'Optional · 1 question': ['Pilihan · 1 soalan', '可选 · 1 道题'],
  'Correct!': ['Betul!', '正确！'], 'Not quite.': ['Belum tepat.', '还不对。'], 'Take another look and try again.': ['Lihat sekali lagi dan cuba semula.', '再看看，然后重试。'], 'Try again': ['Cuba lagi', '重试'],
  'Choose your walk': ['Pilih laluan anda', '选择步道'], 'Close story walks': ['Tutup laluan cerita', '关闭故事步道'],
  'Follow a story through the streets of Kuala Lumpur, at your own pace.': ['Ikuti kisah di jalanan Kuala Lumpur mengikut rentak anda.', '按自己的节奏，沿吉隆坡街道探索故事。'],
  'Story': ['Kisah', '故事'], 'Time available': ['Masa tersedia', '可用时间'], 'Retry story walks': ['Cuba muat semula laluan', '重新加载步道'],
  'Show walk on map': ['Papar laluan pada peta', '在地图上显示步道'], 'Preparing your walk…': ['Menyediakan laluan…', '正在准备步道…'], 'Your stops': ['Hentian anda', '游览地点'],
  'Close my walk': ['Tutup jejak saya', '关闭我的步道'], 'Must-visit sites explored': ['Tapak wajib telah diterokai', '已探索必游地点'],
  'Must-visit progress': ['Kemajuan lawatan wajib', '必游进度'], 'Reset visited sites': ['Tetapkan semula lawatan', '重置到访记录'],
  'Clear visited sites on this device?': ['Padam rekod lawatan pada peranti ini?', '清除此设备上的到访记录？'],
  'AI heritage guide': ['Panduan warisan AI', 'AI 文化遗产导览'],
  'Ask a question about this site': ['Pilih soalan tentang tapak ini', '选择关于此地点的问题'],
  'History': ['Sejarah', '历史'], 'Architecture': ['Seni bina', '建筑'], 'Heritage significance': ['Kepentingan warisan', '文化遗产意义'],
  'Ask guide': ['Tanya panduan', '询问导览'], 'Preparing guide…': ['Menyediakan panduan…', '正在准备导览…'],
  'Guide unavailable. You can still read the site history.': ['Panduan tidak tersedia. Anda masih boleh membaca sejarah tapak.', '导览暂不可用，您仍可阅读地点历史。'],
  'Guide limit reached. Try later.': ['Had panduan dicapai. Cuba kemudian.', '已达到导览使用上限，请稍后再试。'],
  'Checking verification…': ['Menyemak pengesahan…', '正在验证…'],
  'Generating answer…': ['Menjana jawapan…', '正在生成回答…'],
  'AI-generated from the site catalogue; details may be incomplete.': ['Dijana AI daripada katalog tapak; butiran mungkin tidak lengkap.', 'AI 根据地点资料生成，信息可能不完整。'],
  'The original heritage records and quizzes remain in English.': ['Rekod warisan asal dan kuiz kekal dalam bahasa Inggeris.', '原始文化遗产资料和问答仍为英文。'],
  'Choose another question': ['Pilih soalan lain', '选择其他问题'],
  'Verification unavailable. Try again.': ['Pengesahan tidak tersedia. Cuba lagi.', '验证暂不可用，请重试。'],
};
export function translate(language: Language, key: string): string {
  return language === 'en' ? key : translations[key]?.[language === 'ms' ? 0 : 1] || key;
}
function readLanguage(): Language {
  try { const value = localStorage.getItem(KEY); return value === 'ms' || value === 'zh-CN' ? value : 'en'; } catch { return 'en'; }
}
const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: (key: string) => string }>({ language: 'en', setLanguage: () => {}, t: key => key });
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(readLanguage);
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem(KEY, language); } catch {}
  }, [language]);
  return <LanguageContext.Provider value={{ language, setLanguage, t: key => translate(language, key) }}>{children}</LanguageContext.Provider>;
}
export const useLanguage = () => useContext(LanguageContext);
