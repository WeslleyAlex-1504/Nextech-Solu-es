<?php

use Illuminate\Support\Facades\Broadcast;
use App\Models\Chamado;

Broadcast::channel('chamados.{chamadoId}', function ($user, $chamadoId) {

    $chamado = Chamado::find($chamadoId);

    if (!$chamado) {
        return false;
    }

    return $chamado->aberto_por == $user->id ||
           $chamado->atribuido_para == $user->id;
});