<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Models\Ativo;


class AtivoController extends Controller
{


    public function index(Request $request)
        {
        $query = Ativo::query();

        if ($request->filled('busca')) {

            $busca = $request->busca;

            $query->where(function ($q) use ($busca) {

                $campos = [
                    'codigo',
                    'tipo',
                    'categoria',
                    'fabricante',
                    'modelo',
                    'gpu',
                    'placa_mae',
                    'vram',
                    'processador',
                    'armazenamento',
                    'sistema_operacional',
                    'numero_serie',
                    'numero_patrimonio',
                    'descricao',
                    'localizacao',
                    'setor',
                    'responsavel',
                    'situacao',
                    'fornecedor',
                    'observacoes'
                ];

                foreach ($campos as $campo) {
                    $q->orWhere($campo, 'ILIKE', "%{$busca}%");
                }
            });
        }

        $filtros = [
            'tipo',
            'categoria',
            'fabricante',
            'modelo',
            'processador',
            'situacao',
            'setor',
            'localizacao'
        ];

        foreach ($filtros as $campo) {

            if ($request->filled($campo)) {

                $query->where(
                    $campo,
                    'ILIKE',
                    '%' . $request->$campo . '%'
                );
            }
        }

        $ativos = $query
            ->orderByDesc('created_at')
            ->get();

        return response()->json($ativos, 200);
    }

    public function create(Request $request)
        {

        $tipos = [
            'computador',
            'notebook',
            'servidor',
            'thin_client',
            'monitor',
            'mouse',
            'teclado',
            'webcam',
            'headset',
            'caixa_som',
            'docking_station',
            'impressora',
            'scanner',
            'plotter',
            'switch',
            'roteador',
            'access_point',
            'modem',
            'firewall',
            'patch_panel',
            'camera',
            'dvr',
            'nvr',
            'controle_acesso',
            'nobreak',
            'estabilizador',
            'filtro_linha',
            'pdu',
            'hd_externo',
            'ssd_externo',
            'nas',
            'storage',
            'smartphone',
            'tablet',
            'projetor',
            'televisao',
            'videoconferencia',
            'outros'
        ];

        $categorias = [
            'computadores',
            'perifericos',
            'impressao',
            'redes',
            'seguranca',
            'energia',
            'armazenamento',
            'dispositivos_moveis',
            'audiovisual',
            'outros'
        ];

        $tiposComputador = [
            'computador',
            'notebook',
            'servidor',
            'thin_client'
        ];

        $camposComputador = [
            'gpu',
            'placa_mae',
            'vram',
            'processador',
            'memoria_ram_gb',
            'armazenamento',
            'sistema_operacional'
        ];

        $tipo = $request->input('tipo');

        if (!in_array($tipo, $tiposComputador)) {

        $request->merge([
                'gpu' => null,
                'placa_mae' => null,
                'vram' => null,
                'processador' => null,
                'memoria_ram_gb' => null,
                'armazenamento' => null,
                'sistema_operacional' => null
            ]);
        }

        $dados = $request->validate([

            'codigo' => [
                'required',
                'string',
                'max:50',
                'unique:ativos,codigo'
            ],

            'tipo' => [
                'required',
                Rule::in($tipos)
            ],

            'categoria' => [
                'required',
                Rule::in($categorias)
            ],

            'fabricante' => [
                'required',
                'string',
                'max:100'
            ],

            'modelo' => [
                'required',
                'string',
                'max:150'
            ],

            'numero_serie' => [
                'nullable',
                'string',
                'max:150'
            ],

            'numero_patrimonio' => [
                'nullable',
                'string',
                'max:100'
            ],

            'descricao' => [
                'nullable',
                'string'
            ],

            'localizacao' => [
                'nullable',
                'string',
                'max:150'
            ],

            'setor' => [
                'nullable',
                'string',
                'max:100'
            ],

            'responsavel' => [
                'nullable',
                'string',
                'max:150'
            ],

            'gpu' => [
                'nullable',
                'string',
                'max:150'
            ],

            'placa_mae' => [
                'nullable',
                'string',
                'max:150'
            ],

            'vram' => [
                'nullable',
                'string',
                'max:150'
            ],

            'processador' => [
                'nullable',
                'string',
                'max:150'
            ],

            'memoria_ram_gb' => [
                'nullable',
                'integer',
                'min:1'
            ],

            'armazenamento' => [
                'nullable',
                'string',
                'max:100'
            ],

            'sistema_operacional' => [
                'nullable',
                'string',
                'max:100'
            ],

            'situacao' => [
                'nullable',
                Rule::in([
                    'disponivel',
                    'em_uso',
                    'em_manutencao',
                    'emprestado',
                    'reservado',
                    'baixado',
                    'danificado'
                ])
            ],

            'data_aquisicao' => [
                'nullable',
                'date'
            ],

            'valor_aquisicao' => [
                'nullable',
                'numeric',
                'min:0'
            ],

            'garantia_ate' => [
                'nullable',
                'date'
            ],

            'fornecedor' => [
                'nullable',
                'string',
                'max:150'
            ],

            'observacoes' => [
                'nullable',
                'string'
            ],
        ]);

        $camposTexto = [
            'fabricante',
            'modelo',
            'gpu',
            'placa_mae',
            'vram',
            'processador',
            'armazenamento',
            'sistema_operacional',
            'localizacao',
            'responsavel',
            'numero_serie',
            'numero_patrimonio',
            'descricao',
            'setor',
            'fornecedor',
            'observacoes'
        ];

        foreach ($camposTexto as $campo) {
            if (!empty($dados[$campo])) {
                $dados[$campo] =
                    mb_strtoupper(mb_substr($dados[$campo], 0, 1))
                    . mb_substr($dados[$campo], 1);
            }
        }

        $dados['situacao'] = $dados['situacao'] ?? 'disponivel';

        $ativo = Ativo::create($dados);

        return response()->json([
            'mensagem' => 'Ativo cadastrado com sucesso!',
            'ativo' => $ativo
        ], 201);
    }


