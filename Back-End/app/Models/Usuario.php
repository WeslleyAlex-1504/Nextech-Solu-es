<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Usuario extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'usuarios';

    protected $fillable = [
        'nome',
        'email',
        'senha',
        'perfil',
        'ativo'
    ];

    protected $hidden = [
        'senha'
    ];

    public function manutencoes()
    {
        return $this->hasMany(Manutencao::class, 'tecnico_id');
    }

    public function chamadosAbertos()
    {
        return $this->hasMany(Chamado::class, 'aberto_por');
    }

    public function chamadosAtribuidos()
    {
        return $this->hasMany(Chamado::class, 'atribuido_para');
    }

    public function mensagensEnviadas()
    {
        return $this->hasMany(Mensagem::class, 'remetente_id');
    }
}