package com.copiloto.orcamentodiario

import android.content.Intent
import android.provider.Settings
import androidx.annotation.NonNull
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel

/**
 * Registra os canais nativos usados pelo app:
 * - MethodChannel "com.copiloto.orcamentodiario/notifications": status/ações
 *   de acesso a notificações, fila de pendências e lista de pacotes monitorados.
 * - EventChannel "com.copiloto.orcamentodiario/notification_events": stream
 *   de notificações capturadas em tempo real, enquanto o app está aberto.
 *
 * Os nomes dos canais precisam bater com os usados em
 * lib/services/notification_bridge.dart.
 */
class MainActivity : FlutterActivity() {
    private val methodChannelName = "com.copiloto.orcamentodiario/notifications"
    private val eventChannelName = "com.copiloto.orcamentodiario/notification_events"

    override fun configureFlutterEngine(@NonNull flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, methodChannelName)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "isNotificationAccessGranted" -> {
                        result.success(NotificationAccess.isGranted(this))
                    }
                    "openNotificationAccessSettings" -> {
                        startActivity(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
                        result.success(null)
                    }
                    "setMonitoredPackages" -> {
                        @Suppress("UNCHECKED_CAST")
                        val packages = (call.arguments as? List<String>) ?: emptyList()
                        BudgetNotificationListenerService.setMonitoredPackages(this, packages.toSet())
                        result.success(null)
                    }
                    "drainQueuedNotifications" -> {
                        result.success(BudgetNotificationListenerService.drainQueue(this))
                    }
                    else -> result.notImplemented()
                }
            }

        EventChannel(flutterEngine.dartExecutor.binaryMessenger, eventChannelName)
            .setStreamHandler(object : EventChannel.StreamHandler {
                override fun onListen(arguments: Any?, events: EventChannel.EventSink?) {
                    BudgetNotificationListenerService.eventSink = events
                }

                override fun onCancel(arguments: Any?) {
                    BudgetNotificationListenerService.eventSink = null
                }
            })
    }
}
