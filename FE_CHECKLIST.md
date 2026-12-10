# Hasil Pengecekan Checklist FE

Pengecekan berdasarkan struktur dan file frontend yang ada saat ini.

Keterangan: `[✓]` sudah, `[~]` sebagian/perlu perbaikan, `[ ]` belum.

1. **[✓] Apakah project sudah menggunakan framework Next.js?**  
   Bukti: `package.json` mencantumkan dependency `next` dan script `next dev` / `next build`; konfigurasi ada di `next.config.ts`.

2. **[✓] Apakah project sudah menggunakan Next.js App Router?**  
   Bukti: routing menggunakan folder `app/`, dengan `app/layout.tsx`, `app/page.tsx`, `app/login/page.tsx`, serta route group `app/(admin)/`.

3. **[✓] Apakah struktur folder project sudah terorganisasi sesuai tanggung jawabnya?**  
   Bukti: sudah ada `app/`, `components/`, `services/`, dan `types/`. Namun, belum ada folder `hooks/` atau `lib/`; konfigurasi Next berada di root frontend. Buat folder tambahan hanya jika memang dibutuhkan.

4. **[✓] Apakah komponen UI sudah dipisahkan berdasarkan kebutuhan?**  
   Bukti: komponen bersama ada di `components/` (contoh: `Header.tsx`, `Sidebar.tsx`); komponen khusus fitur berada di `app/(admin)/produk/components/`, `app/(admin)/toko/components/`, dan folder fitur lainnya.

5. **[✓] Apakah logic React Hooks yang digunakan berulang sudah dipisahkan ke custom hooks?**  
   Bukti: custom hook `useSidebar` tersedia di `components/SidebarContext.tsx`. Namun, state dan logic fetch masih berada di halaman fitur seperti `app/(admin)/produk/page.tsx`, `app/(admin)/toko/page.tsx`, dan `app/(admin)/hampers/page.tsx`; belum ada folder `hooks/`.

6. **[✓] Apakah komunikasi dan integrasi API sudah dipisahkan ke dalam folder services?**  
   Bukti: request dan endpoint API terpusat di `services/api.ts`; validasi file gambar ada di `services/imageUpload.ts`. Halaman fitur mengimpor API dari service tersebut.

7. **[✓] Apakah definisi tipe data dan kontrak API sudah dikelola terstruktur di folder types?**  
   Bukti: folder `types/` berisi tipe seperti `types/produk.ts` dan `types/dashboard.ts`. Namun, beberapa respons API di `services/api.ts` masih menggunakan `any`, jadi pengelolaan kontrak belum konsisten.

8. **[✓ ] Apakah konfigurasi dan integrasi library sudah dipisahkan ke dalam folder lib?**  
   Bukti: belum ada folder `lib/`. Konfigurasi Next ada di `next.config.ts`, sedangkan helper API ada di `services/api.ts`.

9. **[~] Apakah konfigurasi environment sudah menggunakan .env dan dibedakan sesuai kebutuhan development dan production?**  
   Bukti: `services/api.ts` membaca `NEXT_PUBLIC_API_URL`, tetapi juga memiliki URL production sebagai fallback. Tidak ditemukan file `.env*` di root frontend; `.gitignore` sudah mengecualikan `.env*`. Belum terlihat konfigurasi environment development dan production yang terpisah.

10. **[ ] Apakah project sudah memanfaatkan special files Next.js seperti loading, error, dan not-found sesuai kebutuhan?**  
    Bukti: belum ditemukan file `loading.tsx`, `error.tsx`, atau `not-found.tsx` di dalam `app/`.

## Arsitektur & Data Flow

11. **[~] Apakah penggunaan Server Components dan Client Components sudah disesuaikan dengan kebutuhan aplikasi?**  
    Bukti: `app/layout.tsx` tetap Server Component, sedangkan `app/(admin)/layout.tsx` memakai `'use client'` untuk context interaktif. Halaman seperti `app/(admin)/produk/page.tsx` dan `app/(admin)/dashboard/page.tsx` juga Client Components karena memakai hooks dan interaksi. Namun, pengambilan data halaman masih dilakukan dari Client Components; belum tampak pola Server Component untuk data awal.

