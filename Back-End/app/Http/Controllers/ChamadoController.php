<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Models\Chamado;
use Illuminate\Support\Facades\Auth;

class ChamadoController extends Controller
{
    public function index(Request $request)
        {
        $query = Chamado::with([
            'ativo',
            'abertoPor',
            'atribuidoPara'
        ]);

        if ($request->filled('id')) {
            $query->where('id', $request->id);
        }

        if ($request->filled('protocolo')) {
            $query->where(
                'protocolo',
                'ILIKE',
                '%' . $request->protocolo . '%'
            );
        }

        if ($request->filled('ativo_id')) {
            $query->where('ativo_id', $request->ativo_id);
        }

        if ($request->filled('titulo')) {
            $query->where(
                'titulo',
                'ILIKE',
                '%' . $request->titulo . '%'
            );
        }

        if ($request->filled('prioridade')) {
            $query->where('prioridade', $request->prioridade);
        }

        if ($request->filled('situacao')) {
            $query->where('situacao', $request->situacao);
        }

        if ($request->filled('aberto_por')) {
            $query->where('aberto_por', $request->aberto_por);
        }

        if ($request->filled('atribuido_para')) {
            $query->where(
                'atribuido_para',
                $request->atribuido_para
            );
        }

        $chamados = $query->orderBy('id', 'desc')->get();

        if ($chamados->isEmpty()) {
            return response()->json([
                'mensagem' => 'Nenhum chamado encontrado.'
            ], 404);
        }

        return response()->json($chamados, 200);
    }

    public function store(Request $request)
        {
        $dados = $request->validate([
            'ativo_id' => [
                'required',
                'integer',
                'exists:ativos,id'
            ],

            'titulo' => [
                'required',
                'string',
                'max:200'
            ],

            'descricao' => [
                'required',
                'string'
            ],
        ]);

        $ano = now()->year;

        $ultimo = Chamado::whereYear('created_at', $ano)
            ->orderByDesc('id')
            ->first();

        $numero = $ultimo
            ? ((int) substr($ultimo->protocolo, -3)) + 1
            : 1;

        $dados['protocolo'] = 'OS-' . $ano . '-' .
            str_pad($numero, 3, '0', STR_PAD_LEFT);

        $dados['aberto_por'] = Auth::id();
        $dados['situacao'] = 'aberto';
        $dados['prioridade'] = null;
        $dados['encerrado_em'] = null;

        $chamado = Chamado::create($dados);

        return response()->json([
            'mensagem' => 'Chamado criado com sucesso.',
            'chamado' => $chamado->load([
                'ativo',
                'abertoPor',
                'atribuidoPara'
            ])
        ], 201);
    }

    public function update(Request $request, $id)
        {
        $chamado = Chamado::find($id);

        if (!$chamado) {
            return response()->json([
                'mensagem' => 'Chamado não encontrado.'
            ], 404);
        }

        if ($chamado->encerrado_em !== null) {
            return response()->json([
                'mensagem' => 'Não é possível atualizar um chamado encerrado.'
            ], 409);
        }

        $dados = $request->validate([
            'protocolo' => [
                'sometimes',
                'required',
                'string',
                'max:30',
                Rule::unique('chamados', 'protocolo')
                    ->ignore($chamado->id)
            ],

            'ativo_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:ativos,id'
            ],

            'titulo' => [
                'sometimes',
                'required',
                'string',
                'max:200'
            ],

            'descricao' => [
                'sometimes',
                'required',
                'string'
            ],

            'prioridade' => [
                'sometimes',
                'required',
                Rule::in([
                    'baixa',
                    'media',
                    'alta',
                    'urgente'
                ])
            ],

            'situacao' => [
                'sometimes',
                'required',
                Rule::in([
                    'aberto',
                    'em_atendimento',
                    'aguardando',
                    'resolvido',
                    'fechado'
                ])
            ],

            'atribuido_para' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:usuarios,id'
            ],

            'encerrado_em' => [
                'sometimes',
                'nullable',
                'date'
            ],
        ]);

        $chamado->update($dados);

        return response()->json([
            'mensagem' => 'Chamado atualizado com sucesso.',
            'chamado' => $chamado->fresh()->load([
                'ativo',
                'abertoPor',
                'atribuidoPara'
            ])
        ], 200);
    }

    public function destroy($id)
        {
        $chamado = Chamado::find($id);

        if (!$chamado) {
            return response()->json([
                'mensagem' => 'Chamado não encontrado.'
            ], 404);
        }

        $chamado->delete();

        return response()->json([
            'mensagem' => 'Chamado excluído com sucesso.'
        ], 200);
    }

    public function atualizarAberturaSituacao(Request $request, $id)
        {
        $chamado = Chamado::find($id);

        if (!$chamado) {
            return response()->json([
                'mensagem' => 'Chamado não encontrado.'
            ], 404);
        }

        if (Auth::user()->perfil < 2) {
            return response()->json([
                'mensagem' => 'Você não tem permissão para atualizar chamados.'
            ], 403);
        }

        if ($chamado->encerrado_em !== null) {
            return response()->json([
                'mensagem' => 'Não é possível atualizar um chamado encerrado.'
            ], 409);
        }

        $dados = $request->validate([
            'atribuido_para' => [
                'sometimes',
                'required',
                'integer',
                Rule::exists('usuarios', 'id')
                    ->whereIn('perfil', ['2', '3'])
                    ->where('ativo', true)
            ],

            'prioridade' => [
                'sometimes',
                'required',
                Rule::in([
                    'baixa',
                    'media',
                    'alta',
                    'urgente'
                ])
            ],
        ]);

        if (empty($dados)) {
            return response()->json([
                'mensagem' => 'Informe ao menos um campo para atualizar.'
            ], 422);
        }

        $dados['situacao'] = 'em_atendimento';

        $chamado->update($dados);

        return response()->json([
            'mensagem' => 'Chamado atualizado com sucesso.',
            'chamado' => $chamado
        ], 200);
    }

    public function encerrar($id)
        {
        $chamado = Chamado::find($id);

        if (!$chamado) {
        return response()->json([
            'mensagem' => 'Chamado não encontrado.'
        ], 404);
        }

        if ($chamado->encerrado_em !== null) {
            return response()->json([
                'mensagem' => 'Este chamado já está encerrado.'
            ], 409);
        }

        $chamado->update([
            'situacao' => 'encerrado',
            'encerrado_em' => now()
        ]);

        return response()->json([
            'mensagem' => 'Chamado encerrado com sucesso.',
            'chamado' => $chamado
        ], 200);
    }

}
