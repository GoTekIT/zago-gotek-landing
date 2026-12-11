# Zago Care Landing Page — `zago.gotek.asia`

Landing page chính thức của **Zago Care v2.0.0** thuộc hệ sinh thái công nghệ **GoTek** (`gotek.asia`) & **Go Media Vietnam**.

## Đặc điểm nổi bật
- **Đồng bộ 100% bộ nhận diện GoTek**: Bảng màu Navy `#0A1A4F`, Cobalt Blue `#0057E1`, Sky Cyan `#37C1F0`, Snow `#FAFBFD`, self-hosted font **Be Vietnam Pro** (WOFF2), floating white pill header và sky-blue CTA footer.
- **Tối ưu SEO toàn diện**: Pre-rendered static HTML5 (zero JS render-blocking), Canonical, Hreflang, Open Graph `1200×630`, Twitter Card, `robots.txt`, `sitemap.xml` (kèm image sitemap), và JSON-LD `@graph` (`Organization`, `WebSite`, `WebPage` + `speakable`, `SoftwareApplication`, `HowTo`, `FAQPage`, `BreadcrumbList`).
- **Tối ưu GEO (Generative Engine Optimization)**: Cung cấp `llms.txt` và `llms-full.txt` chuẩn `llmstxt.org`, mở quyền crawl cho các AI Search Engine (`OAI-SearchBot`, `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`), bảng so sánh kiến trúc và FAQ ngữ nghĩa.
- **Sẵn sàng deploy trên Vercel & cPanel**: Đã cấu hình sẵn `vercel.json` (clean URLs, security headers, immutable caching) và `.htaccess`.

## Deploy lên Vercel (Zero-Config)
1. Truy cập [Vercel Dashboard](https://vercel.com/new) và import repository này.
2. **Framework Preset**: chọn `Other` (Static HTML), giữ nguyên **Root Directory** = `./`, **Build Command** để trống, **Output Directory** để trống.
3. Nhấn **Deploy**.
4. Vào **Settings → Domains** và thêm custom domain `zago.gotek.asia`, sau đó trỏ bản ghi DNS `CNAME` của `zago` về `cname.vercel-dns.com`.
