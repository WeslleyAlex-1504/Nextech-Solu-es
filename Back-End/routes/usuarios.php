<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UsuarioController;

Route::prefix('usuarios')->group(function () {

    Route::post('/', [UsuarioController::class, 'store']);

    Route::middleware('auth:sanctum')->group(function () {

        Route::middleware('perfil:1,2,3')->group(function () {
            
            Route::put('/{id}', [UsuarioController::class, 'update']);

        });

        Route::middleware('perfil:2,3')->group(function () {

            Route::get('/', [UsuarioController::class, 'index']);

            Route::delete('/{id}', [UsuarioController::class, 'delete']);

            Route::delete('/delete/{id}', [UsuarioController::class, 'destroy']);

        });

    });

});