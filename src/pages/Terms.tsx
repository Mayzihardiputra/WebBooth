import LegalLayout from '../components/LegalLayout';
import { Link } from '../router/Router';

export default function Terms() {
  return (
    <LegalLayout
      title="Syarat & Ketentuan"
      intro="Dengan memakai WebBooth, kamu setuju dengan ketentuan singkat berikut."
    >
      <section>
        <h2>Layanan</h2>
        <p>
          WebBooth adalah photobooth online gratis yang berjalan di browser. Semua pemrosesan foto terjadi di perangkatmu.
          Layanan disediakan "sebagaimana adanya", tanpa jaminan selalu tersedia atau bebas dari gangguan.
        </p>
      </section>
      <section>
        <h2>Foto milikmu</h2>
        <ul>
          <li>Foto yang kamu buat sepenuhnya milikmu. WebBooth tidak menyimpan dan tidak mengklaim hak apa pun atas fotomu.</li>
          <li>Kamu bertanggung jawab atas foto yang kamu ambil, upload, dan bagikan. Pastikan orang lain di dalam foto setuju difoto dan dibagikan.</li>
        </ul>
      </section>
      <section>
        <h2>Penggunaan yang wajar</h2>
        <ul>
          <li>Jangan memakai WebBooth untuk membuat atau menyebarkan konten yang melanggar hukum, melecehkan, atau melanggar hak orang lain.</li>
          <li>Jangan mencoba mengganggu, merusak, atau menyalahgunakan situs ini.</li>
        </ul>
      </section>
      <section>
        <h2>Merek</h2>
        <p>Nama dan logo WebBooth adalah identitas layanan ini dan tidak boleh dipakai dengan cara yang menyesatkan.</p>
      </section>
      <section>
        <h2>Batasan tanggung jawab</h2>
        <p>
          Karena foto hanya ada di perangkatmu, WebBooth tidak bisa memulihkan foto yang belum di-download. Simpan hasil yang kamu suka sebelum menutup halaman.
        </p>
      </section>
      <section>
        <h2>Perubahan</h2>
        <p>
          Ketentuan ini bisa diperbarui sewaktu-waktu, dan versi terbaru selalu ada di halaman ini. Soal data, lihat <Link to="/privasi">Kebijakan Privasi</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}
