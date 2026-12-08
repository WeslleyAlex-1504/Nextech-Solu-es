<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Usuario;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;




class UsuarioController extends Controller
{

public function index(Request $request)
    {
    $query = Usuario::query();

    $temFiltro = $request->anyFilled([
        'id', 'nome', 'email', 'perfil', 'ativo'
    ]);

    if ($request->filled('id')) {
        $query->where('id', $request->id);
    }

    if ($request->filled('nome')) {
        $query->where('nome', 'ILIKE', '%' . $request->nome . '%');
    }

    if ($request->filled('email')) {
        $query->where('email', 'ILIKE', '%' . $request->email . '%');
    }

    if ($request->filled('perfil')) {
        $query->where('perfil', $request->perfil);
    }

    if ($request->has('ativo') && $request->ativo !== '') {
        $query->where('ativo', $request->ativo);
    }

    $usuarios = $query->get();

    if ($usuarios->isEmpty()) {

        if ($temFiltro) {
            return response()->json([
                'mensagem' => 'Usuário não encontrado'
            ], 404);
        }

        return response()->json([
            'mensagem' => 'Nenhum usuário registrado'
        ], 404);
    }

    return response()->json([
        'usuarios' => $usuarios
    ], 200);
}

public function store(Request $request)
    {
    $dados = $request->validate([
        'nome' => [
            'required',
            'string',
            'min:2',
            'max:255',
            'regex:/^[\p{L}]+(?:[ -][\p{L}]+)*$/u',
        ],

        'email' => [
            'required',
            'string',
            'email:rfc',
            'max:255',
            'unique:usuarios,email',
        ],

        'senha' => [
            'required',
            'string',
            'min:8',
            'regex:/[A-Z]/',
            'regex:/[a-z]/',
            'regex:/[0-9]/',
            'regex:/[^a-zA-Z0-9]/',
        ],

        'perfil' => [
            'required',
            'integer',
        ],

        'ativo' => [
            'required',
            'boolean',
        ],
    ], [
        'nome.required' => 'O nome é obrigatório.',
        'nome.regex' => 'O nome deve conter apenas letras, espaços ou hífens.',

        'email.required' => 'O e-mail é obrigatório.',
        'email.email' => 'Informe um endereço de e-mail válido, contendo @ e um domínio válido.',
        'email.unique' => 'Este e-mail já está cadastrado.',

        'senha.required' => 'A senha é obrigatória.',
        'senha.min' => 'A senha deve possuir pelo menos 8 caracteres.',
        'senha.regex' => 'A senha deve conter pelo menos uma letra maiúscula, uma minúscula, um número e um caractere especial.',

        'perfil.required' => 'O perfil é obrigatório.',
        'perfil.integer' => 'O perfil deve ser um número inteiro.',

        'ativo.required' => 'O campo ativo é obrigatório.',
        'ativo.boolean' => 'O campo ativo deve ser verdadeiro ou falso.',
    ]);

    $dados['nome'] = preg_replace(
    '/\s+/',
    ' ',
    trim($dados['nome'])
    );

    $preposicoes = ['da', 'de', 'do', 'das', 'dos', 'e'];

    $partes = explode(
        ' ',
        mb_strtolower($dados['nome'], 'UTF-8')
    );

    foreach ($partes as $indice => $parte) {
        if ($indice === 0 || !in_array($parte, $preposicoes, true)) {
            $partes[$indice] = mb_convert_case(
                $parte,
                MB_CASE_TITLE,
                'UTF-8'
            );
        }
    }

    $dados['nome'] = implode(' ', $partes);

    $dados['senha'] = Hash::make($dados['senha']);

    $usuario = Usuario::create($dados);

    return response()->json([
        'mensagem' => 'Usuário criado com sucesso',
        'usuario' => $usuario
    ], 201);
}

public function update(Request $request, $id)
    {
    $usuario = Usuario::find($id);

    if (!$usuario) {
        return response()->json([
            'mensagem' => 'Usuário não encontrado'
        ], 404);
    }

    $camposPermitidos = ['nome', 'email', 'perfil'];

    $dadosRecebidos = array_intersect_key(
        $request->all(),
        array_flip($camposPermitidos)
    );

    $dadosRecebidos = array_filter(
        $dadosRecebidos,
        function ($valor) {
            return $valor !== null &&
                (!is_string($valor) || trim($valor) !== '');
        }
    );

    if (empty($dadosRecebidos)) {
        return response()->json([
            'mensagem' => 'Nenhuma informação válida foi passada para atualização'
        ], 400);
    }

    $validator = validator($dadosRecebidos, [
        'nome' => [
            'sometimes',
            'required',
            'string',
            'min:2',
            'max:255',
            'regex:/^[\p{L}]+(?:[ -][\p{L}]+)*$/u',
        ],

        'email' => [
            'sometimes',
            'required',
            'string',
            'email:rfc',
            'max:255',
            'unique:usuarios,email,' . $id,
        ],

        'perfil' => [
            'sometimes',
            'required',
            'integer',
        ],

    ], [
        'nome.min' => 'O nome deve possuir pelo menos 2 caracteres.',
        'nome.regex' => 'O nome deve conter apenas letras, espaços ou hífens.',

        'email.email' => 'Informe um endereço de e-mail válido.',
        'email.unique' => 'Este e-mail já está cadastrado.',

        'perfil.integer' => 'O perfil deve ser um número inteiro.',
    ]);

    if ($validator->fails()) {
        return response()->json([
            'mensagem' => 'Erro de validação',
            'erros' => $validator->errors()
        ], 422);
    }

    $dados = $validator->validated();

    if (isset($dados['nome'])) {

    $dados['nome'] = preg_replace(
        '/\s+/',
        ' ',
        trim($dados['nome'])
    );

    $preposicoes = ['da', 'de', 'do', 'das', 'dos', 'e'];

    $partes = explode(' ', mb_strtolower($dados['nome'], 'UTF-8'));

    foreach ($partes as $indice => $parte) {
        if ($indice === 0 || !in_array($parte, $preposicoes)) {
            $partes[$indice] = mb_convert_case(
                $parte,
                MB_CASE_TITLE,
                'UTF-8'
            );
        }
    }

    $dados['nome'] = implode(' ', $partes);
    }

    $usuario->update($dados);

    return response()->json([
        'mensagem' => 'Usuário atualizado com sucesso',
        'usuario' => $usuario->fresh()
    ], 200);
}

public function delete($nome)
    {
    $nome = preg_replace('/\s+/', ' ', trim($nome));

    $preposicoes = ['da', 'de', 'do', 'das', 'dos', 'e'];

    $partes = explode(' ', mb_strtolower($nome));

    foreach ($partes as $indice => $parte) {
        if ($indice === 0 || !in_array($parte, $preposicoes)) {
            $partes[$indice] = mb_convert_case(
                $parte,
                MB_CASE_TITLE,
                'UTF-8'
            );
        }
    }

    $nome = implode(' ', $partes);

    $usuario = Usuario::where('nome', $nome)->first();

    if (!$usuario) {
        return response()->json([
            'mensagem' => 'Usuário não encontrado'
        ], 404);
    }

    $usuario->ativo = !$usuario->ativo;
    $usuario->save();

    return response()->json([
        'mensagem' => $usuario->ativo
            ? 'Usuário reativado com sucesso'
            : 'Usuário desativado com sucesso',

        'usuario' => $usuario
    ], 200);
}

public function destroy($nome)
    {
    $nome = preg_replace('/\s+/', ' ', trim($nome));

    $preposicoes = ['da', 'de', 'do', 'das', 'dos', 'e'];

    $partes = explode(' ', mb_strtolower($nome));

    foreach ($partes as $indice => $parte) {
        if ($indice === 0 || !in_array($parte, $preposicoes)) {
            $partes[$indice] = mb_convert_case(
                $parte,
                MB_CASE_TITLE,
                'UTF-8'
            );
        }
    }

    $nome = implode(' ', $partes);

    $usuario = Usuario::where('nome', $nome)->first();

    if (!$usuario) {
        return response()->json([
            'mensagem' => 'Usuário não encontrado'
        ], 404);
    }

    $usuario->delete();

    return response()->json([
        'mensagem' => 'Usuário excluído com sucesso'
    ], 200);
}

public function login(Request $request)
    {
    $dados = $request->validate([
        'email' => [
            'required',
            'email:rfc',
        ],
        'senha' => [
            'required',
            'string',
        ],
    ]);

    $usuario = Usuario::where(
        'email',
        $dados['email']
    )->first();

    if (!$usuario || !Hash::check($dados['senha'], $usuario->senha)) {
        return response()->json([
            'mensagem' => 'E-mail ou senha incorretos'
        ], 401);
    }

    if (!$usuario->ativo) {
        return response()->json([
            'mensagem' => 'Usuário desativado'
        ], 403);
    }

    $token = $usuario->createToken(
        'token-login',
        ['*'],
        now()->addHours(8)
    )->plainTextToken;

    return response()->json([
        'mensagem' => 'Login realizado com sucesso',
        'token' => $token,
        'tipo' => 'Bearer',
        'usuario' => [
            'id' => $usuario->id,
            'nome' => $usuario->nome,
            'email' => $usuario->email,
            'perfil' => $usuario->perfil,
        ]
    ], 200);
}

public function logout(Request $request)
    {
    $request->user()->currentAccessToken()->delete();

    return response()->json([
        'mensagem' => 'Logout realizado com sucesso'
    ], 200);
}

public function enviarCodigo(Request $request)
    {
    $dados = $request->validate([
        'email' => ['required', 'email:rfc']
    ]);

    $usuario = Usuario::where('email', $dados['email'])->first();

    if (!$usuario) {
        return response()->json([
            'mensagem' => 'Se o e-mail estiver cadastrado, você receberá um código.'
        ], 200);
    }

    $codigo = Str::random(10);

    DB::table('redefinicao_senhas')->updateOrInsert(
        ['email' => $usuario->email],
        [
            'token' => Hash::make($codigo),
            'expira_em' => now()->addMinutes(15),
            'created_at' => now(),
            'updated_at' => now(),
        ]
    );

    Mail::raw(
        "Olá, {$usuario->nome}!\n\n" .
        "Você solicitou a recuperação da sua senha.\n\n" .
        "Seu código de recuperação é: {$codigo}\n\n" .
        "O código expira em 15 minutos.\n\n" .
        "Caso não tenha solicitado, ignore este e-mail.",
        function ($message) use ($usuario) {
            $message->to($usuario->email)
                ->subject('Recuperação de senha - Nextech');
        }
    );

    return response()->json([
        'mensagem' => 'Se o e-mail estiver cadastrado, você receberá um código.'
    ], 200);
}

public function resetPassword(Request $request)
    {
    $dados = $request->validate([
        'email' => ['required', 'email:rfc'],
        'codigo' => ['required', 'string', 'size:10'],
        'nova_senha' => ['required', 'string', 'min:8', 'confirmed'],
    ]);

    $usuario = Usuario::where('email', $dados['email'])->first();

    if (!$usuario) {
        return response()->json([
            'mensagem' => 'Código ou e-mail inválido.'
        ], 400);
    }

    $registro = DB::table('redefinicao_senhas')
        ->where('email', $dados['email'])
        ->first();

    if (!$registro) {
        return response()->json([
            'mensagem' => 'Código ou e-mail inválido.'
        ], 400);
    }

    if (now()->greaterThan($registro->expira_em)) {
        DB::table('redefinicao_senhas')
            ->where('email', $dados['email'])
            ->delete();

        return response()->json([
            'mensagem' => 'Código expirado. Solicite um novo código.'
        ], 400);
    }

    if (!Hash::check($dados['codigo'], $registro->token)) {
        return response()->json([
            'mensagem' => 'Código ou e-mail inválido.'
        ], 400);
    }

    $usuario->senha = Hash::make($dados['nova_senha']);
    $usuario->save();

    DB::table('redefinicao_senhas')
        ->where('email', $dados['email'])
        ->delete();

    return response()->json([
        'mensagem' => 'Senha alterada com sucesso!'
    ], 200);
}
}
