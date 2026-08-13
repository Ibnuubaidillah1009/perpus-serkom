"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import type { ApiResponse, Buku } from "@/lib/types";
import { FiBook, FiUser, FiCalendar, FiCheckCircle } from "react-icons/fi";
import FormModal from "@/components/FormModal";
import { useAuthStore } from "@/lib/auth-store";
import { useRouter } from "next/navigation";

export default function KatalogPage() {
  const [books, setBooks] = useState<Buku[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { user } = useAuthStore();
  const router = useRouter();

  const [selectedBook, setSelectedBook] = useState<Buku | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await api.get<ApiResponse<Buku[]>>("/buku");
        setBooks(res.data);
      } catch { /* ignore */ } finally { setLoading(false); }
    })();
  }, []);

  const openPinjamModal = (book: Buku) => {
    setSelectedBook(book);
    setSuccess(false);
    setModalOpen(true);
  };

  const handlePinjam = async () => {
    if (!selectedBook || !user) return;
    setIsSubmitting(true);
    try {
      const today = new Date();
      const nextWeek = new Date();
      nextWeek.setDate(today.getDate() + 7);

      await api.post("/peminjaman", {
        id_anggota: user.id,
        id_buku: selectedBook.id,
        tanggal_pinjam: today.toISOString().split("T")[0],
        tanggal_kembali: nextWeek.toISOString().split("T")[0],
      });
      setSuccess(true);
    } catch (err) {
      alert("Gagal meminjam buku. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeAndRedirect = () => {
    setModalOpen(false);
    router.push("/dashboard/riwayat");
  };

  const filtered = books.filter(b =>
    b.judul_buku.toLowerCase().includes(search.toLowerCase()) ||
    b.penulis.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Katalog Buku</h1>
        <p className="mt-1 text-sm text-gray-500">Jelajahi koleksi buku perpustakaan</p>
      </div>

      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Cari judul atau penulis..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-gray-200" />)}
        </div>
      ) : (
        <div className="stagger-children grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((book) => (
            <div key={book.id} className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
                <FiBook className="text-xl" />
              </div>
              <h3 className="mb-1 text-base font-semibold text-gray-800 line-clamp-2">{book.judul_buku}</h3>
              <div className="flex flex-col gap-1 text-sm text-gray-500 flex-1">
                <span className="flex items-center gap-1.5"><FiUser className="text-xs" />{book.penulis}</span>
                <span className="flex items-center gap-1.5"><FiCalendar className="text-xs" />{book.tahun_terbit} • {book.penerbit}</span>
              </div>
              {book.kategori && book.kategori.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {book.kategori.map(k => (
                    <span key={k.id} className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-medium text-amber-700">{k.nama_kategori}</span>
                  ))}
                </div>
              )}
              
              <button 
                onClick={() => openPinjamModal(book)}
                className="mt-4 w-full rounded-xl bg-primary/10 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
              >
                Pinjam Buku
              </button>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-16 text-center text-gray-400">
              <p className="text-sm font-medium">Buku tidak ditemukan</p>
            </div>
          )}
        </div>
      )}

      {/* Modal Konfirmasi Pinjam */}
      <FormModal 
        open={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={success ? "Berhasil Meminjam" : "Konfirmasi Peminjaman"}
      >
        {success ? (
          <div className="flex flex-col items-center py-4 text-center">
            <FiCheckCircle className="mb-4 text-5xl text-emerald-500" />
            <h3 className="mb-1 text-lg font-bold text-gray-800">Peminjaman Berhasil!</h3>
            <p className="mb-6 text-sm text-gray-500">
              Buku "{selectedBook?.judul_buku}" telah masuk ke riwayat peminjaman Anda.
            </p>
            <button
              onClick={closeAndRedirect}
              className="w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-primary shadow-md transition-all hover:bg-accent-hover hover:shadow-lg"
            >
              Lihat Riwayat
            </button>
          </div>
        ) : (
          <div className="flex flex-col text-center sm:text-left">
            <p className="mb-6 text-gray-700">
              Apakah anda yakin meminjam buku <span className="font-bold">"{selectedBook?.judul_buku}"</span>?
            </p>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                onClick={() => setModalOpen(false)}
                disabled={isSubmitting}
                className="rounded-xl px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handlePinjam}
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-bold text-white shadow-md transition-all hover:bg-primary-dark disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  "Ya, Pinjam"
                )}
              </button>
            </div>
          </div>
        )}
      </FormModal>
    </div>
  );
}