    public function update(Request $request, $codigo)
        {
        $ativo = Ativo::where('codigo', $codigo)->first();

        if (!$ativo) {
            return response()->json([
                'mensagem' => 'Ativo não encontrado'
            ], 404);
        }

        if (empty($request->all())) {
            return response()->json([
                'mensagem' => 'Nenhuma informação foi enviada para atualização'
            ], 400);
        }

        $tipos = [
            'computador',
            'notebook',
            'servidor',
            'thin_client',
            'monitor',
            'mouse',
            'teclado',
            'webcam',
            'headset',
            'caixa_som',
            'docking_station',
            'impressora',
            'scanner',
            'plotter',
            'switch',
            'roteador',
            'access_point',
            'modem',
            'firewall',
            'patch_panel',
            'camera',
            'dvr',
            'nvr',
            'controle_acesso',
            'nobreak',
            'estabilizador',
            'filtro_linha',
            'pdu',
            'hd_externo',
            'ssd_externo',
            'nas',
            'storage',
            'smartphone',
            'tablet',
            'projetor',
            'televisao',
            'videoconferencia',
            'outros'
        ];

        $categorias = [
            'computadores',
            'perifericos',
            'impressao',
            'redes',
            'seguranca',
            'energia',
            'armazenamento',
            'dispositivos_moveis',
            'audiovisual',
            'outros'
        ];

        $tiposComputador = [
            'computador',
            'notebook',
            'servidor',
            'thin_client'
        ];

        $camposComputador = [
            'gpu',
            'placa_mae',
            'vram',
            'processador',
            'memoria_ram_gb',
            'armazenamento',
            'sistema_operacional'
        ];

        $tipoFinal = $request->input('tipo', $ativo->tipo);

        if (!in_array($tipoFinal, $tiposComputador, true)) {
            foreach ($camposComputador as $campo) {
                $request->merge([
                    $campo => null
                ]);
            }
        }

        $dados = $request->validate([

            'codigo' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('ativos', 'codigo')->ignore($ativo->id)
            ],

            'tipo' => [
                'sometimes',
                'required',
                Rule::in($tipos)
            ],

            'categoria' => [
                'sometimes',
                'required',
                Rule::in($categorias)
            ],

            'fabricante' => [
                'sometimes',
                'required',
                'string',
                'max:100'
            ],

            'modelo' => [
                'sometimes',
                'required',
                'string',
                'max:150'
            ],

            'numero_serie' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'numero_patrimonio' => [
                'sometimes',
                'nullable',
                'string',
                'max:100'
            ],

            'descricao' => [
                'sometimes',
                'nullable',
                'string'
            ],

            'localizacao' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'setor' => [
                'sometimes',
                'nullable',
                'string',
                'max:100'
            ],

            'responsavel' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'gpu' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'placa_mae' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'vram' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'processador' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'memoria_ram_gb' => [
                'sometimes',
                'nullable',
                'integer',
                'min:1'
            ],

            'armazenamento' => [
                'sometimes',
                'nullable',
                'string',
                'max:100'
            ],

            'sistema_operacional' => [
                'sometimes',
                'nullable',
                'string',
                'max:100'
            ],

            'situacao' => [
                'sometimes',
                'nullable',
                Rule::in([
                    'disponivel',
                    'em_uso',
                    'em_manutencao',
                    'emprestado',
                    'reservado',
                    'baixado',
                    'danificado'
                ])
            ],

            'data_aquisicao' => [
                'sometimes',
                'nullable',
                'date'
            ],

            'valor_aquisicao' => [
                'sometimes',
                'nullable',
                'numeric',
                'min:0'
            ],

            'garantia_ate' => [
                'sometimes',
                'nullable',
                'date'
            ],

            'fornecedor' => [
                'sometimes',
                'nullable',
                'string',
                'max:150'
            ],

            'observacoes' => [
                'sometimes',
                'nullable',
                'string'
            ],
        ]);

        if (empty($dados)) {
            return response()->json([
                'mensagem' => 'Nenhum campo válido foi enviado para atualização'
            ], 400);
        }

        $camposTexto = [
            'fabricante',
            'modelo',
            'gpu',
            'placa_mae',
            'vram',
            'processador',
            'armazenamento',
            'sistema_operacional',
            'localizacao',
            'responsavel',
            'numero_serie',
            'numero_patrimonio',
            'descricao',
            'setor',
            'fornecedor',
            'observacoes'
        ];

        foreach ($camposTexto as $campo) {
            if (!empty($dados[$campo])) {
                $dados[$campo] =
                    mb_strtoupper(mb_substr($dados[$campo], 0, 1))
                    . mb_substr($dados[$campo], 1);
            }
        }


        $ativo->update($dados);

        return response()->json([
            'mensagem' => 'Ativo atualizado com sucesso!',
            'ativo' => $ativo->fresh()
        ], 200);
    }

    public function destroy($codigo)
        {
        $ativo = Ativo::where('codigo', $codigo)->first();

        if (!$ativo) {
            return response()->json([
                'mensagem' => 'Ativo não encontrado'
            ], 404);
        }

        $ativo->delete();

        return response()->json([
            'mensagem' => 'Ativo excluído com sucesso!'
        ], 200);
    }


}