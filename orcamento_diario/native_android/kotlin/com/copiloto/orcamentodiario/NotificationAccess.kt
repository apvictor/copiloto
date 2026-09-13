package com.copiloto.orcamentodiario

import android.content.Context
import android.provider.Settings

/**
 * O Android não tem um diálogo de permissão comum para acesso a
 * notificações: o usuário precisa habilitar manualmente em
 * Configurações > Apps > Acesso especial > Acesso a notificações.
 * Aqui a gente só consegue checar se já foi concedido.
 */
object NotificationAccess {
    fun isGranted(context: Context): Boolean {
        val flat = Settings.Secure.getString(
            context.contentResolver,
            "enabled_notification_listeners"
        ) ?: return false
        return flat.contains(context.packageName)
    }
}
