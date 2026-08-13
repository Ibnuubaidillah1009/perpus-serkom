"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/axios";
import type { ApiResponse, Laporan } from "@/lib/types";
import DataTable, { type Column } from "@/components/DataTable";

export default function LaporanPage() {
  const [data, setData] = useState<Laporan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await api.get<ApiResponse<Laporan[]>>("/laporan");
        setData(res.data);
      } catch { /* ignore */ } finally { setLoading(false); }
    })();
  }, []);

  const fmt = (v: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(v);

  const columns: Column<Laporan>[] = [
    { key: "peminjam", header: "Peminjam", render: (r) => r.peminjaman?.anggota?.nama ?? "-" },
    { key: "buku", header: "Buku", render: (r) => r.peminjaman?.buku?.judul_buku ?? "-" },
    { key: "tgl_pinjam", header: "Tgl Pinjam", render: (r) => r.peminjaman?.tanggal_pinjam ?? "-" },
    { key: "tanggal_dikembalikan", header: "Tgl Kembali" },
    { key: "status", header: "Status", render: (r) => (
      <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
        {r.peminjaman?.status ?? "Dikembalikan"}
      </span>
    )},
  ];

  const handleCetak = () => {
    window.print();
  };

  return (
    // Tambahkan print:bg-white dan hapus padding berlebih saat di-print
    <div className="animate-fade-in print:m-0 print:p-0 print:animate-none">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Laporan Perpustakaan</h1>
          <p className="mt-1 text-sm text-gray-500">Rekap seluruh transaksi pengembalian buku</p>
        </div>
        
        {/* Tambahkan print:hidden agar tombol tidak ikut tercetak */}
        <button
          onClick={handleCetak}
          disabled={loading || data.length === 0}
          className="print:hidden inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9V2h12v7"></path>
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
            <rect x="6" y="14" width="12" height="8"></rect>
          </svg>
          Cetak
        </button>
      </div>

      {/* Hilangkan shadow dan border saat print agar lebih rapi di kertas */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm print:border-none print:shadow-none print:p-0">
        <DataTable columns={columns} data={data} isLoading={loading} />
      </div>
    </div>
  );
}