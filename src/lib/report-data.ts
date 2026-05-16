export interface ReportData {
    user_name: string;
    archetype: string;
    current_score: number;
    potential_score: number;
    cover_summary: {
        headline: string;
        subheadline: string;
        best_feature: string;
        short_quote: string;
        focus_areas: string[];
    };
    style_map: {
        main_vibe: string;
        visual_balance: string;
        contrast_direction: string;
        best_feature_detail: string;
        styling_focus: string[];
        avoid: string[];
    };
    color_direction: {
        season_guess: string;
        subtype: string;
        undertone_guess: string;
        value: string;
        chroma: string;
        best_colors: string[];
        safe_neutrals: string[];
        avoid_colors: string[];
        summary: string;
    };
    makeup_direction: {
        principles: string[];
        daily_looks: {
            name: string;
            goal: string;
            works: string[];
            focus: string[];
            final_impression: string;
        }[];
        avoid: string[];
    };
    hijab_styling: {
        relevant: boolean;
        principles: string[];
        near_face_colors: string[];
        safe_colors: string[];
        avoid_colors: string[];
        good_examples: string[];
        avoid_examples: string[];
        summary: string;
    };
    casual_wardrobe: {
        principles: string[];
        looks: {
            name: string;
            occasion: string;
            key_items: string[];
            colors: string[];
            silhouette: string;
            impression: string;
        }[];
    };
    formal_wardrobe: {
        principles: string[];
        looks: {
            name: string;
            impression: string;
            palette: string[];
            items: { label: string; value: string }[];
        }[];
        tips: string[];
        occasions: string[];
    };
    shopping_list: {
        summary: string;
        clothing: {
            item: string;
            material: string;
            cut: string;
            colors: string[];
            why_good: string;
            avoid: string;
        }[];
        shoes_bags: {
            item: string;
            material: string;
            shape: string;
            colors: string[];
            why_good: string;
            avoid: string;
        }[];
        accessories: {
            item: string;
            material: string;
            shape: string;
            colors: string[];
            why_good: string;
        }[];
        hijab_items: {
            item: string;
            material: string;
            colors: string[];
            why_good: string;
            avoid: string;
        }[];
        priorities: string[];
        tips: string[];
    };
    product_recommendations: {
        category: string;
        product_name: string;
        reason_fit: string;
        price_text: string;
        purchase_url: string;
    }[];
    finishing_pieces: {
        categories: {
            name: string; // e.g. "Sepatu", "Tas", "Ikat Pinggang", "Jam Tangan", "Cincin", "Anting", "Kacamata", "Pin/Bros Hijab"
            subtitle: string; // e.g. "Bentuk & Warna", "Model & Ukuran"
            recommendations: string[]; // 3 bullet points
            avoid: string; // single "Hindari:" sentence
        }[];
        starter_pack: {
            item: string;
            detail: string;
        }[];
        tips: string[];
        best_colors: string[];
        finishing_notes: string[];
    };
}

