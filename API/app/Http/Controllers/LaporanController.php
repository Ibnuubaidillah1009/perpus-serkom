<?php

namespace App\Http\Controllers;

use App\Models\Pengembalian;
use Illuminate\Http\Request;

class LaporanController extends Controller
{
    /**
     * Display library transaction reports.
     */
    public function index()
    {
        $laporan = Pengembalian::query()
            ->with(['peminjaman.buku', 'peminjaman.anggota'])
            ->latest()
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Laporan perpustakaan berhasil diambil',
            'data' => $laporan,
        ], 200);
    }
}
