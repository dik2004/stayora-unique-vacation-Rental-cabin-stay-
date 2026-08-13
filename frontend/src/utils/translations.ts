export type SupportedLanguage = "en" | "fr" | "ja" | "fi";

export interface ListingTranslation {
  title: string;
  location: string;
  property_type: string;
}

export const LISTING_TRANSLATIONS: Record<SupportedLanguage, Record<number, ListingTranslation>> = {
  en: {
    1: { title: "Cozy Redwood A-Frame Cabin", location: "Guerneville, California", property_type: "Cabin" },
    2: { title: "Luxury Cliffside Beachfront Villa", location: "Malibu, California", property_type: "Beachfront" },
    3: { title: "Secluded Rainforest Treehouse", location: "Portland, Oregon", property_type: "Treehouse" },
    4: { title: "Modern Industrial Loft in Soho", location: "New York City, New York", property_type: "Modern Loft" },
    5: { title: "Grand French Chateau & Gardens", location: "Avignon, Provence-Alpes-Côte d'Azur", property_type: "Mansion" },
    6: { title: "Traditional Stone Cottage", location: "Chipping Campden, Cotswolds", property_type: "Countryside" },
    7: { title: "Scandinavian Floating Lakehouse", location: "Saimaa, Savo", property_type: "Lakefront" },
    8: { title: "Overwater Tropical Bungalow", location: "Bora Bora, French Polynesia", property_type: "Tropical" },
    9: { title: "Desert Mirror House", location: "Joshua Tree, California", property_type: "Desert" },
    10: { title: "Minimalist micro-apartment near Shibuya", location: "Shibuya, Tokyo", property_type: "Trending" }
  },
  fr: {
    1: { title: "Cabane A-Frame confortable en séquoia", location: "Guerneville, Californie", property_type: "Chalet" },
    2: { title: "Villa de luxe au bord de la falaise", location: "Malibu, Californie", property_type: "Villa" },
    3: { title: "Cabane isolée dans la forêt tropicale", location: "Portland, Oregon", property_type: "Cabane" },
    4: { title: "Loft industriel moderne à Soho", location: "New York, New York", property_type: "Loft" },
    5: { title: "Grand Château Français et Jardins", location: "Avignon, Provence-Alpes-Côte d'Azur", property_type: "Château" },
    6: { title: "Cottage traditionnel en pierre", location: "Chipping Campden, Cotswolds", property_type: "Campagne" },
    7: { title: "Maison flottante scandinave", location: "Saimaa, Savo", property_type: "Lac" },
    8: { title: "Bungalow tropical sur pilotis", location: "Bora Bora, Polynésie française", property_type: "Tropical" },
    9: { title: "Maison miroir dans le désert", location: "Joshua Tree, Californie", property_type: "Désert" },
    10: { title: "Micro-appartement minimaliste près de Shibuya", location: "Shibuya, Tokyo", property_type: "Tendance" }
  },
  ja: {
    1: { title: "コージー レッドウッド Aフレーム キャビン", location: "カリフォルニア州 ガーンビル", property_type: "キャビン" },
    2: { title: "崖の上の豪華なビーチフロントヴィラ", location: "カリフォルニア州 マリブ", property_type: "ヴィラ" },
    3: { title: "隠れた雨林 of ツリーハウス", location: "オレゴン州 ポートランド", property_type: "ツリーハウス" },
    4: { title: "ソーホーのモダンなインダストリアルロフト", location: "ニューヨーク州 ニューヨーク", property_type: "ロフト" },
    5: { title: "グランド フレンチ シャトー ＆ ガーデン", location: "アヴィニョン、フランス", property_type: "シャトー" },
    6: { title: "伝統的なコッツウォルズの石造りのコテージ", location: "チッピング・カムデン、コッツウォルズ", property_type: "田舎" },
    7: { title: "スカンジナビア風のフローティング レイクハウス", location: "サイマー、サヴォ", property_type: "レイクハウス" },
    8: { title: "水上トロピカルバンガロー", location: "ボラボラ島、フランス領ポリネシア", property_type: "トロピカル" },
    9: { title: "砂漠のミラーハウス", location: "カリフォルニア州 ジョシュア・ツリー", property_type: "砂漠" },
    10: { title: "渋谷近くのミニマリスト マイクロアパートメント", location: "東京都 渋谷区", property_type: "トレンド" }
  },
  fi: {
    1: { title: "Viihtyisä punapuu A-kehys mökki", location: "Guerneville, Kalifornia", property_type: "Mökki" },
    2: { title: "Ylellinen kallionjyrkänteen rantahuvila", location: "Malibu, Kalifornia", property_type: "Huvila" },
    3: { title: "Syrjäinen sademetsän puumaja", location: "Portland, Oregon", property_type: "Puumaja" },
    4: { title: "Moderni teollinen parvi Sohon kaupunginosassa", location: "New York City, New York", property_type: "Parvi" },
    5: { title: "Suuri ranskalainen kartano ja puutarha", location: "Avignon, Provence-Alpes-Côte d'Azur", property_type: "Kartano" },
    6: { title: "Perinteinen kivimökki", location: "Chipping Campden, Cotswolds", property_type: "Maaseutu" },
    7: { title: "Skandinaavinen kelluva järvitalo", location: "Saimaa, Savo", property_type: "Järvitalo" },
    8: { title: "Vedenpäällinen trooppinen bungalow", location: "Bora Bora, Ranskan Polynesia", property_type: "Trooppinen" },
    9: { title: "Aavikon peilitalo", location: "Joshua Tree, Kalifornia", property_type: "Aavikko" },
    10: { title: "Minimalistinen mikroyksiö lähellä Shibuyaa", location: "Shibuya, Tokio", property_type: "Suosittu" }
  }
};

export const UI_TRANSLATIONS: Record<SupportedLanguage, Record<string, string>> = {
  en: {
    night: "night",
    new: "New",
    suggest_lang: "Local Language",
    map_language: "Map Language",
    english: "English",
    french: "French",
    japanese: "Japanese",
    finnish: "Finnish",
    suggest_text: "Translate map to local language: "
  },
  fr: {
    night: "nuit",
    new: "Nouveau",
    suggest_lang: "Langue locale",
    map_language: "Langue",
    english: "Anglais",
    french: "Français",
    japanese: "Japonais",
    finnish: "Finnois",
    suggest_text: "Traduire la carte en langue locale : "
  },
  ja: {
    night: "泊",
    new: "新規",
    suggest_lang: "現地の言語",
    map_language: "地図の言語",
    english: "英語",
    french: "フランス語",
    japanese: "日本語",
    finnish: "フィンランド語",
    suggest_text: "地図を現地の言語に翻訳： "
  },
  fi: {
    night: "yö",
    new: "Uusi",
    suggest_lang: "Paikallinen kieli",
    map_language: "Kartan kieli",
    english: "Englanti",
    french: "Ranska",
    japanese: "Japani",
    finnish: "Suomi",
    suggest_text: "Käännä kartta paikalliselle kielelle: "
  }
};
