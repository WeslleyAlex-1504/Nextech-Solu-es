<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ManutencaoController;

Route::prefix('manutencao')->middleware('auth:sanctum')->group(function () {

    Route::middleware('perfil:2,3')->group(function () {
        Route::get('/', [ManutencaoController::class, 'index']);
        Route::get('/{id}', [ManutencaoController::class, 'show']);
        Route::post('/', [ManutencaoController::class, 'store']);
        Route::put('/{id}', [ManutencaoController::class, 'update']);
        Route::delete('/{id}', [ManutencaoController::class, 'destroy']);
    });

});
