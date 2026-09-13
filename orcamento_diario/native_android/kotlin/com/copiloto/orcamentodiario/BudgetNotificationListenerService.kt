package com.copiloto.orcamentodiario

import android.content.Context
import android.content.SharedPreferences
import android.os.Handler
import android.os.Looper
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import io.flutter.plugin.common.EventChannel
import org.json.JSONArray
import org.json.JSONObject

/**
 * Escuta notificações do sistema e repassa só as dos apps que o usuário
 * escolheu monitorar (ver MonitoredAppsScreen no Flutter). Nunca lança uma
 * transação sozinho — só entrega/guarda o texto bruto da notificação; quem
 * decide o que virar transação pendente é o Dart (lib/state/app_state.dart).
 *
 * Precisa ser declarado no AndroidManifest.xml com a permissão
 * BIND_NOTIFICATION_LISTENER_SERVICE — veja AndroidManifest_snippet.xml.
 * O usuário precisa habilitar manualmente em
 * Configurações > Acesso a notificações (NotificationAccess.kt verifica isso).
 */
class BudgetNotificationListenerService : NotificationListenerService() {

    companion object {
        /** Preenchido pelo MainActivity enquanto o EventChannel tem um listener ativo. */
        var eventSink: EventChannel.EventSink? = null

        private const val PREFS_NAME = "orcamento_diario_native"
        private const val MONITORED_KEY = "monitored_packages"
        private const val QUEUE_KEY = "pending_notification_queue"
        private val mainHandler = Handler(Looper.getMainLooper())

        private fun prefs(context: Context): SharedPreferences =
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

        fun setMonitoredPackages(context: Context, packages: Set<String>) {
            prefs(context).edit().putStringSet(MONITORED_KEY, packages).apply()
        }

        fun drainQueue(context: Context): List<Map<String, Any?>> {
            val store = prefs(context)
            val raw = store.getString(QUEUE_KEY, "[]") ?: "[]"
            store.edit().putString(QUEUE_KEY, "[]").apply()

            val array = JSONArray(raw)
            val list = mutableListOf<Map<String, Any?>>()
            for (i in 0 until array.length()) {
                val obj = array.getJSONObject(i)
                list.add(
                    mapOf(
                        "packageName" to obj.optString("packageName"),
                        "title" to obj.optString("title"),
                        "text" to obj.optString("text"),
                        "postTime" to obj.optLong("postTime")
                    )
                )
            }
            return list
        }

        private fun enqueue(context: Context, payload: Map<String, Any?>) {
            val store = prefs(context)
            val raw = store.getString(QUEUE_KEY, "[]") ?: "[]"
            val array = JSONArray(raw)
            val obj = JSONObject()
            payload.forEach { (key, value) -> obj.put(key, value) }
            array.put(obj)
            store.edit().putString(QUEUE_KEY, array.toString()).apply()
        }
    }

    override fun onNotificationPosted(sbn: StatusBarNotification) {
        val monitored = prefs(applicationContext).getStringSet(MONITORED_KEY, emptySet()) ?: emptySet()
        if (!monitored.contains(sbn.packageName)) return

        // Ignora a notificação persistente do próprio app, se houver.
        if (sbn.packageName == applicationContext.packageName) return

        val extras = sbn.notification.extras
        val title = extras.getCharSequence("android.title")?.toString() ?: ""
        val text = extras.getCharSequence("android.text")?.toString() ?: ""

        val payload = mapOf(
            "packageName" to sbn.packageName,
            "title" to title,
            "text" to text,
            "postTime" to sbn.postTime
        )

        val sink = eventSink
        if (sink != null) {
            mainHandler.post { sink.success(payload) }
        } else {
            enqueue(applicationContext, payload)
        }
    }
}
