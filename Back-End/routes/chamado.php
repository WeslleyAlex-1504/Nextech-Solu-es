<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ChamadoController;

Route::prefix('chamado')->middleware('auth:sanctum')->group(function () {

    Route::middleware('perfil:1,2,3')->group(function () {
        Route::get('/', [ChamadoController::class, 'index']);
        Route::post('/', [ChamadoController::class, 'store']);
    });

    Route::middleware('perfil:2,3')->group(function () {
        Route::put('/{id}', [ChamadoController::class, 'update']);
        Route::delete('/{id}', [ChamadoController::class, 'destroy']);
        Route::put('/{id}/atribuir', [ChamadoController::class, 'atualizarAberturaSituacao']);
        Route::put('/{id}/fechar', [ChamadoController::class, 'encerrar']);
    });

});
