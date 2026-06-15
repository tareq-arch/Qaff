import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  createContext,
  useContext,
} from "react";

const PRODUCTS_CSV =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTHV6smvuO_u6Kaqu66JNgcHNqIaWrGSgkQWp-jb2RhJrkl7E6oVsnn8uqv6xsPWzqYR1vlIpdJxCnY/pub?output=csv";
const IMAGES_CSV =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vThhjQA3RF1MoL8wxl0MEgaAMY94-726cfwbnABMWHxDW2d4E6sa6jduKA82SNqKQsnJGxgYpgX4Ih1/pub?output=csv";

const WA = "9630949137836";
const WA_LINK = `https://wa.me/${WA}`;
const waMsg = (m) => `${WA_LINK}?text=${encodeURIComponent(m)}`;

const customerFields = [
  "الاسم:",
  "رقم الهاتف:",
  "المنطقة:",
  "العنوان التفصيلي:",
  "طريقة الدفع: كاش / شام كاش",
  "ملاحظات:",
].join("\n");

function productOrderMsg(p) {
  return [
    "طلب منتج من موقع قاف",
    "",
    `المنتج: ${p.name}`,
    `القسم: ${p.cat || "-"}`,
    `السعر: ${fmt(p.price)}`,
    p.oldPrice ? `السعر قبل الخصم: ${fmt(p.oldPrice)}` : "",
    "",
    "بيانات العميل:",
    customerFields,
    "",
    "أرجو تأكيد التوفر وموعد التوصيل.",
  ]
    .filter(Boolean)
    .join("\n");
}

function generalInquiryMsg(source) {
  return [
    "استفسار جديد من موقع قاف",
    "",
    `الموضوع: ${source}`,
    "",
    "الرسالة:",
    "",
    "",
    "بيانات العميل:",
    "الاسم:",
    "رقم الهاتف:",
  ].join("\n");
}

const SOCIAL = {
  fb: "https://www.facebook.com/profile.php?id=61589606722465",
  ig: "https://www.instagram.com/qaff_trading/",
  wa: WA_LINK,
  tg: "#",
};

const IMAGES_DATA = {
  hero_1: {
    url: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=1800&q=85",
    alt: "أجهزة منزلية للمطبخ",
  },
  hero_2: {
    url: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1800&q=85",
    alt: "مطبخ حديث مع أجهزة منزلية",
  },
  hero_3: {
    url: "https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=1800&q=85",
    alt: "أدوات وأجهزة مطبخ حديثة",
  },
  "cat_خلاطات": {
    url: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=700&q=85",
    alt: "خلاط كهربائي احترافي",
  },
  "cat_فرامات": {
    url: "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=700&q=85",
    alt: "فرامة لحم كهربائية",
  },
  "cat_ماكينات_قهوة": {
    url: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=700&q=85",
    alt: "ماكينة قهوة اسبريسو",
  },
  "cat_غلايات": {
    url: "https://images.unsplash.com/photo-1608354580875-30bd4168b351?w=700&q=85",
    alt: "غلاية كهربائية حديثة",
  },
  "cat_مراوح": {
    url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=700&q=85",
    alt: "مروحة منزلية",
  },
  "cat_خلاطات_يدوية": {
    url: "https://images.unsplash.com/photo-1622480916113-f17c0e1b8b52?w=700&q=85",
    alt: "خلاط يدوي للمطبخ",
  },
  "cat_هاند_بلندر": {
    url: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=700&q=85",
    alt: "هاند بلندر",
  },
  "cat_مكاوي": {
    url: "https://images.unsplash.com/photo-1567016549631-6d9d5d4d1c88?w=700&q=85",
    alt: "مكواة بخار كهربائية",
  },
};

const EMBEDDED_PRODUCTS = [
  {
    id: "1",
    name: "خلاط ألماني بلاك بروفشنال 1200W",
    price: 185000,
    oldPrice: 220000,
    cat: "خلاطات",
    badge: "الأكثر مبيعاً",
    features: ["1200 واط", "6 شفرات ستانلس", "ضمان سنة", "وعاء زجاجي 1.5L"],
    img: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=700&q=85",
    images: [
      "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=900&q=85",
      "https://images.unsplash.com/photo-1585515320310-259814833e62?w=900&q=85",
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900&q=85",
    ],
    video: "",
    description:
      "خلاط احترافي ألماني الصنع بقوة 1200 واط مع 6 شفرات من الستانلس ستيل ووعاء زجاجي سعة 1.5 لتر.",
    stock: null,
    inStock: true,
  },
  {
    id: "2",
    name: "ماكينة قهوة إسبريسو ديلوكس",
    price: 340000,
    oldPrice: 410000,
    cat: "ماكينات قهوة",
    badge: "جديد",
    features: ["15 بار ضغط", "تبخير الحليب", "خزان 1.5 لتر", "إيطالي أصلي"],
    img: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=700&q=85",
    description: "ماكينة إسبريسو إيطالية بضغط 15 بار مع ذراع تبخير الحليب.",
    stock: null,
    inStock: true,
  },
  {
    id: "3",
    name: "فرّامة لحم متعددة الاستخدامات",
    price: 95000,
    oldPrice: 120000,
    cat: "فرامات",
    badge: "عرض خاص",
    features: ["400 واط", "وعاءين", "شفرات مزدوجة", "سهلة التنظيف"],
    img: "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=700&q=85",
    description: "فرّامة كهربائية متعددة الاستخدامات مع وعاءين وشفرات ستانلس مزدوجة.",
    stock: null,
    inStock: true,
  },
  {
    id: "4",
    name: "غلّاية كهربائية ستانلس ستيل",
    price: 75000,
    oldPrice: null,
    cat: "غلايات",
    badge: null,
    features: ["1.7 لتر", "إيقاف تلقائي", "ستانلس ستيل", "سريعة الغلي"],
    img: "https://images.unsplash.com/photo-1608354580875-30bd4168b351?w=700&q=85",
    description: "غلّاية كهربائية من الستانلس ستيل بسعة 1.7 لتر مع إيقاف تلقائي.",
    stock: null,
    inStock: true,
  },
  {
    id: "5",
    name: "مروحة عامودية بريميوم + ريموت",
    price: 145000,
    oldPrice: 175000,
    cat: "مراوح",
    badge: "رائج في حلب",
    features: ["3 سرعات", "ريموت كنترول", "هادئة جداً", "تصميم أنيق"],
    img: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=700&q=85",
    description: "مروحة عامودية أنيقة بـ 3 سرعات مع ريموت كنترول وتشغيل هادئ.",
    stock: null,
    inStock: true,
  },
  {
    id: "6",
    name: "مكواة بخارية سيراميك 2400W",
    price: 110000,
    oldPrice: 130000,
    cat: "مكاوي",
    badge: null,
    features: ["2400 واط", "قاعدة سيراميك", "بخار عمودي", "ضد التنقيط"],
    img: "https://images.unsplash.com/photo-1567016549631-6d9d5d4d1c88?w=700&q=85",
    description: "مكواة بخارية بقاعدة سيراميك مع نظام بخار عمودي وخاصية ضد التنقيط.",
    stock: null,
    inStock: true,
  },
  {
    id: "7",
    name: "هاند بلندر احترافي 800W",
    price: 125000,
    oldPrice: 155000,
    cat: "هاند بلندر",
    badge: "جديد",
    features: ["800 واط", "سرعتين", "ملحقات متعددة", "ستانلس ستيل"],
    img: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=700&q=85",
    description: "هاند بلندر احترافي بقوة 800 واط مع ملحقات متعددة الاستخدامات.",
    stock: null,
    inStock: true,
  },
  {
    id: "8",
    name: "غلاية زجاجية كهربائية",
    price: 260000,
    oldPrice: 310000,
    cat: "غلايات",
    badge: "جديد",
    features: ["تصميم زجاجي", "إضاءة داخلية", "غلي سريع", "قاعدة 360"],
    img: "https://images.unsplash.com/photo-1608354580875-30bd4168b351?w=700&q=85",
    description: "غلاية زجاجية عصرية بقاعدة 360 درجة وإضاءة داخلية.",
    stock: null,
    inStock: true,
  },
  {
    id: "9",
    name: "مروحة عامودية قوية",
    price: 380000,
    oldPrice: 450000,
    cat: "مراوح",
    badge: "صيفي",
    features: ["سرعات متعددة", "ارتفاع قابل للتعديل", "دوران يمين ويسار", "تشغيل هادئ"],
    img: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=700&q=85",
    description: "مروحة عامودية قوية مناسبة للمنزل والمكتب.",
    stock: null,
    inStock: true,
  },
  {
    id: "10",
    name: "مروحة طاولة",
    price: 210000,
    oldPrice: 250000,
    cat: "مراوح",
    badge: "اقتصادي",
    features: ["حجم صغير", "استهلاك منخفض", "خفيفة الوزن", "تشغيل هادئ"],
    img: "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=700&q=85",
    description: "مروحة طاولة عملية بحجم مناسب واستهلاك منخفض.",
    stock: null,
    inStock: true,
  },
  {
    id: "11",
    name: "خلاط يدوي",
    price: 220000,
    oldPrice: 270000,
    cat: "خلاطات يدوية",
    badge: "عملي",
    features: ["خفيف الوزن", "سرعات متعددة", "مناسب للكريمة", "سهل التخزين"],
    img: "https://images.unsplash.com/photo-1622480916113-f17c0e1b8b52?w=700&q=85",
    description: "خلاط يدوي عملي لتحضير الكريمة والعجين الخفيف.",
    stock: null,
    inStock: true,
  },
  {
    id: "12",
    name: "هاند بلندر",
    price: 300000,
    oldPrice: 360000,
    cat: "هاند بلندر",
    badge: "مميز",
    features: ["استخدام مباشر", "مناسب للشوربات", "سهل التنظيف", "تصميم مريح"],
    img: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=700&q=85",
    description: "هاند بلندر عملي لتحضير الشوربات والصلصات بسرعة.",
    stock: null,
    inStock: true,
  },
  {
    id: "13",
    name: "مكواة بخار",
    price: 330000,
    oldPrice: 390000,
    cat: "مكاوي",
    badge: "الأكثر طلباً",
    features: ["بخار قوي", "قاعدة غير لاصقة", "تحكم بالحرارة", "مناسبة لكل الأقمشة"],
    img: "https://images.unsplash.com/photo-1567016549631-6d9d5d4d1c88?w=700&q=85",
    description: "مكواة بخار قوية لتنعيم الملابس بسهولة.",
    stock: null,
    inStock: true,
  },
  {
    id: "14",
    name: "مكواة جافة",
    price: 190000,
    oldPrice: 230000,
    cat: "مكاوي",
    badge: "اقتصادي",
    features: ["خفيفة الوزن", "تسخين سريع", "سهلة الاستخدام", "مناسبة للمنزل"],
    img: "https://images.unsplash.com/photo-1567016549631-6d9d5d4d1c88?w=700&q=85",
    description: "مكواة منزلية بسيطة وعملية للاستخدام اليومي.",
    stock: null,
    inStock: true,
  },
];