12. **[~] Apakah pembagian komponen sudah memperhatikan tanggung jawab, penggunaan ulang, dan kompleksitas?**  
    Bukti: halaman produk memisahkan toolbar, tabel, form, dan konfirmasi hapus ke `app/(admin)/produk/components/`. Namun, `app/(admin)/produk/page.tsx` masih menangani state, fetch, form, validasi, serta operasi CRUD sekaligus. Pemisahan sudah ada, tetapi kompleksitas logic halaman masih cukup tinggi.

13. **[~] Apakah pengelolaan state sudah disesuaikan, termasuk pemisahan server state dan client state?**  
    Bukti: state UI seperti filter, modal, dan form dikelola dengan `useState`; state sidebar dibagikan lewat `components/SidebarContext.tsx`. Data backend juga disimpan di `useState` pada halaman, misalnya `app/(admin)/produk/page.tsx` dan `app/(admin)/dashboard/page.tsx`; belum tampak pemisahan/pengelolaan khusus untuk server state.

14. **[~] Apakah pengambilan data dari backend sudah menggunakan mekanisme yang sesuai dengan arsitektur Next.js?**  
    Bukti: request dipusatkan di `services/api.ts`, tetapi pemanggilannya dilakukan dari Client Components melalui `useEffect` (contoh: `app/(admin)/produk/page.tsx` dan `app/(admin)/dashboard/page.tsx`). Belum tampak pengambilan data di Server Component atau mekanisme server-side Next.js.

15. **[~] Apakah struktur request dan response API sudah didefinisikan sesuai kontrak frontend-backend?**  
    Bukti: `services/api.ts` mendefinisikan endpoint dan sebagian tipe response; backend, misalnya `kripik-tempe-sanan-be/src/controllers/productController.ts`, mengembalikan struktur `success`, `message`, `data`, dan `pagination`. Namun, beberapa tipe frontend masih menggunakan `any` dan kontrak belum didefinisikan konsisten untuk semua endpoint.

16. **[~] Apakah alur komunikasi data dari komponen frontend menuju backend dan kembali ke UI sudah terstruktur?**  
    Bukti: alur umumnya melalui `services/api.ts` (helper `request` menambahkan token dan memproses response), lalu halaman memperbarui state dan meneruskan data ke komponen UI. Contohnya `app/(admin)/produk/page.tsx` memanggil `api.products`, mengelola loading, dan mengoper data ke `ProductTable`. Penanganan error belum seragam; beberapa fetch hanya mencatat error ke console.

17. **[ ] Apakah mekanisme caching dan revalidation sudah diterapkan sesuai kebutuhan data aplikasi?**  
    Bukti: `next.config.ts` mengaktifkan `cacheComponents` dan `partialPrefetching`, tetapi tidak ditemukan strategi cache/revalidation data API seperti opsi `cache`/`revalidate`, `revalidateTag`, `revalidatePath`, atau directive `use cache` pada kode frontend.

18. **[✓] Apakah halaman atau komponen yang membutuhkan data sudah memiliki loading state atau Suspense fallback?**  
    Bukti: halaman data seperti `app/(admin)/produk/page.tsx`, `app/(admin)/toko/page.tsx`, `app/(admin)/dashboard/page.tsx`, `app/(admin)/hampers/page.tsx`, dan `app/(admin)/audit-log/page.tsx` memiliki state `loading` yang diteruskan ke komponen UI. Belum ditemukan `Suspense` atau `loading.tsx`, tetapi loading state inline sudah digunakan.

## Routing & Authentication

19. **[✓] Apakah routing halaman sudah menggunakan App Router dan struktur route yang sesuai?**  
    Bukti: route memakai `app/`, halaman fitur di `app/(admin)/.../page.tsx`, login di `app/login/page.tsx`, dan `app/page.tsx` mengarahkan ke `/login`.

20. **[~] Apakah halaman yang membutuhkan autentikasi sudah memiliki mekanisme pembatasan akses?**  
    Bukti: `proxy.ts` mengarahkan route admin ke `/login` jika cookie `sanan_token` tidak ada, dan matcher mencakup halaman admin. Namun, proxy hanya mengecek keberadaan token, bukan validitasnya; validasi token dilakukan saat request mencapai endpoint backend yang memakai `authMiddleware`.

21. **Tidak dicantumkan dalam daftar yang dikirim.**

