# Sign in with ChatGPT — 0.4.1

A integração OSS oficial requer callback HTTP em 127.0.0.1. Instale Node.js 22+ (https://nodejs.org/), atualize a extensão e execute na raiz: `node connector/server.mjs`. Não precisa npm install, chave de API ou OpenRouter. Mantenha o terminal aberto; copie somente o código local para o painel, nunca para terceiros.

1. Abra a seção Inteligência artificial — ChatGPT.
2. Cole o código de pareamento do terminal. Clique Continue with ChatGPT e confira auth.openai.com na aba aberta.
3. Selecione sua conta e autorize uso do plano, se elegível.
4. Após retorno local, clique Atualizar conexão. Escolha modelo da lista.
5. Teste texto próprio e autorizado no campo de contexto; marque consentimento e analise. Depois teste Preparar contexto com chat/transcrição do vídeo atual e revise o conteúdo.
6. Desconecte ou encerre o terminal com Ctrl+C. Confira acesso em https://chatgpt.com/settings/usage. Se revogação não confirmada, revogue pelas configurações ChatGPT.

O conector escuta apenas 127.0.0.1:14557. Não exponha a porta, não compartilhe código, não desative proteções do navegador. Se a política bloquear acesso local, não contorne. Perfil padrão; para outra conta, encerre e execute `node connector/server.mjs outro-perfil`. O registro e host ID ficam na pasta pessoal .livepilot-ai; tokens não persistem, exigindo novo login após reiniciar. OAuth usa PKCE/state/nonce e valida identidade e escopo. Uso sujeito à elegibilidade, limites e preview; nenhum fallback pago silencioso. O conector não lê conversas anteriores, não publica e não recebe áudio. A transcrição continua no Chrome. Não envie conteúdo sem permissões aplicáveis. Login, revogação e inferência reais ainda não testados.

Referências:
- https://developers.openai.com/siwc/token-sharing-open-source/sign-in
- https://developers.openai.com/siwc/token-sharing-open-source/models-and-inference
- https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations

## Inicialização automática no Windows

Feche qualquer conector manual (Ctrl+C) e o painel. Atualize o repositório e recarregue a extensão. Na raiz, execute `.\connector\install-native.ps1` e informe o ID exibido em chrome://extensions. O script registra somente o host com.livepilot.ai em HKCU, com origem restrita ao ID informado; não exige administrador. Ao abrir o painel, Chrome inicia o processo Node.js, recebe um código de pareamento pelo canal nativo e encerra o host quando o painel fecha. Tokens continuam apenas em memória, novo login após fechar. Não executa comandos enviados pela extensão. A autorização ChatGPT continua manual. Caso o host não inicie, confira porta livre, ID, Node.js e políticas da organização; não contorne bloqueios. Modo manual permanece disponível. Se mover a pasta ou trocar ID, execute instalação novamente. Para remover, feche painel e execute `.\connector\uninstall-native.ps1`. Revogação remota no encerramento não é garantida; use Desconectar antes de fechar se necessário. Validação real Windows pendente.

## 0.4.2 — análise contínua

Após atualizar e recarregar o painel, conecte o ChatGPT. O painel consulta a conclusão do login por até 5 min e tenta fechar apenas a aba de callback local. Escolha modelo, perfil e intervalo (padrão acadêmico, 10 min). Inicie chat e/ou transcrição autorizada do mesmo vídeo. Marque a autorização contínua e clique Iniciar análise contínua. A primeira análise ocorre se houver conteúdo, as próximas apenas com contexto alterado; até 12 consultas ou 1 hora. Para interromper, clique Parar análise contínua. Selecione e edite sugestões individuais e copie manualmente. O histórico é temporário; limpe-o quando desejar. Não publica no YouTube. Teste manual: verificar primeiro envio, ausência de conteúdo novo, menção, pausa/parada, troca de vídeo, erro de conexão, limite e cópia. Login e primeira análise manual confirmados em 0.4.1; fluxo novo ainda não validado.

## 0.4.3 — frequência espontânea

Padrão de 30 minutos: a primeira oportunidade ocorre após o intervalo escolhido, e cada oportunidade sorteia uma pergunta OU comentário (se ambos habilitados). Requer transcrição ativa e texto diferente do último contexto espontâneo; a IA pode não sugerir nada. Menções novas são verificadas localmente a cada 5 s, com chamada somente quando houver menção ainda não vista; histórico inicial ignorado. Mínimo global de 30 s entre chamadas, limite de 12 chamadas/1 hora mantido. Não há publicação automática. Preferências antigas de intervalo migram uma vez para 30 min; outras são mantidas. Para teste temporário, escolha 30 segundos. Sessões longas exigem nova autorização; a transcrição também tem limite de uma hora.
