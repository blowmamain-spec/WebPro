import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
} from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import { useMuatData } from '@/hooks/useMuatData'
import { ambilDaftarTugas } from '@/api/tugas'
import { ambilJadwal } from '@/api/jadwal'
import { formatTanggalJam, namaHari } from '@/utils/format'

const NAMA_HARI_SINGKAT = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const GAYA_PRIORITAS = {
  tinggi: 'bg-rose-50 text-rose-700 border-rose-200',
  sedang: 'bg-amber-50 text-amber-700 border-amber-200',
  rendah: 'bg-slate-100 text-slate-600 border-slate-200',
}

// Format objek Date ke string "YYYY-MM-DD" sesuai waktu lokal
function formatKunci(tgl) {
  const y = tgl.getFullYear()
  const m = String(tgl.getMonth() + 1).padStart(2, '0')
  const d = String(tgl.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// Konversi getDay() (0 = Minggu..6 = Sabtu) ke format backend (1 = Senin..7 = Minggu)
function indeksHari(tgl) {
  return tgl.getDay() === 0 ? 7 : tgl.getDay()
}

// Ambil kunci tanggal "YYYY-MM-DD" dari ISO deadline tugas
function kunciDeadline(iso) {
  if (!iso) return ''
  const tgl = new Date(iso)
  if (Number.isNaN(tgl.getTime())) return ''
  return formatKunci(tgl)
}

// Kalender tidak punya data sendiri: isinya gabungan dari Deadline Tugas dan Jadwal Mingguan
function KalenderPage() {
  const { data, memuat, error } = useMuatData(
    () => Promise.all([ambilDaftarTugas(), ambilJadwal()]),
    []
  )
  const [daftarTugas = [], daftarJadwal = []] = data ?? []

  // Bulan yang sedang ditampilkan pada grid kalender
  const [tanggalAktif, setTanggalAktif] = useState(() => new Date())
  // Tanggal yang sedang diklik pengguna untuk melihat detail di panel kanan
  const [tanggalDipilih, setTanggalDipilih] = useState(() => new Date())

  const hariIni = new Date()
  const kunciHariIni = formatKunci(hariIni)
  const kunciDipilih = formatKunci(tanggalDipilih)

  const tahun = tanggalAktif.getFullYear()
  const bulan = tanggalAktif.getMonth()

  // Hari ke-0 dari bulan berikutnya = jumlah hari pada bulan aktif
  const totalHari = new Date(tahun, bulan + 1, 0).getDate()

  // Jumlah kotak kosong sebelum tanggal 1 (Senin = 0 .. Minggu = 6)
  const hariPertama = new Date(tahun, bulan, 1).getDay()
  const offsetHari = hariPertama === 0 ? 6 : hariPertama - 1

  // Kelompokkan tugas berdasarkan tanggal "YYYY-MM-DD"
  const tugasPerTanggal = {}
  for (const tugas of daftarTugas) {
    const kunci = kunciDeadline(tugas.deadline)
    if (!kunci) continue
    if (!tugasPerTanggal[kunci]) tugasPerTanggal[kunci] = []
    tugasPerTanggal[kunci].push(tugas)
  }

  // Kelompokkan jadwal berdasarkan nomor hari (1 = Senin .. 7 = Minggu)
  const jadwalPerHari = {}
  for (const jadwal of daftarJadwal) {
    if (!jadwalPerHari[jadwal.hari]) jadwalPerHari[jadwal.hari] = []
    jadwalPerHari[jadwal.hari].push(jadwal)
  }

  // Hitung total deadline yang jatuh pada bulan yang sedang dilihat
  const awalanBulanAktif = `${tahun}-${String(bulan + 1).padStart(2, '0')}`
  const jumlahTugasBulanIni = daftarTugas.filter((tugas) =>
    kunciDeadline(tugas.deadline).startsWith(awalanBulanAktif)
  ).length

  function bulanSebelumnya() {
    setTanggalAktif(new Date(tahun, bulan - 1, 1))
  }

  function bulanBerikutnya() {
    setTanggalAktif(new Date(tahun, bulan + 1, 1))
  }

  function keHariIni() {
    const sekarang = new Date()
    setTanggalAktif(sekarang)
    setTanggalDipilih(sekarang)
  }

  // Data untuk panel kanan (agenda tanggal yang dipilih)
  const hariIndexDipilih = indeksHari(tanggalDipilih)
  const tugasHariDipilih = tugasPerTanggal[kunciDipilih] ?? []
  const jadwalHariDipilih = jadwalPerHari[hariIndexDipilih] ?? []

  // Susun daftar sel kalender (null = kotak kosong sebelum tanggal 1)
  const selKalender = [
    ...Array.from({ length: offsetHari }, () => null),
    ...Array.from({ length: totalHari }, (_, i) => new Date(tahun, bulan, i + 1)),
  ]

  return (
    <div className="min-h-full space-y-6 bg-slate-50 p-4 text-slate-800 sm:p-6 lg:p-8">
      <PageHeader
        judul="Kalender"
        deskripsi="Pantau deadline tugas dan jadwal kuliah dalam satu tampilan bulanan."
      />

      {memuat ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Memuat data kalender...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-white p-6">
          <p className="pesan-error">Gagal memuat kalender: {error.message}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Kalender Bulanan */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <CalendarIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-bold capitalize leading-tight text-slate-900">
                    {tanggalAktif.toLocaleDateString('id-ID', {
                      month: 'long',
                      year: 'numeric',
                    })}
                  </h2>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {jumlahTugasBulanIni} deadline pada bulan ini
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={keHariIni}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-indigo-600 cursor-pointer"
                >
                  Hari ini
                </button>
                <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={bulanSebelumnya}
                    className="p-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                    title="Bulan sebelumnya"
                    aria-label="Bulan sebelumnya"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={bulanBerikutnya}
                    className="border-l border-slate-200 p-1.5 text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 cursor-pointer"
                    title="Bulan berikutnya"
                    aria-label="Bulan berikutnya"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Header Nama Hari */}
            <div className="mb-2 grid grid-cols-7 gap-1.5">
              {NAMA_HARI_SINGKAT.map((hari) => (
                <div
                  key={hari}
                  className="py-1 text-center text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {hari}
                </div>
              ))}
            </div>

            {/* Grid Tanggal */}
            <div className="grid grid-cols-7 gap-1.5">
              {selKalender.map((tgl, idx) => {
                if (!tgl) {
                  return <div key={`kosong-${idx}`} className="min-h-20 rounded-lg bg-slate-50/80" />
                }

                const kunci = formatKunci(tgl)
                const adalahHariIni = kunci === kunciHariIni
                const adalahDipilih = kunci === kunciDipilih
                const tugasHari = tugasPerTanggal[kunci] ?? []
                const jadwalHari = jadwalPerHari[indeksHari(tgl)] ?? []

                return (
                  <button
                    key={kunci}
                    type="button"
                    onClick={() => setTanggalDipilih(tgl)}
                    className={[
                      'flex min-h-20 cursor-pointer flex-col justify-between rounded-lg border p-2 text-left transition-colors',
                      adalahDipilih
                        ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                    ].join(' ')}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={[
                          'flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold tabular-nums',
                          adalahHariIni
                            ? 'bg-indigo-600 text-white'
                            : adalahDipilih
                              ? 'text-indigo-700'
                              : 'text-slate-700',
                        ].join(' ')}
                      >
                        {tgl.getDate()}
                      </span>

                      {jadwalHari.length > 0 && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-indigo-500"
                          title={`${jadwalHari.length} jadwal kuliah`}
                        />
                      )}
                    </div>

                    <div className="mt-1 space-y-1">
                      {tugasHari.slice(0, 2).map((tugas) => (
                        <div
                          key={tugas.id}
                          className={[
                            'truncate rounded px-1.5 py-0.5 text-[11px] leading-tight',
                            tugas.status === 'selesai'
                              ? 'bg-emerald-50 text-emerald-700 line-through'
                              : 'bg-rose-50 font-medium text-rose-700',
                          ].join(' ')}
                          title={tugas.judul}
                        >
                          {tugas.judul}
                        </div>
                      ))}

                      {tugasHari.length > 2 && (
                        <div className="pl-1 text-[10px] font-medium text-slate-500 tabular-nums">
                          +{tugasHari.length - 2} lainnya
                        </div>
                      )}

                      {tugasHari.length === 0 && jadwalHari.length > 0 && (
                        <div className="truncate text-[10px] font-medium text-indigo-600 tabular-nums">
                          {jadwalHari.length} kuliah
                        </div>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Legenda */}
            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-rose-500/80" />
                Deadline aktif
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/80" />
                Deadline selesai
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-500" />
                Jadwal kuliah rutin
              </span>
            </div>
          </section>

          {/* Kolom Kanan: Detail Agenda Tanggal Terpilih */}
          <aside className="space-y-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-4">
            <div className="border-b border-slate-100 pb-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  {namaHari(hariIndexDipilih)}
                </span>
                {kunciDipilih === kunciHariIni && (
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
                    Hari ini
                  </span>
                )}
              </div>
              <h3 className="mt-0.5 text-base font-bold text-slate-900">
                {tanggalDipilih.toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </h3>
            </div>

            {/* Bagian Deadline Tugas */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <AlertCircle size={14} className="text-rose-500" aria-hidden="true" />
                  Deadline Tugas ({tugasHariDipilih.length})
                </h4>
                <Link to="/tugas" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                  Kelola
                </Link>
              </div>

              {tugasHariDipilih.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                  Tidak ada deadline tugas pada tanggal ini.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {tugasHariDipilih.map((tugas) => {
                    const selesai = tugas.status === 'selesai'
                    return (
                      <div
                        key={tugas.id}
                        className="space-y-1.5 rounded-lg border border-slate-200 bg-slate-50/50 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={[
                              'flex items-center gap-1.5 text-sm font-semibold leading-snug',
                              selesai ? 'text-slate-400 line-through' : 'text-slate-900',
                            ].join(' ')}
                          >
                            {selesai && (
                              <CheckCircle2 size={14} className="shrink-0 text-emerald-600" aria-hidden="true" />
                            )}
                            <span>{tugas.judul}</span>
                          </p>
                          <span
                            className={[
                              'shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium capitalize',
                              GAYA_PRIORITAS[tugas.prioritas] ?? GAYA_PRIORITAS.sedang,
                            ].join(' ')}
                          >
                            {tugas.prioritas}
                          </span>
                        </div>

                        {tugas.mata_kuliah?.nama && (
                          <p className="flex items-center gap-1.5 text-xs text-slate-600">
                            <BookOpen size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
                            <span>{tugas.mata_kuliah.nama}</span>
                          </p>
                        )}

                        <p className="flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                          <Clock size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
                          <span>{formatTanggalJam(tugas.deadline)}</span>
                        </p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Bagian Jadwal Kuliah */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <BookOpen size={14} className="text-indigo-600" aria-hidden="true" />
                  Jadwal Kuliah ({jadwalHariDipilih.length})
                </h4>
                <Link to="/jadwal" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
                  Atur jadwal
                </Link>
              </div>

              {jadwalHariDipilih.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                  Tidak ada jadwal kuliah di hari {namaHari(hariIndexDipilih)}.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {jadwalHariDipilih.map((jadwal) => (
                    <div
                      key={jadwal.id}
                      className="space-y-1 rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        {jadwal.mata_kuliah?.nama ?? 'Mata kuliah'}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock size={12} className="text-indigo-500" aria-hidden="true" />
                          {jadwal.jam_mulai} - {jadwal.jam_selesai}
                        </span>
                        {jadwal.ruangan && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} className="text-slate-400" aria-hidden="true" />
                            {jadwal.ruangan}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}

export default KalenderPage