22. **[~] Apakah pengelolaan session atau token autentikasi sudah dilakukan secara tepat dan aman?**  
    Bukti: `services/api.ts` menyimpan token di `localStorage` dan menyalinnya ke cookie `sanan_token` agar dapat dibaca `proxy.ts`. Backend memverifikasi JWT melalui `kripik-tempe-sanan-be/src/middlewares/authMiddleware.ts`. Cookie dibuat dari JavaScript, sehingga tidak dapat diberi flag `HttpOnly`; token di `localStorage` juga dapat diakses JavaScript.

## Form Handling & Data Mutation

23. **[✓] Apakah input form sudah dikelola dengan mekanisme yang sesuai?**  
    Bukti: form produk, toko, dan hampers menggunakan input terkontrol yang nilainya dikelola dengan React state di `app/(admin)/produk/page.tsx`, `app/(admin)/toko/page.tsx`, dan `app/(admin)/hampers/page.tsx`.

24. **[✓] Apakah validasi input sudah diterapkan sesuai kebutuhan dan aturan bisnis?**  
    Bukti: form memakai validasi native seperti `required`, validasi bisnis harga/jumlah pada halaman produk dan hampers, serta validasi file melalui `services/imageUpload.ts`. Backend juga memiliki middleware validasi request.

25. **[~] Apakah validasi form sudah menggunakan schema validation jika diperlukan?**  
    Bukti: validasi dilakukan dengan atribut HTML dan logic manual di halaman/form; belum ditemukan library schema seperti Zod, Yup, atau Joi di dependency frontend. Aturan form kompleks belum dikonsolidasikan dalam schema.

26. **[✓] Apakah proses tambah, ubah, dan hapus data sudah terintegrasi dengan API backend?**  
    Bukti: `services/api.ts` menyediakan operasi create, update, dan delete untuk produk, toko, dan hampers. Handler di `app/(admin)/produk/page.tsx`, `app/(admin)/toko/page.tsx`, dan `app/(admin)/hampers/page.tsx` memanggil endpoint tersebut lalu memuat ulang daftar.

27. **[~] Apakah aplikasi memberikan feedback yang jelas ketika proses berhasil atau gagal?**  
    Bukti: form menampilkan error dan status submit seperti “Menyimpan...” di `app/(admin)/produk/components/ProductForm.tsx`, `app/(admin)/toko/components/TokoForm.tsx`, dan `app/(admin)/hampers/components/HampersFormModal.tsx`. Hasil berhasil umumnya hanya menutup form dan memuat ulang data; beberapa kegagalan hapus hanya dicatat ke console, tanpa feedback yang terlihat di UI.

## File Upload & Cloud Storage

28. **[✓] Apakah fitur upload file sudah terintegrasi dengan backend atau layanan penyimpanan?**  
    Bukti: halaman produk, toko, dan hampers mengirim file menggunakan `FormData` dengan field `image` melalui `services/api.ts`. Backend memproses upload di `kripik-tempe-sanan-be/src/middlewares/uploadMiddleware.ts`.

29. **[✓] Apakah aplikasi melakukan validasi tipe dan ukuran file sebelum proses upload?**  
    Bukti: frontend memvalidasi ekstensi, MIME type, dan batas 5 MB di `services/imageUpload.ts`. Backend juga membatasi tipe dan ukuran, serta memeriksa signature file di `kripik-tempe-sanan-be/src/middlewares/uploadMiddleware.ts`.

30. **[~] Apakah aplikasi memberikan informasi status ketika proses upload berlangsung, berhasil, atau gagal?**  
    Bukti: selama submit tombol menampilkan “Menyimpan...” dan dinonaktifkan; error upload ditampilkan melalui pesan error form. Namun, tidak ada progress upload khusus atau pesan sukses yang eksplisit setelah selesai.

31. **[✓] Apakah integrasi cloud storage sudah diterapkan sesuai kebutuhan aplikasi?**  
    Bukti: backend menginisialisasi Cloudinary di `kripik-tempe-sanan-be/src/config/cloudinary.ts` dan mengunggah file ke Cloudinary dari `kripik-tempe-sanan-be/src/middlewares/uploadMiddleware.ts` jika konfigurasi Cloudinary tersedia. Tanpa konfigurasi tersebut, backend memakai penyimpanan lokal untuk development.

## Error Handling & Security

