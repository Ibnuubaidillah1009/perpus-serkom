<?php

namespace App\Http\Controllers;

use App\Models\Peminjaman;
use App\Models\Pengembalian;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PengembalianController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $pengembalian = Pengembalian::query()->with(['peminjaman.buku', 'peminjaman.anggota'])->get();

        return response()->json([
            'status' => 'success',
            'data' => $pengembalian,
        ], 200);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'id_peminjaman' => 'required|exists:peminjaman,id',
            'tanggal_dikembalikan' => 'required|date|date_format:Y-m-d',
            'kondisi_buku' => 'nullable|string',
        ]);

        $peminjaman = Peminjaman::query()->find($request->id_peminjaman);

        if (!$peminjaman) {
            return response()->json([
                'status' => 'error',
                'message' => 'Data peminjaman tidak ditemukan',
            ], 404);
        }

        if ($peminjaman->status === 'Dikembalikan') {
            return response()->json([
                'status' => 'error',
                'message' => 'Buku ini sudah tercatat dikembalikan sebelumnya',
            ], 400);
        }

        $wajib_kembali = Carbon::parse($peminjaman->tanggal_kembali);
        $aktual_kembali = Carbon::parse($request->tanggal_dikembalikan);



        DB::beginTransaction();
        try {
            $pengembalian = Pengembalian::query()->create([
                'id_peminjaman' => $request->id_peminjaman,
                'tanggal_dikembalikan' => $request->tanggal_dikembalikan,
                'kondisi_buku' => $request->kondisi_buku,
            ]);

            $peminjaman->update([
                'status' => 'Dikembalikan',
            ]);

            DB::commit();

            $pengembalian->load(['peminjaman.buku', 'peminjaman.anggota']);

            return response()->json([
                'status' => 'success',
                'message' => 'Buku berhasil dikembalikan',
                'data' => $pengembalian,
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'status' => 'error',
                'message' => 'Gagal memproses pengembalian: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $pengembalian = Pengembalian::query()->with(['peminjaman.buku', 'peminjaman.anggota'])->find($id);

        if (!$pengembalian) {
            return response()->json([
                'status' => 'error',
                'message' => 'Data pengembalian tidak ditemukan',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => $pengembalian,
        ], 200);
    }
}