function parseCSV(csv) {
  const lines = csv.split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];
  const hdr = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((line) => {
    const v = [];
    let c = "";
    let q = false;
    for (let i = 0; i < line.length; i += 1) {
      if (line[i] === '"') q = !q;
      else if (line[i] === "," && !q) {
        v.push(c.trim());
        c = "";
      } else c += line[i];
    }
    v.push(c.trim());
    const o = {};
    hdr.forEach((h, i) => {
      o[h] = (v[i] || "").replace(/^"|"$/g, "");
    });
    return o;
  });
}

function normalizeImageUrl(url) {
  const raw = (url || "").trim();
  if (!raw) return "";
  const driveFile = raw.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveFile) return `https://drive.google.com/uc?export=view&id=${driveFile[1]}`;
  const driveOpen = raw.match(/[?&]id=([^&]+)/);
  if (raw.includes("drive.google.com") && driveOpen) {
    return `https://drive.google.com/uc?export=view&id=${driveOpen[1]}`;
  }
  return raw;
}

function rowValue(row, keys) {
  const found = keys.find((key) => row[key] !== undefined && row[key] !== "");
  return found ? row[found] : "";
}

function toProduct(r) {
  const s = (r.stock || "").trim();
  let stock = null;
  if (s !== "") stock = parseInt(s, 10);
  if (Number.isNaN(stock)) stock = null;
  const images = [
    rowValue(r, ["image", "Image", "IMAGE", "img", "Img", "photo", "Photo"]),
    rowValue(r, ["image2", "Image2", "IMAGE2", "image 2", "Image 2", "image_2", "img2", "Img2", "photo2", "Photo2"]),
    rowValue(r, ["image3", "Image3", "IMAGE3", "image 3", "Image 3", "image_3", "img3", "Img3", "photo3", "Photo3"]),
    rowValue(r, ["image4", "Image4", "IMAGE4", "image 4", "Image 4", "image_4", "img4", "Img4", "photo4", "Photo4"]),
  ]
    .map(normalizeImageUrl)
    .filter(Boolean)
    .slice(0, 4);
  return {
    id: r.id || String(Math.random()).slice(2, 8),
    name: r.name || "",
    price: parseInt(r.price, 10) || 0,
    oldPrice: parseInt(r.oldPrice, 10) || null,
    cat: r.category || "",
    badge: r.badge || null,
    features: [r.feature1, r.feature2, r.feature3, r.feature4].filter(Boolean),
    img: images[0] || "",
    images,
    video: normalizeImageUrl(rowValue(r, ["video", "Video", "VIDEO"])),
    description: r.description || "",
    stock,
    inStock: stock === null || stock > 0,
  };
}

const CartCtx = createContext(null);

