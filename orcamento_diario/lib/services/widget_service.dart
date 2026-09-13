import 'package:home_widget/home_widget.dart';
import 'package:intl/intl.dart';

import 'budget_engine.dart';

/// Atualiza o widget de tela inicial do Android com o resumo do dia.
///
/// O widget nativo (App Widget) fica em native_android/ — veja o README
/// daquela pasta para saber como registrá-lo no projeto Android depois de
/// rodar `flutter create .`.
class WidgetService {
  const WidgetService._();

  static const String androidWidgetName = 'BudgetWidgetProvider';

  static final _currencyFormat =
      NumberFormat.currency(locale: 'pt_BR', symbol: 'R\$');

  static Future<void> update(DailySummary summary) async {
    await HomeWidget.saveWidgetData<String>(
      'remaining_today',
      _currencyFormat.format(summary.remainingToday),
    );
    await HomeWidget.saveWidgetData<String>(
      'daily_allowance',
      _currencyFormat.format(summary.dailyAllowance),
    );
    await HomeWidget.saveWidgetData<String>(
      'updated_at',
      DateTime.now().toIso8601String(),
    );
    await HomeWidget.saveWidgetData<bool>(
      'is_negative',
      summary.remainingToday < 0,
    );

    await HomeWidget.updateWidget(androidName: androidWidgetName);
  }
}
