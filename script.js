$(document).ready(function () {
  const daftarSurat = $("#daftar-surat");
  const halamanSurat = $("#halaman-surat");
  const isiSurat = $("#isi-surat");
  const namaSurat = $("#nama-surat");

  $.ajax({
    type: "GET",
    url: 'https://equran.id/api/v2/surat',
    success: function (response) {
      let quranLength = response.data.length;

      for (let i = 0; i < quranLength; i++) {
        let surat = response.data[i];

        $('.container').append(`
                        <div class="card mb-3">
                            <div class="card-body">
                                <h5 class="card-title">${surat.namaLatin} (${surat.nama})</h5>
                                <p class="card-text">Surat Ke: ${surat.nomor}</p>
                                <p class="card-text">Jumlah Ayat: ${surat.jumlahAyat}</p>
                                <button id="btnBaca" class="btn-baca" onclick="bacaSurat(${surat.nomor})">Baca Surat</button>
                            </div>
                        </div>
                    `);

      }
    }
  });

  // tombol kembali 
  $(document).on("click", "#btnKembali", function () {
    halamanSurat.hide();
    daftarSurat.fadeIn(300);
  });
});



//Fungsi buat baca surat dari API
function bacaSurat(nomor) {
  const daftarSurat = $("#daftar-surat");
  const halamanSurat = $("#halaman-surat");
  const isiSurat = $("#isi-surat");
  const namaSurat = $("#nama-surat");

  $.ajax({
    type: "GET",
    url: `https://equran.id/api/v2/surat/${nomor}`,
    success: function (response) {
      let surat = response.data;

      //  header terpisah: tombol kembali & judul
      const headerHTML = `
        <div class="top-bar">
          <button class="btn-kembali" id="btnKembali">Kembali</button>
          <h2 id="judul-surat">${surat.namaLatin} (${surat.nama})</h2>
          <button class="btn-tafsir" id="btnBacaTafsir">Baca Tafsir</button>
        </div>
      `;

      halamanSurat.html(headerHTML + `<div id="isi-surat"></div>`);

      const isiSuratEl = $("#isi-surat");
      isiSuratEl.html(""); 

      surat.ayat.forEach(ayat => {
        isiSuratEl.append(`
          <div class="ayat-box mb-3 p-3" style="background:#f9f9f9; border-radius:10px;">
            <p style="font-size:22px; text-align:right;">${ayat.teksArab}</p>
            <p style="font-weight:bold;">${ayat.nomorAyat}. ${ayat.teksLatin}</p>
            <p style="color:#555;">${ayat.teksIndonesia}</p>
          </div>
        `);
      });
      // otomatis scroll ke atas
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // Tombol kembali
      $("#btnKembali").on("click", function () {
        halamanSurat.hide();
        daftarSurat.fadeIn(300);
      });

      // Tombol Baca Tafsir
      $("#btnBacaTafsir").on("click", function () {
        $("#judul-surat").text(`Tafsir — ${surat.namaLatin}`);

        //  loading
        isiSuratEl.html(`<p style="text-align:center;">Memuat tafsir ${surat.namaLatin}...</p>`);

        // Ambil tafsir dari API equran.id
        $.ajax({
          type: "GET",
          url: `https://equran.id/api/v2/tafsir/${nomor}`,
          success: function (res) {
            const tafsirData = res.data.tafsir;
            isiSuratEl.html("");

            tafsirData.forEach((ayat, index) => {
              isiSuratEl.append(`
                <div class="ayat-box mb-3 p-3" style="background:#fff8e1; border-radius:10px;">
                  <p style="font-weight:bold;">Ayat ${index + 1}</p>
                  <p style="color:#444;">${ayat.teks}</p>
                </div>
              `);
            });

            // tombol kembali biar balik ke surat
            $("#btnKembali").off("click").on("click", function () {
              bacaSurat(nomor);
            });
          },
          error: function () {
            isiSuratEl.html(`<p style="color:red;">Gagal memuat tafsir. Coba lagi nanti.</p>`);
          }
        });
      });

      daftarSurat.hide();
      halamanSurat.fadeIn(300);

      //  Efek top-bar naik & turun pas scroll
      setTimeout(() => {
        const topBar = document.querySelector(".top-bar");
        let lastScrollY = 0;

        window.addEventListener("scroll", () => {
          const currentScroll = window.scrollY;

          if (currentScroll > lastScrollY && currentScroll > 100) {
            // Scroll ke bawah → top-bar nempel ke header
            topBar.style.top = "0px";
          } else if (currentScroll < lastScrollY && currentScroll < 200) {
            // Scroll ke atas → top-bar balik ke posisi semula
            topBar.style.top = "50px";
          }

          lastScrollY = currentScroll;
        });
      }, 300);
    }
  });
}

