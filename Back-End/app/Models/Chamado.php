<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chamado extends Model
{
    protected $table = 'chamados';

    protected $fillable = [
        'protocolo',
        'ativo_id',
        'titulo',
        'descricao',
        'prioridade',
        'situacao',
        'aberto_por',
        'atribuido_para',
        'encerrado_em',
    ];

    protected $casts = [
        'encerrado_em' => 'datetime',
    ];

    public function ativo()
    {
        return $this->belongsTo(Ativo::class, 'ativo_id');
    }

    public function abertoPor()
    {
        return $this->belongsTo(Usuario::class, 'aberto_por');
    }

    public function atribuidoPara()
    {
        return $this->belongsTo(Usuario::class, 'atribuido_para');
    }

    public function manutencoes()
    {
        return $this->hasMany(Manutencao::class, 'chamado_id');
    }

    public function mensagens()
    {
        return $this->hasMany(Mensagem::class, 'chamado_id');
    }
}