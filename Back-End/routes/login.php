<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UsuarioController;

Route::prefix('login')->group(function () {

    Route::post('/', [UsuarioController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/deslogar', [UsuarioController::class, 'logout']);
    });

    Route::post('/recuperar-senha', [UsuarioController::class, 'enviarCodigo']);

    Route::post('/reset-password', [UsuarioController::class, 'resetPassword']);

});