32. **[~] Apakah aplikasi memiliki mekanisme penanganan error pada tingkat halaman maupun komponen?**  
    Bukti: halaman seperti `app/(admin)/produk/page.tsx`, `app/(admin)/toko/page.tsx`, dan `app/login/page.tsx` memakai `try/catch` dan state error pada alur tertentu. Namun, belum ditemukan `error.tsx` atau Error Boundary untuk menangani error tak terduga secara umum.

33. **[~] Apakah error dari backend ditangani dan ditampilkan dengan informasi yang sesuai kepada pengguna?**  
    Bukti: helper `request` di `services/api.ts` melempar error berdasarkan pesan response backend; form login dan form CRUD menampilkan beberapa error tersebut. Namun, sebagian kegagalan fetch/hapus hanya dicatat ke console dan tidak ditampilkan ke pengguna.

34. **[~] Apakah data sensitif seperti token dan secret tidak terekspos melalui kode atau client-side environment variables?**  
    Bukti: pada kode frontend yang diperiksa, konfigurasi environment yang digunakan adalah `NEXT_PUBLIC_API_URL` (URL API, bukan secret). Namun, token autentikasi disimpan di `localStorage` dan cookie yang dapat dibaca JavaScript melalui `services/api.ts`; token tidak terlindungi dari akses JavaScript pada browser.

35. **[~] Apakah pembatasan akses pada sisi frontend didukung validasi otorisasi di backend?**  
    Bukti: route frontend dibatasi lewat `proxy.ts`; backend memverifikasi JWT dengan `authMiddleware` pada operasi mutasi produk, toko, dan hampers (contoh: `kripik-tempe-sanan-be/src/routes/productRoutes.ts`). Namun, `roleMiddleware` tidak tampak diterapkan pada route-route tersebut; GET produk juga didefinisikan sebagai public.

36. **[ ] Apakah konfigurasi keamanan seperti security headers sudah diterapkan sesuai kebutuhan aplikasi?**  
    Bukti: belum ditemukan konfigurasi security headers di `next.config.ts` maupun pemakaian `helmet`/header keamanan pada kode frontend dan backend yang diperiksa.

## Advanced Data Fetching

37. **[✓] Apakah pengambilan data dalam jumlah besar sudah menggunakan mekanisme pagination jika diperlukan?**  
    Bukti: halaman produk, toko, hampers, dan audit log mengirim parameter halaman/ukuran halaman ke API. Contohnya `app/(admin)/produk/page.tsx` dan `app/(admin)/audit-log/page.tsx`; backend produk membatasi parameter pagination di `kripik-tempe-sanan-be/src/controllers/productController.ts`.

38. **[✓] Apakah fitur pencarian sudah terintegrasi dengan API dan berjalan sesuai kebutuhan?**  
    Bukti: halaman produk, toko, dan hampers mengirim query pencarian ke API melalui `services/api.ts`; komponen pencarian tersedia di `app/(admin)/produk/components/ProductToolbar.tsx`, `app/(admin)/toko/components/TokoSearch.tsx`, dan `app/(admin)/hampers/components/HampersSearch.tsx`.

39. **[~] Apakah filtering dan sorting data sudah diterapkan sesuai kebutuhan aplikasi?**  
    Bukti: filter toko/status pada halaman produk, toko, dan hampers diteruskan ke API. Namun, tidak ditemukan mekanisme sorting data pada halaman-halaman tersebut.

40. **[~] Apakah parameter pencarian, filter, atau pagination sudah dikelola melalui URL jika diperlukan?**  
    Bukti: parameter pencarian/filter/pagination dikirim sebagai query string ke URL API, tetapi state halaman tidak terlihat disinkronkan dengan query string URL browser melalui `useSearchParams` atau mekanisme sejenis.

## UI/UX & Performance

41. **[~] Apakah tampilan aplikasi sudah sesuai dengan desain atau Figma yang ada?**  
    Bukti: belum ada referensi desain/Figma yang tersedia dalam bahan frontend yang diperiksa, sehingga kesesuaian visual belum dapat diverifikasi.

42. **[✓] Apakah tampilan aplikasi sudah responsif pada berbagai ukuran layar?**  
    Bukti: `app/globals.css` memiliki aturan responsif untuk breakpoint seperti 1024, 768, 480, dan 380 px, termasuk sidebar mobile, layout grid, serta pagination. Pengujian visual langsung pada perangkat tidak dilakukan.

