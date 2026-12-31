### PUSTAKA KOMPONEN & SFX MOTION-CRAFT (SIAP PAKAI)

Di proyek ini sudah tersedia pustaka animasi & SFX yang sudah teruji di `src/lib/motion-craft/` dan `public/audio/sfx/`.
SEBELUM membuat scene/animasi baru:

1. Baca `src/lib/motion-craft/KATALOG-AI.md` untuk melihat daftar lengkap 38 komponen animasi, props kustomisasi warna (`surfaceColor`, `textColor`, `accentColor`, `tintColor`), serta daftar 65 file SFX.
2. Impor komponen langsung dari satu pintu `src/lib/motion-craft`:
   - 3D Layouts: `Coverflow3D`, `FerrisWheelCards`, `CubeRoll3D`, `CylinderCards3D`, `HelixCards3D`, `SphereCards3D`, `ZDepthTunnel`, `Clean3DCardFace`
   - Grid: `BentoGridReveal`, `ExplodeToGrid`, `LayoutMorphGridToCarousel`, `MasonryZoomDetail`, `GridRecapZoomOut`
   - Interaksi Kartu: `CardStackSwipe`, `FanSpreadCards`, `PolaroidDropTable`, `CardFlip3D`, `PageCurlCard`, `PageTurnBook`, `AccordionFoldCard`
   - Tipografi & Teks: `TypeText`, `FlyText`, `AnimatedProgressBar`, `BottomSubtitleBar`
   - UI & Kursor: `AnimatedCursor`, `AuthenticBrowserWindow`, `AuthenticTerminalWindow`, `ChatAppShell`, `MacDesktopChrome`
   - Kamera, Transisi & SFX: `CameraRig`, `ParallaxLayer`, `SeamlessSceneShell`, `SharedElementMorph`, `SfxCue`, `ProceduralBackground`, `BrandLogo`, `CustomSVGIcon`
3. Untuk efek suara tambahan, gunakan `<SfxCue frame={...} sfx="nama-sfx" volume={0.5} />` yang mengambil file dari `public/audio/sfx/<nama-sfx>.wav`.
4. Jangan mengubah isi file di dalam `src/lib/motion-craft/`. Atur warna, ukuran, dan konten lewat props.

### STRUKTUR PROYEK & ASET
1. Stack: Remotion, React, TypeScript, Three.js lewat `@remotion/three`, lucide-react. Format vertikal 1080x1920, 30 fps.
2. `src/videos/` berisi satu folder per konten, diberi nomor urut. Pola episode: satu file komponen besar + `index.tsx`, rangkaian scene memakai `Series.Sequence`, komposisi didaftarkan di `src/Root.tsx`.
3. `src/engine/` dan `src/lib/motion-craft/` adalah aset bersama. Pakai ulang dulu sebelum membuat baru, jangan ubah isi motion-craft.
4. `public/audio/` berisi SFX, musik, dan VO per scene beserta word-timing JSON. SFX dipakai lewat `SfxCue` tanpa ekstensi, volume kecil di bawah VO. Musik fade in 45 frame, fade out 90 frame.
5. `public/fonts/` berisi Poppins SemiBold dan ExtraBold.
6. Sebelum menyebut path atau CompositionId tertentu, cek dulu keberadaannya di folder proyek ini. Jangan mengarang nama file, komponen, atau aset.

### SKILL REMOTION

Skill resmi Remotion tersedia lokal di `.agents/skills`. Baca dan pakai skill yang relevan dengan pekerjaan, jangan memuat semuanya sekaligus. Kalau ragu skill mana yang tepat, mulai dari `remotion-best-practices` sebagai pengarah ke skill khusus.

Pemakaian rutin untuk konten:
- `remotion-markup` — acuan utama menulis scene: komposisi, animasi, layout, tipografi, elemen media, efek, audio, font, dan timing.
- `remotion-captions` — bantuan teknis caption/subtitle. Standar proyek tetap berlaku: VO per scene, word-timing JSON, dan BottomSubtitleBar.
- `remotion-docs` — cek dokumentasi dan API Remotion terkini sebelum menebak nama komponen, props, atau cara pakai paket.
- `remotion-create` — membuat komposisi atau episode baru mengikuti pola folder dan registrasi yang sudah ada di proyek ini, bukan membuat proyek baru dari nol.

Pemakaian hanya bila pekerjaannya memang membutuhkannya:
- `remotion-studio` — membuka Studio untuk preview, hanya bila diperintahkan. Aturan eksekusi proyek tetap berlaku: studio mati selama kerja dan preview dijalankan sendiri oleh pemilik proyek kecuali ada perintah lain.
- `remotion-render` — render video atau still, hanya bila diperintahkan. Perintah dan flag render mengikuti standar render proyek ini, termasuk `--gl=angle --concurrency=2`.
- `remotion-interactivity` — bila elemen perlu bisa dipilih atau diedit di Studio.
- `remotion-maps` — bila scene memakai peta, rute, marker, atau data geografis.
- `remotion-multimedia` — bila perlu menangani metadata atau pengolahan audio/video di browser.
- `remotion-saas` — bila pekerjaan menyangkut aplikasi atau integrasi produk berbasis Remotion, bukan konten rutin.
- `remotion-license` — bila ada pertanyaan lisensi Remotion. Jangan membeli, mengubah, atau mengelola lisensi tanpa perintah.
- `remotion-upgrade` — hanya bila diperintahkan meng-upgrade Remotion dan dependensi terkait. Jangan mengubah versi paket atas inisiatif sendiri.

