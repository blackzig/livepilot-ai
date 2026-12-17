# Transcrição de áudio da aba — 0.3.1

Requer Chrome desktop 135+ e fonte cuja captura/transcrição seja permitida. As políticas de desenvolvedor do YouTube restringem separar áudio de conteúdo audiovisual relacionado às APIs; autorização do titular por si só não substitui autorização exigida pela plataforma. Não use em conteúdo cujo uso seja proibido. Para teste, use uma fonte de transmissão própria com permissões aplicáveis ou a entrada manual.

1. Atualize e recarregue a extensão. Revise as permissões tabCapture e activeTab.
2. Na aba da transmissão, clique no ícone LivePilot AI da barra do Chrome. Confira a URL no painel.
3. Em Transcrição do áudio da live, selecione o idioma, confirme autorização e clique em Transcrever áudio da aba.
4. O som deve continuar audível. O microfone não é solicitado. Confira trechos finais e provisórios.
5. Pause e retome; pare e verifique que o indicador de captura termina. Teste trocar vídeo/fechar aba e painel.
6. Confira TXT/SRT (horários aproximados da sessão) e chat simultâneo.

Se houver falha, clique novamente no ícone da extensão na aba correta; não conceda acesso ao microfone. Políticas administrativas podem impedir captura ou reconhecimento. Não contorne bloqueios. A transcrição pode ser processada remotamente pelo Chrome. Nenhum áudio é armazenado. Idioma manual. Validação real pendente.

Referências: https://developer.chrome.com/docs/extensions/reference/api/tabCapture/ ; https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/start ; https://developers.google.com/youtube/terms/developer-policies/

## Diagnóstico 0.3.2

Clique no ícone L da extensão na aba autorizada (não somente no botão genérico de painel lateral). Confira a URL. Se ocorrer falha, copie a linha Etapa e o tipo de erro. A captura pode conflitar com outra extensão que esteja usando a mesma aba. Encerre somente capturas que você iniciou; não contorne políticas administrativas. A abertura da trilha tem timeout e libera resultados tardios. Validação prática pendente.
