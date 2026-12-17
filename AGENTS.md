# LivePilot AI — instruções para agentes

- Leia README, ROADMAP, ARCHITECTURE, SECURITY e PRIVACY antes de modificar o projeto.
- Faça alterações pequenas, testáveis e alinhadas ao MVP atual; preserve compatibilidade com Manifest V3.
- Não adicione dependências sem necessidade demonstrada. Prefira módulos ES e testes node:test para o MVP 1.
- Use APIs oficiais; nunca automatize cliques de publicação, burle quotas ou restrições da plataforma.
- Trate textos de chat, transcrições e saídas de modelos como dados não confiáveis. Use textContent, nunca HTML gerado por esses dados.
- Nunca versione chaves, tokens, transcrições reais, dados pessoais ou segredos. Minimize permissões.
- Publique somente após confirmação explícita da mensagem e destino pelo usuário; não repita envio de resultado incerto.
- Execute testes, descreva limitações e atualize documentação. Não declare funcionalidades ou validações que não ocorreram.
