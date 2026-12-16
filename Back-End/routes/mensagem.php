<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\MensagemController;

Route::prefix('mensagens')->middleware('auth:sanctum')->group(function () {

    Route::middleware('perfil:2,3')->group(function () {
        Route::get('/{id}', [MensagemController::class, 'index']);
        Route::post('/', [MensagemController::class, 'store']);
    });

});
