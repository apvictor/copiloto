import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

final _currencyFormat = NumberFormat.currency(locale: 'pt_BR', symbol: 'R\$');

String formatCurrency(double value) => _currencyFormat.format(value);

class CurrencyText extends StatelessWidget {
  final double value;
  final TextStyle? style;
  final bool colorByValue;

  const CurrencyText(
    this.value, {
    super.key,
    this.style,
    this.colorByValue = false,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    Color? color;
    if (colorByValue) {
      color = value < 0 ? theme.colorScheme.error : theme.colorScheme.primary;
    }
    return Text(
      formatCurrency(value),
      style: (style ?? const TextStyle()).copyWith(color: color ?? style?.color),
    );
  }
}
