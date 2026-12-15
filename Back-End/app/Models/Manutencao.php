<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Manutencao extends Model
{
    protected $table = 'manutencoes';

    protected $fillable = [
        'ativo_id',
        'chamado_id',
        'problema',
        'data_intervencao',
        'procedimento',
        'resultado',
        'tecnico_id'
    ];

    protected $casts = [
        'data_intervencao' => 'datetime',
    ];

    public function ativo()
    {
        return $this->belongsTo(Ativo::class, 'ativo_id');
    }

    public function chamado()
    {
        return $this->belongsTo(Chamado::class, 'chamado_id');
    }

    public function tecnico()
    {
        return $this->belongsTo(Usuario::class, 'tecnico_id');
    }
}
