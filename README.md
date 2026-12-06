# mohef-content-studio — Studio Video Programatik Mohef Tech

Studio produksi video berbasis kode: video promosi dan konten edukasi dibuat dengan React dan dirender frame-by-frame lewat Remotion, sehingga teks, animasi, dan adegan 3D selalu konsisten dan mudah diubah — tanpa membuka aplikasi edit video.

## Hasil yang Sudah Dibuat

- **Company profile Mohef Tech** (`CpMohefTech`, vertikal 1080×1920, 60 fps): 5 scene — Home, Services, SearchModal, TrustProcess, dan ContactCTA.
- **Promo ruang 3D** (`PromoRuang3D`, vertikal 1080×1920, 30 fps): 4 scene — Hook, Layout, Lighting, dan CTA — memakai Three.js.
- **MohefTechV2** — iterasi terbaru video company profile.
- **Episode 1: Kelistrikan** (`Ep1Kelistrikan`, 5 scene): Hook X-Ray, Fondasi Daya, Stopkontak, Proteksi UPS, dan Manajemen Kabel — konten edukasi kelistrikan untuk seri video Mohef Tech.
- **IsoPromo** (`IsoPromo`, 1920×1080, 30 fps): scene promo isometrik.

Daftar lengkap komposisi ada di `src/Root.tsx`; tiap video tinggal di `src/videos/`.

## Kenapa Video Dibuat dengan Kode

- **Konsisten:** warna, font, dan layout mengikuti komponen yang sama di semua video.
- **Mudah direvisi:** ubah teks atau angka di satu tempat, render ulang — tidak perlu mengedit ulang timeline.
- **Terukur:** durasi tiap scene didefinisikan sebagai data, bukan tebakan di timeline.
- **3D nyata:** adegan tiga dimensi dirender dengan Three.js lewat `@remotion/three`.

## Stack

Remotion 4.0.540, React 19, TypeScript, Three.js (`@remotion/three`), Lucide icons. Node.js ^20.19.0, ^22.13.0, atau >=24.

## Perintah

```bash
npm install
npm run dev
npx remotion render CpMohefTech out/video.mp4
npm run build
npm run lint
```

Keterangan: `npm run dev` membuka Remotion Studio untuk preview; `npx remotion render` me-render satu komposisi; `npm run build` membuat bundle; `npm run lint` menjalankan eslint dan tsc.

Hasil render tidak masuk repository (folder `out/` di-gitignore) — video jadi dibagikan terpisah.

## Butuh Video Seperti Ini?

Mohef Tech memproduksi video promosi dan konten edukasi programatik untuk brand dan usaha: company profile, promo produk, dan seri edukasi. Ceritakan kebutuhan video Anda lewat WhatsApp: [Hubungi Mohef Tech](https://wa.me/6282336744354).
