<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ativo extends Model
{
    protected $table = 'ativos';

    protected $fillable = [
        'codigo',
        'tipo',
        'categoria',
        'fabricante',
        'modelo',
        'gpu',
        'placa_mae',
        'vram',
        'processador',
        'memoria_ram_gb',
        'armazenamento',
        'sistema_operacional',
        'localizacao',
        'responsavel',
        'situacao',
        'observacoes',
        'numero_serie',
        'numero_patrimonio',
        'descricao',
        'setor',
        'data_aquisicao',
        'valor_aquisicao',
        'garantia_ate',
        'fornecedor',
    ];

    protected function casts(): array
    {
        return [
            'memoria_ram_gb' => 'integer',
            'valor_aquisicao' => 'decimal:2',
            'data_aquisicao' => 'date',
            'garantia_ate' => 'date',
        ];
    }

    public function chamados()
    {
        return $this->hasMany(Chamado::class, 'ativo_id');
    }

    public function manutencoes()
    {
        return $this->hasMany(Manutencao::class, 'ativo_id');
    }
}