function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const add = useCallback((p) => {
    setItems((prev) => {
      const ex = prev.find((i) => i.product.id === p.id);
      return ex
        ? prev.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...prev, { product: p, qty: 1 }];
    });
  }, []);
  const remove = useCallback((id) => setItems((p) => p.filter((i) => i.product.id !== id)), []);
  const updateQty = useCallback((id, q) => {
    if (q <= 0) return setItems((p) => p.filter((i) => i.product.id !== id));
    return setItems((p) => p.map((i) => (i.product.id === id ? { ...i, qty: q } : i)));
  }, []);
  const clear = useCallback(() => setItems([]), []);
  const total = useMemo(() => items.reduce((s, i) => s + i.product.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  return (
    <CartCtx.Provider value={{ items, add, remove, updateQty, clear, total, count }}>
      {children}
    </CartCtx.Provider>
  );
}

function useCart() {
  return useContext(CartCtx);
}

const fmt = (p) => p.toLocaleString("ar-SY") + " ل.س";

function useProducts() {
  const [products, setProducts] = useState(EMBEDDED_PRODUCTS);
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState(IMAGES_DATA);
  const [source, setSource] = useState("fallback");

  useEffect(() => {
    let cancelled = false;

    async function fetchWithTimeout(url, ms = 7000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), ms);
      try {
        return await fetch(url, { signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }
    }

    async function load() {
      try {
        const r = await fetchWithTimeout(PRODUCTS_CSV);
        if (r.ok) {
          const csv = await r.text();
          const rows = parseCSV(csv).map(toProduct).filter((p) => p.name);
          if (!cancelled && rows.length > 0) {
            setProducts(rows);
            setSource("sheet");
          }
        }
      } catch (e) {
        // Keep embedded products if the preview tool blocks Google Sheets.
      }

      try {
        const r2 = await fetchWithTimeout(IMAGES_CSV);
        if (r2.ok) {
          const csv = await r2.text();
          const rows = parseCSV(csv);
          const map = {};
          rows.forEach((r) => {
            const key = rowValue(r, ["key", "Key", "KEY", "id", "name"]).trim();
            const url = normalizeImageUrl(rowValue(r, ["url", "URL", "image", "Image", "src", "link"]));
            const alt = rowValue(r, ["alt", "Alt", "ALT", "description"]);
            if (key && url) {
              map[key] = { url, alt };
            }
          });
          if (!cancelled && Object.keys(map).length > 0) {
            setImages((prev) => ({ ...prev, ...map }));
          }
        }
      } catch (e) {
        // Keep embedded images if the preview tool blocks Google Sheets.
      }

      if (!cancelled) setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { products, loading, images, source };
}

function A({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!("IntersectionObserver" in window)) {
      setV(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setV(true);
          obs.disconnect();
        }
      },
      { threshold: 0.06 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: v ? 1 : 0,
        transform: v ? "translateY(0)" : "translateY(24px)",
        transition: `opacity .6s ease ${delay}s, transform .6s ease ${delay}s`,
      }}
    >
      {children}
    </div>
  );
}

const WaIco = ({ s = 20 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
    <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.611.611l4.458-1.495A11.952 11.952 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.387 0-4.594-.826-6.336-2.207l-.442-.355-3.238 1.085 1.085-3.238-.355-.442A9.96 9.96 0 012 12C2 6.486 6.486 2 12 2s10 4.486 10 10-4.486 10-10 10z" />
  </svg>
);

const CartIco = ({ s = 20 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);
const Minus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const Plus = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
const X = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const GR = [
  "linear-gradient(135deg,#0a0f1e,#162447,#1f4068)",
  "linear-gradient(135deg,#1a0a00,#3d1c00,#5c2e05)",
  "linear-gradient(135deg,#0a1628,#15294a,#1e3d6b)",
  "linear-gradient(135deg,#0d1a0d,#1a3320,#274d33)",
];

function PImg({ img, id = 0, size = "md", badge, inStock = true }) {
  const h = { sm: "h-32 sm:h-36", md: "h-40 sm:h-48", lg: "h-64 sm:h-80" }[size];
  const hasI = img && img.startsWith("http");
  const [err, setErr] = useState(false);
  return (
    <div
      className={`relative w-full ${h} rounded-2xl overflow-hidden flex items-center justify-center group`}
      style={!hasI || err ? { background: GR[(parseInt(id, 10) || 0) % GR.length] } : { background: "#f5f5f7" }}
    >
      {hasI && !err ? (
        <img
          src={img}
          alt=""
          loading="lazy"
          className={`w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 ${!inStock ? "opacity-30 grayscale" : ""}`}
          onError={() => setErr(true)}
        />
      ) : (
        <div className="w-16 h-16 rounded-full bg-white/10 border border-white/20" />
      )}
      {!inStock && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <span className="bg-red-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-full">غير متوفر حالياً</span>
        </div>
      )}
      {badge && inStock && (
        <span
          className="absolute top-2.5 right-2.5 z-10 text-[9px] font-bold px-2.5 py-1 rounded-full text-white"
          style={{ background: badge.includes("جديد") ? "#0ea5e9" : badge.includes("عرض") ? "#ef4444" : "#7c3aed" }}
        >
          {badge}
        </span>
      )}
    </div>
  );
}

function Card({ product: p, onSelect }) {
  const cart = useCart();
  const inCart = cart.items.find((i) => i.product.id === p.id);
  const [added, setAdded] = useState(false);
  const handleAdd = () => {
    cart.add(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };
  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-blue-200 transition-all duration-300 hover:shadow-lg hover:shadow-blue-950/5 flex flex-col">
      <button className="block cursor-pointer text-right" onClick={() => onSelect(p)}>
        <PImg img={p.img} id={p.id} badge={p.badge} inStock={p.inStock} />
      </button>
      <div className="p-3 sm:p-4 flex flex-col flex-1">
        <p className="text-[10px] text-blue-500 font-semibold mb-0.5">{p.cat}</p>
        <button className="text-right" onClick={() => onSelect(p)}>
          <h3 className="text-[13px] font-bold text-gray-900 leading-snug mb-1 line-clamp-2 hover:text-blue-700 transition-colors">{p.name}</h3>
        </button>
        {p.features.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {p.features.slice(0, 2).map((f, i) => (
              <span key={i} className="text-[9px] bg-gray-50 text-gray-400 px-1.5 py-0.5 rounded-full border border-gray-100">
                {f}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto">
          <div className="flex items-baseline gap-1.5 mb-2.5">
            <span className="text-[15px] sm:text-[17px] font-black text-gray-900">{fmt(p.price)}</span>
            {p.oldPrice && <span className="text-[10px] text-gray-400 line-through">{fmt(p.oldPrice)}</span>}
          </div>
          {p.inStock ? (
            inCart ? (
              <div className="flex items-center gap-1.5">
                <div className="flex items-center flex-1 bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
                  <button onClick={() => cart.updateQty(p.id, inCart.qty - 1)} className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-100">
                    <Minus />
                  </button>
                  <span className="flex-1 text-center text-sm font-bold text-gray-900">{inCart.qty}</span>
                  <button onClick={() => cart.updateQty(p.id, inCart.qty + 1)} className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-100">
                    <Plus />
                  </button>
                </div>
                <button onClick={() => cart.remove(p.id)} className="w-9 h-9 flex items-center justify-center rounded-lg bg-red-50 text-red-400 hover:bg-red-100">
                  <X />
                </button>
              </div>
            ) : (
              <button onClick={handleAdd} className={`w-full py-2.5 rounded-xl text-[13px] font-bold transition-all active:scale-[0.96] ${added ? "bg-green-500 text-white" : "bg-gray-900 text-white hover:bg-gray-800"}`}>
                {added ? "تمت الإضافة" : "أضف للسلة"}
              </button>
            )
          ) : (
            <button disabled className="w-full py-2.5 rounded-xl text-[13px] font-bold bg-gray-100 text-gray-400 cursor-not-allowed">
              غير متوفر
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function CartDrawer({ open, onClose }) {
  const cart = useCart();
  const buildMsg = () => {
    let m = "طلب جديد من موقع قاف\n";
    m += "المصدر: سلة المشتريات\n\n";
    cart.items.forEach((item, i) => {
      m += `${i + 1}. ${item.product.name}\n`;
      m += `القسم: ${item.product.cat || "-"}\n`;
      m += `الكمية: ${item.qty}\n`;
      m += `السعر: ${fmt(item.product.price)} × ${item.qty} = ${fmt(item.product.price * item.qty)}\n\n`;
    });
    m += `المجموع الكلي: ${fmt(cart.total)}\n\n`;
    m += "بيانات العميل:\n";
    m += customerFields;
    m += "\n\nأرجو تأكيد الطلب والتوفر وموعد التوصيل.";
    return m;
  };
  return (
    <>
      <button aria-label="إغلاق السلة" className={`fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} onClick={onClose} />
      <div className={`fixed top-0 left-0 bottom-0 z-[70] w-full max-w-sm bg-white shadow-2xl transition-transform duration-300 ease-out flex flex-col ${open ? "translate-x-0" : "-translate-x-full"}`} style={{ direction: "rtl" }}>
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
          <h2 className="text-base font-black text-gray-900 flex items-center gap-2">
            <CartIco s={18} /> السلة <span className="text-xs font-semibold text-gray-400">({cart.count})</span>
          </h2>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-gray-50 text-gray-400">
            <X />
          </button>
        </div>
        {cart.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <p className="text-gray-400 text-sm font-semibold mb-1">السلة فارغة</p>
            <button onClick={onClose} className="mt-5 px-6 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-bold">
              تصفّح المنتجات
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {cart.items.map((item) => (
                <div key={item.product.id} className="flex gap-2.5 p-2.5 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                    {item.product.img?.startsWith("http") && <img src={item.product.img} alt="" className="w-full h-full object-contain p-1" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold text-gray-900 leading-tight mb-0.5 truncate">{item.product.name}</p>
                    <p className="text-[11px] text-blue-600 font-bold mb-1.5">{fmt(item.product.price * item.qty)}</p>
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center bg-white rounded-md border border-gray-200 overflow-hidden">
                        <button onClick={() => cart.updateQty(item.product.id, item.qty - 1)} className="w-7 h-7 flex items-center justify-center text-gray-400">
                          <Minus />
                        </button>
                        <span className="w-7 text-center text-[11px] font-bold">{item.qty}</span>
                        <button onClick={() => cart.updateQty(item.product.id, item.qty + 1)} className="w-7 h-7 flex items-center justify-center text-gray-400">
                          <Plus />
                        </button>
                      </div>
                      <button onClick={() => cart.remove(item.product.id)} className="mr-auto w-7 h-7 flex items-center justify-center rounded-md text-red-300">
                        <X />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">المجموع</span>
                <span className="text-xl font-black text-gray-900">{fmt(cart.total)}</span>
              </div>
              <a href={waMsg(buildMsg())} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2.5 w-full py-3.5 rounded-2xl text-[15px] font-bold text-white" style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}>
                <WaIco s={20} /> أكمل الطلب عبر واتساب
              </a>
              <button onClick={cart.clear} className="w-full text-center text-[11px] text-gray-400 hover:text-red-400 py-0.5">
                تفريغ السلة
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Nav({ page, goTo }) {
  const [mo, setMo] = useState(false);
  const [co, setCo] = useState(false);
  const [sc, setSc] = useState(false);
  const cart = useCart();
  useEffect(() => {
    const h = () => setSc(window.scrollY > 20);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);
  const links = [
    { id: "home", l: "الرئيسية" },
    { id: "shop", l: "المتجر" },
    { id: "about", l: "من نحن" },
    { id: "delivery", l: "التوصيل والدفع" },
    { id: "contact", l: "تواصل معنا" },
    { id: "wholesale", l: "الجملة" },
  ];
  return (
    <>
      <nav className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 border-b ${sc ? "bg-white/95 backdrop-blur-xl border-gray-200/70 shadow-sm" : "bg-white/80 backdrop-blur-xl border-transparent"}`} style={{ direction: "rtl" }}>
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <button onClick={() => goTo("home")} className="flex items-center gap-1.5">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-white text-sm" style={{ background: "linear-gradient(135deg, #070d1f, #1e3a8a)" }}>
              Q
            </div>
            <div className="leading-none">
              <p className="text-[22px] font-black text-gray-900 leading-none">قاف</p>
              <p className="text-[9px] text-gray-500 font-semibold tracking-[0.14em] mt-1">QAFF TRADING</p>
            </div>
          </button>
          <div className="hidden lg:flex items-center gap-0.5">
            {links.map((l) => (
              <button key={l.id} onClick={() => goTo(l.id)} className={`px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${page === l.id ? "bg-blue-50 text-blue-700" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"}`}>
                {l.l}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-0.5">
            <button onClick={() => setCo(true)} className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-50 text-gray-600">
              <CartIco s={19} />
              {cart.count > 0 && <span className="absolute -top-0.5 -left-0.5 min-w-[18px] h-[18px] rounded-full bg-blue-600 text-white text-[9px] font-bold flex items-center justify-center px-1">{cart.count}</span>}
            </button>
            <button onClick={() => setMo(!mo)} className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-50">
              <span className="text-xl">☰</span>
            </button>
          </div>
        </div>
        <div className={`lg:hidden border-t border-gray-100 bg-white overflow-hidden transition-all duration-300 ${mo ? "max-h-[400px]" : "max-h-0"}`}>
          {links.map((l) => (
            <button key={l.id} onClick={() => { goTo(l.id); setMo(false); }} className={`block w-full text-right px-5 py-3 text-sm font-semibold border-b border-gray-50 ${page === l.id ? "text-blue-700 bg-blue-50/50" : "text-gray-700"}`}>
              {l.l}
            </button>
          ))}
        </div>
      </nav>
      <CartDrawer open={co} onClose={() => setCo(false)} />
    </>
  );
}

function Hero({ images }) {
  const heroImages = [images.hero_1, images.hero_2, images.hero_3].filter((img) => img?.url);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (heroImages.length < 2) return undefined;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % heroImages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden bg-gray-950">
      {heroImages.length > 0 &&
        heroImages.map((img, i) => (
          <img
            key={img.url}
            src={img.url}
            alt={img.alt || ""}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${i === active ? "opacity-55" : "opacity-0"}`}
          />
        ))}
      <div className="absolute inset-0 bg-gradient-to-l from-gray-950 via-gray-950/80 to-gray-950/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 via-transparent to-gray-950/20" />
      <div className="relative z-10 max-w-7xl mx-auto px-5 py-20 w-full" style={{ direction: "rtl" }}>
        <A>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.07] border border-white/[0.08] mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] text-blue-200/80 font-medium">وكيل معتمد للأجهزة الأصلية في حلب</span>
          </div>
        </A>
        <A delay={0.08}>
          <h1 className="text-[2rem] sm:text-5xl lg:text-7xl font-black text-white leading-[1.15] mb-4">
            أجهزة منزلية
            <br />
            <span className="bg-clip-text text-transparent" style={{ backgroundImage: "linear-gradient(100deg, #60a5fa, #a78bfa, #60a5fa)" }}>
              بمعايير عالمية
            </span>
          </h1>
        </A>
        <A delay={0.16}>
          <p className="text-[15px] sm:text-lg text-blue-100/60 max-w-md mb-8 leading-relaxed">
            منتجات أصلية بأسعار منافسة مع توصيل مجاني داخل حلب. ادفع كاش أو عبر شام كاش.
          </p>
        </A>
        <A delay={0.24}>
          <div className="flex flex-col sm:flex-row gap-3">
            <a href={waMsg(generalInquiryMsg("طلب عام من الصفحة الرئيسية"))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl text-[15px] font-bold text-white" style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}>
              <WaIco /> اطلب الآن عبر واتساب
            </a>
            <button onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-[15px] font-semibold text-white/70 bg-white/[0.06] border border-white/[0.1]">
              تصفّح المنتجات ←
            </button>
          </div>
        </A>
      </div>
    </section>
  );
}

function Cats({ onCat, images, products, onSelect }) {
  const cats = [
    { name: "خلاطات", imgKey: "cat_خلاطات" },
    { name: "فرامات", imgKey: "cat_فرامات" },
    { name: "ماكينات قهوة", imgKey: "cat_ماكينات_قهوة" },
    { name: "غلايات", imgKey: "cat_غلايات" },
    { name: "مراوح", imgKey: "cat_مراوح" },
    { name: "خلاطات يدوية", imgKey: "cat_خلاطات_يدوية" },
    { name: "هاند بلندر", imgKey: "cat_هاند_بلندر" },
    { name: "مكاوي", imgKey: "cat_مكاوي" },
  ];
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!term) return [];
    return (products || [])
      .filter((p) => {
        const hay = [p.name, p.brand, p.modelNumber, p.parentModel, p.sku, p.cat, p.feature1, p.feature2, p.feature3, p.feature4]
          .filter(Boolean).join(" ").toLowerCase();
        return hay.includes(term);
      })
      .slice(0, 7);
  }, [products, term]);
  const choose = (p) => {
    setQuery("");
    if (onSelect) onSelect(p);
    else if (onCat) onCat(p.cat);
  };

  return (
    <section className="py-14 sm:py-20 px-5 bg-white" style={{ direction: "rtl" }}>
      <div className="max-w-7xl mx-auto">
        <A>
          <p className="text-xs font-bold text-blue-500 tracking-wider mb-1.5 text-center">الأقسام</p>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 text-center mb-6">تصفّح حسب الفئة</h2>
        </A>
        <A delay={0.03}>
          <div className="relative max-w-xl mx-auto mb-7">
            <div className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && matches[0]) choose(matches[0]); }}
                placeholder="ابحث باسم المنتج، الماركة، أو رقم الموديل..."
                className="w-full h-12 rounded-2xl border border-gray-200 bg-white px-5 pr-11 text-[14px] font-semibold text-gray-900 shadow-sm outline-none transition-all placeholder:text-gray-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              />
              <svg className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              {query && (
                <button onClick={() => setQuery("")} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full text-gray-400 hover:bg-gray-100 transition-colors flex items-center justify-center text-lg leading-none">×</button>
              )}
            </div>
            {term && (
              <div className="absolute z-30 mt-2 w-full rounded-2xl border border-gray-100 bg-white shadow-2xl shadow-blue-950/10 overflow-hidden">
                {matches.length > 0 ? matches.map((p) => (
                  <button key={p.id} onClick={() => choose(p)} className="w-full flex items-center gap-3 px-4 py-3 text-right hover:bg-blue-50 transition-colors border-b border-gray-50 last:border-0">
                    {p.img && <img src={p.img} alt={p.name} className="w-11 h-11 rounded-xl object-contain bg-gray-50 flex-shrink-0" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] font-black text-gray-900 truncate">{p.name}</span>
                      <span className="block text-[11px] font-bold text-gray-400 truncate">{[p.brand, p.modelNumber || p.sku, p.cat].filter(Boolean).join(" · ")}</span>
                    </span>
                    {p.price && <span className="text-[13px] font-black text-blue-600 flex-shrink-0">${Number(p.price).toLocaleString()}</span>}
                  </button>
                )) : (
                  <div className="px-4 py-5 text-center text-[13px] font-bold text-gray-400">لا توجد نتائج مطابقة</div>
                )}
              </div>
            )}
          </div>
        </A>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {cats.map((c, i) => {
            const img = images[c.imgKey];
            return (
              <A key={c.name} delay={i * 0.03}>
                <button onClick={() => onCat(c.name)} className="w-full group rounded-2xl bg-white border border-gray-100 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5 transition-all duration-300 overflow-hidden text-center">
                  <div className="h-28 sm:h-36 bg-gray-50 overflow-hidden">
                    {img ? (
                      <img src={img.url} alt={img.alt || c.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="w-full h-full bg-gray-100" />
                    )}
                  </div>
                  <div className="py-3 px-2">
                    <p className="text-[13px] sm:text-sm font-bold text-gray-900">{c.name}</p>
                  </div>
                </button>
              </A>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PGrid({ products, onSelect, title, sub, limit, action }) {
  const shown = limit ? products.slice(0, limit) : products;
  return (
    <section id="products" className="py-14 sm:py-20 px-5" style={{ direction: "rtl", background: "linear-gradient(180deg, #f8fafc, #f1f5f9)" }}>
      <div className="max-w-7xl mx-auto">
        {title && (
          <A>
            <p className="text-xs font-bold text-blue-500 tracking-wider mb-1.5">{sub || ""}</p>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-8">{title}</h2>
          </A>
        )}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {shown.map((p, i) => (
            <A key={p.id} delay={i * 0.03}>
              <Card product={p} onSelect={onSelect} />
            </A>
          ))}
        </div>
        {action && <div className="mt-8 flex justify-center">{action}</div>}
      </div>
    </section>
  );
}

function Strip() {
  return (
    <section className="hidden md:block py-3 overflow-hidden" style={{ background: "linear-gradient(90deg, #1e3a8a, #3b82f6, #1e3a8a)" }}>
      <div className="flex items-center gap-10 animate-marquee whitespace-nowrap" style={{ direction: "rtl" }}>
        {[0, 1, 2].map((j) => (
          <div key={j} className="flex items-center gap-10">
            {["توصيل مجاني في حلب", "منتجات أصلية 100%", "شام كاش", "الدفع عند الاستلام", "جملة متوفرة", "ضمان على جميع المنتجات"].map((t, i) => (
              <span key={i} className="text-[12px] font-bold text-white/90 flex items-center gap-2.5">
                <span className="w-1 h-1 rounded-full bg-white/40" />
                {t}
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Trust() {
  const items = [
    { t: "مورّد محلّي موثوق", d: "خبرة سنوات في سوق حلب" },
    { t: "منتجات أصلية", d: "ماركات عالمية بضمان" },
    { t: "توصيل سريع", d: "مجاني داخل حلب" },
    { t: "جملة متوفرة", d: "أسعار خاصة للتجار" },
    { t: "شام كاش", d: "دفع إلكتروني سهل" },
    { t: "كاش عند الاستلام", d: "ادفع عند استلام طلبك" },
  ];
  return (
    <section className="py-14 sm:py-20 px-5 bg-white" style={{ direction: "rtl" }}>
      <div className="max-w-7xl mx-auto">
        <A>
          <p className="text-xs font-bold text-blue-500 tracking-wider mb-1.5 text-center">لماذا قاف؟</p>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 text-center mb-8">نقدّم لكم الأفضل</h2>
        </A>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3">
          {items.map((r, i) => (
            <A key={i} delay={i * 0.04}>
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-gray-50 to-white border border-gray-100 hover:border-blue-100 hover:shadow-md transition-all duration-300">
                <h3 className="text-[13px] font-bold text-gray-900 mb-0.5">{r.t}</h3>
                <p className="text-[11px] text-gray-500 leading-relaxed">{r.d}</p>
              </div>
            </A>
          ))}
        </div>
      </div>
    </section>
  );
}

function Wholesale() {
  return (
    <section className="py-14 px-5" style={{ direction: "rtl" }}>
      <div className="max-w-4xl mx-auto">
        <A>
          <div className="relative rounded-3xl overflow-hidden p-8 sm:p-12 text-center" style={{ background: "linear-gradient(135deg, #020817, #0a1628, #162447)" }}>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">أسعار خاصة للتجار</h2>
            <p className="text-blue-200/50 mb-6 max-w-md mx-auto text-sm leading-relaxed">أسعار جملة مميزة للمحلات والموزعين.</p>
            <a href={waMsg(generalInquiryMsg("أسعار الجملة والتوريد"))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-[15px] font-bold text-white" style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}>
              <WaIco s={18} /> تواصل للجملة
            </a>
          </div>
        </A>
      </div>
    </section>
  );
}

function Social() {
  return (
    <section className="py-14 px-5 bg-white" style={{ direction: "rtl" }}>
      <div className="max-w-7xl mx-auto text-center">
        <A>
          <p className="text-xs font-bold text-blue-500 tracking-wider mb-1.5">تابعونا</p>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-8">تابعنا على السوشال ميديا</h2>
        </A>
        <A delay={0.08}>
          <div className="flex justify-center gap-3">
            {[
              { h: SOCIAL.ig, c: "#E1306C", i: "IG" },
              { h: SOCIAL.fb, c: "#1877F2", i: "FB" },
              { h: SOCIAL.tg, c: "#0088cc", i: "TG" },
              { h: SOCIAL.wa, c: "#25D366", i: "WA" },
            ].map((s, i) => (
              <a key={i} href={s.h} target="_blank" rel="noopener noreferrer" className="w-[52px] h-[52px] rounded-2xl flex items-center justify-center text-white text-xs font-black transition-all duration-300 hover:scale-110 hover:-translate-y-1 hover:shadow-lg" style={{ background: s.c }}>
                {s.i}
              </a>
            ))}
          </div>
        </A>
      </div>
    </section>
  );
}

function Detail({ product: p, all, onBack, onSelect }) {
  const cart = useCart();
  const inCart = cart.items.find((i) => i.product.id === p.id);
  const [added, setAdded] = useState(false);
  const gallery = (p.images && p.images.length ? p.images : [p.img]).filter(Boolean).slice(0, 4);
  const [activeMedia, setActiveMedia] = useState({ type: "image", src: gallery[0] || p.img });
  useEffect(() => {
    setActiveMedia({ type: "image", src: gallery[0] || p.img });
  }, [p.id]);
  const handleAdd = () => {
    cart.add(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  const rel = all.filter((x) => x.id !== p.id).slice(0, 3);
  return (
    <div className="pt-14 min-h-screen bg-white" style={{ direction: "rtl" }}>
      <div className="max-w-5xl mx-auto px-5 py-6 sm:py-8">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700 mb-5">
          → العودة
        </button>
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-10">
          <A>
            {activeMedia.type === "video" ? (
              <div className="relative w-full h-64 sm:h-80 rounded-2xl overflow-hidden bg-gray-950">
                {activeMedia.src.includes("youtube.com") || activeMedia.src.includes("youtu.be") ? (
                  <iframe
                    src={activeMedia.src.replace("watch?v=", "embed/")}
                    title={p.name}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video src={activeMedia.src} controls className="w-full h-full object-contain" />
                )}
              </div>
            ) : (
              <PImg img={activeMedia.src} id={p.id} size="lg" badge={p.badge} inStock={p.inStock} />
            )}
            {(gallery.length > 1 || p.video) && (
              <div className="grid grid-cols-5 gap-2 mt-3">
                {gallery.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => setActiveMedia({ type: "image", src: img })}
                    className={`h-16 rounded-xl overflow-hidden border bg-gray-50 ${activeMedia.src === img ? "border-blue-500" : "border-gray-200"}`}
                  >
                    <img src={img} alt={`${p.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
                {p.video && (
                  <button
                    onClick={() => setActiveMedia({ type: "video", src: p.video })}
                    className={`h-16 rounded-xl border flex items-center justify-center bg-gray-950 text-white text-[11px] font-bold ${activeMedia.type === "video" ? "border-blue-500" : "border-gray-200"}`}
                  >
                    فيديو
                  </button>
                )}
              </div>
            )}
          </A>
          <A delay={0.1}>
            <p className="text-xs font-bold text-blue-500 mb-1">{p.cat}</p>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">{p.name}</h1>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-2xl font-black text-gray-900">{fmt(p.price)}</span>
              {p.oldPrice && <span className="text-sm text-gray-400 line-through">{fmt(p.oldPrice)}</span>}
            </div>
            {p.description && <p className="text-sm text-gray-500 leading-relaxed mb-4">{p.description}</p>}
            {p.features.length > 0 && (
              <div className="space-y-1.5 mb-5">
                {p.features.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="w-4 h-4 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center text-[9px] font-black">✓</span>
                    {f}
                  </div>
                ))}
              </div>
            )}
            {p.inStock ? (
              <div className="space-y-2.5">
                {inCart ? (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center flex-1 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden h-11">
                      <button onClick={() => cart.updateQty(p.id, inCart.qty - 1)} className="w-11 h-full flex items-center justify-center text-gray-500 hover:bg-gray-100">
                        <Minus />
                      </button>
                      <span className="flex-1 text-center font-bold text-gray-900">{inCart.qty}</span>
                      <button onClick={() => cart.updateQty(p.id, inCart.qty + 1)} className="w-11 h-full flex items-center justify-center text-gray-500 hover:bg-gray-100">
                        <Plus />
                      </button>
                    </div>
                    <button onClick={() => cart.remove(p.id)} className="h-11 px-4 rounded-xl bg-red-50 text-red-400 hover:bg-red-100 text-sm font-semibold">
                      إزالة
                    </button>
                  </div>
                ) : (
                  <button onClick={handleAdd} className={`w-full py-3 rounded-2xl text-[15px] font-bold ${added ? "bg-green-500 text-white" : "bg-gray-900 text-white hover:bg-gray-800"}`}>
                    {added ? "تمت الإضافة" : "أضف للسلة"}
                  </button>
                )}
                <a href={waMsg(productOrderMsg(p))} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2.5 w-full py-3 rounded-2xl text-[15px] font-bold text-white" style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}>
                  <WaIco /> اطلب مباشرة عبر واتساب
                </a>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-red-50 border border-red-100 text-center">
                <p className="text-sm font-bold text-red-600 mb-1.5">هذا المنتج غير متوفر حالياً</p>
              </div>
            )}
          </A>
        </div>
        <A delay={0.15}>
          <div className="mt-14">
            <h3 className="text-lg font-black text-gray-900 mb-4">منتجات أخرى</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
              {rel.map((x) => (
                <Card key={x.id} product={x} onSelect={onSelect} />
              ))}
            </div>
          </div>
        </A>
      </div>
    </div>
  );
}

function Shop({ products, filter: init, onSelect }) {
  const [filter, setFilter] = useState(init || "الكل");
  const [search, setSearch] = useState("");
  useEffect(() => {
    if (init) setFilter(init);
  }, [init]);
  const cats = ["الكل", ...new Set(products.map((p) => p.cat).filter(Boolean))];
  const filtered = products.filter((p) => (filter === "الكل" || p.cat === filter) && (!search || p.name.includes(search) || p.cat.includes(search)));
  return (
    <div className="pt-14 min-h-screen bg-gray-50" style={{ direction: "rtl" }}>
      <div className="max-w-7xl mx-auto px-5 py-6 sm:py-8">
        <A>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 mb-1">المتجر</h1>
          <p className="text-gray-400 text-sm mb-4">{products.length} منتج</p>
          <div className="relative mb-4">
            <input type="text" placeholder="ابحث عن منتج..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-72 px-4 py-2.5 pr-9 rounded-xl bg-white border border-gray-200 text-sm focus:border-blue-400 outline-none" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">⌕</span>
          </div>
        </A>
        <A delay={0.04}>
          <div className="flex gap-1.5 flex-wrap mb-6 overflow-x-auto pb-1">
            {cats.map((c) => (
              <button key={c} onClick={() => setFilter(c)} className={`px-3.5 py-2 rounded-lg text-[12px] font-semibold whitespace-nowrap ${filter === c ? "bg-gray-900 text-white" : "bg-white text-gray-500 border border-gray-200"}`}>
                {c}
              </button>
            ))}
          </div>
        </A>
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm">لم يتم العثور على منتجات</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
            {filtered.map((p, i) => (
              <A key={p.id} delay={i * 0.025}>
                <Card product={p} onSelect={onSelect} />
              </A>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function About() {
  return (
    <div className="pt-14 min-h-screen bg-white" style={{ direction: "rtl" }}>
      <div className="max-w-5xl mx-auto px-5 py-12">
        <A>
          <p className="text-xs font-bold text-blue-500 tracking-wider mb-1.5">من نحن</p>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mb-5">قاف</h1>
          <p className="text-lg text-gray-700 leading-loose mb-5">
            بدأت قاف من فكرة بسيطة: أن يحصل البيت السوري على جهاز منزلي أصلي، عملي، وسعره واضح من دون تعب البحث أو القلق من الجودة. من حلب، نختار منتجاتنا بعناية ونركّز على الأجهزة التي يحتاجها الناس يومياً في المطبخ والمنزل، من الخلاطات والغلايات إلى ماكينات القهوة والمراوح والمكاوي.
          </p>
          <p className="text-base text-gray-600 leading-loose mb-5">
            لا نعامل المنتج كصورة وسعر فقط. نهتم بالتفاصيل التي تصنع فرقاً بعد الشراء: قوة المحرك، سهولة التنظيف، توفر القطع، وضوح الضمان، وتجربة الاستخدام داخل البيت. لهذا نفضّل عرض منتجات أقل لكن أوثق، بدل ملء المتجر بخيارات كثيرة لا نعرف قصتها.
          </p>
        </A>
        <div className="grid md:grid-cols-3 gap-3 my-8">
          {[
            { t: "اختيار مدروس", d: "نراجع المواصفات ونقارن الاستخدام الفعلي قبل عرض المنتج." },
            { t: "وضوح في السعر", d: "نحاول أن يكون السعر مفهوماً ومنافساً من دون مفاجآت عند الطلب." },
            { t: "خدمة قريبة", d: "الطلب والمتابعة عبر واتساب، مع توصيل داخل حلب وخيارات دفع سهلة." },
          ].map((item, i) => (
            <A key={item.t} delay={i * 0.05}>
              <div className="h-full p-5 rounded-2xl bg-gray-50 border border-gray-100">
                <h3 className="text-sm font-black text-gray-900 mb-2">{item.t}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{item.d}</p>
              </div>
            </A>
          ))}
        </div>
        <A delay={0.18}>
          <div className="rounded-3xl bg-gray-950 text-white p-6 sm:p-8">
            <h2 className="text-2xl font-black mb-3">ماذا نريد أن نبني؟</h2>
            <p className="text-sm sm:text-base text-gray-300 leading-loose mb-4">
              نريد أن تكون قاف مرجعاً موثوقاً للأجهزة المنزلية في حلب: مكاناً يعرف فيه العميل ما الذي يشتريه، لماذا يناسبه، وكيف يصل إليه بسرعة. ومع الوقت، نعمل على توسيع الاختيارات، تحسين تجربة الطلب، وإضافة محتوى يساعد الناس على المقارنة والاختيار بثقة.
            </p>
            <p className="text-sm sm:text-base text-gray-300 leading-loose">
              علاقتنا مع العميل لا تنتهي عند إرسال الطلب. نحن نؤمن أن التجارة الجيدة تبدأ بالثقة، وتكبر بالالتزام، وتستمر عندما يشعر العميل أن هناك من يسمعه بعد الشراء كما قبله.
            </p>
          </div>
        </A>
      </div>
    </div>
  );
}

function Delivery() {
  const sections = [
    {
      title: "طرق الدفع",
      intro: "اختر الطريقة الأنسب لك عند تأكيد الطلب. نوضح المبلغ قبل الإرسال حتى تكون كل التفاصيل واضحة.",
      items: ["كاش عند الاستلام داخل حلب", "الدفع عبر شام كاش", "تأكيد الطلب والمجموع عبر واتساب قبل التجهيز"],
    },
    {
      title: "التوصيل داخل حلب",
      intro: "نوصل الطلبات داخل مدينة حلب بطريقة سريعة ومنظمة، مع التواصل قبل الوصول لتأكيد العنوان والوقت المناسب.",
      items: ["توصيل مجاني داخل حلب", "مدة متوقعة خلال 24-48 ساعة حسب المنطقة", "إمكانية إضافة ملاحظة للسائق أو وصف قريب للعنوان"],
    },
    {
      title: "التوصيل للمحافظات",
      intro: "للطلبات خارج حلب، ننسق الشحن عبر شركات التوصيل المتاحة ونؤكد التكلفة والمدة قبل إرسال الطلب.",
      items: ["شحن إلى المحافظات السورية حسب التوفر", "تكلفة الشحن تختلف حسب المحافظة وحجم الطلب", "تغليف مناسب لحماية المنتج أثناء النقل"],
    },
    {
      title: "الاستبدال والضمان",
      intro: "نحرص أن يصلك المنتج بحالة ممتازة، ونبقى معك بعد الاستلام إذا احتجت مساعدة أو متابعة.",
      items: ["فحص المنتج عند الاستلام قدر الإمكان", "ضمان حسب نوع المنتج والماركة", "في حال وجود مشكلة، تواصل معنا مباشرة عبر واتساب"],
    },
  ];

  return (
    <div className="pt-14 min-h-screen bg-white" style={{ direction: "rtl" }}>
      <div className="max-w-5xl mx-auto px-5 py-12">
        <A>
          <p className="text-xs font-bold text-blue-500 tracking-wider mb-1.5">التوصيل والدفع</p>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">طرق الدفع والتوصيل</h1>
          <p className="text-base text-gray-600 leading-loose max-w-3xl mb-8">
            في قاف، نريد أن تكون تجربة الطلب واضحة من البداية للنهاية: السعر، طريقة الدفع، وقت التوصيل، وما يحدث بعد الاستلام. لذلك نجمع هنا أهم التفاصيل التي يحتاجها العميل قبل تأكيد طلبه.
          </p>
        </A>
        <div className="grid md:grid-cols-2 gap-3">
          {sections.map((section, i) => (
            <A key={i} delay={i * 0.06}>
              <div className="h-full p-5 rounded-2xl bg-gray-50 border border-gray-100">
                <h3 className="text-lg font-black text-gray-900 mb-2">{section.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">{section.intro}</p>
                <div className="space-y-2">
                  {section.items.map((item) => (
                    <div key={item} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="mt-1 w-4 h-4 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center text-[9px] font-black">✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </A>
          ))}
        </div>
        <A delay={0.25}>
          <div className="mt-6 rounded-3xl bg-gray-950 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black mb-2">لديك سؤال قبل الطلب؟</h2>
              <p className="text-sm text-gray-300 leading-relaxed">
                أرسل لنا اسم المنتج أو صورة منه، وسنساعدك بتأكيد السعر والتوفر وطريقة التوصيل المناسبة.
              </p>
            </div>
            <a href={waMsg(generalInquiryMsg("التوصيل والدفع"))} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl text-sm font-bold text-white" style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}>
              <WaIco s={18} /> تواصل عبر واتساب
            </a>
          </div>
        </A>
      </div>
    </div>
  );
}

function Contact() {
  const [f, sF] = useState({ name: "", phone: "", area: "", address: "", notes: "", pay: "cash" });
  const u = (k, v) => sF((p) => ({ ...p, [k]: v }));
  return (
    <div className="pt-14 min-h-screen bg-white" style={{ direction: "rtl" }}>
      <div className="max-w-4xl mx-auto px-5 py-12">
        <A>
          <p className="text-xs font-bold text-blue-500 tracking-wider mb-1.5">تواصل معنا</p>
          <h1 className="text-3xl font-black text-gray-900 mb-7">نحن هنا لمساعدتك</h1>
        </A>
        <div className="grid lg:grid-cols-2 gap-8">
          <A delay={0.06}>
            <div className="space-y-3">
              {[
                { l: "الاسم الكامل", k: "name", ph: "محمد أحمد" },
                { l: "رقم الهاتف", k: "phone", ph: "09XXXXXXXX" },
                { l: "المنطقة", k: "area", ph: "الحمدانية، العزيزية..." },
                { l: "العنوان", k: "address", ph: "بالقرب من..." },
              ].map((x) => (
                <div key={x.k}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">{x.l}</label>
                  <input placeholder={x.ph} value={f[x.k]} onChange={(e) => u(x.k, e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm focus:border-blue-400 outline-none" />
                </div>
              ))}
              <textarea placeholder="ملاحظات إضافية..." value={f.notes} onChange={(e) => u("notes", e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-sm outline-none h-16 resize-none" />
              <a
                href={waMsg(
                  [
                    "استفسار جديد من صفحة التواصل",
                    "",
                    `الاسم: ${f.name || "-"}`,
                    `رقم الهاتف: ${f.phone || "-"}`,
                    `المنطقة: ${f.area || "-"}`,
                    `العنوان: ${f.address || "-"}`,
                    `طريقة الدفع المفضلة: ${f.pay === "cash" ? "كاش" : "شام كاش"}`,
                    `ملاحظات: ${f.notes || "-"}`,
                    "",
                    "أرجو المتابعة والرد على الاستفسار.",
                  ].join("\n")
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-[15px] font-bold text-white"
                style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}
              >
                <WaIco /> إرسال عبر واتساب
              </a>
            </div>
          </A>
          <A delay={0.12}>
            <div className="space-y-3">
              {[
                { t: "العنوان", v: "حلب، سوريا" },
                { t: "واتساب", v: "+963 0949 137 836", h: WA_LINK },
                { t: "انستغرام", v: "@qaff_trading", h: SOCIAL.ig },
                { t: "فيسبوك", v: "Qaff Trading", h: SOCIAL.fb },
              ].map((c, i) => (
                <a key={i} href={c.h || "#"} target={c.h ? "_blank" : undefined} rel="noopener noreferrer" className="block p-3.5 rounded-2xl bg-gray-50 border border-gray-100 hover:border-gray-200">
                  <p className="text-[10px] text-gray-400">{c.t}</p>
                  <p className="text-sm font-bold text-gray-800">{c.v}</p>
                </a>
              ))}
            </div>
          </A>
        </div>
      </div>
    </div>
  );
}

function Footer({ goTo }) {
  return (
    <footer className="bg-gray-950 text-white py-12 px-5" style={{ direction: "rtl" }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-white text-xs" style={{ background: "linear-gradient(135deg, #1e3a8a, #3b82f6)" }}>
                Q
              </div>
              <div>
                <p className="text-sm font-black">قاف</p>
                <p className="text-[8px] text-gray-500">QAFF TRADING</p>
              </div>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed">وكيل معتمد للأجهزة المنزلية في حلب.</p>
          </div>
          <div>
            <h4 className="text-sm font-bold mb-3">روابط</h4>
            <div className="space-y-1.5">
              {[
                { id: "home", l: "الرئيسية" },
                { id: "shop", l: "المتجر" },
                { id: "about", l: "من نحن" },
                { id: "delivery", l: "التوصيل" },
                { id: "contact", l: "تواصل" },
              ].map((x) => (
                <button key={x.id} onClick={() => goTo(x.id)} className="block text-sm text-gray-400 hover:text-white">
                  {x.l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-bold mb-3">تواصل</h4>
            <div className="space-y-1.5 text-sm text-gray-400">
              <p>حلب، سوريا</p>
              <p>+963 0949 137 836</p>
              <p>@qaff_trading</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800/50 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[10px] text-gray-600">© 2026 قاف تريدنغ — جميع الحقوق محفوظة</p>
          <p className="text-[10px] text-gray-700">صُنع في حلب</p>
        </div>
      </div>
    </footer>
  );
}

function FloatWA() {
  return (
    <a href={waMsg(generalInquiryMsg("زر واتساب العائم"))} target="_blank" rel="noopener noreferrer" className="fixed bottom-5 left-5 z-50 w-[52px] h-[52px] rounded-full flex items-center justify-center text-white shadow-2xl shadow-green-600/25 transition-transform duration-200 hover:scale-110 active:scale-95" style={{ background: "linear-gradient(135deg, #25D366, #128C7E)" }}>
      <WaIco s={24} />
    </a>
  );
}

function QaffApp() {
  const { products, loading, images, source } = useProducts();
  const [page, setPage] = useState("home");
  const [sel, setSel] = useState(null);
  const [sf, setSf] = useState(null);

  const goTo = useCallback((p) => {
    setPage(p);
    setSel(null);
    setSf(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  const pick = useCallback((p) => {
    setSel(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  const goShop = useCallback((c) => {
    setPage("shop");
    setSf(c);
    setSel(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 z-[100] bg-white flex items-center justify-center flex-col gap-3" style={{ fontFamily: "'Cairo',sans-serif" }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-base" style={{ background: "linear-gradient(135deg, #070d1f, #1e3a8a)", animation: "pulse 1.5s ease-in-out infinite" }}>
          Q
        </div>
        <p className="text-sm text-gray-400">جاري تحميل المنتجات...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Cairo','IBM Plex Sans Arabic',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap');
        @keyframes marquee{0%{transform:translateX(0)}100%{transform:translateX(-33.33%)}}
        .animate-marquee{animation:marquee 28s linear infinite}
        .line-clamp-2{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
        *{-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}
        input,textarea,button,a{font-family:inherit}
      `}</style>

      <Nav page={page} goTo={goTo} />
      <div className="fixed bottom-3 right-3 z-[80] px-2.5 py-1 rounded-full bg-gray-950/70 text-white text-[10px]" style={{ direction: "rtl" }}>
        مصدر المنتجات: {source === "sheet" ? "Google Sheet" : "بيانات تجريبية"}
      </div>

      {sel ? (
        <Detail product={sel} all={products} onBack={() => setSel(null)} onSelect={pick} />
      ) : (
        <>
          {page === "home" && (
            <>
              <Hero images={images} />
              <Strip />
              <Cats onCat={goShop} images={images} products={products} onSelect={pick} />
              <PGrid
                products={products}
                onSelect={pick}
                title="الأكثر طلباً في حلب"
                sub="منتجات مميزة"
                limit={6}
                action={
                  <button
                    onClick={() => goTo("shop")}
                    className="px-7 py-3 rounded-2xl bg-gray-900 text-white text-sm font-bold hover:bg-gray-800 transition-colors"
                  >
                    عرض كل المنتجات
                  </button>
                }
              />
              <Trust />
              <Wholesale />
              <Social />
            </>
          )}
          {page === "shop" && <Shop products={products} filter={sf} onSelect={pick} />}
          {page === "about" && <About />}
          {page === "delivery" && <Delivery />}
          {page === "contact" && <Contact />}
          {page === "wholesale" && (
            <div className="pt-14">
              <Wholesale />
              <Contact />
            </div>
          )}
        </>
      )}

      <Footer goTo={goTo} />
      <FloatWA />
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <QaffApp />
    </CartProvider>
  );
}
