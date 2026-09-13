# Orçamento Diário

App Flutter (Android) que calcula quanto você pode gastar **por dia**, a
partir do salário e das despesas fixas do mês. O valor de hoje é
recalculado o tempo todo: gastar menos que o previsto sobra pros próximos
dias, gastar mais reduz o quanto vai dar pra gastar depois. Um widget na
tela inicial mostra esse valor sem precisar abrir o app.

## Como funciona o cálculo

1. `disponível no mês = salário - despesas fixas`
2. `disponível no mês` é dividido pelos dias do mês → essa é a base diária.
3. A cada dia, o saldo que sobrou (ou faltou) nos dias anteriores é somado
   de volta ao total disponível e **redividido entre os dias que restam**
   (hoje incluso). Por isso o valor de "hoje" sobe quando você gasta menos
   e cai quando gasta mais — sem precisar mexer em nada manualmente.
4. Transferências para a poupança contam como gasto nesse cálculo (saem do
   que dá pra gastar no dia a dia); resgates contam como receita.

Essa lógica está isolada em `lib/services/budget_engine.dart`, sem nenhuma
dependência do Flutter — é só Dart puro, testado em `test/budget_engine_test.dart`.

## Transações pendentes via notificação

O usuário escolhe, na tela **Apps monitorados**, quais apps (banco, carteira
digital etc.) o app pode observar. Quando uma notificação chega de um desses
apps, ela vira uma **transação pendente** — nunca é lançada sozinha. O
usuário revisa em **Transações pendentes**, ajusta valor/tipo/categoria e
confirma (ou ignora). Só depois disso ela entra no cálculo do orçamento.

Isso depende de um `NotificationListenerService` nativo do Android, que
precisa ser copiado manualmente para o projeto — veja `native_android/README.md`.

## Estrutura

```
lib/
  models/       Transação, despesa fixa, perfil mensal, app monitorado
  services/     budget_engine (cálculo puro), storage, widget_service,
                notification_bridge (canais nativos), amount_parser
  state/        AppState (ChangeNotifier) — orquestra tudo e persiste
  screens/      Onboarding, Home, Nova transação, Pendências, Despesas,
                Poupança, Apps monitorados
  theme/        Tema Material 3
  widgets/      Componentes reutilizáveis (CurrencyText, SectionCard)
test/           Testes do motor de cálculo e do parser de valores
native_android/ Implementação nativa de referência (widget + notification
                listener) para copiar após `flutter create .`
```

Persistência é 100% local (SharedPreferences com JSON) — não tem backend,
não tem conta, o histórico fica só no aparelho.

## Rodando o projeto

Este ambiente de desenvolvimento remoto **não tem o SDK do Flutter
instalado**, então o código foi escrito e revisado à mão, sem `flutter pub get`,
`flutter analyze` ou `flutter test` rodados aqui. Antes de usar:

```bash
cd orcamento_diario

# Gera as pastas android/ e ios/ que faltam (preserva lib/ e pubspec.yaml)
flutter create --org com.copiloto --project-name orcamento_diario .

flutter pub get
flutter analyze
flutter test
```

Depois, siga `native_android/README.md` para copiar o widget e o serviço
de notificações para dentro da pasta `android/` recém-criada, e então:

```bash
flutter run
```

## O que falta / próximos passos

- [ ] Copiar e compilar a integração nativa (`native_android/`) num projeto
      Android real e ajustar o que o Gradle/AGP local pedir.
- [ ] Ícone e nome do app, splash screen.
- [ ] Testar o parsing de notificações com os apps de banco reais do usuário
      (o regex de valor é best-effort; formatos muito diferentes exigem
      ajuste em `lib/services/amount_parser.dart`).
- [ ] Histórico/gráfico mensal (hoje o app mostra só as últimas transações).
- [ ] Suporte a iOS (hoje o foco é 100% Android por causa do widget e do
      acesso a notificações).
