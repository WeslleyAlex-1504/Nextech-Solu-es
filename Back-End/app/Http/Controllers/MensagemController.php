<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Mensagem;
use App\Models\Chamado;
use App\Events\MensagemEnviada;
use App\Models\Manutencao;

class MensagemController extends Controller
{

    public function store(Request $request)
        {
        $dados = $request->validate([
            'chamado_id' => [
                'required',
                'integer',
                'exists:chamados,id'
            ],

            'conteudo' => [
                'required',
                'string',
                'max:5000'
            ]
        ]);

        $chamado = Chamado::find($dados['chamado_id']);

        $usuario = Auth::user();

        if (
            $chamado->aberto_por != Auth::id() &&
            $chamado->atribuido_para != Auth::id()
        ) {
            return response()->json([
                'mensagem' => 'Você não participa deste chamado.'
            ], 403);
        }

        if ($chamado->encerrado_em !== null) {
            return response()->json([
                'mensagem' => 'Não é possível enviar mensagens em um chamado encerrado.'
            ], 403);
        }

        $mensagem = Mensagem::create([
            'chamado_id' => $chamado->id,
            'remetente_id' => $usuario->id,
            'conteudo' => $dados['conteudo']
        ]);

        broadcast(new MensagemEnviada($mensagem));

        return response()->json([
            'mensagem' => 'Mensagem enviada com sucesso.',
            'dados' => $mensagem->load('remetente:id,nome')
        ], 201);
    }

    public function index($chamado_id)
        {
            $chamado = Chamado::find($chamado_id);

            if (!$chamado) {
                return response()->json([
                    'mensagem' => 'Chamado não encontrado.'
                ], 404);
            }

            if (
                $chamado->aberto_por != Auth::id() &&
                $chamado->atribuido_para != Auth::id()
            ) {
                return response()->json([
                    'mensagem' => 'Você não participa deste chamado.'
                ], 403);
            }

            $mensagens = Mensagem::where('chamado_id', $chamado_id)
                ->with('remetente:id,nome')
                ->orderBy('created_at', 'asc')
                ->get();

            $manutencoes = Manutencao::where('chamado_id', $chamado_id)
                ->orderBy('created_at', 'asc')
                ->get();

            return response()->json([
                'mensagens' => $mensagens,
                'manutencoes' => $manutencoes
            ], 200);
        }
}
