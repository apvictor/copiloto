import 'package:flutter/services.dart';

/// Uma notificação capturada de um app monitorado, ainda sem virar
/// transação — isso é feito por quem consome o stream.
class CapturedNotification {
  final String packageName;
  final String title;
  final String text;
  final DateTime postTime;

  const CapturedNotification({
    required this.packageName,
    required this.title,
    required this.text,
    required this.postTime,
  });

  factory CapturedNotification.fromMap(Map<dynamic, dynamic> map) {
    final postTimeMs = map['postTime'] as int?;
    return CapturedNotification(
      packageName: map['packageName'] as String? ?? '',
      title: map['title'] as String? ?? '',
      text: map['text'] as String? ?? '',
      postTime: postTimeMs != null
          ? DateTime.fromMillisecondsSinceEpoch(postTimeMs)
          : DateTime.now(),
    );
  }
}

/// Ponte para o serviço nativo Android que escuta notificações de apps
/// escolhidos pelo usuário (NotificationListenerService). Implementação
/// nativa de referência em native_android/NotificationListenerService.kt.
///
/// Isso NUNCA lança uma transação sozinho: o serviço nativo só captura e
/// guarda em fila; aqui a gente lê essa fila e transforma em transações
/// PENDENTES, que dependem de confirmação manual do usuário.
class NotificationBridge {
  static const _methodChannel =
      MethodChannel('com.copiloto.orcamentodiario/notifications');
  static const _eventChannel =
      EventChannel('com.copiloto.orcamentodiario/notification_events');

  /// Notificações capturadas enquanto o app está aberto.
  Stream<CapturedNotification> get liveEvents {
    return _eventChannel.receiveBroadcastStream().map(
          (event) => CapturedNotification.fromMap(event as Map),
        );
  }

  Future<bool> hasNotificationAccess() async {
    try {
      final granted =
          await _methodChannel.invokeMethod<bool>('isNotificationAccessGranted');
      return granted ?? false;
    } on MissingPluginException {
      return false;
    }
  }

  /// Abre a tela de configurações do Android onde o usuário concede
  /// acesso às notificações (não existe permissão via diálogo comum).
  Future<void> openNotificationAccessSettings() async {
    try {
      await _methodChannel.invokeMethod('openNotificationAccessSettings');
    } on MissingPluginException {
      // Sem implementação nativa ainda (ex: rodando fora do Android).
    }
  }

  /// Envia a lista atual de pacotes monitorados para o lado nativo, que
  /// mantém sua própria cópia (independente do storage do Flutter) para o
  /// NotificationListenerService conseguir decidir o que capturar mesmo
  /// sem o engine do Flutter rodando.
  Future<void> setMonitoredPackages(List<String> packages) async {
    try {
      await _methodChannel.invokeMethod('setMonitoredPackages', packages);
    } on MissingPluginException {
      // Sem implementação nativa ainda.
    }
  }

  /// Notificações capturadas enquanto o app estava fechado/em segundo
  /// plano ficam numa fila nativa; isso a esvazia e retorna o conteúdo.
  Future<List<CapturedNotification>> drainQueuedNotifications() async {
    try {
      final result =
          await _methodChannel.invokeMethod<List<dynamic>>('drainQueuedNotifications');
      if (result == null) return [];
      return result
          .map((e) => CapturedNotification.fromMap(e as Map))
          .toList();
    } on MissingPluginException {
      return [];
    }
  }
}
