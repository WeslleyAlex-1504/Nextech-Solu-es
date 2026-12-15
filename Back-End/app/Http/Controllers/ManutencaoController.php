<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;
use App\Models\Manutencao;

class ManutencaoController extends Controller
{

    public function index(Request $request)
        {
        $query = Manutencao::with([
            'ativo',
            'chamado',
            'tecnico'
        ]);

        if ($request->filled('id')) {
            $query->where('id', $request->id);
        }

        if ($request->filled('ativo_id')) {
            $query->where('ativo_id', $request->ativo_id);
        }

        if ($request->filled('chamado_id')) {
            $query->where('chamado_id', $request->chamado_id);
        }

        if ($request->filled('tecnico_id')) {
            $query->where('tecnico_id', $request->tecnico_id);
        }

        if ($request->filled('problema')) {
            $query->where(
                'problema',
                'ILIKE',
                '%' . $request->problema . '%'
            );
        }

        if ($request->filled('data_inicio')) {
            $query->whereDate(
                'data_intervencao',
                '>=',
                $request->data_inicio
            );
        }

        if ($request->filled('data_fim')) {
            $query->whereDate(
                'data_intervencao',
                '<=',
                $request->data_fim
            );
        }

        $manutencoes = $query
            ->orderBy('id', 'desc')
            ->get();

        return response()->json($manutencoes, 200);
    }

    public function store(Request $request)
        {
        if ((int) Auth::user()->perfil < 2) {
            return response()->json([
                'mensagem' => 'Você não tem permissão para registrar manutenções.'
            ], 403);
        }

        $dados = $request->validate([

            'ativo_id' => [
                'required',
                'integer',
                'exists:ativos,id'
            ],

            'chamado_id' => [
                'nullable',
                'integer',
                Rule::exists('chamados', 'id')
                    ->where('ativo_id', $request->input('ativo_id'))
            ],

            'problema' => [
                'required',
                'string'
            ],

            'data_intervencao' => [
                'sometimes',
                'required',
                'date'
            ],

            'procedimento' => [
                'nullable',
                'string'
            ],

            'resultado' => [
                'nullable',
                'string'
            ],
        ]);

        $dados['tecnico_id'] = Auth::id();

        $manutencao = Manutencao::create($dados);

        return response()->json([
            'mensagem' => 'Manutenção registrada com sucesso.',
            'manutencao' => $manutencao->load([
                'ativo',
                'chamado',
                'tecnico'
            ])
        ], 201);
    }

    public function show($id)
        {
        $manutencao = Manutencao::with([
            'ativo',
            'chamado',
            'tecnico'
        ])->find($id);

        if (!$manutencao) {
            return response()->json([
                'mensagem' => 'Manutenção não encontrada.'
            ], 404);
        }

        return response()->json($manutencao, 200);
    }

    public function update(Request $request, $id)
        {
        $manutencao = Manutencao::find($id);

        if (!$manutencao) {
            return response()->json([
                'mensagem' => 'Manutenção não encontrada.'
            ], 404);
        }

        if (
            (int) Auth::user()->perfil !== 3 &&
            (int) $manutencao->tecnico_id !== (int) Auth::id()
        ) {
            return response()->json([
                'mensagem' => 'Você não tem permissão para atualizar esta manutenção.'
            ], 403);
        }

        $dados = $request->validate([

            'chamado_id' => [
                'sometimes',
                'nullable',
                'integer',
                Rule::exists('chamados', 'id')
                    ->where('ativo_id', $manutencao->ativo_id)
            ],

            'problema' => [
                'sometimes',
                'required',
                'string'
            ],

            'data_intervencao' => [
                'sometimes',
                'required',
                'date'
            ],

            'procedimento' => [
                'sometimes',
                'nullable',
                'string'
            ],

            'resultado' => [
                'sometimes',
                'nullable',
                'string'
            ],
        ]);

        if (empty($dados)) {
            return response()->json([
                'mensagem' => 'Informe ao menos um campo para atualizar.'
            ], 422);
        }

        $manutencao->update($dados);

        return response()->json([
            'mensagem' => 'Manutenção atualizada com sucesso.',
            'manutencao' => $manutencao->fresh()->load([
                'ativo',
                'chamado',
                'tecnico'
            ])
        ], 200);
    }

    public function destroy($id)
        {
        $manutencao = Manutencao::find($id);

        if (!$manutencao) {
            return response()->json([
                'mensagem' => 'Manutenção não encontrada.'
            ], 404);
        }

        if ((int) Auth::user()->perfil !== 3) {
            return response()->json([
                'mensagem' => 'Você não tem permissão para excluir manutenções.'
            ], 403);
        }

        $manutencao->delete();

        return response()->json([
            'mensagem' => 'Manutenção excluída com sucesso.'
        ], 200);
    }
}
