<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AtivoController;

Route::prefix('ativo')->middleware('auth:sanctum')->group(function () {

    Route::middleware('perfil:1,2,3')->group(function () {
        Route::get('/', [AtivoController::class, 'index']);
    });

    Route::middleware('perfil:2,3')->group(function () {
        Route::post('/', [AtivoController::class, 'create']);
        Route::put('/{codigo}', [AtivoController::class, 'update']);
        Route::delete('/{codigo}', [AtivoController::class, 'destroy']);
    });

});
