import LegalLayout from '../components/LegalLayout';
import { Link } from '../router/Router';

export default function Privacy() {
  return (
    <LegalLayout
      title="Kebijakan Privasi"
      intro="Singkatnya: foto kamu diproses di perangkatmu sendiri. WebBooth tidak mengunggah, tidak menyimpan, dan tidak membagikan fotomu."
    >
      <section>
        <h2>Foto dan kamera</h2>
        <ul>
          <li>Kamera hanya dinyalakan setelah kamu menekan tombol dan memberi izin di browser. Kamera dimatikan saat kamu keluar dari halaman booth atau selesai memotret.</li>
          <li>Foto diambil, diberi filter, dan disusun menjadi strip di dalam browsermu memakai Canvas API. Tidak ada foto yang dikirim ke server mana pun, termasuk server WebBooth.</li>
          <li>Foto hanya ada di memori browser selama halaman terbuka. Begitu halaman ditutup atau dimuat ulang, foto hilang, kecuali yang sudah kamu download.</li>
          <li>Foto yang kamu upload dari perangkat juga hanya dibaca di browsermu, tidak diunggah.</li>
        </ul>
      </section>
      <section>
        <h2>Berbagi</h2>
        <p>
          Tombol "Bagikan" memakai fitur berbagi bawaan perangkatmu. Gambar baru keluar dari perangkat kalau kamu sendiri yang memilih aplikasi tujuan,
          dan sejak itu berlaku kebijakan privasi aplikasi tersebut.
        </p>
      </section>
      <section>
        <h2>Data yang disimpan di perangkatmu</h2>
        <p>
          WebBooth menyimpan pilihan pengaturan (layout, durasi hitung mundur, mirror, dan suara) di <em>localStorage</em> browsermu supaya tidak perlu diatur ulang.
          Data ini tidak berisi foto dan tidak dikirim ke mana pun. Kamu bisa menghapusnya lewat pengaturan browser. Aplikasi juga menyimpan file situs (cache) supaya bisa dibuka saat offline.
        </p>
      </section>
      <section>
        <h2>Statistik kunjungan</h2>
        <p>
          Kalau diaktifkan, WebBooth memakai layanan statistik yang tidak memakai cookie untuk menghitung kunjungan halaman dan kejadian umum
          seperti "foto selesai" atau "download", beserta pilihan layout/filter. Kami tidak pernah mengirim gambar, wajah, atau teks yang kamu tulis.
        </p>
      </section>
      <section>
        <h2>Hosting</h2>
        <p>
          Seperti situs web pada umumnya, penyedia hosting dapat mencatat data teknis standar saat browsermu memuat halaman (misalnya alamat IP dan jenis browser)
          untuk keamanan dan keandalan layanan. Data ini tidak mencakup fotomu.
        </p>
      </section>
      <section>
        <h2>Perubahan</h2>
        <p>
          Kalau kebijakan ini berubah, versi terbaru akan selalu ada di halaman ini. Baca juga <Link to="/ketentuan">Syarat &amp; Ketentuan</Link>.
        </p>
      </section>
    </LegalLayout>
  );
}