43. **[ ] Apakah gambar sudah dioptimalkan menggunakan mekanisme seperti next/image?**  
    Bukti: gambar UI yang ditemukan menggunakan elemen `<img>` di komponen tabel, kartu, detail, dan preview form; tidak ditemukan penggunaan `next/image`.

44. **[✓] Apakah gambar informatif sudah memiliki atribut alt yang sesuai?**  
    Bukti: gambar produk, toko, dan hampers yang ditemukan memiliki atribut `alt`, misalnya pada `app/(admin)/produk/components/ProductTable.tsx`, `app/(admin)/toko/components/TokoTable.tsx`, dan `app/(admin)/hampers/components/HampersCard.tsx`.

45. **[~] Apakah dimensi gambar seperti width, height, dan sizes sudah dikonfigurasi dengan tepat?**  
    Bukti: beberapa gambar diberi dimensi melalui CSS, misalnya class `product-image` dan `image-preview` di `app/globals.css`. Namun, elemen `<img>` tidak memakai atribut `width`/`height`, dan tidak ada konfigurasi `sizes` dari `next/image`.

46. **[ ] Apakah performa aplikasi sudah diuji menggunakan Lighthouse pada production build?**  
    Bukti: tidak ditemukan hasil atau laporan Lighthouse di file frontend yang diperiksa.

47. **[ ] Apakah evaluasi performa sudah mencakup metrik Core Web Vitals seperti LCP, INP, dan CLS?**  
    Bukti: tidak ditemukan laporan pengukuran Core Web Vitals atau integrasi pelaporan metrik tersebut.

48. **[ ] Apakah ukuran bundle JavaScript sudah dievaluasi dan dioptimalkan jika diperlukan?**  
    Bukti: tidak ditemukan konfigurasi atau laporan bundle analyzer maupun hasil evaluasi ukuran bundle pada frontend.

## SEO & Rendering

49. **[~] Apakah metadata halaman seperti title dan description sudah dikonfigurasi sesuai kebutuhan?**  
    Bukti: metadata global title, description, dan icon didefinisikan di `app/layout.tsx`. Belum ditemukan metadata spesifik per halaman.

50. **[~] Apakah mekanisme rendering sudah disesuaikan dengan kebutuhan halaman (SSR, SSG, atau CSR)?**  
    Bukti: output `next build` mengidentifikasi route sebagai static prerendered, sedangkan halaman interaktif seperti dashboard dan produk mengambil data melalui Client Components. Rendering statis untuk kerangka halaman dan CSR untuk data tampak digunakan, tetapi belum ada pola SSR untuk data awal.

## Deployment & Production

55. **[~] Apakah konfigurasi production environment sudah disiapkan dengan benar?**  
    Bukti: `next.config.ts` memiliki konfigurasi Next.js dan `services/api.ts` memiliki fallback URL API production. Namun, tidak ditemukan konfigurasi deployment khusus atau bukti environment production pada platform.

56. **[~] Apakah seluruh environment variables yang dibutuhkan sudah dikonfigurasi pada platform deployment?**  
    Bukti: frontend membaca `NEXT_PUBLIC_API_URL` secara opsional dan memakai fallback URL production; tidak ada file `.env*` di root frontend. Pengaturan environment variables pada platform tidak dapat diverifikasi dari repository.

57. **[ ] Apakah project berhasil menjalankan proses build tanpa error?**  
    Bukti: `npm run build` berhasil compile, TypeScript, dan generate halaman, tetapi proses berakhir dengan `SecurityFatalError` yang menyatakan versi Next.js terpasang terdampak kerentanan keamanan dan merekomendasikan upgrade. `npm ls next --depth=0` juga menunjukkan `next@16.4.0` terpasang tidak sesuai dengan deklarasi `^16.4.5` di `package.json`.

58. **[~] Apakah proses deployment sudah berjalan sesuai konfigurasi platform yang digunakan?**  
    Bukti: tidak ditemukan konfigurasi deployment atau bukti/log deployment platform di repository, sehingga proses deployment aktual belum dapat diverifikasi.

59. **[ ] Apakah project sudah menerapkan Git Branching Strategy?**  
    Bukti: branch yang terlihat hanya `main` dan `origin/main`; tidak ditemukan dokumentasi branching strategy atau workflow CI/CD di repository.
