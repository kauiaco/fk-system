# FkSystem

Crie um aplicativo web completo chamado FK SYSTEM, para agendamento de treinamentos presenciais destinados a porteiros e síndicos de condomínio. Este é um projeto de extensão universitária, então priorize uma interface extremamente clara, acessível e fácil de usar para um público que pode ter pouca familiaridade com tecnologia — texto grande o suficiente, poucos cliques, feedback visual constante e nenhuma ambiguidade sobre "o que fazer a seguir".

Design system

Cores

Azul Royal Profundo #13335c — cor primária: botões de ação, seleção ativa, destaques, links importantes.

Azul Escuro #0a2240 — barras fixas, cabeçalhos de seção, textos secundários, botões secundários (outline).

Off-White #FAF9F6 — fundo geral de todas as telas.

Branco #FFFFFF — cartões, painéis, campos de formulário.

Cinza médio (#6B7280 aprox.) — rótulos, textos auxiliares, placeholders.

Verde de sucesso (ex: #1E8E5A) — apenas para confirmações e ícones de conclusão.

Vermelho de erro (ex: #D64545) — apenas para mensagens de validação/erro.

Tipografia: fonte sans-serif moderna e legível (ex: Inter ou similar). Hierarquia clara: títulos de tela ~24–28px em negrito, subtítulos ~16–18px, corpo ~14–16px, nunca abaixo de 14px para não prejudicar legibilidade.

Componentes visuais: cantos arredondados (8–12px), sombras suaves e discretas (nunca pesadas), espaçamento generoso entre elementos (respiro visual), ícones de contorno simples (ex: estilo Lucide/Feather).

Estados obrigatórios para todo elemento interativo: default, hover, foco (outline ou borda em Azul Royal Profundo), ativo/selecionado, desabilitado (opacidade reduzida), e — quando aplicável — carregando (spinner) e erro.

Tela 1 — Login e Cadastro

Fundo Off-White. Faixa superior sólida em Azul Royal Profundo com nome/logo do sistema centralizado em branco.

Cartão central branco, arredondado, sombra suave em Azul Escuro, largura máxima ~400px, centralizado vertical e horizontalmente.

Toggle ou abas simples entre "Entrar" e "Criar conta" no topo do cartão.

Campos: e-mail e senha (com botão de "mostrar senha"). Borda cinza clara em repouso; muda para Azul Royal Profundo ao focar. Mensagem de erro em vermelho abaixo do campo quando a validação falhar (ex: "E-mail inválido").

No cadastro, incluir também: Nome completo, Telefone/WhatsApp, Condomínio/Local de trabalho, e a opção de indicar se é Porteiro ou Síndico (select ou radio).

Botão principal "Entrar" / "Criar conta": largura total do cartão, preenchido em Azul Royal Profundo, texto branco em negrito, com estado de carregamento (spinner + texto "Entrando...").

Links discretos abaixo em Azul Escuro: "Esqueci a senha" e alternância entre login/cadastro.

Mensagem de erro geral (ex: credenciais inválidas) em um banner vermelho claro no topo do cartão.

Tela 2 — Painel Principal (Dashboard)

Barra de navegação superior fixa em Azul Escuro, com "Olá, [Nome do Porteiro/Síndico]" à esquerda e ícones de Configurações (engrenagem) e Perfil (avatar) em branco à direita, com menu suspenso ao clicar no avatar (Meu Perfil, Sair).

Corpo com fundo Off-White, layout em coluna única no mobile e possibilidade de duas colunas no desktop.

Bloco de destaque grande (banner) em Azul Royal Profundo com ícone de calendário/mais e botão de ação rápida "Agendar Novo Treinamento" bem visível, cor de contraste clara.

Seção "Meus Agendamentos": lista de cartões brancos, cada um com barra lateral fina em Azul Royal Profundo, mostrando: tipo de treinamento, data, horário, instrutor e um selo de status (ex: "Confirmado" em verde, "Pendente" em amarelo, "Concluído" em cinza, "Cancelado" em vermelho).

Estado vazio (sem agendamentos ainda): ilustração simples + texto "Você ainda não tem treinamentos agendados" + botão para agendar.

Cada cartão de agendamento é clicável e leva a uma tela de detalhes com opção de cancelar (com confirmação) ou reagendar.

Tela 3 — Fluxo de Agendamento (multi-etapas)

Indicador de progresso fixo no topo, em Azul Escuro, mostrando as 4 etapas (Nível → Dia → Profissional → Horário), com a etapa atual destacada e as concluídas marcadas com um check. Botão "Voltar" disponível em todas as etapas (exceto a primeira).

Passo 1 — Escolha do Nível

Três cartões brancos lado a lado (empilhados no mobile): Básico, Intermediário, Avançado. Cada um com um pequeno ícone, título em Azul Royal Profundo e uma descrição de 1 linha do que o nível cobre.

Ao selecionar, o cartão preenche totalmente em Azul Royal Profundo com texto branco e um ícone de check.

Botão "Continuar" habilita somente após uma seleção.

Passo 2 — Escolha da Semana e Dia

Navegação entre semanas (setas esquerda/direita) e um carrossel horizontal de dias (Seg, Ter, Qua...).

Dias com vagas disponíveis: fundo branco, texto Azul Escuro. Dias sem vagas: desabilitados/acinzentados, não clicáveis. Dia selecionado: fundo Azul Royal Profundo, texto branco.

Mostrar abaixo a data completa selecionada por extenso (ex: "Quarta-feira, 10 de setembro").

Passo 3 — Escolha do Profissional

Lista vertical de cartões brancos com foto (ou avatar padrão) do instrutor, nome em Azul Royal Profundo, especialidades como pequenas tags/chips, e nota/avaliação opcional (estrelas).

Botão "Selecionar" em Azul Escuro (outline) ao lado de cada cartão; ao selecionar, o cartão ganha uma borda em Azul Royal Profundo.

Passo 4 — Escolha do Horário

Grade de botões (grid responsivo) com horários disponíveis no dia (ex: 09:00, 10:00, 14:00...).

Disponíveis: borda Azul Royal Profundo, fundo branco. Selecionado: preenchimento total na mesma cor. Indisponíveis: acinzentados e desabilitados.

Botão final "Revisar Agendamento" leva à Tela 4.

Tela 4 — Revisão e Confirmação

Painel central em formato de "recibo digital", fundo branco, cantos arredondados, sobre fundo Off-White.

Cabeçalho em Azul Escuro com texto branco: "Confirme as informações do agendamento".

Lista de detalhes em linhas separadas por uma linha divisória sutil: Treinamento Selecionado, Nível, Data e Horário, Instrutor Responsável, Local do Condomínio (endereço). Rótulos em cinza à esquerda, valores em negrito Azul Royal Profundo à direita (ou abaixo, no mobile).

Campo opcional de observações (textarea) para o usuário adicionar informações extras (ex: ponto de referência, portão de entrada).

Rodapé com dois botões: "Alterar Dados" (secundário, outline em Azul Escuro, volta ao fluxo de agendamento) e "Ir para o Pagamento" (primário, preenchido em Azul Royal Profundo, largura maior).

Tela 5 — Pagamento e Conclusão

Bloco superior em Azul Escuro exibindo "Valor total" e o preço em destaque, grande, em branco.

Abas horizontais para PIX, Cartão de Crédito e Boleto. Aba ativa: fundo Azul Royal Profundo, texto branco; inativas: fundo branco, texto Azul Escuro, borda cinza clara.

PIX: QR Code centralizado em card branco, código "copia e cola" com botão de copiar, e um contador/aviso de validade.

Cartão: formulário com Número do cartão, Nome impresso, Validade, CVV — campos com máscara e validação em tempo real.

Boleto: resumo com botão "Gerar Boleto" e opção de baixar/copiar código de barras.

Botão final "Concluir Agendamento" em Azul Royal Profundo, com estado de carregamento durante o processamento.

Tela de sucesso (pode ser um modal ou nova rota): ícone de check grande em verde ou Azul Royal Profundo, título "Agendamento Realizado!", resumo curto (data, instrutor, local), botão "Baixar Comprovante" (outline) e botão "Voltar ao Painel" (preenchido).

Requisitos técnicos e de experiência

Fluxo de navegação completo e funcional entre as 5 telas, incluindo os 4 passos internos do agendamento (login → dashboard → agendamento passo 1–4 → revisão → pagamento → sucesso → volta ao dashboard).

Totalmente responsivo: layout mobile-first (a maioria dos porteiros/síndicos provavelmente acessará pelo celular), adaptando-se bem também a tablet e desktop.

Use dados fictícios (mock) realistas para instrutores, horários, condomínios e agendamentos, já que ainda não há backend/integração real.

Validações de formulário simples e mensagens de erro claras e amigáveis (evitar termos técnicos).

Todos os botões de ação principal devem ter estado de carregamento e, quando fizer sentido, uma confirmação (ex: ao cancelar um agendamento).

Garanta bom contraste de texto sobre os fundos escuros (Azul Royal Profundo e Azul Escuro) para acessibilidade.

Anime transições entre etapas do agendamento de forma sutil (ex: fade/slide), sem exagerar.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b8b20c70-4235-47c1-b8f5-a06d29d3d284).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
