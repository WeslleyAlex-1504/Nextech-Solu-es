<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class VerificarPerfil
{
    public function handle(Request $request, Closure $next, ...$perfis)
    {

        $usuario = $request->user();

        if (!$usuario) {
            return response()->json([
                'mensagem' => 'Usuário não autenticado.'
            ], 401);
        }

        if (!in_array((string) $usuario->perfil, $perfis, true)) {
            return response()->json([
                'mensagem' => 'Você não possui permissão para acessar esta rota.'
            ], 403);
        }

        return $next($request);
    }
}
