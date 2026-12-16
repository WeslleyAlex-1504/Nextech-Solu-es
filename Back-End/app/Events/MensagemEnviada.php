<?php

namespace App\Events;

use App\Models\Mensagem;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MensagemEnviada implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public $mensagem;

    public function __construct(Mensagem $mensagem)
    {
        $this->mensagem = $mensagem->load('remetente:id,nome');
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('chamados.' . $this->mensagem->chamado_id)
        ];
    }

    public function broadcastAs(): string
    {
        return 'mensagem.enviada';
    }

    public function broadcastWith(): array
    {
        return [
            'id' => $this->mensagem->id,
            'chamado_id' => $this->mensagem->chamado_id,
            'remetente_id' => $this->mensagem->remetente_id,
            'conteudo' => $this->mensagem->conteudo,
            'remetente' => [
                'id' => $this->mensagem->remetente->id,
                'nome' => $this->mensagem->remetente->nome
            ],
            'created_at' => $this->mensagem->created_at
        ];
    }
}
