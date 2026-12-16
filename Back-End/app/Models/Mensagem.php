<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Mensagem extends Model
{
    protected $table = 'mensagens';

    protected $fillable = [
        'chamado_id',
        'remetente_id',
        'conteudo'
    ];

    public function chamado()
    {
        return $this->belongsTo(Chamado::class, 'chamado_id');
    }

    public function remetente()
    {
        return $this->belongsTo(Usuario::class, 'remetente_id');
    }
}