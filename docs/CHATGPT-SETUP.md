# Sign in with ChatGPT — 0.4.0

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
