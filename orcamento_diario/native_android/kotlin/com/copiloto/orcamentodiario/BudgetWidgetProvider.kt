package com.copiloto.orcamentodiario

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.SharedPreferences
import android.widget.RemoteViews
import es.antonborri.home_widget.HomeWidgetProvider

/**
 * Widget de tela inicial: mostra "quanto ainda dá pra gastar hoje". Os
 * dados vêm do Flutter via HomeWidget.saveWidgetData (lib/services/widget_service.dart)
 * e ficam num SharedPreferences próprio do plugin home_widget.
 *
 * Precisa ser declarado no AndroidManifest.xml com meta-data apontando pra
 * budget_widget_info.xml — veja AndroidManifest_snippet.xml.
 */
class BudgetWidgetProvider : HomeWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray,
        widgetData: SharedPreferences
    ) {
        appWidgetIds.forEach { widgetId ->
            val views = RemoteViews(context.packageName, R.layout.widget_daily_budget).apply {
                val remainingToday = widgetData.getString("remaining_today", null) ?: "--"
                val dailyAllowance = widgetData.getString("daily_allowance", null) ?: "--"
                val isNegative = widgetData.getBoolean("is_negative", false)

                setTextViewText(R.id.widget_remaining_today, remainingToday)
                setTextViewText(R.id.widget_daily_allowance, "de $dailyAllowance por dia")
                setInt(
                    R.id.widget_remaining_today,
                    "setTextColor",
                    if (isNegative) 0xFFB3261E.toInt() else 0xFF2E7D5B.toInt()
                )

                // Toca no widget -> abre o app.
                val launchIntent = context.packageManager
                    .getLaunchIntentForPackage(context.packageName)
                if (launchIntent != null) {
                    val pendingIntent = android.app.PendingIntent.getActivity(
                        context,
                        0,
                        launchIntent,
                        android.app.PendingIntent.FLAG_IMMUTABLE
                    )
                    setOnClickPendingIntent(R.id.widget_root, pendingIntent)
                }
            }

            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
