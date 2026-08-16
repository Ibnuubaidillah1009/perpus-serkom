<?php

namespace App\Http\Controllers;

use App\Models\Peminjaman;
use Illuminate\Http\Request;

class LaporanController extends Controller
{
    /**
     * Display library transaction reports.
     */
    public function index()
    {
        $laporan = Peminjaman::query()
            ->with(['buku', 'anggota'])
            ->latest()
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Laporan perpustakaan berhasil diambil',
            'data' => $laporan,
        ], 200);
    }
}
