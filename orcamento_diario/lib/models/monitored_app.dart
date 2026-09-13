import 'transaction.dart';

/// Um app cujas notificações o usuário optou por monitorar para gerar
/// transações pendentes automaticamente (nunca lançadas direto, sempre
/// pendentes de confirmação do usuário).
class MonitoredApp {
  final String packageName;
  final String displayName;
  final TransactionType defaultType;

  const MonitoredApp({
    required this.packageName,
    required this.displayName,
    this.defaultType = TransactionType.expense,
  });

  Map<String, dynamic> toJson() => {
        'packageName': packageName,
        'displayName': displayName,
        'defaultType': defaultType.name,
      };

  factory MonitoredApp.fromJson(Map<String, dynamic> json) {
    return MonitoredApp(
      packageName: json['packageName'] as String,
      displayName: json['displayName'] as String,
      defaultType:
          TransactionType.values.byName(json['defaultType'] as String),
    );
  }
}

/// Lista curada de apps financeiros comuns no Brasil, para facilitar a
/// seleção inicial. O usuário também pode adicionar qualquer outro app
/// informando o nome do pacote manualmente.
const List<MonitoredApp> suggestedApps = [
  MonitoredApp(packageName: 'com.nu.production', displayName: 'Nubank'),
  MonitoredApp(packageName: 'com.itau', displayName: 'Itaú'),
  MonitoredApp(packageName: 'com.bradesco', displayName: 'Bradesco'),
  MonitoredApp(packageName: 'br.com.bb.android', displayName: 'Banco do Brasil'),
  MonitoredApp(packageName: 'com.bancointer.app', displayName: 'Banco Inter'),
  MonitoredApp(packageName: 'com.santander.app', displayName: 'Santander'),
  MonitoredApp(packageName: 'com.c6bank.app', displayName: 'C6 Bank'),
  MonitoredApp(packageName: 'com.picpay', displayName: 'PicPay'),
  MonitoredApp(packageName: 'com.mercadopago.wallet', displayName: 'Mercado Pago'),
  MonitoredApp(packageName: 'br.com.uol.ps.myaccount', displayName: 'PagBank'),
];
