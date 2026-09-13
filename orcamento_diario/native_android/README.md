# Integração nativa Android

Este ambiente não tem o SDK do Flutter instalado, então não foi possível
rodar `flutter create .` para gerar a pasta `android/` automaticamente.
Os arquivos aqui são a implementação nativa de referência (compilável,
mas não testada em build real) para o widget de tela inicial e a escuta
de notificações. Depois de rodar `flutter create .` na raiz do projeto
(veja o README principal), siga estes passos:

## 1. Copiar os arquivos Kotlin

Copie tudo de `native_android/kotlin/com/copiloto/orcamentodiario/` para

```
android/app/src/main/kotlin/com/copiloto/orcamentodiario/
```

(pode ser preciso apagar o `MainActivity.kt` gerado pelo `flutter create`
antes, ou só sobrescrever — o pacote precisa ser `com.copiloto.orcamentodiario`,
então confirme que `applicationId` em `android/app/build.gradle` bate com isso).

## 2. Copiar os recursos (layout, widget info, strings)

- `native_android/res/layout/widget_daily_budget.xml` → `android/app/src/main/res/layout/`
- `native_android/res/xml/budget_widget_info.xml` → `android/app/src/main/res/xml/`
- Abra `native_android/res/values/strings_widget_snippet.xml` e copie a
  `<string>` de dentro para `android/app/src/main/res/values/strings.xml`
  (crie o arquivo se não existir).

## 3. Editar o AndroidManifest.xml

Abra `native_android/AndroidManifest_snippet.xml` e cole o `<service>` e o
`<receiver>` de dentro da tag `<application>` de
`android/app/src/main/AndroidManifest.xml`.

## 4. Conferir o `applicationId`

Em `android/app/build.gradle`, `applicationId` (e `namespace`, se presente)
devem ser `com.copiloto.orcamentodiario` — do contrário, ajuste o pacote
dos arquivos Kotlin (declaração `package ...` no topo de cada arquivo) para
bater com o `applicationId` real, e o nome do widget usado em
`lib/services/widget_service.dart` (`androidWidgetName`) para bater com a
classe `BudgetWidgetProvider`.

## 5. `flutter pub get`

O `pubspec.yaml` já lista a dependência `home_widget`, que traz a classe
base `HomeWidgetProvider` usada em `BudgetWidgetProvider.kt`. Rode
`flutter pub get` antes de compilar.

## O que cada arquivo faz

- **MainActivity.kt** — registra o `MethodChannel` e o `EventChannel` que o
  Dart usa (`lib/services/notification_bridge.dart`).
- **NotificationAccess.kt** — verifica se o usuário já concedeu acesso a
  notificações (não existe diálogo de permissão padrão pra isso).
- **BudgetNotificationListenerService.kt** — o `NotificationListenerService`
  em si. Filtra por pacotes monitorados (lista enviada do Dart via
  `setMonitoredPackages`), e só repassa notificação desses apps. Se o app
  Flutter estiver aberto, entrega na hora pelo `EventChannel`; se não,
  guarda numa fila própria (SharedPreferences `orcamento_diario_native`)
  que é esvaziada (`drainQueuedNotifications`) na próxima vez que o app
  abrir. **Nunca lança uma transação sozinho** — só entrega o texto bruto;
  quem decide é o `AppState` no Dart, sempre como pendente.
- **BudgetWidgetProvider.kt** — o `AppWidgetProvider` (via `home_widget`)
  que desenha o widget na tela inicial, lendo os valores que o Dart salvou
  com `HomeWidget.saveWidgetData`.

## Limitações conhecidas

- O parsing de valor monetário (`AmountParser` no Dart) é best-effort via
  regex simples (`R$ 1.234,56`). Notificações com formato muito diferente
  vão cair como transação pendente com valor zerado, e o usuário completa
  na mão — isso é esperado, não um bug.
- `updatePeriodMillis` no `budget_widget_info.xml` está em 30 minutos (o
  mínimo prático que o Android respeita para atualização automática em
  segundo plano). As atualizações "de verdade" acontecem na hora, disparadas
  pelo app via `HomeWidget.updateWidget()` sempre que o orçamento muda.
- Nada disso foi compilado neste ambiente (sem Android SDK/Flutter
  instalados). Depois de copiar os arquivos, rode `flutter analyze` e
  `flutter build apk` localmente para pegar qualquer ajuste de versão de
  Gradle/Kotlin/AGP necessário no seu ambiente.