Urutan aturan: perintah pemilik proyek dan AGENTS.md ini mengalahkan saran umum skill. Skill tidak mengubah aturan terkunci proyek, termasuk pemakaian ulang komponen motion-craft lewat props tanpa mengubah isi foldernya, standar VO dan subtitle, standar render, aturan eksekusi agent, serta standar konten dan end card Mohef Tech. Bila skill yang disebut tidak ditemukan di `.agents/skills`, laporkan apa adanya dan jangan memasang, memperbarui, atau menghapus skill tanpa perintah.

## Standar Kualitas 3D dan Produksi Terbaru

Delapan poin kualitas 3D ini terikat di semua konten, takarannya sama persis video CCTV kabel vs tanpa kabel yang sudah disetujui, tidak boleh turun kelas. Terapkan yang menaikkan kualitas scene itu, yang tidak perlu boleh tidak dipakai, jangan korbankan keterbacaan teks dan subtitle:

- detailed geometry: bentuk benda detail dan proporsional, bukan balok kasar
- PBR materials: material roughness/metalness dan tekstur nyata, marmer jadi marmer, logam jadi logam
- global illumination: environment lighting dan ambient occlusion lembut, cahaya memantul alami antar permukaan
- wet reflections secukupnya: lantai reflektif, terutama scene malam dan jalan depan toko
- volumetric light halus: kerucut cahaya tembus pandang untuk lampu, sinar matahari, dan kerucut pandang CCTV
- depth of field sangat halus: blur fokus kamera tipis, teks dan subtitle tetap terbaca
- emissive + bloom lembut: lampu, layar, dan indikator berpendar, tidak beleber
- color grading: tone mapping sinematik konsisten palet Mohef Tech di semua scene

Keputusan produksi yang berlaku:

- Durasi konten boleh lebih dari 60 detik, maksimal 1 menit 30 detik.
- VO mengikuti visual termasuk jedanya. Tiap shoot angle diberi jeda sekitar 1 detik bila ada yang harus dilihat dulu, VO diberi jeda napas antar frasa mengikuti perpindahan visual, jangan gupuh.
- Tangan POV menggenggam HP boleh tampil selama terlihat alami, jari bersegmen melingkungi HP dan ibu jari mengklik saat aksi. Tangan animasi lain hanya muncul saat aksi tap/klik/scan, lalu hilang, tidak ada jari diam mengambang di depan layar.
- Revisi scene hanya bagian yang disebut yang dibuat ulang. Bagian yang sudah disetujui, VO, dan subtitle tidak disentuh.
- Urutan shoot di dalam scene dimulai dari tempat atau subjek akhir scene sebelumnya supaya sambungan antar-scene mulus. Transisi antar-scene wajib sesuai, nyambung, dan smooth, sambungannya disebut satu-satu di prompt penyatuan.

### STANDAR VO & SUBTITLE
1. VO edge-tts `id-ID-ArdiNeural`, rate -6%, dibuat per scene.
2. Durasi scene = durasi VO + 0,9 detik.
3. Subtitle dari word-timing lewat `BottomSubtitleBar`.
4. Pelafalan: IT aiti, AI e ai, website websaet, pages pejez. Subtitle tetap menampilkan tulisan aslinya.

ATURAN EKSEKUSI AGENT
Setiap akan eksekusi, kill semua proses yang berjalan di terminal dulu biar tidak bentrok.
Studio mati selama kerja. Jangan jalankan studio atau preview, Sinuwun yang menjalankan dan cek sendiri di Safari.
Jangan render kecuali Sinuwun suruh. Bila disuruh render, pakai perintah render wajib di atas.
Tanpa komentar hijau panjang. Tanpa cek snapshot WebGL.
Selesai tanpa ringkasan dan tanpa penjelasan pekerjaan. Akhiri dengan satu pesan persis: Selesai, preview silakan dijalankan sendiri

STANDAR KONTEN MOHEF TECH
Sekitar 60 detik boleh lebih tapi tidak lebih dari 1 menit 30 detik, maksimal 5 scene, vertikal. Isi penting di tengah area aman. Tanpa label episode/part/scene.
Bahasa sasaran inklusif, misalnya perusahaan atau usahamu. Bukti kerja nyata, bukan ceramah fitur. Jangan karang angka, pengguna, atau testimoni.
Tangan animasi hanya saat aksi tap/klik, lalu hilang.
CTA bersama Mohef Tech. End card wajib: MOHEF TECH, Konsultasi Dulu Gratis, moheftech.pages.dev, Instagram moheftech, TikTok moheftech_, WhatsApp 082336744354.

### STANDAR RENDER & VERIFIKASI VISUAL (MACOS / 3D WEBGL)
1. **Perintah Render Wajib:** Setiap kali menjalankan render MP4 (baik video penuh maupun per-scene), selalu gunakan *Chrome Headless Shell* bawaan Remotion dengan flag WebGL `angle` dan batasan CPU `concurrency=2`:
   ```bash
   npx remotion render <CompositionId> out/<NamaFile>.mp4 --gl=angle --concurrency=2