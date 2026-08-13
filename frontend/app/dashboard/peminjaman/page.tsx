"use client";

import React, { useEffect, useState, type FormEvent } from "react";
import api from "@/lib/axios";
import type { ApiResponse, Peminjaman, User, Buku } from "@/lib/types";
import { useAuthStore } from "@/lib/auth-store";
import DataTable, { type Column } from "@/components/DataTable";
import FormModal from "@/components/FormModal";
import { FiPlus } from "react-icons/fi";

export default function PeminjamanPage() {
  const { getRoleName } = useAuthStore();
  const role = getRoleName();
  const canEdit = false;

  const [data, setData] = useState<Peminjaman[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Buku[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Peminjaman | null>(null);
  
  const [form, setForm] = useState({
    id_anggota: "",
    id_buku: "",
    tanggal_pinjam: "",
    tanggal_kembali: "",
    status: "Dipinjam",
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get<ApiResponse<Peminjaman[]>>("/peminjaman");
      setData(res.data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  const fetchDependencies = async () => {
    if (canEdit) {
      try {
        const [usersRes, booksRes] = await Promise.all([
          api.get<ApiResponse<User[]>>("/pengguna"),
          api.get<ApiResponse<Buku[]>>("/buku")
        ]);
        setUsers(usersRes.data.data);
        setBooks(booksRes.data.data);
      } catch {
        // ignore
      }
    }
  };

  useEffect(() => {
    fetchData();
    fetchDependencies();
  }, [canEdit]);

  const openCreate = () => {
    setEditItem(null);
    setForm({
      id_anggota: "",
      id_buku: "",
      tanggal_pinjam: new Date().toISOString().split("T")[0],
      tanggal_kembali: "",
      status: "Dipinjam"
    });
    setModalOpen(true);
  };

  const openEdit = (item: Peminjaman) => {
    setEditItem(item);
    setForm({
      id_anggota: String(item.id_anggota),
      id_buku: String(item.id_buku),
      tanggal_pinjam: item.tanggal_pinjam,
      tanggal_kembali: item.tanggal_kembali,
      status: item.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      id_anggota: Number(form.id_anggota),
      id_buku: Number(form.id_buku),
    };

    if (editItem) {
      await api.put(`/peminjaman/${editItem.id}`, {
        tanggal_kembali: form.tanggal_kembali,
        status: form.status,
      });
    } else {
      await api.post("/peminjaman", payload);
    }

    setModalOpen(false);
    fetchData();
  };

  const handleDelete = async (item: Peminjaman) => {
    if (!confirm("Hapus data peminjaman ini?")) return;
    await api.delete(`/peminjaman/${item.id}`);
    fetchData();
  };

  const columns: Column<Peminjaman>[] = [
    {
      key: "anggota",
      header: "Peminjam",
      render: (row) => row.anggota?.nama ?? "-",
    },
    {
      key: "buku",
      header: "Buku",
      render: (row) => row.buku?.judul_buku ?? "-",
    },
    { key: "tanggal_pinjam", header: "Tgl Pinjam" },
    { key: "tanggal_kembali", header: "Tgl Kembali" },
    {
      key: "status",
      header: "Status",
      render: (row) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            row.status === "Dipinjam"
              ? "bg-amber-100 text-amber-700"
              : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  const inputCls = "w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white";

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Data Peminjaman</h1>
          <p className="mt-1 text-sm text-gray-500">Kelola transaksi peminjaman buku</p>
        </div>
        {canEdit && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-primary shadow-md shadow-accent/20 transition-all hover:bg-accent-hover hover:shadow-lg"
          >
            <FiPlus className="text-lg" /> Tambah Peminjaman
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <DataTable<Peminjaman>
          columns={columns}
          data={data}
          isLoading={loading}
          showActions={canEdit}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      </div>

      <FormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? "Edit Peminjaman" : "Tambah Peminjaman"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!editItem && (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Anggota Peminjam</label>
                <select
                  value={form.id_anggota}
                  onChange={(e) => setForm((p) => ({ ...p, id_anggota: e.target.value }))}
                  required
                  className={inputCls}
                >
                  <option value="" disabled>Pilih Anggota</option>
                  {users.filter(u => u.role?.nama_role.toLowerCase() === 'siswa' || u.role?.nama_role.toLowerCase() === 'peminjam').map(u => (
                    <option key={u.id} value={u.id}>{u.nama} ({u.username})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Buku</label>
                <select
                  value={form.id_buku}
                  onChange={(e) => setForm((p) => ({ ...p, id_buku: e.target.value }))}
                  required
                  className={inputCls}
                >
                  <option value="" disabled>Pilih Buku</option>
                  {books.map(b => (
                    <option key={b.id} value={b.id}>{b.judul_buku} - {b.penulis}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Tanggal Pinjam</label>
                  <input
                    type="date"
                    value={form.tanggal_pinjam}
                    onChange={(e) => setForm((p) => ({ ...p, tanggal_pinjam: e.target.value }))}
                    required
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">Tanggal Kembali</label>
                  <input
                    type="date"
                    value={form.tanggal_kembali}
                    onChange={(e) => setForm((p) => ({ ...p, tanggal_kembali: e.target.value }))}
                    required
                    className={inputCls}
                    min={form.tanggal_pinjam}
                  />
                </div>
              </div>
            </>
          )}
          {editItem && (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Tanggal Kembali</label>
                <input
                  type="date"
                  value={form.tanggal_kembali}
                  onChange={(e) => setForm((p) => ({ ...p, tanggal_kembali: e.target.value }))}
                  required
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  className={inputCls}
                >
                  <option value="Dipinjam">Dipinjam</option>
                  <option value="Dikembalikan">Dikembalikan</option>
                </select>
              </div>
            </>
          )}
          <button
            type="submit"
            className="mt-2 w-full rounded-xl bg-accent py-2.5 text-sm font-bold text-primary shadow-md transition-all hover:bg-accent-hover hover:shadow-lg"
          >
            {editItem ? "Perbarui" : "Simpan"}
          </button>
        </form>
      </FormModal>
    </div>
  );
}
