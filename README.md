# Revisão DATAPREV – Quiz (React + Electron)

Bancos de questões, à escolha no app:

- **Prova 2026 (189 questões):** prova da FGV aplicada em 11/10/2026, com os 7 cadernos de TI completos: Desenvolvimento de Software, Arquitetura, Análise de Negócio, Segurança Cibernética, Gestão de Serviços de TIC, Inteligência da Informação e Analista de Processamento.
  - As gerais e as específicas que se repetem entre cadernos aparecem uma vez só; a referência lista todos os cadernos em que a questão caiu.
  - Usa o **gabarito oficial preliminar** de 13/10/2026. Para trocar de versão, siga o procedimento de reimportação.
  - Fonte: [FGV Conhecimento – DATAPREV 2026](https://conhecimento.fgv.br/concursos/dataprev26).
- **Prova 2024 (157 questões):** prova da FGV de 2024, com gabarito definitivo de 13/12/2024.
  - A prova de *ATI – Desenvolvimento de Software* entra completa.
  - Dos outros perfis de TI entram só as específicas ligadas ao edital do Perfil 3.
  - Fonte: [FGV Conhecimento – DATAPREV 2024](https://conhecimento.fgv.br/concursos/dataprev24).
- **Autorais (102 questões):** questões inéditas no estilo FGV, cada uma com explicação do gabarito.

Questões anuladas ficam de fora. Há um filtro por **caderno (perfil)**, por exemplo, só a prova de Dev Software de 2026.

A aba **CGU** reúne o edital e os horários de 2026, os cadernos da CGU aplicados pela FGV em 2022 e provas do Cebraspe de Auditoria de TI do TCU e do TCE-RS. Os links abrem os PDFs e os gabaritos para estudo.

Na mesma aba, escolha um caderno oficial nos grupos **Básicos**, **Complementares** ou **Específicos**. Os grupos organizam materiais de treino de concursos diferentes. O treino usa o gabarito definitivo, com referência à página original e histórico de erros e inéditas. Os simulados de certo ou errado usam a pontuação do bloco de específicos da CGU 2026, com +2 por acerto, −2 por erro e zero em branco. A aba também reúne a discursiva do PCDF sobre DevOps e o padrão definitivo do Cebraspe. O banco é gerado com `node tools/importar-cgu.mjs` a partir dos PDFs em `../provas/cgu`.

**Versão web (funciona no celular):** https://rafaelkenedy.github.io/dataprev-quiz/

## Rodar localmente (desktop / Electron)

```
npm start      # compila (vite build) e abre o app Electron
npm run web    # opcional: abre no navegador com hot reload (http://localhost:5173)
```

## Recursos
- Enunciados formatados como na prova: parágrafos, listas (I, II, III… / a), b)… / associação "( )"), blocos de código com indentação, texto-base destacado e figuras no lugar certo
- Filtro por disciplina (atalho "só específicas", que têm peso 2,5) e por caderno
- **Treino** mostra a correção logo após cada resposta e os comentários quando disponíveis.
- **Simulado** usa um prazo de 3 min por questão e calcula a nota com os pesos da prova. Em **Retomar simulado**, a ordem, as respostas e a posição são recuperadas. O prazo continua correndo com a aba fechada. Questões em branco valem zero e só entram no histórico quando forem respondidas.
- **Refazer as que errei** e **questões inéditas** usam o banco, o caderno e as disciplinas selecionados. O histórico fica no dispositivo.
- Alternativas são embaralhadas a cada sessão. A correção oficial também mostra a letra no caderno original.
- Teclado: `A`–`E` / `1`–`5` respondem, `Enter` avança, `←` `→` navegam

## Reimportar as provas oficiais

Use Node.js 22 ou posterior. Instale as dependências com `npm ci`. O importador usa `pdftotext` (Poppler). No Windows, o caminho padrão é o executável do Git for Windows. Defina `PDFTOTEXT` se ele estiver em outro local. No Linux e macOS, o comando é procurado no PATH.

Mantenha os sete cadernos Tipo 1 e o gabarito de 2024 em `../provas`, e os equivalentes de 2026 em `../provas/2026`. O primeiro comando gera a prévia. Leia a lista de inclusões, alterações, remoções e figuras, então use o código apresentado para aplicar exatamente a versão revisada.

~~~sh
npm run importar
npm run importar -- --aplicar=CODIGO_DA_PREVIA
~~~

Para ler de outra pasta, passe o caminho após `npm run importar --` na prévia e na aplicação. A opção `--verbose` detalha o recorte de 2024. O importador valida os PDFs, as capas dos cadernos, o tipo e as 70 posições de cada gabarito. A extração e o recorte das figuras com PDF.js ocorrem em uma área temporária. A aplicação disponibiliza as novas figuras antes de substituir o banco validado. Figuras antigas permanecem disponíveis para sessões já salvas.

### Trocar um gabarito oficial

1. Copie o PDF novo para a pasta do ano e atualize `arquivo`, `tipo` e `data` em `tools/gabaritos.json`. Use a data de publicação (AAAA-MM-DD).
2. Gere a prévia e revise as mudanças de letras, as questões removidas e os metadados.
3. Rode `npm run importar -- --aplicar=CODIGO_DA_PREVIA --atualizar-gabarito`. A interface exibe a versão gravada no banco importado. Simulados salvos conservam a versão que usaram.

O mapeamento de disciplinas usa palavras-chave e a curadoria em `OVERRIDES` de `tools/import-provas.mjs`. Os comentários de estudo de Dev Software 2024 ficam em `src/comentarios-fgv2024.json`, associados ao ID da questão.

## Adicionar questões autorais

Edite `src/questions.js` com `q('id-estavel', 'disc', 'enunciado', [5 alternativas], 'letra', 'explicação')`. Escolha um ID único e mantenha o ID ao mover ou editar uma questão, pois o histórico usa esse valor.

Rode os testes com `npm test`.
