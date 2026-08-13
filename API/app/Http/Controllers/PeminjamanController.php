<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Peminjaman;

class PeminjamanController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $peminjaman = Peminjaman::query()->with(['buku', 'anggota'])->get();

        return response()->json([
            'status' => 'success',
            'data' => $peminjaman,
        ], 200);
    }

    public function riwayatSaya(Request $request)
    {
        $riwayat = Peminjaman::query()
            ->where('id_anggota', $request->user()->id)
            ->with(['buku', 'anggota'])
            ->latest('id')
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Riwayat peminjaman berhasil diambil',
            'data' => $riwayat,
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'id_anggota' => 'required|exists:pengguna,id',
            'id_buku' => 'required|exists:buku,id',
            'tanggal_pinjam' => 'required|date|date_format:Y-m-d',
            'tanggal_kembali' => 'required|date|date_format:Y-m-d',
        ]);

        $isSudahPinjam = Peminjaman::query()
            ->where('id_anggota', $request->id_anggota)
            ->where('id_buku', $request->id_buku)
            ->where('status', 'Dipinjam')
            ->exists();

        if ($isSudahPinjam) {
            return response()->json([
                'status' => 'error',
                'message' => 'Anda masih meminjam buku ini',
            ], 400);
        }

        $peminjaman = Peminjaman::query()->create([
            'id_anggota' => $request->id_anggota,
            'id_buku' => $request->id_buku,
            'tanggal_pinjam' => $request->tanggal_pinjam,
            'tanggal_kembali' => $request->tanggal_kembali,
            'status' => 'Dipinjam',
        ]);

        $peminjaman->load(['buku', 'anggota']);

        return response()->json([
            'status' => 'success',
            'message' => 'Peminjaman berhasil dicatat',
            'data' => $peminjaman,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $peminjaman = Peminjaman::query()->with(['buku', 'anggota'])->find($id);

        if (!$peminjaman) {
            return response()->json([
                'status' => 'error',
                'message' => 'Peminjaman tidak ditemukan',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $peminjaman,
        ], 200);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $peminjaman = Peminjaman::query()->find($id);

        if (!$peminjaman) {
            return response()->json([
                'status' => 'error',
                'message' => 'Peminjaman tidak ditemukan',
            ], 404);
        }

        $request->validate([
            'tanggal_kembali' => 'required|date|date_format:Y-m-d',
            'status' => 'required|in:Dipinjam,Dikembalikan',
        ]);

        $peminjaman->update([
            'tanggal_kembali' => $request->tanggal_kembali,
            'status' => $request->status,
        ]);

        $peminjaman->load(['buku', 'anggota']);

        return response()->json([
            'status' => 'success',
            'message' => 'Peminjaman berhasil diperbarui',
            'data' => $peminjaman,
        ], 201);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $peminjaman = Peminjaman::query()->find($id);

        if (!$peminjaman) {
            return response()->json([
                'status' => 'error',
                'message' => 'Peminjaman tidak ditemukan',
            ], 404);
        }

        $peminjaman->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Peminjaman berhasil dihapus',
        ], 201);
    }
}
