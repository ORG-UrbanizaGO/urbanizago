# Controle de duplicatas e histórico legado

A gamificação foi desativada. O cidadão não recebe pontos, bônus ou medalhas e não há ranking. Avaliações de atendimento, validação, penalidades, notificações de status e relatórios continuam independentes.

No painel administrativo, Controle de duplicatas permite alterar o raio em metros e a janela em horas. Os endpoints administrativos são GET e PATCH `/api/v1/settings/duplicates`. O padrão é 50 m e 72 h. Registros próximos da mesma categoria podem ser vinculados à ocorrência original por distância Haversine e data; a revisão humana continua disponível.

As tabelas históricas (PointsLedger, MedalDefinition e UserMedal) e o campo hideFromRanking permanecem no schema para evitar uma migração destrutiva; não há novos lançamentos nem consulta pública desses registros. Notificações antigas de medalhas ficam ocultas e não são entregues pelo worker. Na anonimização da conta, dados legados individuais são removidos. Qualquer expurgo global deve ser planejado separadamente com backup.