export const mockReport: ReportData = {
    user_name: "Dina",
    archetype: "Soft Romantic",
    current_score: 72,
    potential_score: 94,
    cover_summary: {
        headline: "Kamu punya pesona lembut yang sangat kuat",
        subheadline:
            "Dengan arahan yang tepat, kamu bisa mencapai potensi gaya tertinggimu.",
        best_feature: "Bentuk wajah yang simetris dan senyum hangat",
        short_quote:
            "Kamu tidak perlu mengubah banyak hal. Yang kamu butuhkan adalah arahan yang tepat untuk memaksimalkan apa yang sudah kamu miliki.",
        focus_areas: [
            "Pemilihan warna yang lebih dekat ke undertone",
            "Framing wajah yang lebih lembut",
            "Silhouette yang lebih terstruktur",
        ],
    },
    style_map: {
        main_vibe: "Soft Romantic — anggun, lembut, feminin",
        visual_balance: "Proporsi wajah simetris dengan fitur lembut",
        contrast_direction:
            "Medium contrast — cocok dengan warna-warna yang tidak terlalu tajam",
        best_feature_detail:
            "Mata dan senyum kamu adalah aset terbaik. Keduanya memberi kesan hangat dan approachable.",
        styling_focus: [
            "Warna-warna hangat yang mendekati kulit",
            "Tekstur lembut seperti knit, sutra, dan katun premium",
            "Layering ringan untuk menambah dimensi",
        ],
        avoid: [
            "Warna neon yang terlalu mencolok",
            "Silhouette boxy yang menyembunyikan bentuk tubuh",
            "Aksesoris terlalu besar dan berat",
        ],
    },
    color_direction: {
        season_guess: "Warm Autumn",
        subtype: "Soft Autumn",
        undertone_guess: "Warm undertone dengan nuansa kekuningan",
        value: "Medium — tidak terlalu terang, tidak terlalu gelap",
        chroma: "Muted — lebih cocok dengan warna dusty daripada warna cerah",
        best_colors: [
            "Terracotta",
            "Dusty Rose",
            "Olive",
            "Warm Camel",
            "Sage Green",
            "Burnt Orange",
        ],
        safe_neutrals: [
            "Cream",
            "Warm Beige",
            "Soft Taupe",
            "Mocha",
            "Charcoal (untuk bawahan)",
        ],
        avoid_colors: [
            "Neon Pink",
            "Electric Blue",
            "Silver",
            "Cool Gray",
            "Bright Purple",
        ],
        summary:
            "Kamu adalah tipe Soft Autumn yang sangat cocok dengan warna-warna hangat dan muted. Hindari warna-warna dingin dan terlalu terang yang bisa membuat wajah terlihat pucat.",
    },
    makeup_direction: {
        principles: [
            "Less is more — biarkan fitur alami kamu bersinar",
            "Fokus pada warm undertone di semua produk makeup",
            "Blending adalah kunci utama",
        ],
        daily_looks: [
            {
                name: "Natural Glow",
                goal: "Tampil fresh dan natural sehari-hari",
                works: [
                    "BB cream dengan warm undertone",
                    "Cream blush dusty rose",
                    "Lip tint warna MLBB",
                ],
                focus: ["Kulit bercahaya", "Pipi merona natural", "Bibir segar"],
                final_impression:
                    "Seperti tidak pakai makeup tapi wajah terlihat segar dan sehat.",
            },
            {
                name: "Soft Glam",
                goal: "Tampilan acara spesial yang tetap lembut",
                works: [
                    "Foundation medium coverage",
                    "Eyeshadow warm earth tones",
                    "Lipstick terracotta",
                ],
                focus: [
                    "Mata yang lebih mendalam",
                    "Kulit flawless",
                    "Bibir yang defined",
                ],
                final_impression:
                    "Elegan dan berkelas, tanpa terlihat berlebihan.",
            },
            {
                name: "Effortless Chic",
                goal: "Tampilan kantor atau meeting yang profesional tapi tidak kaku",
                works: [
                    "Tinted moisturizer",
                    "Brow gel cokelat",
                    "Lip balm berwarna",
                ],
                focus: [
                    "Alis yang rapi tapi natural",
                    "Kulit rata",
                    "Bibir sehat",
                ],
                final_impression:
                    "Profesional dan terawat tanpa terlihat mencoba terlalu keras.",
            },
        ],
        avoid: [
            "Foundation terlalu putih atau pink",
            "Eyeshadow silver atau cool-toned",
            "Contouring terlalu tajam",
            "Lipstick neon atau terlalu gelap",
        ],
    },
    hijab_styling: {
        relevant: true,
        principles: [
            "Pilih warna hijab yang dekat dengan warna wajah untuk framing yang lembut",
            "Hindari warna yang terlalu kontras dengan kulit",
            "Pilih bahan yang jatuh dan tidak kaku",
        ],
        near_face_colors: ["Dusty Rose", "Cream", "Sage", "Warm Taupe", "Peach"],
        safe_colors: [
            "Cream",
            "Light Olive",
            "Soft Brown",
            "Muted Mauve",
            "Warm Gray",
        ],
        avoid_colors: [
            "Hitam pekat (terlalu kontras)",
            "Neon",
            "Silver",
            "Biru dingin",
        ],
        good_examples: [
            "Hijab pashmina warna dusty rose dengan outfit cream",
            "Hijab segiempat sage green dengan atasan putih",
            "Hijab voal warna peach dengan outer cokelat",
        ],
        avoid_examples: [
            "Hijab hitam dengan outfit serba hitam (terlalu berat)",
            "Hijab neon dengan outfit kontras",
            "Hijab silver atau metalik",
        ],
        summary:
            "Dengan warna-warna hangat dan bahan yang lembut, hijab kamu bisa menjadi framing yang sempurna untuk wajah.",
    },
    casual_wardrobe: {
        principles: [
            "Investasi pada basic berkualitas dengan warna warm",
            "Mix tekstur untuk menambah minat visual",
            "Pilih silhouette yang mengikuti bentuk tubuh",
        ],
        looks: [
            {
                name: "Weekend Brunch",
                occasion: "Hangout santai dengan teman",
                key_items: ["Knit top", "High-waist jeans", "Sneakers putih"],
                colors: ["Cream", "Light wash denim", "White"],
                silhouette: "Relaxed fit dengan pinggang yang terdefinisi",
                impression: "Santai tapi tetap terlihat effortless stylish",
            },
            {
                name: "Office Casual",
                occasion: "Hari kerja yang tidak terlalu formal",
                key_items: [
                    "Blazer ringan",
                    "Blouse sutra",
                    "Tailored pants",
                ],
                colors: ["Camel", "Ivory", "Taupe"],
                silhouette: "Structured tapi tidak kaku",
                impression: "Profesional dan berkelas",
            },
            {
                name: "Date Night",
                occasion: "Makan malam atau acara spesial",
                key_items: [
                    "Wrap dress",
                    "Heels nude",
                    "Clutch kecil",
                ],
                colors: ["Dusty Rose", "Warm Gold accent"],
                silhouette: "Fitted dengan draping lembut",
                impression: "Romantis dan elegan",
            },
            {
                name: "Coffee Run",
                occasion: "Quick errand atau belanja",
                key_items: ["Oversized tee", "Linen pants", "Slides"],
                colors: ["Oat", "Soft Olive", "Cream"],
                silhouette: "Oversized atas, tapered bawah",
                impression: "Chill tapi tetap terlihat put-together",
            },
            {
                name: "Family Gathering",
                occasion: "Acara keluarga atau makan bersama",
                key_items: ["Maxi skirt", "Fitted top", "Statement earrings"],
                colors: ["Terracotta", "Cream", "Gold"],
                silhouette: "Flowing dan feminin",
                impression: "Manis dan sopan",
            },
            {
                name: "Creative Meeting",
                occasion: "Brainstorming atau acara kreatif",
                key_items: [
                    "Wide-leg trousers",
                    "Tucked blouse",
                    "Loafers",
                ],
                colors: ["Olive", "Warm White", "Cognac"],
                silhouette: "Relaxed tailored",
                impression: "Kreatif dan confident",
            },
        ],
    },
    formal_wardrobe: {
        principles: [
            "Siluet rapi, potongan clean, terstruktur, dan nyaman dipakai seharian",
            "Menggunakan warna Soft Summer & netral aman yang membuat wajah tampak segar",
            "Aksesori minimal untuk kesan rapi, percaya diri, dan tidak berlebihan",
            "Mudah dipadukan untuk kerja, presentasi, hingga acara formal dan semi formal",
        ],
        looks: [
            {
                name: "Soft Lavender Professional",
                impression: "Lembut, bersih, dan memberi efek cerah pada wajah.",
                palette: ["Soft Lavender", "Ivory", "Beige"],
                items: [
                    { label: "Atasan", value: "Blus ivory" },
                    { label: "Outer", value: "Blazer soft lavender" },
                    { label: "Bawahan", value: "Flowy trousers beige" },
                    { label: "Sepatu", value: "Heels almond toe beige" },
                    { label: "Tas", value: "Tote bag krem" },
                    { label: "Aksesori", value: "Jam tangan slim silver" },
                ],
            },
            {
                name: "Sage Green Minimal",
                impression: "Natural, menenangkan, dan terlihat profesional.",
                palette: ["Sage Green", "Ivory", "Beige"],
                items: [
                    { label: "Atasan", value: "Blus putih tulang" },
                    { label: "Outer", value: "Blazer ivory" },
                    { label: "Bawahan", value: "Straight pants sage" },
                    { label: "Sepatu", value: "Loafer beige" },
                    { label: "Tas", value: "Shoulder bag taupe" },
                    { label: "Aksesori", value: "Jam tangan slim gold" },
                ],
            },
            {
                name: "Slate Blue Sophistication",
                impression: "Kesan tenang, cerdas, dan mudah dipadupadankan.",
                palette: ["Slate Blue", "Light Gray", "Cream"],
                items: [
                    { label: "Atasan", value: "Kemeja biru muda" },
                    { label: "Outer", value: "Blazer slate blue" },
                    { label: "Bawahan", value: "Trousers light gray" },
                    { label: "Sepatu", value: "Heels nude" },
                    { label: "Tas", value: "Structured bag light gray" },
                    { label: "Aksesori", value: "Anting kecil mutiara" },
                ],
            },
            {
                name: "Mauve Elegance",
                impression: "Hangat dan feminin dengan kesan berkelas.",
                palette: ["Mauve", "Beige", "Cream"],
                items: [
                    { label: "Atasan", value: "Blus mauve taupe" },
                    { label: "Outer", value: "Blazer beige muda" },
                    { label: "Bawahan", value: "Rok midi mauve taupe" },
                    { label: "Sepatu", value: "Heels beige" },
                    { label: "Tas", value: "Handbag krem" },
                    { label: "Aksesori", value: "Bros minimalis" },
                ],
            },
            {
                name: "Navy & Gray Classic",
                impression: "Kombinasi aman yang selalu terlihat tegas dan rapi.",
                palette: ["Navy Soft", "Light Gray", "White"],
                items: [
                    { label: "Atasan", value: "Blus navy" },
                    { label: "Outer", value: "Vest panjang navy" },
                    { label: "Bawahan", value: "Trousers light gray" },
                    { label: "Sepatu", value: "Heels blue gray" },
                    { label: "Tas", value: "Shoulder bag navy" },
                    { label: "Aksesori", value: "Jam tangan slim silver" },
                ],
            },
            {
                name: "Rose Taupe Polished",
                impression: "Lembut, elegan, dan memberi sentuhan hangat pada wajah.",
                palette: ["Rose Taupe", "Cream", "Beige"],
                items: [
                    { label: "Atasan", value: "Blus rose taupe" },
                    { label: "Outer", value: "Jacket krem" },
                    { label: "Bawahan", value: "Trousers beige" },
                    { label: "Sepatu", value: "Heels nude" },
                    { label: "Tas", value: "Structured bag krem" },
                    { label: "Aksesori", value: "Anting kecil gold" },
                ],
            },
        ],
        tips: [
            "Pilih inner warna terang (ivory, putih, light blue) di dekat wajah untuk membuat wajah tampak lebih segar.",
            "Gunakan outer sebagai layer warna utama agar tampilan lebih rapi dan berkarakter.",
            "Pastikan proporsi: jika bawahan lebar, atasan lebih fit atau dimasukkan.",
            "Aksesori kecil tapi konsisten: jam tangan slim, anting kecil, atau bros simpel.",
            "Tas berstruktur dengan warna netral akan menaikkan kesan profesional instan.",
        ],
        occasions: [
            "Kerja kantoran & meeting penting",
            "Presentasi, workshop, atau training",
            "Acara formal & semi formal",
            "Kunjungan klien / wawancara kerja",
        ],
    },
    shopping_list: {
        summary: "Fokus pada warna Soft Summer yang lembut dan sejuk untuk mengangkat kecerahan alami tanpa terlihat berlebihan. Pilih item versatile yang mudah dipadupadankan untuk aktivitas harian.",
        clothing: [
            { item: "Blus / Kemeja Longgar", material: "cotton, rayon, silk blend", cut: "longgar, jatuh", colors: ["Dusty Blue", "Mauve", "Sage Green", "Soft Lavender", "Cream"], why_good: "Memberi kesan lembut, rapi, dan mudah di-mix & match.", avoid: "Warna neon, kuning terang, oranye, merah menyala. Bahan terlalu kaku." },
            { item: "Inner / Atasan Polos", material: "knit halus, rib, jersey premium", cut: "basic fit", colors: ["White", "Cream", "Soft Gray", "Dusty Pink"], why_good: "Sebagai base layer yang nyaman dan menyatu dengan warna Soft Summer.", avoid: "Warna terlalu kontras atau sangat gelap (hitam pekat, cokelat tua)." },
            { item: "Cardigan / Outer Tipis", material: "knit halus, rajut lembut", cut: "relaxed", colors: ["Sage Green", "Mauve", "Soft Taupe", "Blue Lilac"], why_good: "Menambah dimensi warna lembut dan membuat look terlihat effortless.", avoid: "Outer dengan warna terlalu hangat atau terlalu kontras." },
            { item: "Celana High Waist", material: "cotton twill, linen blend, poly blend", cut: "straight / wide leg", colors: ["Soft Gray", "Cream", "Dusty Blue", "Soft Taupe"], why_good: "Potongan rapi memanjangkan kaki dan mudah dipakai sehari-hari.", avoid: "Celana terlalu ketat, warna terlalu pucat (kusam) atau neon." },
            { item: "Rok A-line / Pleated", material: "plisket halus, satin matte, crepe ringan", cut: "midi", colors: ["Mauve", "Dusty Blue", "Sage Green", "Cream"], why_good: "Gerak ringan, feminin, dan warna lembut sesuai palet Soft Summer.", avoid: "Rok mini terlalu pendek, warna terlalu hangat atau mengilap berlebihan." },
            { item: "Dress Midi", material: "rayon, crepe, cotton blend", cut: "A-line / flowy", colors: ["Soft Lavender", "Dusty Rose", "Sage Green", "Cream"], why_good: "Memberi look satu langkah praktis yang tetap lembut dan elegan.", avoid: "Dress bodycon, warna terlalu mencolok, pola besar kontras." },
        ],
        shoes_bags: [
            { item: "Flat / Loafer", material: "kulit sintetis / kulit halus", shape: "almond toe / round toe", colors: ["Beige", "Taupe", "Soft Gray", "Cream"], why_good: "Nyaman dipakai lama, warna lembut melengkapi palet sejuk.", avoid: "Sepatu warna kuning terang, oranye, atau metallic mencolok." },
            { item: "Heels Low-Mid", material: "matte leather / suede", shape: "3-6 cm", colors: ["Nude", "Soft Taupe", "Dusty Rose", "Gray"], why_good: "Memberi postur yang rapi tanpa terlihat berlebihan.", avoid: "Glossy berlebihan atau warna terlalu kontras." },
            { item: "Tas Shoulder / Tote", material: "kulit halus / tekstur lembut", shape: "structured ringan", colors: ["Taupe", "Soft Gray", "Dusty Blue", "Cream"], why_good: "Kapasitas pas untuk aktivitas harian, warna netral sejuk mudah dipadukan.", avoid: "Tas kecil sulit fungsional, warna terlalu warm atau neon." },
            { item: "Ikat Pinggang", material: "kulit / sintetis matte", shape: "silver / gunmetal buckle", colors: ["Taupe", "Soft Brown", "Gray"], why_good: "Menambahkan definisi pinggang dan merapikan siluet.", avoid: "Buckle gold mencolok, warna terlalu terang." },
        ],
        accessories: [
            { item: "Anting Kecil Minimalis", material: "silver / pearl / muted metal", shape: "stud / small hoop", colors: ["Silver", "Pearl", "Soft Gold"], why_good: "Memberi sentuhan tanpa mengganggu kesan lembut." },
            { item: "Jam Tangan Simple", material: "silver / gray", shape: "dial kecil – sedang", colors: ["Silver", "Soft Gray", "Rose Gold"], why_good: "Elegan, timeless, dan mudah dipadukan." },
            { item: "Kacamata Frame", material: "round / soft square", shape: "frame tipis", colors: ["Taupe", "Gray", "Clear", "Soft Brown"], why_good: "Membingkai wajah lembut tanpa terlihat tajam." },
        ],
        hijab_items: [
            { item: "Hijab Sehari-hari (Bahan)", material: "voal premium, ceruty babydoll, segi empat matte", colors: ["Dusty Blue", "Sage Green", "Mauve", "Soft Lavender", "Cream"], why_good: "Bahan jatuh lembut, warna sejuk mencerahkan wajah.", avoid: "Bahan kaku, terlalu mengkilap atau neon." },
            { item: "Hijab Netral (Warna Basic)", material: "voal / jersey premium", colors: ["Sage Green", "Soft Taupe", "Slate Blue", "Mauve"], why_good: "Warna netral sejuk yang mudah dipadukan sehari-hari.", avoid: "Warna warm pekat (kuning, oranye, cokelat kemerahan)." },
            { item: "Aksesoris Hijab (Pin/Bros)", material: "metal silver / pearl", colors: ["Silver", "Pearl", "Soft Gold"], why_good: "Desain kecil – sedang, memberi sentuhan elegan.", avoid: "Bros besar berkilau, warna emas mencolok." },
        ],
        priorities: [
            "Blus/kemeja warna Soft Summer",
            "Celana high waist warna netral sejuk",
            "Hijab bahan ringan warna basic sejuk",
            "Sepatu flat/loafers warna lembut",
            "Tas shoulder netral sejuk",
        ],
        tips: [
            "Pilih 2-3 warna utama (mis. dusty blue, mauve, sage green) lalu padukan dengan netral.",
            "Utamakan bahan yang jatuh lembut dan tidak kaku.",
            "Coba di cahaya alami toko untuk memastikan warna terlihat harmonis di wajah.",
        ],
    },
    product_recommendations: [
        {
            category: "Hijab",
            product_name: "Voal Premium Dusty Rose — Hijab Segiempat",
            reason_fit: "Warna dusty rose sangat cocok dengan warm undertone kamu.",
            price_text: "Rp 89.000",
            purchase_url: "https://shopee.co.id/product/example-hijab-dusty-rose",
        },
    ],
    finishing_pieces: {
        categories: [
            {
                name: "Sepatu",
                subtitle: "Bentuk & Warna",
                recommendations: ["Ujung almond / rounded toe", "Warna netral hangat & lembut", "Finish matte atau leather lembut"],
                avoid: "Hindari: Ujung terlalu lancip, warna neon mencolok, terlalu banyak detail.",
            },
            {
                name: "Tas",
                subtitle: "Bentuk & Warna",
                recommendations: ["Bentuk tegas minimalis atau soft curve", "Ukuran sedang (muat harian)", "Warna dusty, netral hangat, sage, atau soft blue"],
                avoid: "Hindari: Tas mini terlalu kecil, warna terlalu kontras/fluorescent.",
            },
            {
                name: "Ikat Pinggang",
                subtitle: "Bentuk & Warna",
                recommendations: ["Lebar 2–3 cm (proporsional)", "Buckle sederhana (rounded/square)", "Warna netral: taupe, camel, cokelat, abu hangat"],
                avoid: "Hindari: Buckle besar mencolok, warna hitam pekat kontras.",
            },
            {
                name: "Jam Tangan",
                subtitle: "Model & Warna",
                recommendations: ["Dial bulat kecil–sedang", "Strap kulit/mesh metal tipis", "Warna: rose gold, gold lembut, taupe, beige, silver soft"],
                avoid: "Hindari: Dial besar tebal, strap terlalu lebar & sporty.",
            },
            {
                name: "Cincin",
                subtitle: "Model & Finishing",
                recommendations: ["Desain tipis & minimalis", "Finishing gold lembut / rose gold / silver soft", "Satu atau dua cincin cukup"],
                avoid: "Hindari: Cincin besar mencolok, model terlalu ramai & bertumpuk.",
            },
            {
                name: "Anting",
                subtitle: "Model & Ukuran",
                recommendations: ["Stud kecil, hoop kecil/oval, atau drop tipis", "Panjang pas di bawah cuping telinga", "Warna: gold lembut, pearl, silver soft"],
                avoid: "Hindari: Anting besar berat, detail terlalu ramai.",
            },
            {
                name: "Kacamata",
                subtitle: "Bentuk & Warna Frame",
                recommendations: ["Bentuk bulat, oval, atau soft square", "Frame tipis – sedang", "Warna: nude, blush, taupe, clear, brown transparan"],
                avoid: "Hindari: Frame tebal hitam pekat, bentuk kotak tegas.",
            },
            {
                name: "Pin/Bros Hijab",
                subtitle: "Sentuhan Lady-like",
                recommendations: ["Desain kecil-sedang, elegan", "Motif floral lembut, mutiara, atau bentuk geometris halus", "Warna: gold lembut, pearl, silver soft"],
                avoid: "Hindari: Bros besar berkilau penuh, motif ramai berlebihan.",
            },
        ],
        starter_pack: [
            { item: "Sepatu", detail: "Almond Toe Beige" },
            { item: "Tas", detail: "Shoulder Bag Taupe" },
            { item: "Ikat Pinggang", detail: "Taupe (2–3 cm)" },
            { item: "Jam Tangan", detail: "Rose Gold Mesh / Kulit" },
            { item: "Anting", detail: "Hoop Kecil Gold" },
            { item: "Cincin", detail: "Tipis Minimalis Gold" },
            { item: "Pin Hijab", detail: "Pearl / Floral Kecil" },
        ],
        tips: [
            "Pilih 1 fokus utama. Misal: anting atau bros. Item lain cukup pendukung.",
            "Jaga keseimbangan. Jika aksesori dekat wajah sudah detail, yang lain pilih yang sederhana.",
            "Samakan tone logam. Pilih gold lembut ATAU silver soft agar look terlihat selaras.",
        ],
        best_colors: ["Gold Lembut", "Rose Gold", "Silver Soft", "Taupe", "Beige", "Sage", "Dusty Blue", "Mauve", "Navy Soft"],
        finishing_notes: [
            "Matte / satin (tidak mengkilap berlebihan)",
            "Tekstur halus: kulit lembut, metal brush, mutiara",
            "Detail minimalis yang rapi & proporsional",
        ],
    },
};