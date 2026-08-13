<?php

namespace App\Http\Controllers;

use App\Models\Buku;
use App\Models\Peminjaman;
use App\Models\Pengembalian;
use App\Models\User;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Display dashboard statistics.
     */
    public function statistik()
    {
        $totalBuku = Buku::query()->count();

        // Count users with role Peminjam (or Siswa)
        $totalAnggota = User::query()->whereHas('role', function ($query) {
            $query->whereIn(DB::raw('LOWER(nama_role)'), ['peminjam', 'siswa']);
        })->count();

        $bukuDipinjam = Peminjaman::query()->where('status', 'Dipinjam')->count();


        return response()->json([
            'status' => 'success',
            'message' => 'Statistik dashboard berhasil diambil',
            'data' => [
                'total_buku' => $totalBuku,
                'total_anggota' => $totalAnggota,
                'buku_dipinjam' => $bukuDipinjam,
            ],
        ], 200);
    }
}
